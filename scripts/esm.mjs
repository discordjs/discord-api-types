import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = resolve(__dirname, '..');

/** @type {ts.FormatDiagnosticsHost} */
const formatHost = {
	getCanonicalFileName: (filePath) => filePath,
	getCurrentDirectory: () => rootDir,
	getNewLine: () => ts.sys.newLine,
};

const configPath = ts.findConfigFile(rootDir, (filePath) => ts.sys.fileExists(filePath), 'tsconfig.json');

if (!configPath) {
	throw new Error('Could not find tsconfig.json');
}

const configFile = ts.readConfigFile(configPath, (filePath) => ts.sys.readFile(filePath));

if (configFile.error) {
	throw new Error(ts.formatDiagnostic(configFile.error, formatHost));
}

const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, rootDir);

if (parsed.errors.length > 0) {
	throw new Error(ts.formatDiagnostics(parsed.errors, formatHost));
}

/** @type {ts.CompilerOptions} */
const compilerOptions = {
	...parsed.options,
	module: ts.ModuleKind.ESNext,
	moduleResolution: ts.ModuleResolutionKind.Bundler,
	declaration: false,
	declarationMap: false,
	sourceMap: false,
	incremental: false,
	noEmitOnError: true,
};

const fileNames = parsed.fileNames.filter((fileName) => !fileName.endsWith('.d.ts'));
const program = ts.createProgram(fileNames, compilerOptions);
const preEmitDiagnostics = ts.getPreEmitDiagnostics(program);

if (preEmitDiagnostics.length > 0) {
	throw new Error(ts.formatDiagnostics(preEmitDiagnostics, formatHost));
}

const sourceFiles = new Set(
	program
		.getSourceFiles()
		.filter((sourceFile) => !sourceFile.isDeclarationFile)
		.map((sourceFile) => resolve(sourceFile.fileName)),
);

/**
 * Rewrites a relative module specifier to an explicit `.mjs` path for Node ESM.
 *
 * @param {string} specifier - The module specifier to rewrite
 * @param {string} sourceFilePath - The path of the source file containing the specifier
 * @returns {string}
 */
function rewriteRelativeSpecifier(specifier, sourceFilePath) {
	if (!specifier.startsWith('.')) {
		return specifier;
	}

	if (specifier.endsWith('.mjs')) {
		return specifier;
	}

	const withoutExt = specifier.endsWith('.js') ? specifier.slice(0, -3) : specifier;
	const withoutTrailingSlash = withoutExt.endsWith('/') ? withoutExt.slice(0, -1) : withoutExt;
	const resolved = resolve(dirname(sourceFilePath), withoutTrailingSlash);

	if (!specifier.endsWith('/') && sourceFiles.has(`${resolved}.ts`)) {
		return `${withoutTrailingSlash}.mjs`;
	}

	if (sourceFiles.has(join(resolved, 'index.ts'))) {
		return `${withoutTrailingSlash}/index.mjs`;
	}

	throw new Error(`Unable to resolve ESM specifier "${specifier}" from "${sourceFilePath}"`);
}

/** @type {ts.TransformerFactory<ts.SourceFile>} */
const specifierTransformer = (context) => (sourceFile) => {
	/**
	 * @param {ts.Node} node
	 * @returns {ts.Node}
	 */
	const visit = (node) => {
		if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
			const rewritten = rewriteRelativeSpecifier(node.moduleSpecifier.text, sourceFile.fileName);

			if (rewritten !== node.moduleSpecifier.text) {
				return ts.factory.updateImportDeclaration(
					node,
					node.modifiers,
					node.importClause,
					ts.factory.createStringLiteral(rewritten),
					node.attributes,
				);
			}
		}

		if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
			const rewritten = rewriteRelativeSpecifier(node.moduleSpecifier.text, sourceFile.fileName);

			if (rewritten !== node.moduleSpecifier.text) {
				return ts.factory.updateExportDeclaration(
					node,
					node.modifiers,
					node.isTypeOnly,
					node.exportClause,
					ts.factory.createStringLiteral(rewritten),
					node.attributes,
				);
			}
		}

		if (
			ts.isCallExpression(node) &&
			node.expression.kind === ts.SyntaxKind.ImportKeyword &&
			node.arguments.length > 0 &&
			ts.isStringLiteral(node.arguments[0])
		) {
			const rewritten = rewriteRelativeSpecifier(node.arguments[0].text, sourceFile.fileName);

			if (rewritten !== node.arguments[0].text) {
				return ts.factory.updateCallExpression(node, node.expression, node.typeArguments, [
					ts.factory.createStringLiteral(rewritten),
					...node.arguments.slice(1),
				]);
			}
		}

		return ts.visitEachChild(node, visit, context);
	};

	return ts.visitNode(sourceFile, visit, ts.isSourceFile);
};

/** @type {[string, string][]} */
const outputs = [];

const emitResult = program.emit(
	undefined,
	(fileName, data) => {
		if (!fileName.endsWith('.js')) {
			return;
		}

		outputs.push([`${fileName.slice(0, -3)}.mjs`, data]);
	},
	undefined,
	false,
	{
		after: [specifierTransformer],
	},
);

if (emitResult.emitSkipped || emitResult.diagnostics.length > 0) {
	throw new Error(ts.formatDiagnostics(emitResult.diagnostics, formatHost));
}

await Promise.all(
	outputs.map(async ([mjsPath, data]) => {
		await mkdir(dirname(mjsPath), { recursive: true });
		await writeFile(mjsPath, data, 'utf8');
	}),
);

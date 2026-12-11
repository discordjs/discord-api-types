import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = resolve(__dirname, '..');
const tempDir = join(rootDir, '.esm-tmp');

const SPECIFIER_REGEX = /(?<prefix>from |import\()(?<quote>["'])(?<specifier>\.{1,2}\/[^"']+)\k<quote>/g;

/**
 * Recursively collects all emitted `.js` file paths relative to `baseDir` using POSIX separators.
 *
 * @param {string} currentDir
 * @param {string} [baseDir]
 * @returns {Promise<string[]>}
 */
async function collectJsFiles(currentDir, baseDir = currentDir) {
	const entries = await readdir(currentDir, { withFileTypes: true });
	const nested = await Promise.all(
		entries.map(async (entry) => {
			const fullPath = join(currentDir, entry.name);

			if (entry.isDirectory()) {
				return collectJsFiles(fullPath, baseDir);
			}

			if (entry.name.endsWith('.js')) {
				return [relative(baseDir, fullPath).replaceAll('\\', '/')];
			}

			return [];
		}),
	);

	return nested.flat();
}

/**
 * Builds matchers for every `import` entry in `package.json` `exports`.
 *
 * @param {Record<string, { import?: string }>} exportsMap
 * @returns {RegExp[]}
 */
function buildEntryMatchers(exportsMap) {
	/** @type {RegExp[]} */
	const matchers = [];

	for (const entry of Object.values(exportsMap)) {
		if (typeof entry.import !== 'string') {
			continue;
		}

		const normalized = entry.import.replace(/^\.\//, '');
		const escaped = normalized.replaceAll(/[$()+.?[\\\]^{|}]/g, String.raw`\$&`).replaceAll('*', '[^/]+');
		matchers.push(new RegExp(`^${escaped}$`));
	}

	return matchers;
}

try {
	const packageJson = /** @type {{ exports: Record<string, { import?: string }> }} */ (
		JSON.parse(await readFile(join(rootDir, 'package.json'), 'utf8'))
	);
	const entryMatchers = buildEntryMatchers(packageJson.exports);
	const jsFiles = await collectJsFiles(tempDir);
	const emittedMjs = new Set(jsFiles.map((file) => `${file.slice(0, -3)}.mjs`));

	const outputs = await Promise.all(
		jsFiles.map(async (relJsPath) => {
			const relMjsPath = `${relJsPath.slice(0, -3)}.mjs`;
			const source = await readFile(join(tempDir, relJsPath), 'utf8');

			const rewritten = source.replaceAll(
				SPECIFIER_REGEX,
				/**
				 * @param {string} _match
				 * @param {string} prefix
				 * @param {string} quote
				 * @param {string} specifier
				 */
				(_match, prefix, quote, specifier) => {
					let nextSpecifier = specifier;
					if (!specifier.endsWith('.mjs')) {
						nextSpecifier =
							specifier.endsWith('.js') ? `${specifier.slice(0, -3)}.mjs` : `${specifier}.mjs`;
					}

					const targetRel = relative(
						rootDir,
						resolve(rootDir, dirname(relMjsPath), nextSpecifier),
					).replaceAll('\\', '/');

					if (!emittedMjs.has(targetRel)) {
						throw new Error(
							`Unresolved ESM specifier "${specifier}" (rewritten to "${nextSpecifier}") in "${relMjsPath}"`,
						);
					}

					return `${prefix}${quote}${nextSpecifier}${quote}`;
				},
			);

			const isEntry = entryMatchers.some((matcher) => matcher.test(relMjsPath));
			const output =
				isEntry ?
					`${rewritten}${rewritten.endsWith('\n') ? '' : '\n'}import * as __self from './${basename(relMjsPath)}';\nexport default __self;\n`
				:	rewritten;

			return /** @type {const} */ ([join(rootDir, relMjsPath), output]);
		}),
	);

	await Promise.all(
		outputs.map(async ([destPath, output]) => {
			await mkdir(dirname(destPath), { recursive: true });
			await writeFile(destPath, output, 'utf8');
		}),
	);
} finally {
	await rm(tempDir, { recursive: true, force: true });
}

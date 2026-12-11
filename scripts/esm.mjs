import { readdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';

const rootDir = resolve(import.meta.dirname, '..');
const esmDir = join(rootDir, '_esm');
const SPECIFIER_REGEX = /from (?<quote>["'])(?<specifier>\.{1,2}\/[^"']+)\k<quote>/g;

const { exports } = /** @type {{ exports: Record<string, { import: string }> }} */ (
	JSON.parse(await readFile(join(rootDir, 'package.json'), 'utf8'))
);
const entryMatchers = Object.values(exports).map(
	({ import: target }) =>
		new RegExp(
			`^${target
				.slice(2)
				.replaceAll('.', String.raw`\.`)
				.replaceAll('*', '[^/]+')}$`,
		),
);

const jsFiles = (await readdir(esmDir, { recursive: true }))
	.filter((entry) => entry.endsWith('.js'))
	.map((entry) => entry.replaceAll('\\', '/'));
const emittedMjs = new Set(jsFiles.map((file) => `${file.slice(0, -3)}.mjs`));

const outputs = await Promise.all(
	jsFiles.map(async (relJs) => {
		const relMjs = `${relJs.slice(0, -3)}.mjs`;
		const source = await readFile(join(esmDir, relJs), 'utf8');
		const rewritten = source.replaceAll(
			SPECIFIER_REGEX,
			/**
			 * @param {string} _match
			 * @param {string} quote
			 * @param {string} specifier
			 */
			(_match, quote, specifier) => {
				const next = `${specifier}.mjs`;
				const target = relative(esmDir, resolve(esmDir, dirname(relMjs), next)).replaceAll('\\', '/');

				if (!emittedMjs.has(target)) {
					throw new Error(`Unresolved ESM specifier "${specifier}" in "_esm/${relMjs}"`);
				}

				return `from ${quote}${next}${quote}`;
			},
		);

		return /** @type {const} */ ([relJs, relMjs, rewritten]);
	}),
);

await Promise.all(
	outputs.map(async ([relJs, relMjs, rewritten]) => {
		await writeFile(join(esmDir, relMjs), rewritten, 'utf8');
		await unlink(join(esmDir, relJs));

		if (entryMatchers.some((matcher) => matcher.test(relMjs))) {
			const rel = relative(dirname(join(rootDir, relMjs)), join(esmDir, relMjs)).replaceAll('\\', '/');
			const specifier = rel.startsWith('.') ? rel : `./${rel}`;
			await writeFile(
				join(rootDir, relMjs),
				`export * from '${specifier}';\nimport * as __ns from '${specifier}';\nexport default __ns;\n`,
				'utf8',
			);
		}
	}),
);

import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'

export default [
	{
		settings: {
			'import-x/resolver-next': [
				createTypeScriptImportResolver({
					alwaysTryTypes: true, // Always try to resolve types under `<root>@types` directory even if it doesn't contain any source code, like `@types/unist`

					bun: true, // Resolve Bun modules (https://github.com/import-js/eslint-import-resolver-typescript#bun)

					// Use <root>/path/to/folder/tsconfig.json or <root>/path/to/folder/jsconfig.json
					project: './tsconfig.json',
				}),
			],
		},
	},
	{
		root: true,
		parser: '@typescript-eslint/parser',
		overrides: [
			{
				files: ['*.svelte'],
				parser: 'svelte-eslint-parser',
				parserOptions: {
					parser: '@typescript-eslint/parser',
					svelteFeatures: {
						/* -- Experimental Svelte Features -- */
						/* It may be changed or removed in minor versions without notice. */
						// Whether to parse the `generics` attribute.
						// See https://github.com/sveltejs/rfcs/pull/38
						experimentalGenerics: false,
					},
				},
			},
		],
		env: { node: true, browser: true },
		plugins: ['@typescript-eslint', 'prettier', 'svelte'],
		extends: [
			'eslint:recommended',
			'plugin:@typescript-eslint/eslint-recommended',
			'plugin:@typescript-eslint/recommended',
			'plugin:svelte/recommended',
		],
		parserOptions: {
			sourceType: 'module',
		},
		rules: {
			'no-unused-vars': 'off',
			'@typescript-eslint/no-unused-vars': ['error', { args: 'none' }],
			'@typescript-eslint/ban-ts-comment': 'off',
			'no-prototype-builtins': 'off',
			'@typescript-eslint/no-empty-function': 'off',
			indent: 'off',
		},

	}
]
// module.exports = {
// };

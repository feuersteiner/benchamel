import { basename } from 'node:path';
import checkFile from 'eslint-plugin-check-file';

const maxCodeLines = 70;

/** @type {import('eslint').Rule.RuleModule} */
const fileLength = {
	meta: {
		schema: [],
		messages: { tooLong: 'file is too long, break into smaller files for readability' }
	},
	create: (context) => ({
		Program: (node) => {
			const { sourceCode } = context;
			const codeLines = new Set();
			for (const token of sourceCode.getTokens(node)) {
				const lastLine = token.loc.end.line - Number(token.loc.end.column === 0);
				for (let line = token.loc.start.line; line <= lastLine; line++) {
					if (!sourceCode.lines[line - 1].trim()) continue;
					codeLines.add(line);
					if (codeLines.size <= maxCodeLines) continue;
					const start = { line, column: 0 };
					context.report({ loc: { start, end: start }, messageId: 'tooLong' });
					return;
				}
			}
		}
	})
};

/** @type {import('eslint').Rule.RuleModule} */
const typeLocation = {
	meta: {
		schema: [],
		messages: { location: 'Declare types in a types.ts beside the code that uses them.' }
	},
	create: (context) => {
		if (basename(context.filename) === 'types.ts') return {};
		return {
			'TSInterfaceDeclaration, TSTypeAliasDeclaration': (
				/** @type {import('eslint').Rule.Node} */ node
			) => context.report({ node, messageId: 'location' })
		};
	}
};

export const sharedRules = {
	'func-style': ['error', 'expression'],
	curly: ['error', 'multi'],
	'no-multiple-empty-lines': ['error', { max: 1, maxBOF: 0, maxEOF: 0 }],
	'no-restricted-syntax': [
		'error',
		{
			selector: 'MethodDefinition[kind="method"]',
			message: 'Use an arrow-function class field instead of a class method.'
		},
		{
			selector: 'PropertyDefinition[value.type="FunctionExpression"]',
			message: 'Use an arrow function for callable class fields.'
		}
	],
	'padding-line-between-statements': [
		'error',
		{ blankLine: 'never', prev: 'import', next: 'import' }
	],
	'@typescript-eslint/consistent-type-imports': [
		'error',
		{ prefer: 'type-imports', fixStyle: 'separate-type-imports' }
	],
	'@typescript-eslint/naming-convention': [
		'error',
		{ selector: 'enum', format: ['PascalCase'], suffix: ['Enum'] },
		{ selector: 'typeLike', format: ['PascalCase'] }
	],
	'max-lines': ['error', { max: 159, skipBlankLines: true, skipComments: true }]
};

export const filenameRules = {
	'check-file/filename-naming-convention': [
		'error',
		{ '**/*.{js,svelte}': 'KEBAB_CASE' },
		{ ignoreMiddleExtensions: true }
	],
	'check-file/folder-naming-convention': ['error', { '**/src/**/': 'KEBAB_CASE' }]
};

/** @type {import('eslint').Linter.Config} */
export const typescriptConfig = {
	files: ['**/*.ts'],
	plugins: {
		benchamel: { rules: { 'file-length': fileLength, 'type-location': typeLocation } },
		'check-file': checkFile
	},
	rules: {
		'max-lines': 'off',
		'benchamel/file-length': 'error',
		'benchamel/type-location': 'error',
		'@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
		'check-file/filename-naming-convention': ['error', { '**/*.ts': '+([a-z])' }]
	}
};

/** @type {import('eslint').Linter.Config[]} */
export const siteTypescriptOverrides = [
	{
		files: ['vite.config.ts'],
		rules: { 'check-file/filename-naming-convention': 'off' }
	},
	{
		files: ['src/app.d.ts'],
		rules: { 'check-file/filename-naming-convention': 'off', 'benchamel/type-location': 'off' }
	}
];

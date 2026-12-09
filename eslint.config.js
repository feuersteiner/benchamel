import prettier from 'eslint-config-prettier';
import checkFile from 'eslint-plugin-check-file';
import path from 'node:path';
import js from '@eslint/js';
import { defineConfig, globalIgnores, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';
import {
	filenameRules,
	sharedRules,
	siteTypescriptOverrides,
	typescriptConfig
} from './eslint-rules.js';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');
const sourceFiles = ['**/*.{js,mjs,cjs,ts,mts,cts}'];

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	globalIgnores([
		'**/.output/**',
		'**/.svelte-kit/**',
		'**/build/**',
		'**/dist/**',
		// Eval repos, kept byte for byte as the agent receives them.
		'bench/evals/*/base/**',
		// Private run outputs, including files a compile left behind.
		'bench/runs/private/**'
	]),
	js.configs.recommended,
	ts.configs.recommended,
	prettier,
	{
		files: sourceFiles,
		languageOptions: { globals: globals.node },
		linterOptions: { reportUnusedDisableDirectives: 'error' },
		rules: sharedRules
	},
	{
		files: sourceFiles,
		plugins: { 'check-file': checkFile },
		rules: filenameRules
	},
	typescriptConfig,
	...siteTypescriptOverrides.map((config) => ({ ...config, basePath: 'site' }))
);

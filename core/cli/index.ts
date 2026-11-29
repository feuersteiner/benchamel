#!/usr/bin/env bun
import { clinguini } from 'clinguini';
import { add } from './add.ts';
import { init } from './init.ts';
import { validate } from './validate/index.ts';

await clinguini({
	name: 'benchamel',
	description: 'Benchmark coding agents inside a simulated company',
	commands: [init, add, validate],
	utils: { help: true }
});

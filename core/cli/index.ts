#!/usr/bin/env bun
import { clinguini } from 'clinguini';
import { add } from './add.ts';
import { init } from './init.ts';
import { judge } from './judge/index.ts';
import { report } from './report/index.ts';
import { run } from './run/index.ts';
import { validate } from './validate/index.ts';

await clinguini({
	name: 'benchamel',
	description: 'Benchmark coding agents inside a simulated company',
	commands: [init, add, validate, run, judge, report],
	utils: { help: true }
});

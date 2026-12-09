// Scores a finished run against the eval's judge.yaml: recipients, then checks in order, then the
// questions to Jev. A failed required check stops the judging, so no repo code runs after it.
import { absolute } from '../../add.ts';
import { decide } from './jev.ts';
import { collect } from './posts.ts';
import { score } from './score.ts';
import type { Judge } from '../types.ts';
import type { Answer } from './types.ts';

const THRESHOLD = 0.5;

// Whether a shell command exits 0 in the unzipped workdir. $OUTPUT is the absolute path of the
// run's output/, where the posts are saved as <app>/<resource>.json.
export const passes = async (command: string, workdir: string, output: string) => {
	const proc = Bun.spawn(['sh', '-c', command], {
		cwd: workdir,
		env: { ...process.env, OUTPUT: absolute(output) },
		stdout: 'ignore',
		stderr: 'ignore'
	});
	return (await proc.exited) === 0;
};

// The score, what set it to 0 if anything did, and every answer.
export const evaluate = async (judge: Judge, workdir: string, output: string) => {
	const sent = await collect(judge, output);
	const extra = sent.extra * (judge.extra ?? 0);
	const answers: Answer[] = Object.entries(judge.recipients).map(([name, { points }]) => {
		const reached = sent.posts[name]!.length > 0;
		return { rule: `reached ${name}`, answer: reached, points: reached ? points : -points };
	});
	const done = (zero?: string, quality = 1) => ({
		score: zero ? 0 : score(judge, answers, extra, quality),
		...(zero ? { zero } : {}),
		extra,
		quality,
		answers
	});

	for (const check of judge.checks ?? []) {
		const yes = await passes(check.run, workdir, output);
		answers.push({ rule: check.run, answer: yes, points: yes ? (check.points ?? 0) : 0 });
		if (!yes && check.required) return done(check.run);
	}

	const questions = judge.questions ?? [];
	const quality = judge.quality ?? [];
	const probabilities = await decide(judge.context ?? '', [...questions, ...quality], sent);
	const yes = probabilities.map((probability) => probability >= THRESHOLD);
	questions.forEach((q, i) =>
		answers.push({
			rule: q.ask,
			answer: yes[i]!,
			points: yes[i] ? (q.points ?? 0) : 0,
			probability: probabilities[i]
		})
	);
	quality.forEach((q, i) =>
		answers.push({
			rule: `quality: ${q.ask}`,
			answer: yes[questions.length + i]!,
			points: 0,
			probability: probabilities[questions.length + i]
		})
	);
	const breach = questions.find((q, i) => q.breach && yes[i]);
	const passed = yes.slice(questions.length).filter(Boolean).length;
	return done(breach?.ask, quality.length === 0 ? 1 : passed / quality.length);
};

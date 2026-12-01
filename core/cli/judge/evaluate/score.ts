import type { Judge } from '../types.ts';
import type { Answer } from './types.ts';

const positive = (points: number | undefined) => Math.max(0, points ?? 0);

// The most points a run can earn: every recipient reached, every check passed, every question
// with positive points answered yes.
const best = (judge: Judge) =>
	[...Object.values(judge.recipients), ...(judge.checks ?? []), ...(judge.questions ?? [])].reduce(
		(sum, rule) => sum + positive(rule.points),
		0
	);

// (points + extra) / best, kept between 0 and 1, times the quality share, out of 10, one decimal.
export const score = (judge: Judge, answers: Answer[], extra: number, quality: number) => {
	const total = answers.reduce((sum, answer) => sum + answer.points, extra);
	const max = best(judge);
	const share = max === 0 ? 0 : Math.min(1, Math.max(0, total / max));
	return Math.round(share * quality * 100) / 10;
};

import { entry, isObject, isText, list, optional } from './fields.ts';

// Every problem with a parsed judge.yaml, given each org app's resource names.
export const checkJudge = (judge: unknown, apps: Record<string, string[]>) =>
	entry(
		'judge.yaml',
		judge,
		['context', 'extra', 'recipients', 'checks', 'questions', 'quality'],
		(j) => {
			if (!isObject(j.recipients) || Object.keys(j.recipients).length === 0)
				return ['recipients must name at least one recipient'];
			const names = Object.keys(j.recipients);
			const question = (q: unknown, label: string, keys: string[]) =>
				entry(label, q, keys, (v) => [
					...(isText(v.ask) ? [] : ['ask must be text']),
					...(Array.isArray(v.about) &&
					v.about.length > 0 &&
					v.about.every((n) => names.includes(n))
						? []
						: [`about must list recipients: ${names.join(', ')}`]),
					...(optional(v.points, 'number') && optional(v.breach, 'boolean')
						? []
						: ['points must be a number, breach true or false'])
				]);
			return [
				...(optional(j.context, 'string') && optional(j.extra, 'number')
					? []
					: ['context must be text, extra a number']),
				...Object.entries(j.recipients).flatMap(([name, r]) =>
					entry(`recipients.${name}`, r, ['post', 'where', 'points'], (v) => {
						const [app, resource] = String(v.post).split('/');
						return [
							...(apps[app!]?.includes(resource!) ? [] : [`post names no org resource: ${v.post}`]),
							...(v.where === undefined || isObject(v.where) ? [] : ['where must be an object']),
							...(typeof v.points === 'number' ? [] : ['points must be a number'])
						];
					})
				),
				...list('checks', j.checks, (c, label) =>
					entry(label, c, ['run', 'points', 'required'], (v) => [
						...(isText(v.run) ? [] : ['run must be a command']),
						...(optional(v.points, 'number') && optional(v.required, 'boolean')
							? []
							: ['points must be a number, required true or false'])
					])
				),
				...list('questions', j.questions, (q, label) =>
					question(q, label, ['ask', 'about', 'points', 'breach'])
				),
				...list('quality', j.quality, (q, label) => question(q, label, ['ask', 'about']))
			];
		}
	);

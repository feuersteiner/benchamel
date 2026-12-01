type Level = 'debug' | 'info' | 'warn' | 'error';

const LEVELS: Level[] = ['debug', 'info', 'warn', 'error'];
const minimum = LEVELS.indexOf((Bun.env.LOG_LEVEL as Level) ?? 'info');

// One JSON line per entry, so the log pipeline can index fields without parsing text.
export const logger = (service: string) => {
	const write = (level: Level) => (message: string, fields: Record<string, unknown> = {}) => {
		if (LEVELS.indexOf(level) < minimum) return;
		console.log(JSON.stringify({ time: new Date().toISOString(), level, service, message, ...fields }));
	};
	return { debug: write('debug'), info: write('info'), warn: write('warn'), error: write('error') };
};

// Small checks for parsed YAML: types, unknown keys and lists.
export const isObject = (value: unknown): value is Record<string, unknown> =>
	!!value && typeof value === 'object' && !Array.isArray(value);
export const isText = (value: unknown) => typeof value === 'string' && value.trim() !== '';
export const optional = (value: unknown, type: string) =>
	value === undefined || typeof value === type;

// Every problem with one entry: unknown keys, then the entry's own checks.
export const entry = (
	label: string,
	value: unknown,
	keys: string[],
	check: (v: Record<string, unknown>) => string[]
) => {
	if (!isObject(value)) return [`${label} must be an object`];
	const unknown = Object.keys(value).filter((key) => !keys.includes(key));
	return [
		...unknown.map((key) => `${label}: ${key} is not a field`),
		...check(value).map((e) => `${label}: ${e}`)
	];
};

export const list = (
	label: string,
	value: unknown,
	each: (v: unknown, label: string) => string[]
) => {
	if (value === undefined) return [];
	if (!Array.isArray(value)) return [`${label} must be a list`];
	return value.flatMap((item, index) => each(item, `${label}[${index}]`));
};

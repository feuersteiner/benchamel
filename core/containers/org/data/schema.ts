import type { Schema } from '../types.ts';

export const isObject = (value: unknown): value is Record<string, unknown> =>
	!!value && typeof value === 'object' && !Array.isArray(value);

const TYPES: Record<string, (value: unknown) => boolean> = {
	string: (value) => typeof value === 'string',
	number: (value) => typeof value === 'number',
	integer: (value) => Number.isInteger(value),
	boolean: (value) => typeof value === 'boolean',
	object: isObject,
	array: Array.isArray,
	null: (value) => value === null
};

// Every problem with a posted value against its schema. Checks type, required, enum, properties
// and items, the parts of JSON Schema an app's posts use.
export const checkItem = (schema: Schema, value: unknown, path = 'item'): string[] => {
	if (schema.type && !TYPES[schema.type]?.(value))
		return [`${path} must be of type ${schema.type}.`];
	if (schema.enum && !schema.enum.includes(value))
		return [`${path} must be one of ${JSON.stringify(schema.enum)}.`];
	const errors: string[] = [];
	if (isObject(value)) {
		for (const key of schema.required ?? [])
			if (!(key in value)) errors.push(`${path}.${key} is required.`);
		for (const [key, sub] of Object.entries(schema.properties ?? {}))
			if (key in value) errors.push(...checkItem(sub, value[key], `${path}.${key}`));
	}
	if (Array.isArray(value) && schema.items)
		for (const [index, entry] of value.entries())
			errors.push(...checkItem(schema.items, entry, `${path}[${index}]`));
	return errors;
};

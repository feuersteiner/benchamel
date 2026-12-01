// An app's app.json: what the app is and what each of its resources holds. The REST API and the
// MCP server are both made from it. Pure, so `benchamel validate` checks evals with it too.
import { isObject } from './schema.ts';

export const NAME = /^[a-z0-9_-]+$/i;

const isText = (value: unknown) => typeof value === 'string' && value.trim() !== '';

// Every problem with one resource of an app.json, as sentences.
const checkResource = (where: string, resource: unknown) => {
	if (!isObject(resource) || !isText(resource.description))
		return [`${where} needs a description.`];
	if (resource.post === undefined) return [];
	const { post } = resource;
	const errors: string[] = [];
	if (!isObject(post) || !isText(post.description))
		errors.push(`${where} post needs a description of what posting does.`);
	if (!isObject(post) || !isObject(post.schema) || post.schema.type !== 'object')
		errors.push(`${where} post needs a schema, a JSON Schema of type "object".`);
	return errors;
};

// Every problem with org/<id>/app.json, as a sentence. None means the app is valid.
export const checkManifest = (data: unknown, id: string) => {
	const file = `org/${id}/app.json`;
	if (!NAME.test(id)) return [`org/${id} needs a name of letters, digits, - and _ only.`];
	if (!isObject(data)) return [`${file} must hold a JSON object.`];
	const errors: string[] = [];
	if (!isText(data.name)) errors.push(`${file} needs a name, such as "Slack".`);
	if (!isText(data.description)) errors.push(`${file} needs a description of the app.`);
	if (!isObject(data.resources) || Object.keys(data.resources).length === 0)
		return [...errors, `${file} needs resources, an object with at least one resource.`];
	for (const [name, resource] of Object.entries(data.resources)) {
		const where = `${file} resource ${name}`;
		if (!NAME.test(name)) errors.push(`${where} needs a name of letters, digits, - and _ only.`);
		errors.push(...checkResource(where, resource));
	}
	return errors;
};

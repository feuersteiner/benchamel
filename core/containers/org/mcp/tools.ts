import { create, get, list } from '../data/actions.ts';
import { apps } from '../data/store.ts';
import type { Tool } from './types.ts';

// An app's tools are its REST calls: <resource>_list, <resource>_get and, where the resource
// accepts posts, <resource>_post with the post schema as its input.
export const toolsOf = (id: string): Tool[] => {
	const app = apps.get(id)!;
	return Object.entries(app.resources).flatMap(([name, resource]) => {
		const where = `${app.name} ${name}`;
		const tools: Tool[] = [
			{
				name: `${name}_list`,
				description: `List every item in ${where}. ${resource.description}`,
				inputSchema: { type: 'object', properties: {} },
				annotations: { readOnlyHint: true },
				run: () => list(id, name)
			},
			{
				name: `${name}_get`,
				description: `Get one item from ${where} by its id. ${resource.description}`,
				inputSchema: {
					type: 'object',
					properties: { id: { type: 'string', description: 'The id of the item.' } },
					required: ['id']
				},
				annotations: { readOnlyHint: true },
				run: (args) => get(id, name, String(args.id ?? ''))
			}
		];
		if (resource.post)
			tools.push({
				name: `${name}_post`,
				description: resource.post.description,
				inputSchema: resource.post.schema,
				annotations: { readOnlyHint: false },
				run: (args) => create(id, name, args)
			});
		return tools;
	});
};

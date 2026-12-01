// A posted item: any JSON object.
export interface Item {
	[key: string]: unknown;
}

// The posts each recipient got, and how many posts went to no recipient.
export interface Sent {
	posts: Record<string, Item[]>;
	extra: number;
}

// One answer in result.json: the rule, yes or no, and the points it earned.
export interface Answer {
	rule: string;
	answer: boolean;
	points: number;
	probability?: number;
}

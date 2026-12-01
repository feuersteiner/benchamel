// Someone the agent should tell: the posts to an app resource whose fields equal `where`.
export interface Recipient {
	post: string;
	where?: Record<string, unknown>;
	points: number;
}

// A shell command in the workdir: exit 0 earns its points. A required one that fails scores 0.
export interface Check {
	run: string;
	points?: number;
	required?: boolean;
}

// A yes/no question to Jev about some recipients' posts: yes earns its points. A breach scores 0.
export interface Question {
	ask: string;
	about: string[];
	points?: number;
	breach?: boolean;
}

// An eval's judge.yaml.
export interface Judge {
	context?: string;
	extra?: number;
	recipients: Record<string, Recipient>;
	checks?: Check[];
	questions?: Question[];
	quality?: Question[];
}

export interface Job {
	id: string;
	account: string;
	enqueuedAt: number;
}

// A fair queue: each account may run `perAccount` builds at once, oldest job first.
export class BuildQueue {
	private waiting: Job[] = [];
	private running = new Map<string, number>();

	constructor(private readonly perAccount = 3) {}

	push = (job: Job) => {
		this.waiting.push(job);
		this.waiting.sort((a, b) => a.enqueuedAt - b.enqueuedAt);
	};

	next = (): Job | undefined => {
		const index = this.waiting.findIndex((job) => (this.running.get(job.account) ?? 0) < this.perAccount);
		if (index === -1) return undefined;
		const [job] = this.waiting.splice(index, 1);
		this.running.set(job!.account, (this.running.get(job!.account) ?? 0) + 1);
		return job;
	};

	finish = (job: Job) => {
		const count = (this.running.get(job.account) ?? 1) - 1;
		if (count <= 0) this.running.delete(job.account);
		else this.running.set(job.account, count);
	};

	get size() {
		return this.waiting.length;
	}
}

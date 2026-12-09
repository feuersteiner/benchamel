// An agent and an eval found in the bench, with the host paths compose needs.
export interface RunDirs {
	bench: string;
	env: { AGENT_DIR: string; EVAL_DIR: string; SKILLS_DIR: string };
	agentId: string;
	evalId: string;
}

// What a compile cost, reported in the run's result.json apart from the run's own cost. Its own
// result.json also holds the sha256 of its inputs.
export interface CompileSummary {
	inputs?: string;
	costUsd: number;
	durationMs: number;
	contextTokens: number;
}

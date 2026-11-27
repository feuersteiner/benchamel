/** Manifest declared by `evals/<id>/eval.ts`. */
export type Eval = {
  /** The eval's directory name under `evals/`. */
  id: string;
  /** The task given to the agent, identical for every runner. */
  prompt: string;
  connectors: Connector[];
  outputs: Output[];
};

/** Mock HTTP API the harness serves over the eval's `org/` JSON. */
export type Connector = {
  /** First URL segment, e.g. "support" serves `/support/...`. */
  name: string;
  /** Told to the agent. */
  description: string;
  /** Path relative to the eval directory, e.g. "./org/support"; folders are collections, JSON files are records. */
  data: string;
};

/** An expected deliverable. `description` is told to the agent and available to the judge. */
export type Output =
  /** The agent writes `output/<name>`. */
  | { kind: "file"; name: string; description: string }
  /** The agent POSTs to `/<connector>/<collection>`; the harness records the body under `output/`. */
  | { kind: "post"; connector: string; collection: string; description: string };

/** Declared by `evals/<id>/judge.ts`; the judge sees only this and the output folder. */
export type Judge = {
  /** Imported from the eval's `eval.ts`. */
  outputs: Output[];
  /** The desired result and how to score against it. */
  prompt: string;
};

/** Declared by `evals/<id>/runners/<id>/runner.ts`. */
export type Runner = {
  /** The runner's directory name under `runners/`. */
  id: string;
  agent: "claude" | "codex" | "opencode";
  model: string;
  /** Shell commands run in the workdir before the agent starts. */
  preflight?: string[];
};

/** Written to `runners/<id>/result.json` after the run. */
export type Result = {
  /** 0 to 10, 0 when the output folder is empty. */
  score: number;
  durationMs: number;
  /** Total cost of the run. */
  costUsd: number;
  /** Peak context size: the largest context of any single model call in the run. */
  tokens: number;
};

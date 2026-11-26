# Corrected six-configuration benchmark — stopped

Stopped by user request. 60 invocations; 60 completed first passes; 54 finished executions; 6 interrupted.

| Configuration | Finished | Final score / graded | Paired change / pairs | Reviews passed / error / interrupted |
|---|---:|---:|---:|---:|
| terra | 10/10 | 100 / 10 | 0 / 9 | 0 / 0 / 0 |
| terra-skill | 10/10 | 100 / 10 | 0 / 8 | 0 / 0 / 0 |
| terra-agentests-luna | 7/10 | 100 / 5 | 0 / 5 | 8 / 0 / 2 |
| terra-agentests-jev | 10/10 | 100 / 9 | 0 / 9 | 7 / 3 / 0 |
| terra-agentests-luna-skill | 7/10 | 100 / 6 | 0 / 6 | 7 / 0 / 3 |
| terra-agentests-jev-skill | 10/10 | 100 / 10 | 0 / 10 | 7 / 3 / 0 |

Grading validation errors: 5 initial, 4 final. Provider credit errors: 6. Context overflows: 0.

- Stopped by the user; six invocations are interrupted, not failed quality assessments.
- One replicate per case/arm; comparisons are descriptive.
- All available quality scores are 100. This run demonstrates no measured quality gain; missing scores remain unavailable, never zero.
- Six Jev optimization errors are provider HTTP 402 credit exhaustion, not harness budgets.
- Exact-citation validation errors are retained separately from producer/review status. No external execution restarts or grading retries were performed; native provider retries are retained.
- Case 07 notice assertions expose unresolved action-semantics observability ambiguity; action definitions are absent from review packets. This is not proof of an actual missing notice.
- Gated cost and context totals remain null because full review telemetry is not aggregated.

![Stopped benchmark: 54 finished, six interrupted](verification/corrected-rerun/final-benchmark.png)

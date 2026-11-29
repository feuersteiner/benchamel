#!/bin/sh
# Runs $AGENT with $MODEL on the task headlessly, then writes the conversation to /turns.jsonl.
set -u
task=${TASK:-/task.md}
session=ses_benchamel

case "$AGENT" in
opencode)
	opencode run --standalone --auto --model "$MODEL" --session "$session" "$(cat "$task")"
	status=$?
	opencode session export --standalone "$session" | jq -c '.messages[]' >/turns.jsonl
	;;
*)
	echo "unsupported AGENT: $AGENT" >&2
	exit 1
	;;
esac

exit "$status"

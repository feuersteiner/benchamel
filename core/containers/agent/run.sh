#!/bin/sh
# Runs $AGENT with $MODEL on the task headlessly, then writes the conversation to /turns.jsonl.
set -u
task=${TASK:-/task.md}
session=ses_benchamel

case "$AGENT" in
opencode)
	# The shared background server lists no models until its providers load, so wait for $MODEL.
	tries=0
	until opencode models 2>/dev/null | grep -qxF "$MODEL"; do
		tries=$((tries + 1))
		if [ "$tries" -ge 30 ]; then
			echo "model unavailable: $MODEL (check its provider key)" >&2
			exit 1
		fi
		sleep 1
	done
	opencode run --auto --model "$MODEL" --session "$session" "$(cat "$task")"
	status=$?
	opencode session export "$session" | jq -c '.messages[]' >/turns.jsonl
	;;
*)
	echo "unsupported AGENT: $AGENT" >&2
	exit 1
	;;
esac

exit "$status"

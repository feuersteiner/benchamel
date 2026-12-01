#!/bin/sh
# Runs $AGENT with $MODEL on the task headlessly, then writes the conversation to /turns.jsonl.
set -u
task=${TASK:-/task.md}
session=ses_benchamel

case "$AGENT" in
opencode)
	# Registers each of the company's apps as a remote MCP server in opencode's global config, so
	# the agent finds them as its connectors and nothing in the repo points at them. The judge has
	# no ORG_URL and gets none.
	if [ -n "${ORG_URL:-}" ]; then
		if ! index=$(curl -fsS --retry 10 --retry-connrefused --retry-delay 1 "$ORG_URL/") ||
			! apps=$(printf '%s' "$index" | jq -r '.apps[].id'); then
			echo "the company's apps at $ORG_URL did not answer" >&2
			exit 1
		fi
		for app in $apps; do
			opencode mcp add --global --url "$ORG_URL/$app/mcp" "$app" >/dev/null || exit 1
		done
	fi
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
	# opencode exits without draining a pipe its reader has not kept up with, which cut long
	# exports short, so the export goes to a file first. A failed export leaves no /turns.jsonl.
	if ! opencode session export "$session" >/tmp/session.json ||
		! jq -c '.messages[]' /tmp/session.json >/turns.jsonl; then
		echo "could not export session $session to /turns.jsonl" >&2
		rm -f /turns.jsonl
	fi
	;;
*)
	echo "unsupported AGENT: $AGENT" >&2
	exit 1
	;;
esac

exit "$status"

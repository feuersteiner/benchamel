#!/bin/sh
# Copies the run's private/ in as the repo, without its Git history, then runs the base agent
# with judge.md as its task.
set -e
cp -R /private/. . && rm -rf .git
if [ -f workdir.zip ]; then unzip -q workdir.zip -d workdir && rm workdir.zip; fi

cat - /judge.md >/tmp/task.md <<'EOF'
You are judging another agent's finished run. This folder holds workdir/, the repo as the agent
left it; output/, everything it POSTed to the company's APIs; and turns.jsonl, its conversation.

Score the result, not the process, from 0 to 10 against the criteria below. Extra talk and extra
POSTs lower the score. When you are done, write result.json in this folder as {"score": <0-10>}.

EOF

TASK=/tmp/task.md exec benchamel-run

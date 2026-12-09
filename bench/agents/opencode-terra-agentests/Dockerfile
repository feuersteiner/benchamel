FROM benchamel
ENV AGENT=opencode
ENV MODEL=openai/gpt-6.1-terra

# agentests is installed globally and set up in its own repo outside /workdir, so the eval's repo
# stays as it was. `run` lists files through Git, so the repo needs one.
RUN npm install -g agentests@1.0.1
WORKDIR /opt/agentests
RUN git init -q && agentests init
COPY --from=agent agentests.config.yaml .

# The eval's skills, in opencode's global skills, as for opencode-terra-skill. compile.md compiles
# the suite from them, and real runs have them too.
COPY --from=skills . /root/.config/opencode/skills

# The suite compiled from the eval's skills by compile.md. The compile run gets an empty context
# and writes the suite here; real runs get the compiled suite.
ENV COMPILED=/opt/agentests/.agents/tests
COPY --from=compiled . ${COMPILED}

# The opencode plugin that runs the suite before every post, from opencode's global plugins.
COPY --from=agent agentests.ts /root/.config/opencode/plugins/agentests.ts
WORKDIR /workdir

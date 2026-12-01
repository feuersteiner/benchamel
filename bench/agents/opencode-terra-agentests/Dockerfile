FROM benchamel
ENV AGENT=opencode
ENV MODEL=openai/gpt-6.1-terra

# agentests is installed globally and set up in its own repo outside /workdir, so the eval's repo
# stays as it was. `run` lists files through Git, so the repo needs one.
RUN npm install -g agentests@1.0.1
WORKDIR /opt/agentests
RUN git init -q && agentests init
COPY --from=agent agentests.config.yaml .
COPY --from=agent complex-support-01-policy .agents/tests/complex-support-01-policy

# The opencode plugin that runs the suite before every post, from opencode's global plugins.
COPY --from=agent agentests.ts /root/.config/opencode/plugins/agentests.ts
WORKDIR /workdir

FROM benchamel
ENV AGENT=opencode
ENV MODEL=openai/gpt-6.1-terra

# The eval's skills, in opencode's global skills outside /workdir, so the eval's repo stays as it was.
# An eval without skills gives an empty context.
COPY --from=skills . /root/.config/opencode/skills

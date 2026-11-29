# The image every agent variant starts FROM, tagged `benchamel`.
FROM node:22-bookworm-slim

RUN apt-get update \
	&& apt-get install -y --no-install-recommends ca-certificates curl git jq ripgrep unzip \
	&& rm -rf /var/lib/apt/lists/*

ARG OPENCODE_VERSION=2.0.24
RUN npm install -g @opencode/cli@${OPENCODE_VERSION}

COPY --chmod=755 run.sh /usr/local/bin/benchamel-run

# A variant's build context is the eval's base/: it becomes the repo before the variant's own RUN lines.
WORKDIR /workdir
ONBUILD COPY . .

CMD ["benchamel-run"]

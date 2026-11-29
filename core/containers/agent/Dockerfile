# The image every agent variant starts FROM, tagged `benchamel`.
FROM oven/bun:1.3.4-debian

RUN apt-get update \
	&& apt-get install -y --no-install-recommends ca-certificates curl git jq ripgrep unzip \
	&& rm -rf /var/lib/apt/lists/*

# Node 22 and npm, taken from the official Node image built on the same Debian release.
COPY --from=node:22-trixie-slim /usr/local/bin/node /usr/local/bin/
COPY --from=node:22-trixie-slim /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/npm
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
	&& ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

ARG OPENCODE_VERSION=2.0.24
ARG TYPESCRIPT_VERSION=7.0.2
RUN npm install -g @opencode/cli@${OPENCODE_VERSION} typescript@${TYPESCRIPT_VERSION}

COPY --chmod=755 run.sh /usr/local/bin/benchamel-run

# A variant's build context is the eval's base/: it becomes the repo before the variant's own RUN lines.
WORKDIR /workdir
ONBUILD COPY . .

CMD ["benchamel-run"]

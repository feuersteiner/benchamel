# The judge, an agent like any other: its repo is a run's private/ folder and its task the eval's judge.md.
FROM benchamel
ENV AGENT=opencode

# The base copies this build context in as a repo; the judge's repo comes from private/ instead.
RUN rm -rf /workdir
WORKDIR /judge

COPY --chmod=755 judge.sh /usr/local/bin/benchamel-judge
CMD ["benchamel-judge"]

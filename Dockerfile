# syntax=docker/dockerfile:1
# hadolint ignore=DL3057
FROM oven/bun:1.4.5-alpine@sha256:da816670775f4c2b4e990b6b1847cf5540dcdc721a42033dd331ce7a88ba6a3b AS bun

# hadolint ignore=DL3057
FROM node:26-alpine@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb AS dev
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
RUN apk add --no-cache git \
    && ln -s bun /usr/local/bin/bunx \
    && git config --system safe.directory /app \
    && install -d -o node -g node /app/node_modules /app/site/node_modules
WORKDIR /app
USER node
# The node_modules volume goes stale when the lockfile changes, so every start reinstalls; a no-op install takes milliseconds.
ENTRYPOINT ["sh", "-c", "bun install --frozen-lockfile && exec \"$@\"", "--"]
CMD ["bun", "run", "dev"]

# hadolint ignore=DL3057
FROM node:26-alpine@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb AS site
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app/site
COPY site/package.json site/bun.lock ./
RUN bun install --frozen-lockfile
COPY index.css /app/
COPY site/ ./
RUN bun run build

FROM nginxinc/nginx-unprivileged:1.31-alpine-slim@sha256:a8cb0f33d51fa107c96fd2bd3a71aaf564ec131e9d2bdf8700944f0ed8b170d7 AS runner
LABEL service=hitslop
USER root
RUN apk upgrade --no-cache
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=site /app/site/dist /usr/share/nginx/html
USER 101
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --start-interval=1s --retries=3 \
    CMD ["wget", "-q", "-O", "/dev/null", "-T", "3", "http://127.0.0.1:8080/up"]

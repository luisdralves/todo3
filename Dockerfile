FROM oven/bun:1.4.5 AS base
WORKDIR /app

FROM base AS deps
COPY package.json bun.lockb ./
COPY packages/fe/package.json packages/fe/
COPY packages/be/package.json packages/be/
RUN bun install --frozen-lockfile

FROM base AS backend
RUN mkdir /data && chown bun:bun /data
WORKDIR /app/packages/be
COPY --from=deps /app/node_modules /app/node_modules
COPY packages/be ./
USER bun
CMD ["bun", "run", "start"]

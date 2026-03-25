# syntax=docker/dockerfile:1.7

FROM node:22-bookworm-slim AS base

ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH

RUN corepack enable \
  && apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

FROM base AS deps

COPY package.json nest-cli.json prisma.config.ts tsconfig.json tsconfig.build.json ./
COPY prisma ./prisma

RUN pnpm install --no-frozen-lockfile \
  && pnpm prisma generate

FROM deps AS build

COPY src ./src
COPY observability ./observability

RUN pnpm build

FROM deps AS development

COPY src ./src
COPY observability ./observability
COPY .env.example ./.env.example

EXPOSE 3001

CMD ["pnpm", "start:dev"]

FROM deps AS production-deps

RUN pnpm prune --prod

FROM node:22-bookworm-slim AS runner

ENV NODE_ENV=production
ENV PORT=3001
ENV PNPM_HOME=/pnpm
ENV PATH=$PNPM_HOME:$PATH

RUN corepack enable \
  && apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && useradd --uid 1001 --create-home --shell /bin/bash appuser

WORKDIR /app

COPY --from=production-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/prisma ./prisma

RUN mkdir -p /app/logs \
  && chown -R appuser:appuser /app

USER appuser

EXPOSE 3001

CMD ["node", "dist/main.js"]


ARG NODE_VERSION=22-alpine

# ---------------------------------------------------------------- api build ---
FROM node:${NODE_VERSION} AS api-deps
WORKDIR /app
COPY server/node-server/package.json server/node-server/package-lock.json ./
RUN npm ci --ignore-scripts

FROM api-deps AS api-build
COPY shared /shared
COPY server/node-server /app
RUN npm run build

FROM node:${NODE_VERSION} AS api
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    MIGRATIONS_DIR=/app/db/migrations \
    SEED_DIR=/app/db/seed

RUN apk add --no-cache tini curl
COPY server/node-server/package.json server/node-server/package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

COPY --from=api-build /app/dist ./dist
COPY db/migrations ./db/migrations
COPY db/seed ./db/seed

USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --start-period=10s --retries=3 \
  CMD curl -fsS http://127.0.0.1:3000/health/live || exit 1

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "dist/index.js"]


ARG NODE_VERSION=22-alpine

FROM node:${NODE_VERSION} AS web-build
WORKDIR /app/client
COPY client/package.json client/package-lock.json ./
RUN npm ci --ignore-scripts
COPY shared /app/shared
COPY client ./
ARG API_PROXY_TARGET=http://api:3000
ENV API_PROXY_TARGET=${API_PROXY_TARGET}
RUN npm run build

FROM node:${NODE_VERSION} AS web
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=web-build --chown=node:node /app/client/.next/standalone ./
COPY --from=web-build --chown=node:node /app/client/.next/static ./client/.next/static
COPY --from=web-build --chown=node:node /app/client/public ./client/public
USER node
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "client/server.js"]

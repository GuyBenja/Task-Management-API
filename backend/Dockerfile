# Build from the repository root to use the committed workspace lockfile.
FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
# bcrypt has a native addon; build tooling is available as a fallback.
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY backend/package.json ./backend/
COPY mobile/package.json ./mobile/
RUN npm ci --workspace backend --include-workspace-root=false --omit=dev --no-audit --no-fund

FROM node:22-bookworm-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=dependencies --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node backend/package.json ./backend/
COPY --chown=node:node backend/src ./backend/src
WORKDIR /app/backend
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]

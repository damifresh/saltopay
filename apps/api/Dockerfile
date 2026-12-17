FROM node:20-alpine AS builder
WORKDIR /app
# copy package files
COPY ../../package.json ../../pnpm-lock.yaml .
COPY src ./src
# install pnpm
RUN npm i -g pnpm && pnpm install --frozen-lockfile
# build TypeScript (assumes tsconfig and build script)
RUN pnpm run build || echo 'no build script, skipping'

FROM node:20-alpine AS runtime
WORKDIR /app
COPY --from=builder /app/src ./src
# install only production deps (if any)
RUN npm i -g pnpm && pnpm install --prod --frozen-lockfile || echo 'no prod deps'
EXPOSE 8080
CMD ["node", "src/server.ts"]
# syntax=docker/dockerfile:1
# SaltoPay demo API (deployed on Fly.io, 1 GB / 16 h free box, Singapore region).

# ---------- Builder ----------
FROM node:20-alpine AS builder
RUN apk add --no-cache python3 make g++
WORKDIR /app

# Copy the FULL monorepo (the SDK + circuits are required to run the payroll),
# but only the parts we actually import.
COPY privacy-pools-v2-monorepo ./privacy-pools-v2-monorepo
COPY apps/api                  ./apps/api
COPY recordings                ./recordings

# Build the EVM SDK + mock-ASP + core-sdk (the payroll flow depends on them).
# The full monorepo build is heavy; for the demo we build only the packages
# that the API imports and the demo page.
RUN cd privacy-pools-v2-monorepo && \
    npm install -g pnpm@9 && \
    pnpm install --filter @privacy-pools-v2/core-sdk... \
                --filter @privacy-pools-v2/evm-sdk... \
                --filter @privacy-pools-v2/mock-asp... && \
    pnpm --filter @privacy-pools-v2/core-sdk build && \
    pnpm --filter @privacy-pools-v2/evm-sdk   build && \
    pnpm --filter @privacy-pools-v2/mock-asp  build

# Build the API (single-file Fastify + auditor page)
WORKDIR /app/apps/api
RUN npm init -y && \
    npm install fastify@4 && \
    mkdir -p dist && \
    cp -r src ./src && \
    # The server is dependency-stable; just copy the source for the runtime.
    true

# ---------- Runtime ----------
FROM node:20-alpine AS runner
WORKDIR /app

# Bring in the built monorepo + API + evidence (needed for / and /audit/page).
COPY --from=builder /app/privacy-pools-v2-monorepo ./privacy-pools-v2-monorepo
COPY --from=builder /app/apps/api                  ./apps/api
COPY --from=builder /app/recordings                ./recordings

# Run the API
WORKDIR /app/apps/api
RUN npm install tsx
ENV PORT=8080
EXPOSE 8080
CMD ["npx", "tsx", "src/server.ts"]
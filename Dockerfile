# Stage 1: Verify SSOT sync, verify app-theme-1- prefix, and stage dist/
FROM node:22-alpine AS builder
WORKDIR /build

COPY package.json ./
COPY tokens ./tokens
COPY themes ./themes
COPY data ./data
COPY docs ./docs
COPY skills ./skills
COPY web ./web
COPY scripts ./scripts
COPY AGENTS.md README.md llms.txt manifest.json ./

RUN npm run build && node scripts/verify-sync.mjs

# Stage 2: Serve static theme reference & agent docs over internal HTTPS via Caddy 2
FROM caddy:2-alpine
COPY deploy/Caddyfile.web /etc/caddy/Caddyfile
COPY --from=builder /build/dist /srv/app-theme-1-web
EXPOSE 8443 8080

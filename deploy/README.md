# Deployment Guide (`app-theme.toniclab.ai` on `129.121.103.43`)

All Docker resources use the **`app-theme-1-`** prefix so multiple themes and TonicLab apps co-exist cleanly on the same host.

## Option A: Co-Hosted Behind Existing Front-Door Caddy (`tony@129.121.103.43`, Recommended)

1. Clone and configure `.env`:
   ```bash
   git clone https://github.com/tonylnng/tonic-app-themes.git ~/app-theme-1
   cd ~/app-theme-1
   cp .env.example .env
   chmod 600 .env
   # Edit .env and set a strong REVIEW_PIN
   ```
2. Build and start containers without binding `:80/:443`:
   ```bash
   docker compose -f docker-compose.cohost.yml up -d --build
   ```
3. Verify container health:
   ```bash
   docker exec app-theme-1-web wget -qO- http://127.0.0.1:8080/healthz
   docker exec app-theme-1-api wget -qO- http://127.0.0.1:8081/healthz
   ```
4. Attach `app-theme-1-net` to the existing front-door Caddy container and reload its config using the block in [`Caddyfile.cohost.example`](./Caddyfile.cohost.example).

## Option B: Standalone Server (Ports `80`/`443` Free)

```bash
cp .env.example .env && chmod 600 .env
docker compose up -d --build
```

## Redeploying Updates

```bash
cd ~/app-theme-1 && git pull --ff-only && docker compose -f docker-compose.cohost.yml up -d --build
```

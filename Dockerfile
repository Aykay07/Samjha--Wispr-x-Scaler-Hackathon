# Samjha is a static web app: build it with Node, serve it with nginx.
#   docker compose up   →   http://localhost:8080
# No keys, no .env, no database: everything it needs is in this repo.

# ---- build ----
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
# Install scripts are skipped on purpose: the only one the build could trip on is sharp's
# (an icon tool the build never uses). The native tools Vite needs come as prebuilt packages.
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY . .
# vite build alone (type checks run in CI), so a stray type error can never stop the app starting
RUN npx vite build

# ---- serve ----
FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
# say where to open it, right in the `docker compose up` output
RUN printf '#!/bin/sh\necho ""\necho "  Samjha is running: open http://localhost:${SAMJHA_PORT:-8080} in Chrome and allow the microphone."\necho ""\n' > /docker-entrypoint.d/99-samjha-url.sh \
  && chmod +x /docker-entrypoint.d/99-samjha-url.sh
EXPOSE 80
HEALTHCHECK --interval=5s --timeout=3s --start-period=5s --retries=5 CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1

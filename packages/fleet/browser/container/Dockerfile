# The one image behind the Worker's three classes. Built for linux/amd64 from the package's folder:
#   docker build --platform linux/amd64 -f container/Dockerfile .
# The base is pinned by digest (node:22-bookworm-slim, its linux/amd64 manifest), Chromium by version and hash, and every
# other package by the dated Debian snapshots it comes from; packages.json states the same, and the Worker answers the
# engine's version from it.
FROM node:22-bookworm-slim@sha256:efd0ab5780c2d9ab1f0f869571a00d5edb17793bff4cce4a2792e3eb0ffc7562
# The slim base has no certificate store, so apt could not verify the snapshot's host: Node's own bundled roots, inside
# the pinned base, are written where apt reads its trust.
RUN mkdir -p /etc/ssl/certs \
 && node -e "process.stdout.write(require('tls').rootCertificates.join('\n') + '\n')" > /etc/ssl/certs/ca-certificates.crt \
 && rm -f /etc/apt/sources.list.d/debian.sources \
 && echo "deb [check-valid-until=no] https://snapshot.debian.org/archive/debian/20261006T000000Z bookworm main" > /etc/apt/sources.list.d/snapshot.list \
 && echo "deb [check-valid-until=no] https://snapshot.debian.org/archive/debian-security/20261006T000000Z bookworm-security main" >> /etc/apt/sources.list.d/snapshot.list \
 && apt-get update \
 && apt-get install -y --no-install-recommends \
      libasound2 libatk-bridge2.0-0 libatk1.0-0 libatspi2.0-0 libcairo2 libcups2 libdbus-1-3 libexpat1 libgbm1 \
      libglib2.0-0 libnspr4 libnss3 libpango-1.0-0 libudev1 libx11-6 libxcb1 libxcomposite1 libxdamage1 libxext6 \
      libxfixes3 libxkbcommon0 libxrandr2 unzip \
      fonts-liberation2 fonts-dejavu-core fonts-noto-core fonts-noto-cjk fonts-noto-color-emoji \
 && rm -rf /var/lib/apt/lists/*
# The user the engine runs as, who owns nothing here. The program itself stays root, whose memory that user cannot read.
RUN useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin engine
WORKDIR /app
COPY container/packages.json container/fetch-engine.mts container/
RUN node container/fetch-engine.mts /tmp/engine.zip \
 && unzip -q /tmp/engine.zip -d /tmp/engine \
 && mv /tmp/engine/chrome-linux64 /opt/chromium \
 && rm -rf /tmp/engine /tmp/engine.zip /opt/chromium/WidevineCdm \
 && chmod -R a+rX /opt/chromium
ENV NODE_ENV=production
# Node runs these as they are: it strips their types.
COPY src/agree.ts src/codec.ts src/limits.ts src/line.ts src/sealing.ts src/view.ts src/view-host.ts src/wire.ts src/
COPY container/*.mts container/
EXPOSE 8080
CMD ["node", "/app/container/main.mts"]

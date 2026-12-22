# The image behind the Worker's `ArchiveReader` class. Built for linux/amd64 from the folder `packages/`, since the reader
# in it is the main program's own (`found/formats-container`) and not a copy:
#   docker build --platform linux/amd64 --build-arg BUILD=<version> -f packages/fleet/archive-worker/container/Dockerfile packages
# The base is pinned by digest (node:22-bookworm-slim, its linux/amd64 manifest). Nothing is installed in it.
FROM node:22-bookworm-slim@sha256:efd0ab5780c2d9ab1f0f869571a00d5edb17793bff4cce4a2792e3eb0ffc7562
WORKDIR /app
COPY found/runtime-limits/package.json found/runtime-limits/contract.ts found/runtime-limits/
COPY found/runtime-limits/src found/runtime-limits/src
COPY found/formats-container/package.json found/formats-container/contract.ts found/formats-container/
COPY found/formats-container/src found/formats-container/src
COPY fleet/archive-worker/package.json fleet/archive-worker/
COPY fleet/archive-worker/src/wire.ts fleet/archive-worker/src/
COPY fleet/archive-worker/container/reader.ts fleet/archive-worker/container/reading.ts fleet/archive-worker/container/
# Node finds each package by its name, and runs it as it is, stripping its types: it does so only for a file whose real
# place is outside node_modules, so the names are links.
RUN mkdir -p node_modules/@civicsmith && ln -s ../../found/runtime-limits node_modules/@civicsmith/found-runtime-limits && ln -s ../../found/formats-container node_modules/@civicsmith/found-formats-container
ARG BUILD=
ENV NODE_ENV=production PORT=8080 BUILD=$BUILD
USER node
EXPOSE 8080
CMD ["node", "fleet/archive-worker/container/reader.ts"]

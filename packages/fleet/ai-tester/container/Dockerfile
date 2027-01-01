# The image behind the Worker's `AiTest` class. Built for linux/amd64 from the folder `packages/`, since the gate in it is
# the one everything else scores by (`found/ai-gate`) and not a copy:
#   docker build --platform linux/amd64 --build-arg BUILD=<version> -f packages/fleet/ai-tester/container/Dockerfile packages
# The base is pinned by digest (node:22-bookworm-slim, its linux/amd64 manifest). Nothing is installed in it.
FROM node:22-bookworm-slim@sha256:efd0ab5780c2d9ab1f0f869571a00d5edb17793bff4cce4a2792e3eb0ffc7562
WORKDIR /app
COPY found/ai-gate/package.json found/ai-gate/contract.ts found/ai-gate/
COPY found/ai-gate/src found/ai-gate/src
COPY found/ai-exchange/package.json found/ai-exchange/contract.ts found/ai-exchange/
COPY found/ai-exchange/src found/ai-exchange/src
COPY found/ai-jobs/package.json found/ai-jobs/contract.ts found/ai-jobs/
COPY found/ai-jobs/src found/ai-jobs/src
COPY found/civil-time/package.json found/civil-time/contract.ts found/civil-time/
COPY found/civil-time/src found/civil-time/src
COPY found/calc/package.json found/calc/contract.ts found/calc/
COPY found/calc/src found/calc/src
COPY found/jurisdictions/package.json found/jurisdictions/contract.ts found/jurisdictions/
COPY found/jurisdictions/src found/jurisdictions/src
COPY fleet/provider-programs/package.json fleet/provider-programs/contract.ts fleet/provider-programs/
COPY fleet/provider-programs/src fleet/provider-programs/src
COPY fleet/agent/package.json fleet/agent/contract.ts fleet/agent/
COPY fleet/agent/src fleet/agent/src
COPY fleet/ai-tester/package.json fleet/ai-tester/
COPY fleet/ai-tester/src/adapters.ts fleet/ai-tester/src/asked.ts fleet/ai-tester/src/wire.ts fleet/ai-tester/src/
COPY fleet/ai-tester/container fleet/ai-tester/container
# Node finds each package by its name, and runs it as it is, stripping its types: it does so only for a file whose real
# place is outside node_modules, so the names are links.
RUN mkdir -p node_modules/@civicsmith && for name in ai-gate ai-exchange ai-jobs civil-time calc jurisdictions; do ln -s ../../found/$name node_modules/@civicsmith/found-$name; done && for name in agent provider-programs; do ln -s ../../fleet/$name node_modules/@civicsmith/fleet-$name; done
ARG BUILD=
# The platform ends the container's TLS at the Worker, under an authority of its own that it puts here.
ENV NODE_ENV=production PORT=8080 BUILD=$BUILD NODE_EXTRA_CA_CERTS=/etc/cloudflare/certs/cloudflare-containers-ca.crt
USER node
EXPOSE 8080
CMD ["node", "fleet/ai-tester/container/tester.ts"]

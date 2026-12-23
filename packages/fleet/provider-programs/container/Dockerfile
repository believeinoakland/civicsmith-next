# One image for each program: the program host, and one provider's program as its provider publishes it. The keyholder's
# object `programContainerClass` (`workerConfiguration` of `fleet/keyholder`) starts it. Built for linux/amd64 from the
# package's folder, with the target its row in `src/programs.ts` names as its source:
#   docker build --platform linux/amd64 -f container/Dockerfile --target npm --build-arg PROGRAM=copilot .
#   docker build --platform linux/amd64 -f container/Dockerfile --target pypi --build-arg PROGRAM=vibe .
#   docker build --platform linux/amd64 -f container/Dockerfile --target image .
#   docker build --platform linux/amd64 -f container/Dockerfile --target supplied --build-arg PROGRAM=muse \
#     --build-context program=<a folder with the provider's own file, under the command's name> .
# A program whose package asks for a later Node than 22 is given it by `--build-arg NODE=node24`: DeepSeek Harness and
# Kimi Code are. Its lockfile says so (`engines`); on the other it states no version, and its container is not used.
# Bases are pinned by digest (each its linux/amd64 manifest) and packages by the hashes in `locks/`. A package's install
# scripts are not run.
ARG NODE=node22
FROM node:22-bookworm-slim@sha256:3f85f6ebae3420802287ac84c5d8f12390b5b594d1348c23940151ea59a2e3e6 AS node22
FROM node:24-bookworm-slim@sha256:1e2a191da7ef812346099744c3eabe9206ad21fdde53e9c2f5d2eaa76aeb60e0 AS node24

# Debian's `curl` with the libraries it needs. It carries a sign-in's files to the keyholder and back, so that nothing
# here opens them.
FROM buildpack-deps:bookworm-curl@sha256:b1d39bf198981718c83dfda02769a2c6797a98179373bf66f1483602551ae201 AS curl
RUN mkdir /carried && cp --parents -L /usr/bin/curl $(ldd /usr/bin/curl | grep -o '/lib/[^ ]*/lib[^ ]*' | sed 's#^/lib/#/usr/lib/#') /carried

FROM ${NODE} AS host
COPY --from=curl /carried/usr /usr
# The user programs run as, who owns nothing else here; and a command that takes a page to open and opens none, since
# some programs fail without one. It writes the page's address in the program's working folder, for one that states it
# nowhere else.
RUN useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin program \
 && install -d -m 0711 /home/program \
 && install -d /opt/program/bin \
 && printf '#!/bin/sh\nprintf "%%s\\n" "$1" > "$HOME/work/opened"\nexit 0\n' > /usr/local/bin/xdg-open && chmod 0755 /usr/local/bin/xdg-open
WORKDIR /app
COPY src/programs.ts src/wire.ts src/
COPY container/*.mts container/
COPY container/programs container/programs
EXPOSE 8080
# Node runs these as they are: it strips their types.
CMD ["node", "/app/container/main.mts"]

FROM host AS npm
ARG PROGRAM
ENV PROGRAM=$PROGRAM
COPY container/locks/$PROGRAM /opt/program/app
COPY container/link-npm.mts /opt/program/app/
RUN cd /opt/program/app && npm ci --ignore-scripts --no-audit --no-fund && rm -rf /root/.npm && node link-npm.mts

FROM python:3.12-slim-bookworm@sha256:139b4d7d7a59d354cc889099e972f4b3e1652b71ee03209024e74c76660d8ac7 AS python
ARG PROGRAM
COPY container/locks/$PROGRAM/requirements.txt /tmp/requirements.txt
RUN python -m venv /opt/program && /opt/program/bin/pip install --no-cache-dir --require-hashes --only-binary :all: -r /tmp/requirements.txt

FROM host AS pypi
ARG PROGRAM
ENV PROGRAM=$PROGRAM
COPY --from=python /usr/local/bin/python3.12 /usr/local/bin/python3.12
COPY --from=python /usr/local/lib/python3.12 /usr/local/lib/python3.12
COPY --from=python /usr/local/lib/libpython3.12.so.1.0 /usr/local/lib/
COPY --from=python /usr/lib/x86_64-linux-gnu /usr/lib/x86_64-linux-gnu
COPY --from=python /opt/program /opt/program
RUN ldconfig && for name in python python3; do ln -sf /usr/local/bin/python3.12 /usr/local/bin/$name; done

FROM ollama/ollama:0.40.25@sha256:151985a4d3005beb98698707ed1b55f71b891cf339c8af3e8917e63e52694931 AS ollama

FROM host AS image
ENV PROGRAM=ollama
# The program alone, without the libraries that run models on the machine: it runs none here.
COPY --from=ollama /bin/ollama /opt/program/bin/ollama

FROM host AS supplied
ARG PROGRAM
ENV PROGRAM=$PROGRAM
COPY --from=program --chmod=0755 . /opt/program/bin/

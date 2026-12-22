// The Worker's entry. The main program reaches its default export through a service binding, and it hosts the two
// container classes, each asleep when idle. Neither container has internet access, but for the one instance that runs
// ClamAV's updater; the Worker hands them every byte they work on. No other file imports this one.

import { Container, ContainerProxy } from "@cloudflare/containers";
import type { ContainerFetch, Deps, Tunnel, Wire } from "./deps.ts";
import { handle } from "./handler.ts";
import { mirrorTick } from "./mirror.ts";
import { catalog } from "./tools/catalog.ts";

// The platform finds it by name beside the classes that need it.
export { ContainerProxy };

/** What the scanner is deployed with. */
export interface Env {
  /** The team's file store for captured bytes. */
  readonly CAPTURES?: R2Bucket;
  readonly SCANNER?: DurableObjectNamespace;
  readonly RENDERER?: DurableObjectNamespace;
  /** The private connection to the organization's own network, only when a team has a tool there. */
  readonly SECURITY_VPC?: Tunnel;
  /** The build, as it was installed. */
  readonly VERSION?: string;
}

const PORT = 8080;

/** Set on each request to the updater's instance, which alone is started with internet access. */
const UPDATER = "x-signature-updater";

// canon:8rneb5 — The scanner reads a duplicate of the stored bytes and never changes a capture
/** The ClamAV image: the instance that scans, with no internet access, and the one that runs the updater, with it. */
export class FileScanner extends Container<Env> {
  override defaultPort = PORT;
  override sleepAfter = "10m";
  override enableInternet = false;
  override async fetch(request: Request): Promise<Response> {
    this.enableInternet = request.headers.get(UPDATER) === "1";
    return this.containerFetch(request, PORT);
  }
}

// canon:8rneb5 — The scanner reads a duplicate of the stored bytes and never changes a capture
/** The safe-view image, with no internet access. */
export class SafeViewRenderer extends Container<Env> {
  override defaultPort = PORT;
  override sleepAfter = "5m";
  override enableInternet = false;
}

/** The one instance of a class under `name`. */
function instance(
  classes: DurableObjectNamespace | undefined,
  name: string,
  headers: Record<string, string> = {},
): ContainerFetch {
  return async (path, init = { method: "GET" }) => {
    if (classes === undefined) throw new Error("no such container is bound");
    const { method, body } = init;
    const request = new Request(`http://container${path}`, {
      method,
      headers,
      ...(body === undefined ? {} : { body }),
    });
    return classes.get(classes.idFromName(name)).fetch(request);
  };
}

const depsOf = (env: Env, ctx: ExecutionContext): Deps => ({
  catalog,
  store: env.CAPTURES ?? null,
  scanner: instance(env.SCANNER, "scanner"),
  updater: instance(env.SCANNER, "signature-updater", { [UPDATER]: "1" }),
  renderer: instance(env.RENDERER, "renderer"),
  fetch: (request) => fetch(request),
  async connect(address, options) {
    const { connect } = await import("cloudflare:sockets");
    return connect(address, { ...options, allowHalfOpen: false }) as Wire;
  },
  tunnel: env.SECURITY_VPC ?? null,
  now: () => Date.now(),
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  limit: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  id: () => crypto.randomUUID(),
  build: env.VERSION || null,
  later: (work) => ctx.waitUntil(work),
});

export default {
  fetch: (request, env, ctx) => handle(depsOf(env, ctx), request),
  scheduled(_event, env, ctx) {
    ctx.waitUntil(mirrorTick(depsOf(env, ctx)));
  },
} satisfies ExportedHandler<Env>;

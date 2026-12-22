// The scanner's own side of the wire: each path of `wire.ts` to what answers it.

import renderer from "../container/packages-renderer.json" with { type: "json" };
import scanner from "../container/packages-scanner.json" with { type: "json" };
import type { RouteUnknown, ScannerVersion } from "../contract.ts";
import type { Deps } from "./deps.ts";
import { scannerLimits } from "./limits.ts";
import { mirrorState, startMirror } from "./mirror.ts";
import { safeView } from "./safe-view.ts";
import { scan } from "./scan.ts";
import { storeRefusal } from "./store.ts";
import { catalog } from "./tools/catalog.ts";
import { listStates } from "./tools/reputation.ts";
import {
  checkAddress,
  forwardCounts,
  rebuild,
  refreshList,
  sandboxResult,
  scanWith,
  submitToSandbox,
  testTool,
} from "./tools/routes.ts";
import { isFields, PARTICULARS, PATHS, withParticulars } from "./wire.ts";

/** The version of a package an image is built with, as its own statement pins it. */
function pinned(
  image: { readonly packages: readonly { readonly name: string; readonly version: string }[] },
  name: string,
): string {
  const found = image.packages.find((p) => p.name === name);
  if (found === undefined) throw new Error(`the image states no ${name}`);
  return found.version;
}

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
async function version(deps: Deps): Promise<ScannerVersion> {
  return {
    ok: true,
    worker: "file-scanner",
    build: deps.build,
    clamav: pinned(scanner, "clamav"),
    libreoffice: pinned(renderer, "libreoffice-core"),
    poppler: pinned(renderer, "poppler-utils"),
    signatures: await mirrorState(deps.store),
    lists: await listStates(deps.store),
    catalogReadOn: catalog.readOn,
    offered: catalog.offered.map((t) => t.tool),
    refused: catalog.refused.map((t) => t.tool),
    held: catalog.held.map((t) => t.tool),
    limits: scannerLimits,
  };
}

type Route = (deps: Deps, asked: Readonly<Record<string, unknown>>) => Promise<object>;

const GETS: Readonly<Record<string, Route>> = {
  [PATHS.version]: version,
  [PATHS.tools]: async () => catalog,
};

const POSTS: Readonly<Record<string, Route>> = {
  [PATHS.scan]: (deps, asked) => scan(deps, asked.targets),
  [PATHS.mirror]: startMirror,
  [PATHS.safeView]: async (deps, asked) => {
    const view = await safeView(deps, asked);
    if (!view.ok) return view;
    const { pdf, ...particulars } = view;
    return file(pdf, "application/pdf", particulars);
  },
  [PATHS.toolScan]: scanWith,
  [PATHS.sandbox]: submitToSandbox,
  [PATHS.sandboxResult]: sandboxResult,
  [PATHS.rebuild]: async (deps, asked) => {
    const rebuilt = await rebuild(deps, asked);
    if (!rebuilt.ok) return rebuilt;
    const { bytes, ...particulars } = rebuilt;
    return file(bytes, rebuilt.contentType, particulars);
  },
  [PATHS.address]: checkAddress,
  [PATHS.list]: refreshList,
  [PATHS.counts]: forwardCounts,
  [PATHS.test]: testTool,
};

function file(bytes: ReadableStream<Uint8Array>, type: string, particulars: object): Response {
  const { body, length } = withParticulars(particulars, bytes);
  return new Response(body, { headers: { "content-type": type, [PARTICULARS]: String(length) } });
}

const json = (body: object, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

export async function handle(deps: Deps, request: Request): Promise<Response> {
  const { pathname } = new URL(request.url);
  const routes = request.method === "GET" ? GETS : request.method === "POST" ? POSTS : {};
  const route = Object.hasOwn(routes, pathname) ? routes[pathname] : undefined;
  if (route === undefined) {
    // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
    const unknown: RouteUnknown = { ok: false, code: "route-unknown", build: deps.build };
    return json(unknown, 404);
  }
  const asked: unknown = request.method === "POST" ? await request.json().catch(() => null) : null;
  let answer: object;
  try {
    answer = await route(deps, isFields(asked) ? asked : {});
  } catch (e) {
    const refusal = storeRefusal(e);
    if (refusal === null) throw e;
    answer = refusal;
  }
  return answer instanceof Response ? answer : json(answer);
}

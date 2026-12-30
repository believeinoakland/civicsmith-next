// An account in which images are made: its registry, and the maker's Worker as it answers whoever has its key. What the
// maker's container does is told by the test.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { InstallerReach } from "../contract.ts";
import type { Asked, Told } from "../maker/wire.ts";
import type { Release } from "../src/check/there.ts";
import { MAKER } from "../src/cloudflare/names.ts";
import { MAKER_PROGRAM, MAKER_WORKER } from "../src/images/helper.ts";
import { isFields } from "../src/read.ts";
import { gives } from "./answers.ts";
import { MORE } from "./putting.ts";
import { released } from "./release.ts";
import { HARBOR, there, world } from "./world.ts";

/** The leave that this registry takes. */
export const LEAVE = "leave-for-some-minutes";

const DOCKERFILE = `FROM node:22@sha256:${"a".repeat(64)}\nCOPY src/a.ts /app/\nCMD ["node", "/app/a.ts"]\n`;

/** The release of the installer's tests, with what its browser's image is made from; `text` is a file of that. */
export function releaseWith(text = "let a;", dockerfile = DOCKERFILE): Release {
  const release = released("1.3.0", undefined, MORE);
  const { browser } = release.programs;
  const written = new Map([
    ["images/container/Dockerfile", dockerfile],
    ["images/src/a.ts", text],
    ["images/src/unused.ts", `// ${text}`],
  ]);
  const files = [...written].map(([path, its]) => ({
    ...({ program: "browser", path, kind: "image_source", sha256: digestLike(its), bytes: its.length } as const),
  }));
  return {
    ...release,
    programs: { ...release.programs, browser: { ...browser, files } },
    read: async (file) => {
      const its = file.program === "browser" ? written.get(file.path) : undefined;
      return its === undefined ? release.read(file) : { ok: true, value: new TextEncoder().encode(its) };
    },
  };
}
const digestLike = (text: string) => sha256(new TextEncoder().encode(text));

export function makingWorld() {
  const cloud = world();
  const account = cloud.account(HARBOR, "Harbor Watch");
  /** The registry's images: each manifest by its name and tag. */
  const images = new Map<string, string>();
  const state = { told: { is: "idle" } as Told, isReached: true, ready: "ready", collected: 0 };
  const asked: Asked[] = [];

  function registry(request: Request, { pathname, search }: URL): Response {
    if (request.headers.get("authorization") !== `Basic ${btoa(`v1:${LEAVE}`)}`)
      return new Response(null, { status: 401 });
    if (pathname === "/v2/gc/layers") {
      state.collected += 1;
      return new Response(null);
    }
    if (pathname === "/v2/_catalog") {
      const all = [...images.keys()].map((one) => one.split(":") as [string, string]);
      // A page for each image, as a long list comes.
      const at = Number(new URLSearchParams(search).get("last") ?? 0);
      const [name, tag] = all[at] ?? [];
      const link = at + 1 < all.length ? { link: `</v2/_catalog?tags=true&last=${at + 1}>; rel="next"` } : undefined;
      const repositories = name === undefined ? {} : { [`${HARBOR}/${name}`]: [tag] };
      return Response.json({ repositories }, link === undefined ? {} : { headers: link });
    }
    const [, name, tag] = new RegExp(`^/v2/${HARBOR}/([\\w-]+)/manifests/([\\w-]+)$`).exec(pathname) ?? [];
    const manifest = images.get(`${name}:${tag}`);
    if (manifest === undefined) return new Response(null, { status: 404 });
    if (request.method === "DELETE") images.delete(`${name}:${tag}`);
    return new Response(manifest);
  }

  cloud.answers(`https://${MAKER}.port.workers.dev/`, async (request) => {
    const worker = account.workers.get(MAKER);
    const key = worker?.secrets?.["KEY"];
    if (!state.isReached || worker?.isOpen !== true || request.headers.get("authorization") !== `Bearer ${key}`)
      return new Response(null, { status: 404 });
    asked.push((await request.json()) as Asked);
    return Response.json(state.told);
  });

  /** The last question outside Cloudflare's management: whoever asked it lets go of it once it is answered. */
  let open: Request | null = null;

  const reach: InstallerReach = {
    ...cloud.reach,
    // Every question here gets its answer, so the time that one is given never runs out, however slow the machine is.
    wait: async (ms) => {
      const signal = open?.signal;
      if (signal === undefined || signal.aborted) return cloud.reach.wait(ms);
      await new Promise((resolve) => signal.addEventListener("abort", resolve, { once: true }));
    },
    fetch: async (request) => {
      const url = new URL(request.url);
      if (url.host !== "api.cloudflare.com") open = request;
      if (url.host === "registry.cloudflare.com") return registry(request, url);
      if (url.pathname.endsWith("/containers/registries/registry.cloudflare.com/credentials")) {
        const body: unknown = await request.json();
        assert.ok(isFields(body) && body["expiration_minutes"] === 15);
        return gives({ username: "v1", password: LEAVE });
      }
      if (url.pathname.endsWith("/containers/image-preparations")) return gives({ status: state.ready });
      return cloud.reach.fetch(request);
    },
  };
  /** The maker's two programs, as the installer carries them. */
  const programs = new Map<string, string>([
    [MAKER_WORKER, "// the maker's Worker"],
    [MAKER_PROGRAM, "// the container's program"],
  ]);
  const read = async (place: string) => new TextEncoder().encode(there(programs.get(place)));
  return { cloud, account, images, state, asked, reach, read };
}

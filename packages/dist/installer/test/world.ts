// Cloudflare as these tests need it, kept in memory: a sign-in that gives a permission, accounts with their Workers, and
// the addresses those are reached at. No request leaves the test, and no wait takes time.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { InstallerReach } from "../contract.ts";
import { Permission } from "../src/cloudflare/call.ts";
import { type Marks, tagsOf } from "../src/cloudflare/names.ts";
import { isFields, textIn } from "../src/read.ts";

export const BUILD = { client: "the-installer-of-these-tests", address: "https://install.example.org" };
export const [HARBOR, RIVER] = ["1".repeat(32), "2".repeat(32)] as const;
/** The permission that the stand-in gives. Nothing but its own cookie and header may ever hold it. */
export const TOKEN = "a-permission~of.these-tests/0123456789";

/** A value that must be there. */
export function there<T>(value: T | null | undefined): T {
  assert.ok(value !== null && value !== undefined, "it is not there");
  return value;
}

/** The permission as a request would bring it, with everything granted. */
export const permitted = (): Permission =>
  there(Permission.ofCookie(`account.programs.files.containers.gateways.logs~${encodeURIComponent(TOKEN)}`));

/** Cloudflare's two forms of an answer. */
export const gives = (result: JsonValue, info: JsonValue = null): Response =>
  Response.json({ success: true, errors: [], result, result_info: info });
export const refuses = (
  status: number,
  code: number,
  message: string,
  headers: Record<string, string> = {},
): Response => Response.json({ success: false, errors: [{ code, message }], result: null }, { status, headers });

type Worker = {
  readonly tags: readonly string[];
  readonly bindings: readonly JsonValue[];
  readonly isOpen: boolean;
  readonly schedules: readonly string[];
};
/** What an account has beside its Workers. A test changes it as it likes. */
type Holds = {
  /** Whether it is on the paid plan, and whether its storage of files is on. */
  isPaid: boolean;
  hasFiles: boolean;
  /** Its name in addresses. */
  address: string | null;
  readonly stores: string[];
  readonly gateways: string[];
  /** The classes of objects, each `[id, Worker, class]`, and the containers, each `[name, id of the class]`. */
  readonly spaces: (readonly [string, string, string])[];
  readonly containers: (readonly [string, string])[];
};
type Account = { readonly name: string; readonly workers: Map<string, Worker> | "hidden"; readonly holds: Holds };

/** What a Worker is put up with, as far as anything here asks. */
const metadataOf = async (request: Request): Promise<Readonly<Record<string, unknown>>> => {
  const part = (await request.formData()).get("metadata");
  assert.ok(part instanceof Blob);
  const metadata: unknown = JSON.parse(await part.text());
  assert.ok(isFields(metadata));
  return metadata;
};

export function world() {
  let now = Date.UTC(2026, 11, 30, 9, 30);
  let drawn = 0;
  const accounts = new Map<string, Account>();
  const pages = new Map<string, () => Response | Promise<Response>>();
  const images = new Set<string>();
  const faults: (() => Response)[] = [];
  const asked: Request[] = [];
  const waited: number[] = [];
  const signIn = { codes: new Map<string, { digest: string; scope: string }>(), token: TOKEN, revoked: [] as string[] };

  /** What Cloudflare's management interface answers. */
  async function managed(request: Request, { pathname, searchParams }: URL): Promise<Response> {
    const bearer = request.headers.get("authorization");
    if (bearer !== `Bearer ${TOKEN}` || signIn.revoked.includes(TOKEN))
      return refuses(401, 10000, "Authentication error");
    if (pathname === "/client/v4/accounts") {
      const [page, size] = [Number(searchParams.get("page")), Number(searchParams.get("per_page"))];
      const all = [...accounts].map(([id, { name }]) => ({ id, name }));
      return gives(all.slice((page - 1) * size, page * size), { page, total_pages: Math.ceil(all.length / size) });
    }
    const [, id = "", rest = ""] = /^\/client\/v4\/accounts\/(\w+)\/(.+)$/.exec(pathname) ?? [];
    const account = accounts.get(id);
    if (account === undefined || account.workers === "hidden")
      return refuses(403, 10000, "Not allowed for this account");
    return rest.startsWith("workers/scripts")
      ? script(request, rest, account.workers, account.holds)
      : other(request, rest, account.holds, searchParams);
  }

  /** What it answers of an account's Workers. */
  async function script(request: Request, rest: string, workers: Map<string, Worker>, { isPaid }: Holds) {
    const [, name, of] = /^workers\/scripts(?:\/([\w-]+)(?:\/(\w+))?)?$/.exec(rest) ?? [];
    if (name === undefined)
      return gives(
        [...workers].map(([id, { tags, schedules }]) => ({
          ...{ id, tags: [...tags], handlers: schedules.length > 0 ? ["fetch", "scheduled"] : ["fetch"] },
        })),
      );
    if (request.method === "PUT") {
      const { bindings, tags, limits } = await metadataOf(request);
      if (limits !== undefined && !isPaid)
        return refuses(400, 100328, "CPU limits are not supported for the Free plan.");
      const told = Array.isArray(bindings) ? bindings : [];
      const tagged = (Array.isArray(tags) ? tags : []).filter((tag) => typeof tag === "string");
      workers.set(name, { tags: tagged, bindings: told, isOpen: false, schedules: [] });
      return gives({ id: name });
    }
    const worker = workers.get(name);
    if (worker === undefined) return refuses(404, 10007, "This Worker does not exist on your account.");
    if (request.method === "DELETE") {
      workers.delete(name);
      return gives(null);
    }
    if (of === "schedules") return gives({ schedules: worker.schedules.map((cron) => ({ cron })) });
    return gives(of === "settings" ? { bindings: [...worker.bindings] } : { enabled: worker.isOpen });
  }

  /** What it answers of all else in an account. */
  async function other(request: Request, rest: string, holds: Holds, asks: URLSearchParams): Promise<Response> {
    const { stores, gateways, spaces, containers } = holds;
    if (rest === "r2/buckets") {
      if (!holds.hasFiles) return refuses(403, 10042, "Please enable R2 through the Cloudflare Dashboard.");
      const part = there(asks.get("name_contains"));
      return gives({ buckets: stores.filter((name) => name.includes(part)).map((name) => ({ name })) });
    }
    if (rest === "containers/applications") {
      if (!holds.isPaid) return refuses(401, 1000, "Unauthorized: You do not have access to Cloudflare Containers.");
      return gives(containers.map(([name, id]) => ({ id: name, name, durable_objects: { namespace_id: id } })));
    }
    /** These come in pages, and Cloudflare says how many things there are and not how many pages. */
    const paged = (all: readonly JsonValue[]): Response => {
      const [page, size] = [Number(asks.get("page")), Number(asks.get("per_page"))];
      return gives(all.slice((page - 1) * size, page * size), { page, per_page: size, total_count: all.length });
    };
    if (rest === "ai-gateway/gateways") return paged(gateways.map((id) => ({ id })));
    if (rest === "workers/durable_objects/namespaces")
      return paged(spaces.map(([id, script, of]) => ({ id, script, class: of })));
    assert.equal(rest, "workers/subdomain");
    if (request.method === "PUT") {
      const asked: unknown = await request.json();
      const name = there(isFields(asked) ? textIn(asked["subdomain"]) : null);
      if (name === "taken") return refuses(403, 10031, "Subdomain 'taken' is unavailable. Please try a different one.");
      holds.address = name;
    }
    if (holds.address === null) return refuses(404, 10007, "You do not have a workers.dev subdomain.");
    return gives({ subdomain: holds.address });
  }

  /** What the public registry answers, which has the images named. */
  function registry(request: Request, { hostname, pathname }: URL): Response {
    assert.ok(!(request.headers.get("authorization") ?? "").includes(TOKEN));
    if (hostname === "auth.docker.io") return Response.json({ token: "anybody's" });
    const [, repository = ""] = /^\/v2\/(.+)\/manifests\//.exec(pathname) ?? [];
    return new Response(null, { status: images.has(repository) ? 200 : 404 });
  }

  /** What Cloudflare's sign-in answers the installer. */
  async function signedIn(request: Request, { pathname }: URL): Promise<Response> {
    const form = new URLSearchParams(await request.text());
    assert.equal(form.get("client_id"), BUILD.client);
    if (pathname === "/oauth2/revoke") {
      signIn.revoked.push(form.get("token") ?? "");
      return new Response(null, { status: 200 });
    }
    assert.equal(pathname, "/oauth2/token");
    const code = form.get("code") ?? "";
    const kept = signIn.codes.get(code);
    signIn.codes.delete(code);
    const digest = createHash("sha256")
      .update(form.get("code_verifier") ?? "")
      .digest("base64url");
    const isRight = kept?.digest === digest && form.get("redirect_uri") === `${BUILD.address}/callback`;
    if (!isRight) return Response.json({ error: "invalid_grant" }, { status: 400 });
    return Response.json({ access_token: signIn.token, token_type: "bearer", expires_in: 3600, scope: kept.scope });
  }

  const reach: InstallerReach = {
    now: () => now,
    // Drawn anew each time, as chance would.
    random: (bytes) => new Uint8Array(bytes).fill((drawn += 1)),
    wait: async (ms) => {
      waited.push(ms);
      now += ms;
      // Whatever has an answer gives it before the wait is over.
      await new Promise((resolve) => setImmediate(resolve));
      await new Promise((resolve) => setImmediate(resolve));
    },
    fetch: async (request) => {
      asked.push(request.clone());
      const url = new URL(request.url);
      const fault = faults.shift();
      if (fault !== undefined) return fault();
      if (url.origin === "https://api.cloudflare.com") return managed(request, url);
      if (url.origin === "https://dash.cloudflare.com") return signedIn(request, url);
      if (url.hostname.endsWith(".docker.io")) return registry(request, url);
      const page = pages.get(request.url);
      if (page === undefined) throw new TypeError("nobody answers there");
      return page();
    },
  };

  return {
    reach,
    accounts,
    asked,
    waited,
    /** What is answered to the next requests, in turn, in place of what would be. */
    faults,
    signIn,
    /** The images that the public registry has, by their places in it. */
    images,
    passes: (ms: number) => {
      now += ms;
    },
    /** An account that is ready for a copy, and empty but for what is put into it; `hidden` where this permission may not
     *  look into it. */
    account(id: string, name: string, hidden?: "hidden") {
      const workers = new Map<string, Worker>();
      const holds: Holds = {
        ...{ isPaid: true, hasFiles: true, address: "port" },
        ...{ stores: [], gateways: [], spaces: [], containers: [] },
      };
      accounts.set(id, { name, workers: hidden ?? workers, holds });
      return {
        workers,
        holds,
        /** Puts a Worker there: what it says of itself, and what it is told in plain text. */
        put(name: string, marks: Partial<Marks> | null, told: Readonly<Record<string, string>> = {}, isOpen = true) {
          const of = { copy: name, part: "main" as const, release: "1.2.3", finished: null, ...marks };
          const bindings = Object.entries(told).map(([name, text]) => ({ type: "plain_text", name, text }));
          workers.set(name, {
            tags: marks === null ? ["cf:service=else"] : ["cf:service=else", ...tagsOf(of)],
            bindings: [{ type: "secret_text", name: "SEAL_KEY" }, ...bindings],
            isOpen,
            schedules: [],
          });
        },
      };
    },
    /** Has a copy show its team's page, or whatever else is given. */
    shows(address: string, page: JsonValue | (() => Response | Promise<Response>)) {
      pages.set(`${address}/?as=data`, typeof page === "function" ? page : () => Response.json(page));
    },
    /** Somebody at Cloudflare's own page, who allows all that is asked but for what is named. Answers the address that
     *  their browser is sent back to. */
    allows(address: string, declined: readonly string[] = []): string {
      const { origin, pathname, searchParams } = new URL(address);
      assert.equal(origin + pathname, "https://dash.cloudflare.com/oauth2/auth");
      assert.equal(searchParams.get("code_challenge_method"), "S256");
      const scopes = there(searchParams.get("scope")).split(" ");
      const code = `code-${signIn.codes.size}`;
      const scope = scopes.filter((one) => !declined.includes(one)).join(" ");
      signIn.codes.set(code, { digest: there(searchParams.get("code_challenge")), scope });
      const back = new URLSearchParams({ code, state: there(searchParams.get("state")) });
      return `${there(searchParams.get("redirect_uri"))}?${back}`;
    },
  };
}

/** A browser's cookies, sent as a browser sends them. */
export function browser() {
  const cookies = new Map<string, { readonly value: string; readonly isStrict: boolean }>();
  return {
    cookies,
    takes(set: readonly string[]): void {
      for (const one of set) {
        const [pair = "", ...how] = one.split("; ");
        const cut = pair.indexOf("=");
        for (const must of ["Path=/", "Secure", "HttpOnly"]) assert.ok(how.includes(must), `${pair}: ${must}`);
        assert.ok(pair.startsWith("__Host-"));
        if (how.includes("Max-Age=0")) cookies.delete(pair.slice(0, cut));
        else cookies.set(pair.slice(0, cut), { value: pair.slice(cut + 1), isStrict: how.includes("SameSite=Strict") });
      }
    },
    /** A request of the page's own, or, `from` another site, one that a link there began. */
    asks(address: string, from: "page" | "elsewhere" = "page"): Request {
      const sent = [...cookies].filter(([, { isStrict }]) => from === "page" || !isStrict);
      return new Request(address, {
        headers: { cookie: sent.map(([name, { value }]) => `${name}=${value}`).join("; ") },
      });
    },
  };
}

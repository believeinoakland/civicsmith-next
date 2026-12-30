// Cloudflare as these tests need it, kept in memory: a sign-in that gives a permission, accounts with their Workers, and
// the addresses those are reached at. No request leaves the test, and no wait takes time.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { InstallerReach } from "../contract.ts";
import { Permission } from "../src/cloudflare/call.ts";
import { type Marks, tagsOf } from "../src/cloudflare/names.ts";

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

type Worker = { readonly tags: readonly string[]; readonly bindings: readonly JsonValue[]; readonly isOpen: boolean };
type Account = { readonly name: string; readonly workers: Map<string, Worker> | "hidden" };

export function world() {
  let now = Date.UTC(2026, 11, 30, 9, 30);
  let drawn = 0;
  const accounts = new Map<string, Account>();
  const pages = new Map<string, () => Response | Promise<Response>>();
  const faults: (() => Response)[] = [];
  const asked: Request[] = [];
  const waited: number[] = [];
  const signIn = { codes: new Map<string, { digest: string; scope: string }>(), token: TOKEN, revoked: [] as string[] };

  /** What Cloudflare's management interface answers. */
  function managed(request: Request, { pathname, searchParams }: URL): Response {
    const bearer = request.headers.get("authorization");
    if (bearer !== `Bearer ${TOKEN}` || signIn.revoked.includes(TOKEN))
      return refuses(401, 10000, "Authentication error");
    if (pathname === "/client/v4/accounts") {
      const [page, size] = [Number(searchParams.get("page")), Number(searchParams.get("per_page"))];
      const all = [...accounts].map(([id, { name }]) => ({ id, name }));
      return gives(all.slice((page - 1) * size, page * size), { page, total_pages: Math.ceil(all.length / size) });
    }
    const [, id = "", name, of] =
      /^\/client\/v4\/accounts\/(\w+)\/workers\/scripts(?:\/([\w-]+)\/(settings|subdomain))?$/.exec(pathname) ?? [];
    const workers = accounts.get(id)?.workers;
    if (workers === undefined || workers === "hidden") return refuses(403, 10000, "Not allowed for this account");
    if (name === undefined) return gives([...workers].map(([script, { tags }]) => ({ id: script, tags: [...tags] })));
    const worker = workers.get(name);
    if (worker === undefined) return refuses(404, 10007, "This Worker does not exist on your account.");
    return gives(of === "settings" ? { bindings: [...worker.bindings] } : { enabled: worker.isOpen });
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
    passes: (ms: number) => {
      now += ms;
    },
    /** An account, empty but for what is put into it; `hidden` where this permission may not look into it. */
    account(id: string, name: string, hidden?: "hidden") {
      const workers = new Map<string, Worker>();
      accounts.set(id, { name, workers: hidden ?? workers });
      return {
        /** Puts a Worker there: what it says of itself, and what it is told in plain text. */
        put(name: string, marks: Partial<Marks> | null, told: Readonly<Record<string, string>> = {}, isOpen = true) {
          const of = { copy: name, part: "main" as const, release: "1.2.3", finished: null, ...marks };
          const bindings = Object.entries(told).map(([name, text]) => ({ type: "plain_text", name, text }));
          workers.set(name, {
            tags: marks === null ? ["cf:service=else"] : ["cf:service=else", ...tagsOf(of)],
            bindings: [{ type: "secret_text", name: "SEAL_KEY" }, ...bindings],
            isOpen,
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

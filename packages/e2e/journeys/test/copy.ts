// One copy of Civicsmith as those who use it reach it: over HTTP, each with a browser's cookie or a credential of their
// own. A scanner stands in for the fleet's, which needs a container; no other Worker is bound, so nothing is fetched.
import assert from "node:assert/strict";
import { type Asked, type FileAskedOf, PATHS, type Told } from "@civicsmith/app-plane";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type Running, running } from "./program.ts";

export const ADDRESS = "https://team.example.org";
/** The one-time password the installer shows, and the credential of whoever holds the hosting account. */
export const CLAIM = "harbor-lantern-pickle-orbit-47-violet";
export const OPERATOR = "operator-token-of-these-walks-alone-0123456789";

const SETTINGS = {
  ADDRESS,
  OPERATOR_TOKEN: OPERATOR,
  SEAL_KEY: "a key secrets are sealed under, of these walks",
  SOURCE_KEY: "a key callers are digested under, of these walks",
  KNOCK_KEY: "a key knockers are digested under, of these walks",
  LINK_KEY: "a key removed links are marked under, of these walks",
};

/** What the fleet's scanner answers: that every file is clean, by signatures of today. */
async function scanner(request: Request): Promise<Response> {
  if (new URL(request.url).pathname !== "/scan")
    return Response.json({ ok: false, code: "route-unknown", build: null });
  const { targets } = (await request.json()) as { readonly targets: readonly { readonly digest: string }[] };
  const now = new Date().toISOString();
  const verdicts = targets.map(({ digest }) => ({
    result: "clean",
    digest,
    tool: "clamav",
    engine: "clamav",
    engineFamily: ["clamav"],
    engineVersion: "1.0",
    signatures: { main: 1, daily: 2, bytecode: 3, published: now },
    definitionsAt: null,
    scannedAt: now,
    latencyMs: 5,
    reference: null,
  }));
  return Response.json({ ok: true, verdicts });
}

export type Copy = Awaited<ReturnType<typeof copyOf>>;

/** Starts a copy. One that a team's record is to be put back into is given no profiles, so that it holds nothing. */
export async function copyOf(script: string, name: string, given: Readonly<Record<string, string>> = {}) {
  const program: Running = await running(
    script,
    { ...SETTINGS, STORE_NAME: name, ...given },
    { FILE_SCANNER: scanner },
  );
  const at: Reach = (path, init) => program.ask(`${ADDRESS}${path}`, init);
  return { ...program, at, someone: () => new Person(at), holder: () => new Person(at, OPERATOR) };
}

type Reach = (path: string, init?: RequestInit) => Promise<Response>;

/** Somebody at a browser of their own, or a program that holds a credential. */
export class Person {
  readonly #at: Reach;
  readonly #bearer: string | null;
  #cookie: string | null = null;
  /** The password this one gives with each act, for those that ask for it again. */
  password: string | null = null;
  /** What a walk does just before this one asks for an op. */
  before: (op: string) => Promise<void> = async () => {};

  constructor(at: Reach, bearer: string | null = null) {
    this.#at = at;
    this.#bearer = bearer;
  }

  /** The headers a request goes with, those of a page of this address unless another is given. */
  headers(more: Readonly<Record<string, string>> = {}): Record<string, string> {
    return {
      origin: ADDRESS,
      "user-agent": "Mozilla/5.0 (walks)",
      "cf-connecting-ip": "203.0.113.7",
      ...(this.#cookie === null ? {} : { cookie: this.#cookie }),
      ...(this.#bearer === null ? {} : { authorization: `Bearer ${this.#bearer}` }),
      ...more,
    };
  }

  async #said(answer: Response): Promise<Told> {
    const set = answer.headers.getSetCookie().find((one) => one.startsWith("__Host-civicsmith="));
    if (set !== undefined) this.#cookie = /Max-Age=0/u.test(set) ? null : (set.split(";")[0] ?? null);
    return (await answer.json()) as Told;
  }

  /** Asks for an op, a file's bytes going after its line of JSON. */
  async asks(asked: Asked, bytes: Uint8Array | null = null): Promise<Told> {
    if ("op" in asked) await this.before(asked.op);
    const line = JSON.stringify(this.password === null ? asked : { ...asked, password: this.password });
    const [type, body] =
      bytes === null
        ? ["application/json", line]
        : ["application/x-civicsmith-ask", new Blob([`${line}\n`, bytes as Uint8Array<ArrayBuffer>])];
    const headers = this.headers({ "content-type": type });
    // Read whole: the runtime takes a request's body as bytes.
    const sent = typeof body === "string" ? body : new Uint8Array(await body.arrayBuffer());
    return this.#said(await this.#at(PATHS.ask, { method: "POST", headers, body: sent }));
  }

  /** Does or reads what an op is for, and answers what it wrote or told; a refusal fails the walk, by its code. */
  async does<T>(op: string, args: object = {}, bytes: Uint8Array | null = null, bytesAt = ["bytes"]): Promise<T> {
    const asked = { op, args: args as JsonValue, ...(bytes === null ? {} : { bytesAt }) };
    const said = await this.asks(asked, bytes);
    if (!said.ok) assert.fail(`${op} was refused: ${JSON.stringify(said)}`);
    const value = said.value as { readonly written?: T };
    const isReceipt = typeof value === "object" && value !== null && "written" in value && "by" in value;
    return (isReceipt ? value.written : value) as T;
  }

  /** The code an op refuses with, or `accepted`. */
  async refused(op: string, args: object = {}): Promise<string> {
    const said = await this.asks({ op, args: args as JsonValue });
    return said.ok ? "accepted" : said.code;
  }

  async post(path: string, body: object = {}): Promise<Told> {
    const headers = this.headers({ "content-type": "application/json" });
    return this.#said(await this.#at(path, { method: "POST", headers, body: JSON.stringify(body) }));
  }

  file<Kind extends keyof FileAskedOf>(kind: Kind, asked: FileAskedOf[Kind]): Promise<Response> {
    const query = encodeURIComponent(JSON.stringify(asked));
    return this.#at(`${PATHS.files}/${kind}?asked=${query}`, { headers: this.headers() });
  }
}

/** Asks again until what is waited for is there: the object's own alarm does the work, in its own time. */
export async function until<T>(what: string, ask: () => Promise<T | null>): Promise<T> {
  const by = Date.now() + 60_000;
  for (;;) {
    const found = await ask();
    if (found !== null) return found;
    if (Date.now() > by) assert.fail(`${what} did not come about in time`);
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}

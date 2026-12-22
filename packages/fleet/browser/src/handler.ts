// The Worker's side of the wire: each path to the object that does it, or, for the version, to none at all. What is
// asked is checked here, and in the object once a line's first frame has come.

import type { BrowserVersion, SettingName, Unanswered } from "../contract.ts";
import { isOwner, wrongIn } from "./asked.ts";
import { fieldsOf, parsed } from "./codec.ts";
import { browserLimitsImpl as limits } from "./limits.ts";
import type { Member } from "./member.ts";
import { OWNER, PATHS } from "./wire.ts";

/** Sends a request on to an object by its name; `null` where the class is not bound. */
export type Reach = ((name: string, request: Request) => Promise<Response>) | null;

export type HandlerDeps = {
  readonly build: string | null;
  readonly engine: string;
  readonly sealingKey: string | null;
  readonly outlets: Reach;
  readonly pages: Reach;
  readonly members: Reach;
};

/** How many machines open pages in no one's browser, and how many pages each has at once. They are tried in order, so
 *  that one is woken only when those before it are full, and together they are the whole copy's limit. */
export const PAGE_MACHINES = 5;
export const PAGES_EACH = limits.pagesAtOnce / PAGE_MACHINES;

export const MIN_SEALING_KEY = 32;
export const sealingKeyOf = (value: unknown): string | null =>
  typeof value === "string" && value.length >= MIN_SEALING_KEY ? value : null;

export const json = (body: object, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

/** The acts on a member's browser that one answer in JSON is to; and whether each opens or seals something. */
const ACTS = {
  [PATHS.open]: { wrong: wrongIn.open, seals: true },
  [PATHS.close]: { wrong: wrongIn.close, seals: false },
  [PATHS.begin]: { wrong: wrongIn.begin, seals: true },
  [PATHS.remembered]: { wrong: wrongIn.remembered, seals: false },
  [PATHS.changeSecret]: { wrong: wrongIn.changeSecret, seals: true },
  [PATHS.forgetSaved]: { wrong: wrongIn.forgetSaved, seals: false },
  [PATHS.forgetPlace]: { wrong: wrongIn.forgetPlace, seals: false },
  [PATHS.forgetMember]: { wrong: wrongIn.forgetMember, seals: false },
} as const;

const isAct = (path: string): path is keyof typeof ACTS => Object.hasOwn(ACTS, path);

export async function handle(deps: HandlerDeps, request: Request): Promise<Response> {
  const { build, engine, sealingKey, outlets, pages, members } = deps;
  const { pathname } = new URL(request.url);
  const missing = (setting: SettingName): Response =>
    json({ ok: false, code: "not-installed", setting } satisfies Unanswered);
  const unknown = (field: string | null, status = 200): Response =>
    json({ ok: false, code: "request-unknown", field, build } satisfies Unanswered, status);

  if (request.method === "GET" && pathname === PATHS.version)
    return json({ ok: true, build, engine, limits } satisfies BrowserVersion);
  const owner = request.headers.get(OWNER);
  if (request.headers.get("upgrade") === "websocket") {
    if (pathname === PATHS.send) return outlets === null ? missing("OUTLETS") : outlets("outlet", request);
    if (pathname === PATHS.visit && owner === null) {
      if (pages === null) return missing("PAGES");
      let full = await pages("pages-0", request);
      for (let i = 1; i < PAGE_MACHINES && full.status === 200; i++) full = await pages(`pages-${i}`, request);
      return full;
    }
    if (pathname === PATHS.visit || pathname === PATHS.oversee || pathname === PATHS.page) {
      if (members === null) return missing("MEMBERS");
      if (sealingKey === null) return missing("SEALING_KEY");
      return isOwner(owner) ? members(String(owner), request) : unknown("owner");
    }
  }
  if (request.method !== "POST" || !isAct(pathname)) return unknown(null, 404);
  const { wrong, seals } = ACTS[pathname];
  const text = await request.text();
  const asked = parsed(text);
  const field = wrong(asked);
  if (field !== null) return unknown(field);
  if (members === null) return missing("MEMBERS");
  if (seals && sealingKey === null) return missing("SEALING_KEY");
  return members(
    String(fieldsOf(asked).owner),
    new Request(`https://member${pathname}`, { method: "POST", body: text }),
  );
}

/** What a member's object answers an act with. Each was checked before it came here. */
export async function answerOf(member: Member, path: string, asked: unknown): Promise<object | null> {
  // Every act's fields are those of its method's own request, as the handler found them.
  const given = asked as never;
  switch (path) {
    case PATHS.open:
      return member.open(given);
    case PATHS.close:
      return member.close((asked as { readonly opening: string | null }).opening);
    case PATHS.begin:
      return member.beginSignIn(given);
    case PATHS.remembered:
      return member.remembered();
    case PATHS.changeSecret: {
      const { from, to } = asked as Parameters<Member["changeSecret"]> extends readonly [infer S, unknown]
        ? { readonly from: S; readonly to: S }
        : never;
      return member.changeSecret(from, to);
    }
    case PATHS.forgetSaved:
      return member.forgetSaved(given);
    case PATHS.forgetPlace:
      return member.forgetPlace(given);
    case PATHS.forgetMember:
      return member.forgetMember();
    default:
      return null;
  }
}

/** The count of members' browsers awake in the whole copy, kept in one object of its own. A place in it runs out by
 *  itself, so that one whose object was lost is not counted for ever. */
// canon:hgsrwd — Long readings are carried by a durable workflow, and heavy kinds of file are read by established tools on a larger machine, built in stages
export class Awake {
  readonly #storage: Pick<DurableObjectStorage, "list" | "put" | "delete">;
  readonly #now: () => number;

  constructor(storage: Pick<DurableObjectStorage, "list" | "put" | "delete">, now: () => number) {
    this.#storage = storage;
    this.#now = now;
  }

  async take(owner: string): Promise<{ readonly ok: true } | { readonly ok: false; readonly until: string }> {
    const held = await this.#storage.list<number>({ prefix: "awake:" });
    const others = [...held].filter(([name, until]) => name !== `awake:${owner}` && until > this.#now());
    if (others.length >= limits.membersAtOnce)
      return { ok: false, until: new Date(Math.min(...others.map(([, until]) => until))).toISOString() };
    await this.#storage.delete([...held].filter(([, until]) => until <= this.#now()).map(([name]) => name));
    await this.#storage.put(`awake:${owner}`, this.#now() + AWAKE_FOR_MS);
    return { ok: true };
  }

  async leave(owner: string): Promise<void> {
    await this.#storage.delete(`awake:${owner}`);
  }
}

/** Longer than a member's object goes between two tellings that its browser is awake. */
const AWAKE_FOR_MS = 150_000;

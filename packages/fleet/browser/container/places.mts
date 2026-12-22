// The places of a member's browser that are in use: each opened from its seal when the first page needs it, shared by
// every page there at once, and sealed again as the last one leaves. Nothing of one is ever on the disk.

import type { Header, Place } from "../contract.ts";
import { type Bytes, fromBase64url, isFields, parsed, textOf, utf8 } from "../src/codec.ts";
import { browserLimitsImpl as limits } from "../src/limits.ts";
import { seal, unseal } from "../src/sealing.ts";
import type { PlaceGiven } from "../src/wire.ts";
import { type Fields, listIn, textIn } from "./cdp.mts";
import type { Context, Engine, Opened } from "./engine.mts";
import type { Given } from "./given.mts";
import type { Credentials } from "./page.mts";
import { READ_STORED, type Stored, writeStored } from "./stored.mts";

/** A name and password a member saved, and the one host they go into. */
export type Saved = Credentials & { readonly host: string };

/** All that is remembered at a place. */
export type Kept = {
  readonly cookies: readonly Fields[];
  readonly stored: readonly { readonly origin: string; readonly held: Stored }[];
  /** What the place's own host is answered with: in its box, or in a header. */
  readonly box: Credentials | null;
  readonly key: Header | null;
};

export const NOTHING: Kept = { cookies: [], stored: [], box: null, key: null };

/** What a sealing is of, so that a place's opens as no other's. */
export const boundTo = ({ id, turn }: { readonly id: string; readonly turn: number }): string =>
  `place/v1|${id}|${turn}`;

const savedOf = ({ site, whose }: Place): string => `saved/v1|${whose}|${site}`;

/** Seals a name and password by themselves, so that they can be destroyed and the sign-in left. */
export const sealSaved = (place: PlaceGiven, saved: Saved, { random }: Given): Promise<Bytes> =>
  seal(fromBase64url(place.key) ?? new Uint8Array(), savedOf(place), utf8(JSON.stringify(saved)), random(12));

export async function openSaved(given: PlaceGiven, sealed: Uint8Array): Promise<Saved | null> {
  const bytes = await unseal(fromBase64url(given.key) ?? new Uint8Array(), savedOf(given), sealed);
  return bytes === null ? null : (parsed(textOf(bytes)) as Saved);
}

/** The engine's account of a cookie, as it takes one back. One of a single host is given by that host's address: given
 *  by its name, it would go to every host below it. */
function givenBack(cookie: Fields): Fields {
  const { domain, size: _size, session, expires, ...rest } = cookie;
  const host = String(domain);
  return {
    ...rest,
    ...(session === true ? {} : { expires }),
    ...(host.startsWith(".") ? { domain: host } : { url: `https://${host}${textIn(cookie, "path") ?? "/"}` }),
  };
}

const originOf = (address: string): string => new URL(address).origin;

/** A blank page of an origin, in which our own code reads and writes what the origin stored. Nothing is asked of the
 *  origin for it. */
async function inOrigins(
  engine: Engine,
  context: Context,
  work: (run: (origin: string, code: string) => Promise<unknown>) => Promise<void>,
): Promise<void> {
  const { session } = await context.page();
  const send = (method: string, params: Fields = {}) => engine.cdp.send(method, params, session);
  engine.cdp.listen(session, ({ method, params }) => {
    if (method !== "Fetch.requestPaused") return;
    const isPage = textIn(params, "resourceType") === "Document";
    const requestId = textIn(params, "requestId");
    void send(
      isPage ? "Fetch.fulfillRequest" : "Fetch.failRequest",
      isPage
        ? { requestId, responseCode: 200, responseHeaders: [{ name: "content-type", value: "text/html" }], body: "" }
        : { requestId, errorReason: "BlockedByClient" },
    ).catch(() => {});
  });
  try {
    await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
    await send("Runtime.runIfWaitingForDebugger");
    await work(async (origin, code) => {
      await send("Page.navigate", { url: `${origin}/` });
      const got = await send("Runtime.evaluate", { expression: code, awaitPromise: true, returnByValue: true });
      return isFields(got.result) && got.exceptionDetails === undefined ? got.result.value : undefined;
    });
  } finally {
    engine.cdp.forget(session);
    await send("Page.close").catch(() => {});
  }
}

export class OpenPlace {
  readonly place: Place & Pick<PlaceGiven, "id" | "turn">;
  readonly context: Context;
  kept: Kept;
  readonly #engine: Engine;
  readonly #key: Bytes;
  /** The origins whose documents were shown here, each with the writing back of what it had stored. */
  readonly #shown = new Map<string, Promise<void>>();
  /** Those whose visit is under way in it, and those who may still be reading what one brought. */
  users = 0;
  readers = 0;

  private constructor(
    engine: Engine,
    context: Context,
    given: Pick<PlaceGiven, "id" | "turn" | "key"> & Place,
    kept: Kept,
  ) {
    this.#engine = engine;
    this.context = context;
    this.place = given;
    this.#key = fromBase64url(given.key) ?? new Uint8Array();
    this.kept = kept;
  }

  /** Opens a place from its seal, or as an empty one where `sealed` is `null`; answers `null` where the seal is not
   *  this place's. */
  static async open(
    engine: Engine,
    given: Pick<PlaceGiven, "id" | "turn" | "key"> & Place,
    sealed: Uint8Array | null,
    opened: (page: Opened) => void,
  ): Promise<OpenPlace | null> {
    let kept = NOTHING;
    if (sealed !== null) {
      const bytes = await unseal(fromBase64url(given.key) ?? new Uint8Array(), boundTo(given), sealed);
      if (bytes === null) return null;
      kept = parsed(textOf(bytes)) as Kept;
    }
    const context = await engine.context(opened);
    const place = new OpenPlace(engine, context, given, kept);
    // One the engine no longer takes is let go of, as a browser does with one that has run out.
    for (const cookie of kept.cookies)
      await engine.cdp
        .send("Storage.setCookies", { cookies: [givenBack(cookie)], browserContextId: context.id })
        .catch(() => {});
    return place;
  }

  /** Has what an origin stored be there before its document is shown. */
  arriving(address: string): Promise<void> {
    const origin = originOf(address);
    const before = this.#shown.get(origin);
    if (before !== undefined) return before;
    const held = this.kept.stored.find((one) => one.origin === origin)?.held;
    const written =
      held === undefined
        ? Promise.resolve()
        : inOrigins(this.#engine, this.context, async (run) => void (await run(origin, writeStored(held))));
    this.#shown.set(
      origin,
      written.catch(() => {}),
    );
    return this.#shown.get(origin) as Promise<void>;
  }

  /** Reads what the site has set by now: every cookie, and what each origin shown here stored. */
  async read(): Promise<void> {
    const got = await this.#engine.cdp.send("Storage.getCookies", { browserContextId: this.context.id });
    const stored = this.kept.stored.filter(({ origin }) => !this.#shown.has(origin));
    if (this.#shown.size > 0)
      await inOrigins(this.#engine, this.context, async (run) => {
        for (const [origin, written] of this.#shown) {
          await written;
          const held = parsed(String(await run(origin, READ_STORED))) as Stored | undefined;
          if (held !== undefined && held.local.length + held.databases.length > 0) stored.push({ origin, held });
        }
      });
    this.kept = { ...this.kept, cookies: listIn(got, "cookies"), stored };
  }

  /** The place sealed as it is held, as its next sealing or as the one named; `null` where the site set more than is
   *  kept. */
  async sealed(as = { id: this.place.id, turn: this.place.turn + 1 }): Promise<Bytes | null> {
    const bytes = utf8(JSON.stringify(this.kept));
    if (bytes.length > limits.placeBytes) return null;
    return seal(this.#key, boundTo(as), bytes, this.#engine.given.random(12));
  }
}

/** The places in use in this machine, by name. */
export class Places {
  readonly #open = new Map<string, Promise<OpenPlace | null>>();
  readonly #leaving = new Map<string, Promise<unknown>>();
  /** The last sealing made of each place: the Worker may ask for the next visit before it has kept this one. */
  readonly #latest = new Map<string, { readonly turn: number; readonly sealed: Bytes }>();
  /** Told of a page that a page opened, by the name of its place. */
  readonly #popups = new Map<string, Set<(page: Opened) => void>>();

  /** Joins those who use a place, opening it for the first of them. */
  async enter(
    engine: Engine,
    given: PlaceGiven,
    sealed: Uint8Array,
    opened: (page: Opened) => void,
  ): Promise<OpenPlace | null> {
    await this.#leaving.get(given.id);
    let open = this.#open.get(given.id);
    if (open === undefined) {
      const latest = this.#latest.get(given.id);
      const newer = latest !== undefined && latest.turn > given.turn ? latest : { turn: given.turn, sealed };
      open = OpenPlace.open(engine, { ...given, turn: newer.turn }, newer.sealed, (page) => {
        for (const tell of this.#popups.get(given.id) ?? []) tell(page);
      });
      this.#open.set(given.id, open);
    }
    const place = await open.catch((why) => {
      this.#open.delete(given.id);
      throw why;
    });
    if (place === null) {
      this.#open.delete(given.id);
      return null;
    }
    place.users++;
    place.readers++;
    const popups = this.#popups.get(given.id) ?? new Set();
    this.#popups.set(given.id, popups.add(opened));
    return place;
  }

  /** Leaves a place. The last to leave seals it, and is given its next sealing; anyone else, or one of a place that is
   *  too large to keep, is given `null`. */
  leave(place: OpenPlace): Promise<Bytes | null> {
    const { id, turn } = place.place;
    if (--place.users > 0) return Promise.resolve(null);
    this.#open.delete(id);
    this.#popups.delete(id);
    const leaving = (async () => {
      await place.read();
      const sealed = await place.sealed();
      if (sealed !== null) this.#latest.set(id, { turn: turn + 1, sealed });
      return sealed;
    })();
    const over = leaving.catch(() => null);
    this.#leaving.set(id, over);
    void over.then(() => this.#leaving.delete(id));
    return over;
  }

  /** Lets go of a place that was left, once all that a visit brought has been read. With the last to do so, what the
   *  site set is no longer open anywhere here. */
  // canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
  async letGo(place: OpenPlace): Promise<void> {
    if (--place.readers === 0) await place.context.close();
  }

  /** Those in use now, for a machine that is about to stop. */
  async all(): Promise<readonly OpenPlace[]> {
    return (await Promise.all([...this.#open.values()].map((open) => open.catch(() => null)))).filter(
      (place) => place !== null,
    );
  }
}

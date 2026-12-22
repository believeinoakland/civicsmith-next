// One member's browser at rest and in use: what is remembered for them, sealed; the openings that let one place of it
// be used; and the visits and sign-ins under way in the one container that is theirs.
//
// What is kept opens only with the member's secret: their key is sealed under one made of that secret and this
// program's own, and each place under one made of their key. Neither the secret nor any key is kept open here.

import type {
  Forgotten,
  MemberSecret,
  Opening,
  Place,
  Presenting,
  Refused,
  Remembered,
  SignInBegin,
  SignInEnd,
  SignInResult,
  SignInTicket,
  StillOpen,
  Unanswered,
  Way,
} from "../contract.ts";
import { wrongIn } from "./asked.ts";
import { type Bytes, base64url, fromBase64url, joined, utf8 } from "./codec.ts";
import { browserLimitsImpl as limits, browserNoticesImpl as notices } from "./limits.ts";
import type { Frame, Line } from "./line.ts";
import type { Machine } from "./machine.ts";
import { AGAIN_AFTER_MS, passing } from "./pool.ts";
import { laterVersionImpl } from "./presenting.ts";
import { keyFrom, seal, unseal } from "./sealing.ts";
import { ViewHost } from "./view-host.ts";
import type { Answer, PlaceGiven, VisitAsked } from "./wire.ts";

/** A page's own connection: bytes both ways, which nothing here reads. */
export type PageSocket = {
  readonly send: (bytes: Uint8Array) => void;
  readonly close: () => void;
  readonly on: (heard: (bytes: Uint8Array) => void, gone: () => void) => void;
};

export type MemberDeps = {
  readonly storage: Pick<
    DurableObjectStorage,
    "get" | "put" | "delete" | "list" | "deleteAll" | "setAlarm" | "deleteAlarm"
  >;
  readonly machine: Machine;
  /** This program's own key; `null` where it was installed with none it can use. */
  readonly sealingKey: string | null;
  readonly build: string | null;
  readonly now: () => number;
  readonly wait: (ms: number) => Promise<void>;
  /** Keeps the object from being ended before some work is, which nobody here waits for. */
  readonly later: (work: Promise<unknown>) => void;
  readonly random: (length: number) => Bytes;
  /** Counts this member's browser among those awake, or says when to ask again; and takes it off the count. */
  readonly awake: (owner: string) => Promise<{ readonly ok: true } | { readonly ok: false; readonly until: string }>;
  readonly asleep: (owner: string) => Promise<void>;
};

// ---- what is kept ----

/** What is told of a place, beside where its seal is. */
type Row = {
  readonly id: string;
  readonly turn: number;
  readonly parts: number;
  readonly way: Way;
  readonly since: number;
  readonly used: number;
  readonly asksAgain: boolean;
  readonly saved: boolean;
  readonly presents: Presenting;
};
/** An opening's own half: the place's key, sealed under the caller's. */
type Held = Place & { readonly until: number; readonly key: Bytes };
/** A sign-in that stands: where, since when, and since when no page of the member's has been joined to it. */
type Standing = Place & {
  readonly as: string;
  readonly began: number;
  readonly away: number | null;
  readonly presenting: Presenting;
};
type Ended = { readonly result: SignInResult; readonly until: number };

const MEMBER = "member";
const placeAt = ({ site, whose }: Place): string => `place:${whose}:${site}`;
const savedAt = (place: Place): string => `saved:${placeAt(place)}`;
const sealedAt = (id: string, turn: number, part: number): string =>
  `sealed:${id}:${turn}:${String(part).padStart(3, "0")}`;
const [OPENING, SIGN_IN, ENDED] = ["opening:", "sign-in:", "ended:"];

/** The most one value of the storage may hold is 2 MiB. */
const PART = 1024 * 1024;
/** How often the count of browsers awake is told that this one still is. */
export const AWAKE_MS = 60_000;

const no = <Code extends string>(code: Code): Refused<Code> => ({ ok: false, code });
const at = (ms: number): string => new Date(ms).toISOString();
const placeOf = ({ site, whose }: Place): Place => ({ site, whose });

/** One visit under way. */
type Under = { readonly opening: string; readonly at: string; readonly stop: () => void };

/** A sign-in being begun: its container is being woken, so that it stands nowhere yet. `over` is set once what it is in
 *  was forgotten or closed, or another was begun there. */
type Beginning = { readonly place: Place; over: "forgotten" | "closed" | "replaced" | null };

type Joining = {
  readonly n: number;
  readonly name: string;
  readonly overseer: Line;
  readonly began: number;
  page: PageSocket | null;
};

/** One sign-in as this object holds it: its line to the container, who rules, and the page that is joined. */
type Live = {
  readonly id: string;
  readonly standing: Standing;
  readonly line: Line;
  joining: Joining | null;
  finished: () => void;
  over: boolean;
};

/** Does one thing at a time, so that no two see each other half done. */
function inOrder(): <T>(work: () => Promise<T>) => Promise<T> {
  let order: Promise<unknown> = Promise.resolve();
  return (work) => {
    const done = order.then(work);
    order = done.catch(() => {});
    return done;
  };
}

export class Member {
  readonly #owner: string;
  readonly #deps: MemberDeps;
  readonly #under = new Set<Under>();
  readonly #live = new Map<string, Live>();
  readonly #beginning = new Set<Beginning>();
  /** How many of the pages this member may have open are taken. */
  #pages = 0;
  #joinings = 0;
  #busyUntil = 0;
  #told = 0;
  readonly #one = inOrder();
  readonly #counted = inOrder();

  constructor(owner: string, deps: MemberDeps) {
    this.#owner = owner;
    this.#deps = deps;
  }

  // ---- keys ----

  /** The key this member's own is sealed under: made of their secret and this program's key, so that neither opens it
   *  without the other. */
  #sealer(secret: MemberSecret): Promise<Bytes> {
    return keyFrom([utf8(this.#deps.sealingKey ?? ""), utf8(secret)], `member|${this.#owner}`);
  }

  async #memberKey(secret: MemberSecret): Promise<Bytes | null> {
    const sealed = await this.#deps.storage.get<Uint8Array>(MEMBER);
    return sealed === undefined ? null : unseal(await this.#sealer(secret), `member/v1|${this.#owner}`, sealed);
  }

  async #keepKey(key: Uint8Array, secret: MemberSecret): Promise<void> {
    const sealed = await seal(await this.#sealer(secret), `member/v1|${this.#owner}`, key, this.#deps.random(12));
    await this.#deps.storage.put(MEMBER, sealed);
  }

  #placeKey(member: Bytes, place: Place): Promise<Bytes> {
    return keyFrom([member], placeAt(place));
  }

  // ---- what is remembered ----

  async #rows(): Promise<ReadonlyMap<string, Row>> {
    return this.#deps.storage.list<Row>({ prefix: "place:" });
  }

  #row(place: Place): Promise<Row | undefined> {
    return this.#deps.storage.get<Row>(placeAt(place));
  }

  async #sealedOf({ id, turn, parts }: Row): Promise<Bytes> {
    const held = await this.#deps.storage.list<Uint8Array>({ prefix: `sealed:${id}:${turn}:`, limit: parts });
    return joined([...held.values()]);
  }

  /** Keeps a place's new seal in place of the one it had, and a saved name and password with it where there are any. */
  async #keepSealed(
    place: Place,
    row: Omit<Row, "parts">,
    sealed: Uint8Array,
    before: Row | undefined,
    saved: Uint8Array | null = null,
  ): Promise<void> {
    const parts = Math.ceil(sealed.length / PART);
    const entries = Object.fromEntries(
      Array.from({ length: parts }, (_, i) => [sealedAt(row.id, row.turn, i), sealed.slice(i * PART, (i + 1) * PART)]),
    );
    // Written together with nothing awaited between, so that the storage takes all of it or none.
    const kept = this.#deps.storage.put({
      ...entries,
      ...(saved === null ? {} : { [savedAt(place)]: saved }),
      [placeAt(place)]: { ...row, parts } satisfies Row,
    });
    const gone = before === undefined ? Promise.resolve() : this.#dropSealed(before);
    await Promise.all([kept, gone]);
  }

  async #dropSealed({ id, turn, parts }: Row): Promise<void> {
    await this.#deps.storage.delete(Array.from({ length: parts }, (_, i) => sealedAt(id, turn, i)));
  }

  static told(place: Place, row: Row): Remembered {
    const { way, since, used, asksAgain, saved, presents } = row;
    return { ...placeOf(place), way, since: at(since), used: at(used), asksAgain, saved, presents };
  }

  async remembered(): Promise<{ readonly ok: true; readonly places: readonly Remembered[] }> {
    const rows = await this.#rows();
    const places = [...rows].map(([name, row]) => {
      const [, whose, ...site] = name.split(":");
      // A host written as an address of the newer kind has colons of its own.
      return Member.told({ whose, site: site.join(":") } as Place, row);
    });
    return { ok: true, places };
  }

  // ---- openings ----

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  open(
    request: { readonly secret: MemberSecret } & Place,
  ): Promise<
    | { readonly ok: true; readonly opening: Opening; readonly until: string }
    | Refused<"secret-other" | "not-remembered">
  > {
    return this.#one(async () => {
      if ((await this.#row(request)) === undefined) return no("not-remembered");
      const member = await this.#memberKey(request.secret);
      if (member === null) return no("secret-other");
      const id = base64url(this.#deps.random(16));
      const half = this.#deps.random(32);
      const until = this.#deps.now() + limits.openingMs;
      const key = await seal(
        await this.#halved(half, id),
        `opening/v1|${id}`,
        await this.#placeKey(member, request),
        this.#deps.random(12),
      );
      await this.#deps.storage.put(`${OPENING}${id}`, { ...placeOf(request), until, key } satisfies Held);
      await this.#plan();
      return { ok: true, opening: `${this.#owner}.${id}.${base64url(half)}` as Opening, until: at(until) };
    });
  }

  #halved(half: Uint8Array, id: string): Promise<Bytes> {
    return keyFrom([half, utf8(this.#deps.sealingKey ?? "")], `opening|${id}`);
  }

  /** The place an opening is for and its key, while the opening stands. */
  async #opened(opening: string): Promise<{ readonly id: string; readonly place: Place; readonly key: Bytes } | null> {
    const [owner, id, half] = opening.split(".");
    const held = id === undefined ? undefined : await this.#deps.storage.get<Held>(`${OPENING}${id}`);
    const ours = half === undefined ? null : fromBase64url(half);
    if (owner !== this.#owner || id === undefined || held === undefined || ours === null) return null;
    if (this.#deps.now() >= held.until) return null;
    const key = await unseal(await this.#halved(ours, id), `opening/v1|${id}`, held.key);
    return key === null ? null : { id, place: placeOf(held), key };
  }

  async close(opening: string | null): Promise<{ readonly ok: true }> {
    await this.#one(async () => {
      const [owner, id] = opening?.split(".") ?? [];
      if (opening !== null && (owner !== this.#owner || id === undefined)) return;
      const { storage } = this.#deps;
      const ids = opening === null ? [...(await storage.list({ prefix: OPENING })).keys()] : [`${OPENING}${id}`];
      await storage.delete(ids);
      this.#stopVisits((under) => ids.includes(`${OPENING}${under.opening}`));
      if (opening === null) await this.#endSignIns(() => true, "closed");
      await this.#plan();
    });
    return { ok: true };
  }

  #stopVisits(which: (under: Under) => boolean): void {
    for (const under of [...this.#under]) if (which(under)) under.stop();
  }

  // ---- the container ----

  /** Has the member's container up, or says why it is not. */
  async #wake(): Promise<Unanswered | null> {
    this.#busyUntil = this.#deps.now() + limits.idleMs;
    const awake = await this.#counted(() => this.#deps.awake(this.#owner));
    if (!awake.ok) return { ok: false, code: "browser-full", until: awake.until };
    this.#told = this.#deps.now();
    await this.#plan();
    return (await this.#deps.machine.up()) ? null : { ok: false, code: "browser-not-started" };
  }

  /** Takes one of the pages this member may have open at once. */
  take(): { readonly leave: () => void } | Extract<Unanswered, { readonly code: "browser-full" }> {
    if (this.#pages >= limits.pagesEach)
      return { ok: false, code: "browser-full", until: at(this.#deps.now() + AGAIN_AFTER_MS) };
    this.#pages++;
    let left = false;
    return {
      leave: () => {
        if (left) return;
        left = true;
        this.#pages--;
        this.#busyUntil = this.#deps.now() + limits.idleMs;
      },
    };
  }

  // ---- visits ----

  async visit(caller: Line): Promise<void> {
    const { later } = this.#deps;
    const say = (answer: Answer): Promise<void> => caller.send({ t: "answer", answer });
    const first = await caller.next();
    if (first === null) return;
    const { visit, opening } = first.head as VisitAsked;
    const wrong = first.head.t === "visit" ? wrongIn.visit(visit) : null;
    if (first.head.t !== "visit" || wrong !== null || typeof opening !== "string")
      return say({ ok: false, code: "request-unknown", field: wrong, build: this.#deps.build });
    let over = false;
    let container: Line | null = null;
    const stop = (): void => {
      if (over) return;
      over = true;
      later(say(no("opening-over")).then(() => caller.close()));
      if (container !== null) later(container.send({ t: "stop" }));
    };
    // Noted at once with its opening's being found to stand, so that whatever ends the one stops the other.
    const opened = await this.#one(async () => {
      const found = await this.#opened(opening);
      if (found === null) return null;
      const under: Under = { opening: found.id, at: placeAt(found.place), stop };
      this.#under.add(under);
      return { ...found, under };
    });
    if (opened === null) return say(no("opening-over"));
    const { place, key, under } = opened;
    try {
      const refused = await this.#wake();
      if (over) return await this.#plan();
      if (refused !== null) return say(refused);
      const row = await this.#one(() => this.#using(place, visit.presenting));
      if (row === null) return over ? undefined : say(no("not-remembered"));
      const given: PlaceGiven = { ...place, id: row.id, turn: row.turn, key: base64url(key) };
      // The place's own identification, whichever device the member is on now.
      const presented = { ...visit, presenting: row.presents };
      container = await this.#deps.machine.line(
        { t: "visit", visit: presented, place: given },
        await this.#sealedOf(row),
      );
      if (container === null) return over ? undefined : say(no("browser-not-started"));
      if (over) await container.send({ t: "stop" });
      const { answered } = await passing(caller, container, later, async (frame) => {
        await this.#meet(place, row.id, frame);
        return !over && frame.head.t !== "kept" && frame.head.t !== "asked-again";
      });
      container.close();
      if (!answered && !over) await say(no("browser-stopped"));
    } finally {
      this.#under.delete(under);
    }
  }

  /** Notes a place as used now, and has what it presents follow the member's browser to a later version of itself. */
  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  async #using(place: Place, now: Presenting): Promise<Row | null> {
    const row = await this.#row(place);
    if (row === undefined) return null;
    const presents = laterVersionImpl(row.presents, now) ? now : row.presents;
    const used: Row = { ...row, presents, used: this.#deps.now() };
    await this.#deps.storage.put(placeAt(place), used);
    return used;
  }

  /** Keeps what the container says of a place: its next seal, unless the place was forgotten, signed in to anew or
   *  sealed later meanwhile; and that the site asked for a sign-in. */
  async #meet(place: Place, id: string, { head, bytes }: Frame): Promise<void> {
    if (head.t !== "kept" && head.t !== "asked-again") return;
    await this.#one(async () => {
      const row = await this.#row(place);
      if (row === undefined || row.id !== id) return;
      if (head.t === "asked-again") await this.#deps.storage.put(placeAt(place), { ...row, asksAgain: true });
      else if (bytes !== null && Number(head.turn) > row.turn)
        await this.#keepSealed(place, { ...row, turn: Number(head.turn) }, bytes, row);
    });
  }

  // ---- signing in ----

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  async beginSignIn(
    request: SignInBegin,
  ): Promise<
    | { readonly ok: true; readonly ticket: SignInTicket; readonly until: string }
    | Refused<"notices-untold" | "secret-other" | "not-https">
    | Unanswered
  > {
    if (!notices.every((notice) => request.told.includes(notice))) return no("notices-untold");
    if (request.page !== null && !/^https:/i.test(request.page)) return no("not-https");
    const place = placeOf(request);
    const beginning: Beginning = { place, over: null };
    const member = await this.#one(async () => {
      await this.#endSignIns((at) => placeAt(at) === placeAt(place), "replaced");
      const known = await this.#memberKey(request.secret);
      if (known === null && (await this.#needsKey())) return null;
      this.#beginning.add(beginning);
      if (known !== null) return known;
      const made = this.#deps.random(32);
      await this.#keepKey(made, request.secret).catch((why) => {
        this.#beginning.delete(beginning);
        throw why;
      });
      return made;
    });
    if (member === null) return no("secret-other");
    const page = this.take();
    if (!("leave" in page)) {
      this.#beginning.delete(beginning);
      return page;
    }
    try {
      return await this.#begin(request, beginning, member, page.leave);
    } catch (why) {
      page.leave();
      throw why;
    } finally {
      this.#beginning.delete(beginning);
    }
  }

  /** Whether anything is kept, or may yet be, that only the member's key as it is will open. */
  async #needsKey(): Promise<boolean> {
    const [rows, standing] = await Promise.all([this.#rows(), this.#deps.storage.list({ prefix: SIGN_IN })]);
    return rows.size > 0 || standing.size > 0 || [...this.#beginning].some(({ over }) => over === null);
  }

  /** Wakes the container and has it begin the sign-in, which stands once this is written, unless what it is in was ended
   *  meanwhile: its ticket is then for one that is over. */
  async #begin(
    request: SignInBegin,
    beginning: Beginning,
    member: Bytes,
    leave: () => void,
  ): Promise<{ readonly ok: true; readonly ticket: SignInTicket; readonly until: string } | Unanswered> {
    const { place } = beginning;
    const refused = await this.#wake();
    if (refused !== null) {
      leave();
      return refused;
    }
    const id = base64url(this.#deps.random(16));
    const now = this.#deps.now();
    const as = base64url(this.#deps.random(16));
    const standing: Standing = { ...place, as, began: now, away: now, presenting: request.presenting };
    const key = await this.#placeKey(member, place);
    const [row, saved] = await Promise.all([this.#row(place), this.#deps.storage.get<Uint8Array>(savedAt(place))]);
    const given: PlaceGiven = { ...place, id: row?.id ?? as, turn: row?.turn ?? 0, key: base64url(key) };
    const ticket = {
      ok: true,
      ticket: `${this.#owner}.${id}` as SignInTicket,
      until: at(now + limits.awayMs),
    } as const;
    // Looked for before anything of the place is opened, and again once the sign-in is to be written as standing.
    if (beginning.over !== null) return this.#neverBegan(id, beginning.over, leave, ticket);
    const line = await this.#deps.machine.line(
      {
        t: "sign-in",
        id,
        page: request.page,
        presenting: request.presenting,
        window: request.window,
        place: given,
        as,
      },
      row === undefined ? null : await this.#sealedOf(row),
    );
    if (line === null) {
      leave();
      return no("browser-not-started");
    }
    const dismiss = async (): Promise<void> => {
      await line.send({ t: "over", result: no("opening-over") });
      line.close();
    };
    await line.send({ t: "saved" }, saved ?? null);
    const stands = await this.#one(async () => {
      if (beginning.over !== null) return false;
      await this.#deps.storage.put(`${SIGN_IN}${id}`, standing);
      this.#hold(id, standing, line, leave);
      return true;
    }).catch(async (why) => {
      await dismiss();
      throw why;
    });
    if (!stands) {
      await dismiss();
      return this.#neverBegan(id, beginning.over, leave, ticket);
    }
    await this.#plan();
    return ticket;
  }

  /** Ends a sign-in that was over before it stood. Its page is told so where it was closed; of one another took the place
   *  of, or whose member is gone, nothing is kept, not even that. */
  async #neverBegan<Ticket>(id: string, over: Beginning["over"], leave: () => void, ticket: Ticket): Promise<Ticket> {
    leave();
    if (over === "closed") await this.#noteEnd(id, no("opening-over"));
    await this.#plan();
    return ticket;
  }

  async #noteEnd(id: string, result: SignInResult): Promise<void> {
    const until = this.#deps.now() + limits.awayMs;
    await this.#deps.storage.put(`${ENDED}${id}`, { result, until } satisfies Ended);
  }

  /** Holds a sign-in's line until the sign-in is over or the line is lost. */
  #hold(id: string, standing: Standing, line: Line, leave: () => void): Live {
    const live: Live = { id, standing, line, joining: null, finished: () => {}, over: false };
    this.#live.set(id, live);
    const reading = async (): Promise<void> => {
      let saved: Uint8Array | null = null;
      for (let frame = await line.next(); frame !== null; frame = await line.next()) {
        const { head, bytes } = frame;
        const { joining } = live;
        if (head.t === "page") {
          const to = joining !== null && joining.n === head.n ? joining.page : this.#leaving.get(Number(head.n));
          if (bytes !== null) to?.send(bytes);
        } else if (head.t === "page-close") this.#letGo(Number(head.n));
        else if (head.t === "finished") live.finished();
        else if (head.t === "saved") saved = bytes;
        else if (head.t === "signed-in") await this.#signedIn(live, head.way as Way, saved, bytes ?? new Uint8Array());
        else if (head.t === "not-signed-in") this.#deps.later(this.#finish(live, no(head.why as SignInEnd)));
        else await joining?.overseer.pass(frame);
      }
    };
    // What failed here is this program's own storage, and a sign-in whose outcome cannot be kept has kept nothing: it ends
    // as one whose container stopped.
    const held = reading()
      .catch(() => {})
      .then(async () => {
        live.finished();
        if (!live.over) await this.#finish(live, no("browser-stopped"));
      })
      .finally(() => {
        this.#live.delete(id);
        leave();
      });
    this.#deps.later(held);
    return live;
  }

  /** Keeps what a sign-in brought, in place of what was remembered there. */
  async #signedIn(live: Live, way: Way, saved: Uint8Array | null, sealed: Uint8Array): Promise<void> {
    const { standing } = live;
    const place = placeOf(standing);
    const remembered = await this.#one(async () => {
      if ((await this.#deps.storage.get(`${SIGN_IN}${live.id}`)) === undefined) return null;
      const before = await this.#row(place);
      const now = this.#deps.now();
      const { storage } = this.#deps;
      const isSaved =
        way === "box" ||
        saved !== null ||
        (way === "page" && (await storage.get<Uint8Array>(savedAt(place))) !== undefined);
      const row = {
        id: standing.as,
        turn: 1,
        way,
        since: now,
        used: now,
        asksAgain: false,
        saved: isSaved,
        presents: standing.presenting,
      };
      await this.#keepSealed(place, row, sealed, before, saved);
      if (saved === null && way !== "page") await storage.delete(savedAt(place));
      return Member.told(place, { ...row, parts: 0 });
    });
    // Forgotten or closed meanwhile: nothing of it is kept, and it was told so.
    // Not waited for: the page's last word comes over the line whose reader this is.
    if (remembered !== null) this.#deps.later(this.#finish(live, { ok: true, remembered }));
  }

  /** Ends a sign-in: tells its page, then whoever oversees it, and keeps how it ended for a page that comes back. */
  async #finish(live: Live, result: SignInResult, silently = false): Promise<void> {
    if (live.over) return;
    live.over = true;
    const { storage, wait } = this.#deps;
    try {
      await storage.delete(`${SIGN_IN}${live.id}`);
      if (!silently) await this.#noteEnd(live.id, result);
    } catch {
      // Its page is told all the same, and what still says that it stands is ended by the alarm.
    }
    const shown = new Promise<void>((resolve) => {
      live.finished = resolve;
    });
    await live.line.send({ t: "over", result });
    if (live.joining !== null) await Promise.race([shown, wait(2000)]);
    live.line.close();
    const { joining } = live;
    live.joining = null;
    await joining?.overseer.send({ t: "ended", result });
    joining?.overseer.close();
    joining?.page?.close();
    await this.#plan();
  }

  /** Ends the sign-ins at the places `which` names, those being begun among them, as what they were in was closed or
   *  forgotten; or, where another takes the place of one, so that its ticket stands for nothing any more. */
  async #endSignIns(which: (place: Place) => boolean, over: NonNullable<Beginning["over"]>): Promise<void> {
    for (const one of this.#beginning) if (which(one.place)) one.over ??= over;
    const replaced = over === "replaced";
    const standing = await this.#deps.storage.list<Standing>({ prefix: SIGN_IN });
    for (const [name, one] of standing) {
      if (!which(one)) continue;
      const id = name.slice(SIGN_IN.length);
      const live = this.#live.get(id);
      await this.#deps.storage.delete(name);
      if (live !== undefined) await this.#finish(live, no(replaced ? "left" : "opening-over"), replaced);
    }
  }

  // ---- joining a page to a sign-in ----

  /** The pages another has taken the place of, by their joining's number, until each was shown so. */
  readonly #leaving = new Map<number, PageSocket>();
  /** The joinings of a sign-in already over, whose pages this object tells of its end itself. */
  readonly #late = new Map<string, SignInResult>();

  /** Oversees a sign-in for a caller, for one joining of a page. */
  async oversee(caller: Line): Promise<void> {
    const say = (answer: Answer): Promise<void> => caller.send({ t: "answer", answer });
    const first = await caller.next();
    if (first === null) return;
    const [owner, id] = String(first.head.ticket).split(".");
    if (first.head.t !== "oversee")
      return say({ ok: false, code: "request-unknown", field: null, build: this.#deps.build });
    if (owner !== this.#owner || id === undefined) return say(no("ticket-over"));
    const ended = await this.#deps.storage.get<Ended>(`${ENDED}${id}`);
    const name = base64url(this.#deps.random(16));
    if (ended !== undefined && this.#deps.now() < ended.until) {
      this.#late.set(name, ended.result);
      await say({ ok: true, joining: name });
      await caller.send({ t: "ended", result: ended.result });
      await this.#deps.wait(limits.startMs);
      this.#late.delete(name);
      return;
    }
    const live = this.#live.get(id) ?? (await this.#resume(id));
    if (live === null || live.over) return say(no("ticket-over"));
    await this.#part(live, true);
    const n = ++this.#joinings;
    const joining: Joining = { n, name, overseer: caller, began: this.#deps.now(), page: null };
    live.joining = joining;
    await this.#awaySince(live, null);
    await say({ ok: true, joining: name });
    await live.line.send({ t: "ruled" });
    await this.#plan();
    for (let frame = await caller.next(); frame !== null; frame = await caller.next())
      if (live.joining === joining && frame.head.t === "ruling") await live.line.pass(frame);
    if (live.joining === joining) await this.#part(live);
  }

  /** Takes up a sign-in that this object no longer has a line to, since it was itself ended meanwhile. */
  async #resume(id: string): Promise<Live | null> {
    const standing = await this.#deps.storage.get<Standing>(`${SIGN_IN}${id}`);
    if (standing === undefined) return null;
    const line = this.#deps.machine.running ? await this.#deps.machine.line({ t: "resume", id }, null) : null;
    if (line === null) {
      await this.#deps.storage.delete(`${SIGN_IN}${id}`);
      await this.#noteEnd(id, no("browser-stopped"));
      return null;
    }
    this.#pages++;
    return this.#hold(id, standing, line, () => this.#pages--);
  }

  async #awaySince(live: Live, away: number | null): Promise<void> {
    if (live.over) return;
    Object.assign(live, { standing: { ...live.standing, away } });
    await this.#deps.storage.put(`${SIGN_IN}${live.id}`, live.standing);
  }

  /** Ends a joining and leaves the sign-in standing. Where another page takes it up, the one before is first shown so:
   *  its last word comes from the container, sealed as all the rest, once that other has joined. */
  async #part(live: Live, taken = false): Promise<void> {
    const { joining } = live;
    if (joining === null) return;
    live.joining = null;
    const { page, n, overseer } = joining;
    // Were it not kept since when, the page is let go of all the same.
    await this.#awaySince(live, this.#deps.now()).catch(() => {});
    await live.line.send({ t: "unruled" });
    await overseer.send({ t: "ended", result: no("still-open") satisfies Refused<StillOpen> });
    overseer.close();
    if (page !== null) this.#leaving.set(n, page);
    if (taken) this.#deps.later(this.#deps.wait(5000).then(() => this.#letGo(n)));
    else this.#letGo(n);
    await this.#plan();
  }

  #letGo(n: number): void {
    this.#leaving.get(n)?.close();
    this.#leaving.delete(n);
  }

  /** Joins a page's connection to the sign-in it was let in to. */
  page(joiningName: string, socket: PageSocket): boolean {
    const late = this.#late.get(joiningName);
    if (late !== undefined) {
      const host = new ViewHost(this.#deps.random(32), {
        out: (bytes) => socket.send(bytes),
        did: () => {},
        ready: () => this.#deps.later(host.show({ shows: "over", result: late })),
      });
      socket.on(
        (bytes) => host.heard(bytes),
        () => {},
      );
      return true;
    }
    const live = [...this.#live.values()].find(({ joining }) => joining?.name === joiningName);
    const joining = live?.joining ?? null;
    if (live === undefined || joining === null || joining.page !== null) return false;
    joining.page = socket;
    const { n } = joining;
    const { later } = this.#deps;
    later(live.line.send({ t: "page-joined", n }));
    socket.on(
      (bytes) => later(live.line.send({ t: "page", n }, bytes)),
      () => {
        later(live.line.send({ t: "page-left", n }));
        if (live.joining === joining) later(this.#part(live));
      },
    );
    return true;
  }

  // ---- changing the secret, and forgetting ----

  changeSecret(from: MemberSecret, to: MemberSecret): Promise<{ readonly ok: true } | Refused<"secret-other">> {
    return this.#one(async () => {
      const key = await this.#memberKey(from);
      if (key !== null) await this.#keepKey(key, to);
      // Done before, or nothing is remembered that anything could open.
      else if ((await this.#rows()).size > 0 && (await this.#memberKey(to)) === null) return no("secret-other");
      return { ok: true };
    });
  }

  forgetSaved(place: Place): Promise<Forgotten> {
    return this.#one(async () => {
      const row = await this.#row(place);
      if (row !== undefined && row.way !== "page") return this.#forget(place);
      if (row === undefined || !row.saved) return { ok: true, places: 0 };
      await this.#deps.storage.delete(savedAt(place));
      await this.#deps.storage.put(placeAt(place), { ...row, saved: false });
      for (const { standing, line } of this.#live.values())
        if (placeAt(standing) === placeAt(place)) await line.send({ t: "forget-saved" });
      return { ok: true, places: 1 };
    });
  }

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  forgetPlace(place: Place): Promise<Forgotten> {
    return this.#one(() => this.#forget(place));
  }

  async #forget(place: Place): Promise<Forgotten> {
    const { storage } = this.#deps;
    const name = placeAt(place);
    const openings = await storage.list<Held>({ prefix: OPENING });
    await storage.delete([...openings].filter(([, held]) => placeAt(held) === name).map(([key]) => key));
    this.#stopVisits((under) => under.at === name);
    await this.#endSignIns((at) => placeAt(at) === name, "closed");
    const row = await this.#row(place);
    await storage.delete([name, savedAt(place)]);
    if (row !== undefined) await this.#dropSealed(row);
    // The last to go takes the member's key with it, so that the next is made under the secret they have then.
    if (!(await this.#needsKey())) await storage.delete(MEMBER);
    await this.#plan();
    return { ok: true, places: row === undefined ? 0 : 1 };
  }

  forgetMember(): Promise<Forgotten> {
    return this.#one(async () => {
      const { storage, machine, asleep } = this.#deps;
      // The key first: whatever is cut off after it, nothing opens any more.
      await storage.delete(MEMBER);
      this.#stopVisits(() => true);
      await this.#endSignIns(() => true, "forgotten");
      const places = (await this.#rows()).size;
      await machine.halt();
      await this.#counted(() => asleep(this.#owner));
      await storage.deleteAlarm();
      await storage.deleteAll();
      return { ok: true, places };
    });
  }

  // ---- time ----

  /** Sets the alarm for the next thing that time alone brings about. */
  async #plan(): Promise<void> {
    const { storage, machine } = this.#deps;
    const [openings, standing, ended] = await Promise.all([
      storage.list<Held>({ prefix: OPENING }),
      storage.list<Standing>({ prefix: SIGN_IN }),
      storage.list<Ended>({ prefix: ENDED }),
    ]);
    const times = [
      ...[...openings.values(), ...ended.values()].map(({ until }) => until),
      ...[...standing.values()].flatMap(({ began, away }) => [
        began + limits.signInMs,
        ...(away === null ? [] : [away + limits.awayMs]),
      ]),
      ...[...this.#live.values()].flatMap(({ joining }) => (joining === null ? [] : [joining.began + limits.joinMs])),
      ...(machine.running || this.#busyUntil > 0 ? [Math.min(this.#told + AWAKE_MS, this.#restAt())] : []),
    ];
    if (times.length === 0) await storage.deleteAlarm();
    else await storage.setAlarm(Math.max(Math.min(...times), this.#deps.now() + 1000));
  }

  /** When the container may be ended, if nothing begins before. */
  #restAt(): number {
    return this.#pages > 0 ? Number.POSITIVE_INFINITY : this.#busyUntil;
  }

  /** What the object does when its alarm fires. */
  async tick(): Promise<void> {
    const { storage, machine, now, awake, asleep } = this.#deps;
    await this.#one(async () => {
      for (const prefix of [OPENING, ENDED]) {
        const held = await storage.list<{ readonly until: number }>({ prefix });
        await storage.delete([...held].filter(([, { until }]) => until <= now()).map(([name]) => name));
      }
      for (const [name, one] of await storage.list<Standing>({ prefix: SIGN_IN })) {
        const { began, away } = one;
        // The object was itself ended while a page was joined, and that page has not come back yet.
        if (away === null && !this.#live.has(name.slice(SIGN_IN.length)))
          await storage.put(name, { ...one, away: now() } satisfies Standing);
        const lapsed = began + limits.signInMs <= now();
        if (!lapsed && (away === null || away + limits.awayMs > now())) continue;
        const live = this.#live.get(name.slice(SIGN_IN.length)) ?? (await this.#resume(name.slice(SIGN_IN.length)));
        if (live !== null) await this.#finish(live, no(lapsed ? "lapsed" : "left"));
      }
    });
    for (const live of this.#live.values())
      if (live.joining !== null && live.joining.began + limits.joinMs <= now()) await this.#part(live);
    // A sign-in that waits for its page is in the container alone, whether or not this object has a line to it.
    const waits = (await storage.list({ prefix: SIGN_IN, limit: 1 })).size > 0;
    // Whoever comes while the container is being ended wakes the next, and is not to be taken for gone with this one.
    const gone = () => this.#counted(async () => (this.#pages > 0 ? undefined : asleep(this.#owner)));
    if (machine.running && !waits && this.#restAt() <= now()) {
      this.#busyUntil = 0;
      await machine.halt();
      await gone();
    } else if (machine.running) {
      await this.#counted(() => awake(this.#owner));
      this.#told = now();
    } else if (this.#busyUntil > 0 && this.#pages === 0) {
      // It ended by itself.
      this.#busyUntil = 0;
      await gone();
    } else this.#told = now();
    await this.#plan();
  }
}

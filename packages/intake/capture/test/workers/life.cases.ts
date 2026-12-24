// The life of a request, walked from its own table: each line, from each place it names, brought about by what brings it
// about in use. Every write of a request's row is seen in the storage itself, whoever made it, and must be a line of the
// table; and every line must be seen.
import assert from "node:assert/strict";
import { fetchAddress, keepBrowser, type Mandate, openSourceSignIn } from "@civicsmith/intake-fetch";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { askHold, sql } from "@civicsmith/kernel-store";
import { type Case, type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import {
  actor,
  aiIn,
  at,
  bytesOf,
  DAY,
  HOUR,
  MINUTE,
  SCHEDULER,
  TIPS,
  value,
  type Who,
  type World,
} from "@civicsmith/world";
import {
  askForCapture,
  type CaptureRequestId,
  captureAddress,
  captureUnder,
  cutPaidAddress,
  expungeDocument,
  type InformationId,
  registerRunReader,
  requestCapture,
  requestsEnded,
  retryCaptureRequest,
  takeOverCaptureRequest,
  withdrawCaptureRequest,
} from "../../contract.ts";
import { cutRequests, workOn, workRequests } from "../../src/advance.ts";
import { intended, putWhole } from "../../src/keep.ts";
import {
  type Count,
  type Happening,
  isForAlarm,
  LIFE,
  LIMITS,
  type Line,
  type Place,
  placeOf,
  signedIn,
} from "../../src/life.ts";
import { notCaptured } from "../../src/outcomes.ts";
import { closePlan, isOpen, partRows } from "../../src/plan.ts";
import { insert, rowOf, update } from "../../src/rows.ts";
import { arrivalRows, requestRow } from "../../src/sight.ts";
import { ARRIVAL, LOAD, REQUEST, type RequestRow } from "../../src/tables.ts";
import { answerOf, type Said, SECRET, serves, signsIn, sweep } from "./sources.ts";
import { capturingOf, outsideOf, stateOf, world, writesRequest } from "./world.ts";

const HOST = "https://records.example.gov";
const MiB = 1_048_576;
const COUNTS = Object.keys(LIMITS) as readonly Count[];
/** Each count at one, so that a count that goes up, goes back or stays is told from any other. */
const ONCE = Object.fromEntries(COUNTS.filter((one) => one !== "whole").map((one) => [one, 1]));
const LINES = Object.entries(LIFE).flatMap(([event, lines]) =>
  Object.entries(lines as Readonly<Record<string, Line>>).map(([name, line]) => ({ name: `${event}.${name}`, line })),
);

// ---- what a line says of a write ----

const OVER: readonly string[] = ["captured", "refused", "expired", "withdrawn"];
const STANDING = ["state", "until_at", "claim_mark", "claim_until", "refusal", "browser"];
const ENDED = ["ended_at", "ended_unattended", "end_n", "end_was"];
const OF_THE_LOGIN = [...STANDING, ...ENDED, "tries", "sign_place", "public_only", "expires"];

/** In what a write of a row is not what the line says, in words; none where it is. */
function faults(line: Line, before: RequestRow | null, after: RequestRow | null): readonly string[] {
  const { to, counts, takes = [], sets = {}, lets = [] } = line;
  const found: string[] = [];
  const holds = (is: boolean, what: string) => void (is || found.push(what));
  const from = before === null ? "none" : placeOf(before);
  holds(line.from.includes(from), `from ${from}`);
  if (after === null || to === "none") {
    holds(after === null && to === "none", `to ${after === null ? "none" : placeOf(after)}`);
    return found;
  }
  const stood = before ?? after;
  const parts = after.document === null ? "" : "_parts";
  const rests = !signedIn(stood) ? "due" : isForAlarm(stood) ? "to_file" : "login";
  const goes = to === "rest" ? rests : to;
  const place = goes === "due" || goes === "work" || goes === "login" ? goes + parts : goes === "same" ? from : goes;
  if (to === "gone") holds(after.address === "" && after.document === null, "its end alone");
  else if (to !== "before") holds(placeOf(after) === place, `to ${placeOf(after)}`);

  const none = counts === "all" || to === "gone";
  for (const count of to === "before" ? [] : COUNTS) {
    const was = before?.tries?.[count] ?? 0;
    const said = none ? "none" : (counts?.[count] ?? (count === `stopped_${stood.step}` ? counts?.stopped : undefined));
    const is = said === "none" ? 0 : said === "up" ? was + 1 : said === "spent" ? LIMITS[count] : was;
    holds((after.tries?.[count] ?? 0) === is, `${count} ${was} -> ${after.tries?.[count] ?? 0}`);
  }

  const ends = OVER.includes(to) || to === "gone";
  const comes = takes.includes("document");
  const may = new Set<string>([
    ...takes,
    ...Object.keys(sets),
    ...(to === "same" ? [] : to === "before" ? OF_THE_LOGIN : STANDING),
    ...(counts === undefined ? [] : ["tries"]),
    ...(lets.includes("bytes") ? ["served"] : []),
    ...(line.forgets === undefined ? [] : ["sign_place", "public_only"]),
    ...(ends || comes || line.item === true || line.goesOn === true ? ENDED : []),
    ...(ends ? ["tries", "visit", "served", "sign_place", "failed"] : []),
  ]);
  if (before !== null && to !== "gone")
    for (const [column, is] of Object.entries(after)) {
      const same = JSON.stringify(is) === JSON.stringify(before[column as keyof RequestRow]);
      holds(same || may.has(column), `${column} changed`);
    }
  for (const [column, is] of Object.entries(sets)) holds(after[column as keyof RequestRow] === is, `${column} is set`);
  if (lets.includes("bytes")) holds(after.served === null, "its bytes");
  if (to !== "same" && to !== "before") {
    const { refusal, browser } = after;
    if (line.tells === undefined) holds(refusal === null, "told with nothing");
    if (line.tells === "answer") holds(refusal !== null && typeof refusal === "object", "told with an answer");
    if (line.tells === "word") holds(refusal === null || typeof refusal === "string", "told with a word");
    const said = line.browser === "kept" ? (before?.browser ?? null) : (line.browser ?? null);
    holds(line.browser === "given" || browser === said, "what is said of the browser");
  }
  if (before !== null && before.document === null && ((ends && to !== "gone") || comes)) {
    holds(after.ended_at !== null, "when it ended");
    holds((after.end_n !== before.end_n) === (after.asked_by !== "member"), "its place in the feed");
    holds(line.item === true || !after.ended_unattended, "an item");
    holds(after.end_was === null, "no end of before");
  }
  return found;
}

// ---- the walk ----

type Asker = "member" | "run" | "act";
type Seen = {
  readonly names: readonly string[];
  readonly before: RequestRow | null;
  readonly after: RequestRow | null;
};
class Walk {
  readonly w: World;
  private readonly storage: DurableObjectState["storage"];
  private readonly rows = new Map<number, RequestRow>();
  private seen: Seen[] = [];
  private pages = 0;
  /** Whether the team's files can be reached; and after how many more readings they no longer can. */
  files = true;
  awayAfter: number | null = null;

  constructor(state: DurableObjectState, env: CasesEnv) {
    const bucket = new Proxy(env.FILES, {
      get: (on, name) => {
        const held = Reflect.get(on, name);
        if (typeof held !== "function") return held;
        return (...given: unknown[]) => {
          if (!this.files || this.awayAfter === 0) return Promise.reject(new Error("the files are away"));
          if (this.awayAfter !== null) this.awayAfter -= 1;
          return held.apply(on, given);
        };
      },
    });
    this.storage = state.storage;
    this.w = world(state, { ...env, FILES: bucket });
  }
  get state() {
    return stateOf(this.w);
  }
  /** Has the storage itself keep each write of a request's row, in order. */
  async begins(): Promise<void> {
    await this.w.ready();
    const { sql: db } = this.storage;
    const tables = db.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%capture%request'");
    const [{ name } = { name: "" }] = tables.toArray();
    assert.match(String(name), /request$/);
    db.exec(`CREATE TABLE walked AS SELECT 0 AS removed, * FROM ${name} WHERE 0`);
    for (const write of ["INSERT", "UPDATE"])
      db.exec(`CREATE TRIGGER walked_${write} AFTER ${write} ON ${name} BEGIN
                 INSERT INTO walked SELECT 0, * FROM ${name} WHERE n = NEW.n; END`);
    db.exec(`CREATE TRIGGER walked_DELETE AFTER DELETE ON ${name} BEGIN
               INSERT INTO walked (removed, n) VALUES (1, OLD.n); END`);
  }
  private written(): readonly Pick<Seen, "before" | "after">[] {
    const rows = this.storage.sql.exec("SELECT * FROM walked ORDER BY rowid").toArray();
    this.storage.sql.exec("DELETE FROM walked");
    return rows.map((row) => {
      const n = Number(row.n);
      const before = this.rows.get(n) ?? null;
      const after = Number(row.removed) === 1 ? null : rowOf(REQUEST, row as never);
      if (after === null) this.rows.delete(n);
      else this.rows.set(n, after);
      return { before, after };
    });
  }
  /** Finds each write since the last time in the table. */
  private explained(): void {
    for (const { before, after } of this.written()) {
      const all = LINES.map(({ name, line }) => ({ name, not: faults(line, before, after) }));
      const names = all.filter(({ not }) => not.length === 0).map(({ name }) => name);
      const nearest = [...all].sort((a, b) => a.not.length - b.not.length).slice(0, 3);
      const from = before === null ? "none" : placeOf(before);
      assert(names.length > 0, `no line of the table is this step from ${from}: ${JSON.stringify(nearest)}`);
      this.seen.push({ names, before, after });
    }
  }
  /** Writes a row as a line is to find it, which is no step of the package's. */
  hand(request: string, to: Partial<RequestRow>): void {
    this.explained();
    writesRequest(this.w, request, to);
    this.written();
  }
  row(request: string): RequestRow {
    return requestRow(this.state, request) ?? assert.fail("the request is gone");
  }

  /** Has the storage refuse every write of a page's part meanwhile. */
  async whilePartsCannotLand(work: () => Promise<unknown>): Promise<void> {
    const { sql: db } = this.storage;
    const tables = db.exec(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%capture%\\_part' ESCAPE '\\'",
    );
    db.exec(
      `CREATE TRIGGER part_defect BEFORE UPDATE ON ${tables.one().name} BEGIN SELECT RAISE(ABORT, 'a defect'); END`,
    );
    await work();
    db.exec("DROP TRIGGER part_defect");
  }

  /** Goes one line from one place. */
  async goes(name: string, line: Line, from: Place | "none", drive: Drive): Promise<void> {
    this.w.clock.advance(DAY);
    this.files = true;
    this.seen = [];
    let request: CaptureRequestId | null = null;
    let looks = this.looks();
    await drive(this, from, (one) => {
      this.explained();
      this.seen = [];
      request = one ?? null;
      looks = this.looks();
    });
    this.explained();
    const step = this.seen.find(
      ({ names, before }) => names.includes(name) && (before === null ? "none" : placeOf(before)) === from,
    );
    const steps = this.seen.map(({ names, before }) => [before === null ? "none" : placeOf(before), names]);
    assert(step !== undefined, `${name} from ${from} was not seen, but ${JSON.stringify(steps)}`);
    const filed = this.seen.some(({ names }) => names.some((one) => one.startsWith("filed.")));
    const isLast = step === this.seen.at(-1) && !filed;
    this.lands(line, step, this.looks() - looks, request, isLast);
  }
  /** What goes with a line and is not in the row, or turns on the clock, which stood still since. */
  private lands(line: Line, { before, after }: Seen, looks: number, request: string | null, isLast: boolean): void {
    const { state, w } = this;
    const { waits, counts } = line;
    const place = after === null ? null : placeOf(after);
    if (after !== null && (place === "due" || place === "due_parts" || place === "to_file") && waits !== undefined) {
      const until = Date.parse(after.until_at ?? "") - w.clock.now();
      if (waits === "now") assert.equal(until, 0);
      else if (waits === "until") assert(until >= MINUTE);
      else if (waits === "kept")
        assert.equal(until, Math.max(0, Date.parse(before?.until_at ?? "") - w.clock.now() || 0));
      else {
        const [up = ""] = Object.entries(counts ?? {}).find(([, becomes]) => becomes === "up") ?? [];
        const times = before?.tries?.[up === "stopped" ? `stopped_${before.step}` : up] ?? 0;
        assert.equal(until, waits[Math.min(times, waits.length - 1)]);
      }
    }
    if (line.look === "attempt") assert(looks > 0, "the attempt is told");
    if (line.look === "earlier_failure" && before?.failed != null) assert(looks > 0, "the failure is told");
    // Where more happened, what that told isn't told apart.
    if (isLast && line.look === undefined) assert.equal(looks, 0, "nothing is told");
    const document = after?.document ?? null;
    if (line.givesUp !== undefined && document !== null) assert(!isOpen(state, document), "its parts are given up");
    if (request !== null && (line.lets?.includes("loads") || line.givesUp !== undefined))
      assert.equal(state.rows(sql`SELECT 1 AS kept FROM ${LOAD} WHERE request = ${request}`).length, 0, "its loads");
  }
  private looks(): number {
    const { sql: db } = this.storage;
    const names = db.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%look%'").toArray();
    return names.reduce((all, { name }) => all + Number(db.exec(`SELECT COUNT(*) AS n FROM ${name}`).one().n), 0);
  }

  // ---- what the lines need ----

  address(): string {
    this.pages += 1;
    return `${HOST}/walk/${this.pages}`;
  }
  /** Has the browser say this of an address, or of whatever is visited. */
  says(address: string, answer: object | (() => object | Promise<object>)): void {
    outsideOf(this.w).sources.set(address, (typeof answer === "function" ? answer : () => answer) as never);
  }
  visits(answer: (asked: { readonly address: string; readonly what: string }) => object | Promise<object>): void {
    outsideOf(this.w).visits.visit = (async (asked: never) => answer(asked)) as never;
  }
  private place: Awaited<ReturnType<typeof signsIn>> | null = null;
  async signIn() {
    this.place ??= await signsIn(this.w);
    return { place: this.place, secret: SECRET, chargeShown: null } as const;
  }
  private swept: ReturnType<typeof sweep> | null = null;
  async sweep() {
    this.swept ??= sweep(this.w);
    keepBrowser(outsideOf(this.w).fetching, await this.w.as("ann"));
    return this.swept;
  }
  readonly run = aiIn(TIPS);
  private runs = false;
  async runsFor(): Promise<void> {
    if (this.runs) return;
    this.runs = true;
    const mandate: Mandate = { member: actor("ann"), covers: () => true, finishes: false, directsLogin: () => true };
    outsideOf(this.w).mandates.set("run", () => mandate);
    value(registerRunReader(capturingOf(this.w), () => ({ member: actor("ann") })));
    keepBrowser(outsideOf(this.w).fetching, await this.w.as("ann"));
  }
  async runAsks(address: string, signed: boolean) {
    await this.runsFor();
    if (!signed) return this.w.ask(this.run, requestCapture, { address, page: "as_served", signIn: null });
    const { place } = await this.signIn();
    const run = (await this.w.as(this.run)).run?.id as string as Id<string>;
    const given = { place, run, secret: SECRET };
    const until = at(this.w.clock.now() + 15 * MINUTE);
    Object.assign(outsideOf(this.w).visits, {
      open: async () => ({ ok: true, opening: `opening-${this.pages}`, until }),
    });
    const { opening } = value(await openSourceSignIn(outsideOf(this.w).fetching, await this.w.as("ann"), given));
    return this.w.ask(this.run, requestCapture, { address, page: "as_served", signIn: { place, opening } } as never);
  }
  /** A member's capture there and then. */
  captures(address: string, over: object = {}, who: Who = "ann") {
    return this.w.ask(who, captureAddress, {
      address,
      page: "as_served",
      weighing: { classification: "fact", criticality: "supporting" },
      purpose: { question: null, project: null },
      archiveSave: "declined",
      signIn: null,
      ...over,
    } as never);
  }
  requestAt(address: string): CaptureRequestId {
    const [row] = this.state.rows(
      sql`SELECT request FROM ${REQUEST} WHERE address = ${address} ORDER BY n DESC LIMIT 1`,
    );
    return String(row?.request ?? assert.fail(`no request of ${address}`)) as CaptureRequestId;
  }
  /** Asks for an address that nothing has answered yet, by whom it is wanted. */
  async asked(by: Asker = "member", over: object = {}, address = this.address()): Promise<CaptureRequestId> {
    if (by === "run") await this.runAsks(address, false);
    else if (by === "act") {
      const { order } = await this.sweep();
      const answers = outsideOf(this.w).sources.get(address);
      this.says(address, this.full());
      value(await captureUnder(capturingOf(this.w), await this.w.as(SCHEDULER), { ...order(address), ...over }));
      if (answers !== undefined) outsideOf(this.w).sources.set(address, answers);
    } else {
      const weighing = { classification: "fact", criticality: "supporting" } as const;
      const purpose = { question: null, project: null };
      const given = { address, page: "as_served", weighing, purpose, archiveSave: "declined", ...over } as const;
      await this.w.done("ann", askForCapture, given);
    }
    return this.requestAt(address);
  }
  readonly full = () => ({ ok: false, code: "browser-full", until: at(this.w.clock.now() + HOUR) }) as const;
  /** A page whose one part is still to come, captured by whom it is wanted. */
  async page(by: Asker = "member"): Promise<CaptureRequestId> {
    const address = this.address();
    this.says(`${address}.png`, this.full());
    serves(this.w, address, html(`<p>Page ${address}.</p><img src="${address}.png">`));
    const request = await this.asked(by, {}, address);
    this.hand(request, { until_at: at(this.w.clock.now()) });
    await this.works(request);
    const { document } = this.row(request);
    assert(document !== null && isOpen(this.state, document));
    return request;
  }
  /** A request at a place, each count at one, with what a rendering loaded, and with an earlier failure to tell of. */
  async stands(place: Place, by: Asker = "member", to: Partial<RequestRow> = {}): Promise<CaptureRequestId> {
    const has = place.endsWith("_parts") || place === "captured";
    const request = has ? await this.page(by) : await this.asked(by);
    const { w, state } = this;
    const sign_place = place.startsWith("login") || place === "to_file" ? (await this.signIn()).place : null;
    const claim = { claim_mark: "another call", claim_until: at(w.clock.now() + HOUR), until_at: null };
    const now = at(w.clock.now());
    const until_at = at(w.clock.now() + 2 * HOUR);
    const refusal = notCaptured("source_refused", { reason: "forbidden", status: 403 });
    const by_place = {
      due: { state: "waiting", until_at },
      work: { state: "working", ...claim },
      login: { state: "needs_login", until_at: null, sign_place },
      to_file: { state: "working", until_at, sign_place, step: "keep" },
      due_parts: { state: "captured", until_at },
      work_parts: { state: "captured", ...claim },
      login_parts: { state: "needs_login", until_at: null, sign_place, public_only: false },
      captured: { state: "captured", until_at: null },
      refused: { state: "refused", until_at: null, refusal, ended_at: now, ended_unattended: by === "member" },
      expired: { state: "expired", until_at: null, ended_at: now },
      withdrawn: { state: "withdrawn", until_at: null, ended_at: now },
    } as const satisfies Record<Place, Partial<RequestRow>>;
    const over = OVER.includes(place);
    const failed = over || has ? {} : { failed: await this.failure() };
    const said = over ? {} : ({ tries: ONCE, browser: "browser_down" } as const);
    this.hand(request, { ...by_place[place], ...said, ...failed, ...to });
    const load = { request, seq: 999, address: `${HOST}/loaded`, kind: "Font", outcome: "still_open" } as const;
    state.transact(null, (tx) => ({ ok: true as const, value: insert(tx, LOAD, load) }));
    return request;
  }
  private look: RequestRow["failed"] = null;
  private async failure(): Promise<RequestRow["failed"]> {
    if (this.look === null) {
      const address = this.address();
      await this.captures(address);
      this.look = this.row(this.requestAt(address)).failed;
      assert(this.look !== null);
    }
    return this.look;
  }
  /** One call at a request, as the alarm makes it, or as its member does who is signed in. */
  async works(request: CaptureRequestId, signed = false) {
    const until = this.w.clock.now() + HOUR;
    const signIn = signed ? await this.signIn() : null;
    return workOn(this.state, await this.w.as(signed ? "ann" : SCHEDULER), request, { signIn, until, patient: true });
  }
  /** A page that is to be rendered, its address answered: a shell, or one asked for as it is seen. */
  async toRender(shell: boolean, tries: RequestRow["tries"] = null): Promise<CaptureRequestId> {
    const address = this.address();
    serves(this.w, address, shell ? html(SHELL) : html("<main><p>The agenda, item by item.</p></main>"));
    await this.captures(address, { page: "as_seen" });
    const request = this.requestAt(address);
    assert.equal(this.row(request).step, "render");
    this.hand(request, { tries });
    return request;
  }
  shows(document: string): void {
    this.visits(({ address, what }) =>
      what === "rendered"
        ? {
            ok: true,
            what,
            observed: this.seenAt(address, "text/html"),
            document: bytesOf(document),
            ended: "settled",
            asksPassword: false,
            engine: "an engine",
            window: null,
            locale: null,
            timeZone: null,
            origins: null,
          }
        : { ok: true, what, observed: this.seenAt(address, "text/plain"), body: new Response(document).body },
    );
  }
  private readonly seenAt = (address: string, type: string) => ({
    sent: [],
    redirects: [],
    servedFrom: address,
    status: 200,
    headers: [{ name: "content-type", value: type }],
    at: at(this.w.clock.now()),
  });
  leaves(who: string, active = false): void {
    const member = this.w.here.members.get(who) ?? assert.fail(`no member ${who}`);
    member.active = active;
  }
  documentOf(request: string): InformationId {
    return this.row(request).document ?? assert.fail("nothing is in");
  }
  expunges(document: InformationId) {
    const ground = { ground: "unlawful_to_hold" } as const;
    return this.w.done("ann", expungeDocument, { document, ground, reason: "It was stolen." });
  }
  /** Asks fetch of an address for its visit alone. */
  async visitOf(address: string, request: CaptureRequestId): Promise<RequestRow["visit"]> {
    const { fetching } = outsideOf(this.w);
    const directedBy = { directed: "act", kind: "request", act: request } as const;
    const got = await fetchAddress(
      fetching,
      await this.w.as(SCHEDULER),
      { address, directedBy, signIn: null } as never,
      { routes: "any", mostBytes: MiB, answerWithinMs: MINUTE, unlessChanged: null, from: null },
    );
    assert(got.ok && got.value.answer === "served");
    await got.value.body.stop();
    return got.value.visit;
  }
}

const html = (body: string): Said => ({ type: "text/html", body: `<!doctype html><html><body>${body}</body></html>` });
const DATA = `<script id="__NEXT_DATA__" type="application/json">{"props":"${"x".repeat(4000)}"}</script>`;
const SHELL = `<div id="root"></div>${DATA}<script src="/static/js/main.4f2a.js"></script>`;
const STOPPED = { ok: false, code: "browser-stopped" } as const;
const FAILS = { ok: false, code: "unreachable" } as const;
const NOT_REMEMBERED = { ok: false, code: "not-remembered" } as const;

/** Brings a line about from a place. `now` says that what comes next is the line's: of which request, where its files
 *  are looked at too. */
type Drive = (walk: Walk, from: Place | "none", now: (request?: CaptureRequestId) => void) => Promise<unknown>;
const died = (walk: Walk) => ({ claim_until: at(walk.w.clock.now()) });
const parts = (place: string): boolean => place.endsWith("_parts");
const LAST = { died: 2 } as const;

/** Has the alarm work a request from its place, with this answered at its address, or for the part of its page. */
const alarm =
  (answer: object | ((walk: Walk) => object), to: Partial<RequestRow> = {}, by: Asker = "member"): Drive =>
  async (walk, from, now) => {
    const said = typeof answer === "function" && answer.length > 0 ? (answer as (walk: Walk) => object)(walk) : answer;
    const request = await walk.stands(parts(from) ? "due_parts" : "due", by, {
      until_at: at(walk.w.clock.now()),
      tries: null,
      ...to,
    });
    const { address } = walk.row(request);
    walk.says(parts(from) ? `${address}.png` : address, said);
    now(request);
    await walk.works(request);
  };
/** Has the work of a request throw, as a defect of the package's own would have it. */
const throwing =
  (to: Partial<RequestRow>, asPartLands = false): Drive =>
  async (walk, from, now) => {
    const due = parts(from) ? "due_parts" : "due";
    const request = await walk.stands(due, "member", { until_at: at(walk.w.clock.now()), tries: null, ...to });
    serves(walk.w, `${walk.row(request).address}.png`, { type: "image/png", body: "a picture" });
    if (!asPartLands) walk.hand(request, { address: "no address at all" });
    now(request);
    const works = () => assert.rejects(walk.works(request));
    await (asPartLands ? walk.whilePartsCannotLand(works) : works());
  };
/** Has a page that is to be rendered meet this. */
const rendering =
  (shell: boolean, tries: RequestRow["tries"], meets: (walk: Walk) => void): Drive =>
  async (walk, _from, now) => {
    const request = await walk.toRender(shell, tries);
    meets(walk);
    now(request);
    await walk.works(request);
  };
const DRIVES: {
  readonly [E in Happening]: { readonly [L in keyof (typeof LIFE)[E]]: Drive };
} = {
  asked: {
    signed_in: async (walk) => {
      const signIn = await walk.signIn();
      walk.visits(() => STOPPED);
      await walk.captures(walk.address(), { signIn });
    },
    for_its_turn: (walk) => walk.asked(),
  },
  login_given: {
    goes_on: async (walk, from, now) => {
      const signIn = await walk.signIn();
      const request = await walk.stands(from as Place, "member", { state: "needs_login", sign_place: signIn.place });
      walk.visits(() => STOPPED);
      now();
      await walk.w.ask("ann", retryCaptureRequest, { request, signIn });
    },
    anew: async (walk, from, now) => {
      const signIn = await walk.signIn();
      const request = await walk.stands(from as Place, from === "refused" ? "member" : "run");
      walk.visits(() => STOPPED);
      now(request);
      if (from === "refused") await walk.w.ask("ann", retryCaptureRequest, { request, signIn });
      else await walk.runAsks(walk.row(request).address, true);
    },
  },
  tried_again: {
    its_turn: async (walk, _from, now) => {
      const request = await walk.stands("refused");
      now(request);
      await walk.w.done("ann", retryCaptureRequest, { request, signIn: null });
    },
  },
  login_refused: {
    still_wanted: async (walk, from, now) => {
      const signIn = await walk.signIn();
      const request = await walk.stands(from as Place, "run", { ended_unattended: true, expires: at(1) });
      const before = walk.row(request);
      assert.notEqual(before.refusal, "not_remembered");
      walk.visits(() => NOT_REMEMBERED);
      now();
      const answer = await walk.runAsks(before.address, true);
      assert.partialDeepStrictEqual(answer, { ok: false, code: "not_remembered" });
      assert.deepEqual(walk.row(request), { ...before, refusal: "not_remembered" });
      assert(signIn !== null);
    },
    as_before: async (walk, from, now) => {
      const signIn = await walk.signIn();
      const news = { ended_unattended: true, ended_at: at(walk.w.clock.now()) };
      const request = await walk.stands(from === "login" ? "refused" : "login_parts", "member", news);
      const before = walk.row(request);
      walk.visits(() => NOT_REMEMBERED);
      now();
      assert.equal(await walk.w.refused("ann", retryCaptureRequest, { request, signIn }), "not_remembered");
      assert.deepEqual(walk.row(request), before);
    },
  },
  never_asked: {
    removed: async (walk, from, now) => {
      const address = walk.address();
      if (from === "login") {
        const signIn = await walk.signIn();
        walk.visits(() => NOT_REMEMBERED);
        now();
        assert.partialDeepStrictEqual(await walk.captures(address, { signIn }), { ok: false, code: "not_remembered" });
        return;
      }
      // The act stands as the order is judged, and no more as fetch asks again.
      const { order, stands } = await walk.sweep();
      const { mandate } = stands;
      const later = from === "due" && mandate !== null ? { ...mandate, member: actor("who-left") } : null;
      let asked = 0;
      outsideOf(walk.w).mandates.set("sweep", () => {
        asked += 1;
        return asked === 1 ? mandate : later;
      });
      now();
      const answer = await captureUnder(capturingOf(walk.w), await walk.w.as(SCHEDULER), order(address));
      outsideOf(walk.w).mandates.set("sweep", () => stands.mandate);
      assert.partialDeepStrictEqual(answer, { code: from === "due" ? "member_gone" : "act_not_in_force" });
    },
  },

  taken: {
    begins: async (walk, from, now) => {
      if (from === "to_file") {
        await walk.runsFor();
        await walk.signIn();
        walk.shows("for subscribers");
        const address = walk.address();
        await walk.runAsks(address, true);
        const request = walk.requestAt(address);
        assert.equal(placeOf(walk.row(request)), "to_file");
        now();
        await walk.works(request);
        assert.equal(walk.row(request).state, "captured");
        return;
      }
      const signed = from.startsWith("login");
      const request = await walk.stands(from as Place, "member", signed ? {} : { until_at: at(walk.w.clock.now()) });
      walk.visits(() => STOPPED);
      now();
      await walk.works(request, signed);
    },
  },
  cut_off: {
    given_up: async (walk, from, now) => {
      const request = await walk.stands(from as Place, "member", { ...died(walk), tries: LAST });
      now(request);
      await walk.works(request);
      assert.partialDeepStrictEqual(walk.row(request).refusal, { why: "capture_stopped" });
    },
    part_given_up_signed_in: async (walk, from, now) => {
      const { place } = await walk.signIn();
      const to = { ...died(walk), public_only: false, sign_place: place, tries: { ...LAST, part_begun: 1 } };
      const request = await walk.stands(from as Place, "member", to);
      now();
      await walk.works(request);
      // It is told as not held once its member is back, and nobody is asked for it.
      let asked = 0;
      walk.visits(() => {
        asked += 1;
        return STOPPED;
      });
      await walk.works(request, true);
      assert.deepEqual([asked, placeOf(walk.row(request))], [0, "captured"]);
    },
    part_given_up: async (walk, from, now) => {
      const request = await walk.stands(from as Place, "member", { ...died(walk), tries: { ...LAST, part_begun: 1 } });
      now();
      await walk.works(request);
    },
    page_given_up: async (walk, from, now) => {
      const request = await walk.stands(from as Place, "member", { ...died(walk), tries: LAST });
      now(request);
      await walk.works(request);
    },
    wants_login: async (walk, from, now) => {
      const { place } = await walk.signIn();
      const signed = { sign_place: place, ...(from === "work" ? {} : { public_only: false }) };
      const request = await walk.stands(from as Place, "member", { ...died(walk), ...signed });
      now();
      await walk.works(request);
      assert.equal(walk.row(request).ended_unattended, true);
    },
    again: async (walk, from, now) => {
      const request = await walk.stands(from as Place, "member", died(walk));
      now();
      await walk.works(request);
    },
  },
  threw: {
    given_up: throwing({ tries: LAST }),
    part_given_up: throwing({ tries: LAST }, true),
    page_given_up: throwing({ tries: LAST }),
    put_off: throwing({ tries: { died: 1 } }),
  },
  leaves: {
    rest: async (walk, from) => {
      const address = walk.address();
      walk.says(`${address}.png`, walk.full());
      serves(walk.w, address, html(from === "work" ? SHELL : `<p>${address}</p><img src="${address}.png">`));
      await walk.captures(address);
    },
  },
  read_on: { rest: (walk, _from, now) => slowly(walk, now) },

  held: {
    told: async (walk, _from, now) => {
      const { order } = await walk.sweep();
      const busy = "https://busy.example.gov";
      serves(walk.w, `${busy}/a`, { status: 429, headers: { "retry-after": "3600" } });
      const ann = await walk.w.as("ann");
      value(await captureUnder(capturingOf(walk.w), ann, order(`${busy}/a`)));
      now();
      const answer = value(await captureUnder(capturingOf(walk.w), ann, order(`${busy}/b`)));
      assert.partialDeepStrictEqual(answer, { why: "host_held" });
    },
    waits: alarm((walk: Walk) => walk.full()),
  },
  login_needed: {
    waits: async (walk, from, now) => {
      const { place } = await walk.signIn();
      const signed = from === "work" ? {} : { public_only: false, sign_place: place };
      const request = await walk.stands(from === "work" ? "login" : "login_parts", "member", signed);
      walk.visits(() => (from === "work" ? NOT_REMEMBERED : { ok: false, code: "sign-in-asked" }));
      now();
      await walk.works(request, true);
    },
  },
  order_refused: {
    ended: withoutRight("due"),
    parts: withoutRight("due_parts"),
  },
  source_failed: {
    shell: rendering(true, { failed: 2 }, (walk) => walk.visits(() => FAILS)),
    as_served: rendering(false, { failed: 2 }, (walk) => walk.visits(() => FAILS)),
    ended: alarm(FAILS, { tries: { failed: 2 } }),
    again: alarm(FAILS, { tries: { failed: 1, stopped_fetch: 2 } }),
  },
  browser_stopped: {
    shell: rendering(true, { stopped_render: 2 }, (walk) => walk.visits(() => STOPPED)),
    as_served: rendering(false, { stopped_render: 2 }, (walk) => walk.visits(() => STOPPED)),
    ended: alarm(STOPPED, { tries: { stopped_fetch: 2, stopped_render: 1 } }),
    again: alarm(STOPPED, { tries: { stopped_fetch: 1, stopped_render: 2 } }),
  },
  store_away: { ended: filesAway(2), again: filesAway(1) },
  unrendered: {
    shell: rendering(true, null, (walk) => walk.shows(SHELL)),
    as_served: rendering(false, null, (walk) => walk.shows("")),
  },
  nothing_to_take: { ended: alarm((walk: Walk) => answerOf(walk.w, { status: 404 })) },

  visit_unknown: {
    asked_again: async (walk, _from, now) => {
      const request = await walk.toRender(true);
      walk.hand(request, { visit: "no visit that fetch gave" as never });
      now();
      await walk.works(request);
    },
  },
  copy_gone: {
    asked_whole: unchanged((walk, document) => {
      const cut = (tx: Parameters<typeof update>[0]) => update(tx, ARRIVAL, { document }, { cut: true });
      walk.state.transact(null, (tx) => ({ ok: true as const, value: cut(tx) }));
    }),
  },
  bytes_lost: {
    asked_again: async (walk, _from, now) => {
      const request = await walk.toRender(true);
      walk.hand(request, { step: "fetch" });
      now(request);
      await walk.works(request);
    },
  },
  body_begins: {
    after_another: alarm((walk: Walk) => answerOf(walk.w, { body: "a body" }), { tries: { read: 11, anew: 1 } }),
    first: alarm((walk: Walk) => answerOf(walk.w, { body: "a body" })),
  },
  body_kept: { piece: (walk, _from, now) => slowly(walk, now) },
  body_whole: { to_judge: alarm((walk: Walk) => answerOf(walk.w, { body: "it" }), { tries: { stopped_fetch: 2 } }) },
  source_unchanged: { to_file: unchanged(() => undefined) },
  judged: { goes_on: alarm((walk: Walk) => answerOf(walk.w, { body: "a body to judge" })) },
  rendered: {
    to_file: rendering(true, { stopped_render: 2 }, (walk) => walk.shows("<main><p>What it shows.</p></main>")),
  },
  visit_opened: {
    again: async (walk, _from, now) => {
      const request = await walk.toRender(true);
      walk.w.clock.advance(HOUR);
      walk.shows("<main><p>What it shows by then.</p></main>");
      now();
      await walk.works(request);
    },
  },
  came_in: { named: alarm((walk: Walk) => answerOf(walk.w, { body: "a body to file" })) },
  filed: {
    parts_to_come: (walk) => walk.page(),
    whole: async (walk, _from, now) => {
      const request = await walk.stands("due", "run", { until_at: at(walk.w.clock.now()) });
      serves(walk.w, walk.row(request).address, { body: "the whole of it" });
      now(request);
      await walk.works(request);
    },
  },

  part_begins: { counted: alarm((walk: Walk) => answerOf(walk.w, { type: "image/png", body: "a picture" })) },
  part_answered: { counted: alarm((walk: Walk) => walk.full(), { tries: ONCE }) },
  part_settled: {
    next: async (walk, from, now) => {
      const served = (on: Walk) => answerOf(on.w, { type: "image/png", body: "a seal" });
      if (from === "work_parts") return alarm(served, { tries: ONCE })(walk, from, now);
      // Another request of the page brings the part in, about which this one had counted.
      const { mine, theirs, address } = await together(walk);
      const { place } = await walk.signIn();
      const signed = { state: "needs_login", until_at: null, sign_place: place, public_only: false } as const;
      walk.hand(theirs, { tries: ONCE, ...(from === "login_parts" ? signed : {}) });
      walk.hand(mine, { until_at: at(walk.w.clock.now()) });
      walk.says(`${address}.png`, served(walk));
      now();
      await walk.works(mine);
    },
  },
  part_stopped: { counted: alarm(STOPPED) },
  part_store: {
    counted: async (walk, _from, now) => {
      const address = walk.address();
      const sheet = `${address}.css`;
      serves(walk.w, sheet, { type: "text/css", body: `p { color: red } /* ${sheet} */` });
      const pages = [1, 2, 3].map((n) => `${address}/${n}`);
      for (const one of pages)
        serves(walk.w, one, html(`<link rel="stylesheet" href="${sheet}"><p>The minutes of ${one}.</p>`));
      for (const one of pages) {
        walk.w.clock.advance(MINUTE);
        await walk.captures(one);
        const request = walk.requestAt(one);
        // Once two pages had it, it stands in for the third, whose own markup is read, and its file then can't be.
        if (one === pages.at(-1)) {
          now();
          walk.awayAfter = 1;
        }
        await walk.works(request);
      }
      walk.awayAfter = null;
    },
  },
  page_failed: { counted: pageAskedFor(() => FAILS) },
  page_reopened: {
    visit: async (walk, from, now) => {
      const request = await walk.page();
      walk.w.clock.advance(HOUR);
      walk.hand(request, { until_at: at(walk.w.clock.now()) });
      now();
      await walk.works(request);
      assert.equal(from, "work_parts");
    },
  },
  page_came: { visit: pageAskedFor(null) },
  parts_done: { ended: alarm((walk: Walk) => answerOf(walk.w, { type: "image/png", body: "the last" })) },

  withdrawn: { nothing_in: withdraws, parts: withdraws },
  taken_over: {
    signed_in: takesOver(true),
    its_turn: takesOver(false),
    parts_signed_in: takesOver(true),
    parts: takesOver(false),
  },
  expired: { nothing_in: expires, parts: expires },
  address_cut: { nothing_in: cuts, parts: cuts, over: cuts },
  page_cut: { signed_in: cutsPage(true), its_turn: cutsPage(false) },
  document_gone: { end_kept: loses("act"), removed: loses("member") },
  unchanged_gone: {
    asked_again: async (walk, from, now) => {
      const document = walk.documentOf(await walk.page());
      const request = await walk.stands(from as Place);
      walk.hand(request, { step: "file", served: { answer: "unchanged", document } as never });
      now();
      await walk.expunges(document);
    },
  },
};

/** A body that is read for longer than a call may, so that the next goes on with it. */
async function slowly(walk: Walk, now: () => void): Promise<void> {
  const { w } = walk;
  const request = await walk.stands("due", "member", {
    until_at: at(w.clock.now()),
    tries: { read: 3, stopped_fetch: 2 },
  });
  const pull = (on: ReadableStreamDefaultController<Uint8Array>) => {
    w.clock.advance(11 * MINUTE);
    on.enqueue(new Uint8Array(9 * MiB).fill(97));
  };
  serves(w, walk.row(request).address, () => ({
    headers: { etag: '"long"', "content-length": String(20 * MiB) },
    body: new ReadableStream<Uint8Array>({ pull }),
  }));
  now();
  await walk.works(request);
}
function withoutRight(from: "due" | "due_parts"): Drive {
  return async (walk, _from, now) => {
    const { stands } = await walk.sweep();
    const request = await walk.stands(from, "act", { until_at: at(walk.w.clock.now()) });
    const { mandate } = stands;
    stands.mandate = null;
    now(request);
    await walk.works(request);
    stands.mandate = mandate;
  };
}
/** The files go away as a request's bytes are brought, which so many times before were not kept. */
function filesAway(store: number): Drive {
  return async (walk, _from, now) => {
    const tries = { store, stopped_fetch: 1 };
    const request = await walk.stands("due", "member", { until_at: at(walk.w.clock.now()), tries });
    serves(walk.w, walk.row(request).address, { body: "what can't be kept" });
    now(request);
    walk.files = false;
    await walk.works(request);
    walk.files = true;
  };
}
/** The source says that what is held of an address is what it still has, as something befalls that. */
function unchanged(meanwhile: (walk: Walk, document: InformationId) => void): Drive {
  return async (walk, _from, now) => {
    const { w } = walk;
    const address = walk.address();
    serves(w, address, { body: `held of ${address}`, headers: { etag: '"one"' } });
    await walk.captures(address);
    const document = walk.documentOf(walk.requestAt(address));
    w.clock.advance(HOUR);
    const request = await walk.asked("member", {}, address);
    serves(w, address, (asked) => {
      if (!asked.headers.some((one) => one.name === "if-none-match")) return { body: `held of ${address}` };
      meanwhile(walk, document);
      return { status: 304 };
    });
    now();
    await walk.works(request);
  };
}
/** The page itself is asked for again, for its parts: it answers so, or as it did. */
function pageAskedFor(answer: (() => object) | null): Drive {
  return async (walk, _from, now) => {
    const request = await walk.page();
    walk.hand(request, { until_at: at(walk.w.clock.now()), visit: null, tries: { part_page: 1 } });
    if (answer !== null) walk.says(walk.row(request).address, answer());
    now();
    await walk.works(request);
  };
}
async function withdraws(...[walk, from, now]: Parameters<Drive>): Promise<void> {
  if (from === "to_file") await walk.runsFor();
  const request = await walk.stands(from as Place, from === "to_file" ? "run" : "member");
  now(request);
  await walk.w.done("ann", withdrawCaptureRequest, { request });
}
/** One that is asked signed in, though a call is still at it, or one that anybody may ask. */
function takesOver(signed: boolean): Drive {
  return async (walk, from, now) => {
    const { place } = await walk.signIn();
    const of = signed ? { sign_place: place, ...(parts(from) ? { public_only: false } : {}) } : {};
    const request = await walk.stands(from as Place, "member", of);
    now(parts(from) ? undefined : request);
    walk.leaves("ann");
    await walk.w.done("bo", takeOverCaptureRequest, { request });
    walk.leaves("ann", true);
  };
}
async function expires(...[walk, from, now]: Parameters<Drive>): Promise<void> {
  await walk.runsFor();
  const signs = parts(from) ? { state: "needs_login", public_only: false } : {};
  const lapsed = from.startsWith("work") ? died(walk) : {};
  const ends = { expires: at(walk.w.clock.now()), browser: "browser_full" } as const;
  const request = await walk.stands(from as Place, "run", { ...ends, ...lapsed, ...(signs as object) });
  now(request);
  await workRequests(walk.state, await walk.w.as(SCHEDULER), walk.w.clock.now());
  assert.equal(walk.row(request).browser, parts(from) ? null : "browser_full");
}
async function cuts(...[walk, from, now]: Parameters<Drive>): Promise<void> {
  const request = await walk.stands(from as Place, from === "to_file" || from === "expired" ? "run" : "member");
  const { address_norm } = walk.row(request);
  now(request);
  walk.state.transact(null, (tx) => {
    cutRequests(tx, walk.state, address_norm, `${HOST}/`, () => true);
    return { ok: true, value: true };
  });
  assert.equal(walk.row(request).address, `${HOST}/`);
}
/** Two members' requests of one page, each at an address of its own, whose one part is still to come, or more. */
async function together(walk: Walk, more = "") {
  const { w } = walk;
  const [address, other] = [walk.address(), walk.address()];
  const same = html(`<p>${address}</p><img src="${address}.png">${more}`);
  walk.says(`${address}.png`, walk.full());
  for (const one of [address, other]) serves(w, one, same);
  await walk.captures(address);
  const mine = walk.requestAt(address);
  const document = walk.documentOf(mine);
  w.clock.advance(MINUTE);
  await walk.captures(other, {}, "bo");
  const theirs = walk.requestAt(other);
  assert.equal(walk.documentOf(theirs), document);
  return { mine, theirs, document, address };
}
/** One member's address is cut back as another's call brings in the parts of the same page at an address of its own. */
function cutsPage(signed: boolean): Drive {
  return async (walk, _from, now) => {
    const { w, state } = walk;
    const { theirs: request, document } = await together(walk);
    const arrived = arrivalRows(state, document)[0]?.at ?? assert.fail("no arrival");
    const { place } = await walk.signIn();
    walk.hand(request, {
      claim_mark: "a call of Bo's",
      claim_until: at(w.clock.now() + HOUR),
      tries: ONCE,
      ...(signed ? { sign_place: place, public_only: false } : {}),
    });
    now();
    const ctx = await w.as("ann");
    const cut = await askHold(state.given.store, { form: "whole" }, (hold) =>
      state.transact(ctx, (tx) => cutPaidAddress(capturingOf(w), tx, hold, ctx, document, arrived, `${HOST}/walk`)),
    );
    assert(cut.ok);
  };
}
function loses(by: "act" | "member"): Drive {
  return async (walk, from, now) => {
    const request = await walk.stands(from === "withdrawn" ? "captured" : (from as Place), by);
    if (from === "withdrawn") walk.hand(request, { state: "withdrawn" });
    const document = walk.documentOf(request);
    now(request);
    await walk.expunges(document);
    assert.equal(requestRow(walk.state, request)?.address, by === "act" ? "" : undefined);
  };
}

const walked = Object.entries(LIFE).map(([event, lines]): readonly [string, Case] => [
  `what the table of a request's life says of ${event} is what becomes of it, from each place`,
  async (state, env) => {
    const walk = new Walk(state, env);
    await walk.begins();
    const drives = DRIVES[event as Happening] as Readonly<Record<string, Drive>>;
    for (const [name, line] of Object.entries(lines as Readonly<Record<string, Line>>))
      for (const from of line.from)
        await walk.goes(`${event}.${name}`, line, from, drives[name] ?? assert.fail(`nothing brings ${name} about`));
  },
]);

/** A case that needs what the walk has, and what no single line shows. */
const walking =
  (work: (walk: Walk) => Promise<void>): Case =>
  async (state, env) => {
    const walk = new Walk(state, env);
    await walk.begins();
    await work(walk);
  };

export const Cases = casesObject({
  ...Object.fromEntries(walked),

  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  "a run's request that was refused, then captured, is told as captured once its document is expunged": walking(
    async (walk) => {
      await walk.runsFor();
      await walk.signIn();
      const address = walk.address();
      serves(walk.w, address, { status: 403 });
      const request = await walk.asked("run", {}, address);
      await walk.works(request);
      const told = () => requestsEnded(capturingOf(walk.w), null, 9).ended.map((one) => one.state);
      assert.deepEqual(told(), ["refused"]);
      // A host that refused is held for a while.
      walk.w.clock.advance(MINUTE);
      walk.shows("for subscribers");
      await walk.runAsks(address, true);
      await walk.works(request);
      assert.deepEqual(told(), ["captured"]);
      await walk.expunges(walk.documentOf(request));
      assert.deepEqual(told(), ["captured"]);
    },
  ),

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a signed-in call that was cut off counts though its asker is back before its claim ends, and one that runs is left":
    walking(async (walk) => {
      const { w } = walk;
      const signIn = await walk.signIn();
      const sign_place = signIn.place;
      let asked = 0;
      walk.visits(() => {
        asked += 1;
        return STOPPED;
      });
      // A page's part, at which two calls were cut off before: it is told as not held, and the source isn't asked.
      const parts = { state: "needs_login", public_only: false, sign_place } as const;
      const its = await walk.stands("work_parts", "member", { ...parts, tries: { ...LAST, part_begun: 1 } });
      const page = value(await w.ask("ann", retryCaptureRequest, { request: its, signIn }));
      assert.partialDeepStrictEqual(page, { state: "captured", outstanding: 0 });

      // A run's: while the claim runs the call may be alive, and keeps what it has.
      const request = await walk.stands("work", "run", { sign_place, tries: LAST });
      const { address } = walk.row(request);
      const before = walk.row(request);
      assert.partialDeepStrictEqual(await walk.runAsks(address, true), { value: { state: "working" } });
      assert.deepEqual(walk.row(request), before);
      w.clock.advance(2 * HOUR);
      const third = { state: "refused", refusal: { why: "capture_stopped" } };
      assert.partialDeepStrictEqual(await walk.runAsks(address, true), { value: third });
      assert.equal(asked, 0);
    }),

  // canon:mqs8ht — A failed supporting file is recorded as failed
  "a part taken from what the rendering loaded that ends each call loses that part alone": walking(async (walk) => {
    const { state } = walk;
    const request = await walk.page();
    const address = `${walk.row(request).address}.png`;
    const { digest, bytes } = value(await putWhole(state, bytesOf("a picture the browser loaded")));
    const load = { request, seq: 0, address, kind: "Image", outcome: "completed", capture: digest, bytes } as const;
    state.transact(null, (tx) => {
      insert(tx, LOAD, load);
      return { ok: true as const, value: intended(tx, [digest]) };
    });
    walk.hand(request, { until_at: at(walk.w.clock.now()), tries: LAST });
    await walk.whilePartsCannotLand(() => assert.rejects(walk.works(request)));
    assert.equal(placeOf(walk.row(request)), "due_parts");
    assert(isOpen(state, walk.documentOf(request)));
  }),

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a part that one call brought in stays as it came, whatever another call for the same page then meets": walking(
    async (walk) => {
      const { w, state } = walk;
      const last = `${HOST}/last.png`;
      walk.says(last, walk.full());
      const { mine, theirs, document, address } = await together(walk, `<img src="${last}">`);
      for (const one of [mine, theirs]) walk.hand(one, { until_at: at(w.clock.now()) });
      let asked = 0;
      walk.says(`${address}.png`, async () => {
        asked += 1;
        if (asked > 1) return answerOf(w, { type: "image/png", body: "a seal" });
        await walk.works(theirs);
        return answerOf(w, { status: 404 });
      });
      await walk.works(mine);
      assert.equal(asked, 2);
      const [seal, other] = partRows(state, document);
      assert.partialDeepStrictEqual(seal, { capture: sha256(bytesOf("a seal")), why: null, status: 200 });
      assert.partialDeepStrictEqual(other, { capture: null, why: null });
      // And once the rest is given up, which goes by the plan.
      state.transact(null, (tx) => ({ ok: true as const, value: closePlan(tx, state, document, "fetch_failed") }));
      assert.deepEqual(partRows(state, document)[0], seal);
    },
  ),
});

// Capturing an address, by what sources, archives and the team's browser answer: what is held, what each caller is
// told, what the log of looks says, and what becomes of work that is cut off.
import assert from "node:assert/strict";
import type { PlainAnswer, PlainRequest } from "@civicsmith/fleet-browser";
import { browserNotices } from "@civicsmith/fleet-browser";
import {
  beginSourceSignIn,
  browserOwner,
  FETCH_PACKAGE,
  joinSourceSignIn,
  keepBrowser,
  type Mandate,
  openSourceSignIn,
} from "@civicsmith/intake-fetch";
import type { Id } from "@civicsmith/kernel-grammar";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { askHold, sql } from "@civicsmith/kernel-store";
import { type LookAuthority, looksUnder, registerAuthority } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actor,
  aiIn,
  at,
  bytesOf,
  DAY,
  HOUR,
  id,
  MINUTE,
  SCHEDULER,
  TIPS,
  value,
  type Who,
  type World,
} from "@civicsmith/world";
import { provenanceOf } from "@civicsmith/world/kernel-provenance";
import { looksOf } from "@civicsmith/world/slice-looks";
import {
  archiveEntries,
  arrivalsOf,
  CAPTURE_PACKAGE,
  type CaptureOutcome,
  captureAddress,
  captureRequests,
  captureUnder,
  corroborateCopy,
  cutPaidAddress,
  expungeDocument,
  fileOnItsOwn,
  gradeOf,
  heldCaptures,
  heldDocument,
  type InformationId,
  partsOf,
  requestCapture,
  requestsEnded,
  requestsUnder,
  retryCaptureRequest,
  type StandingOrder,
  takeOverCaptureRequest,
  withdrawCaptureRequest,
} from "../../contract.ts";
import { normOf } from "../../src/address.ts";
import { cutRequests, endRequest, workRequest } from "../../src/advance.ts";
import { update } from "../../src/rows.ts";
import { arrivalRows, docRow, requestRow } from "../../src/sight.ts";
import { armAll } from "../../src/state.ts";
import { ARRIVAL, LOAD, PART, REQUEST, type RequestRow } from "../../src/tables.ts";
import { zip } from "./packed.ts";
import { bring, capturingOf, outsideOf, stateOf, world } from "./world.ts";

const FILE = "https://records.example.gov/minutes/12.txt";
const ann = actor("ann");
/** A member's secret by its shape: the way it was made, and 32 bytes. */
const SECRET = `pbkdf2-sha256-600000.Zm9yIGEgdGVzdCBhbG9uZSwgb2YgMzIgYnl0ZXMuLi4` as never;
const MiB = 1_048_576;

type Said = {
  readonly status?: number;
  readonly type?: string;
  readonly headers?: Readonly<Record<string, string>>;
  readonly body?: string | Uint8Array | ReadableStream<Uint8Array>;
};
const answerOf = (w: World, { status = 200, type = "text/plain", headers = {}, body = "" }: Said): PlainAnswer => ({
  ok: true,
  status,
  headers: Object.entries({ "content-type": type, ...headers }).map(([name, given]) => ({ name, value: given })),
  body: body instanceof ReadableStream ? body : new Response(body).body,
  at: at(w.clock.now()),
});
/** Has an address answer so from now on, each time anew. */
const serves = (w: World, address: string, said: Said | ((request: PlainRequest) => Said)) =>
  outsideOf(w).sources.set(address, (request) => answerOf(w, typeof said === "function" ? said(request) : said));
const silent = (w: World, address: string) => outsideOf(w).sources.delete(address);
const headerOf = (request: PlainRequest | undefined, name: string) =>
  request?.headers.find((one) => one.name === name)?.value;
const askedFor = (w: World, address: string) => outsideOf(w).asked.filter((one) => one.address === address);

const args = (address: string, over: object = {}) =>
  ({
    address,
    page: "as_served",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    archiveSave: "declined",
    signIn: null,
    ...over,
  }) as const;
const capture = (w: World, address: string, over: object = {}, who: Who = "ann"): Promise<CaptureOutcome> =>
  w.done(who, captureAddress, args(address, over) as never);
const came = <K extends CaptureOutcome["outcome"]>(outcome: CaptureOutcome, as: K) => {
  assert.equal(outcome.outcome, as, JSON.stringify(outcome));
  return outcome as Extract<CaptureOutcome, { outcome: K }>;
};
const looks = async (w: World, who: Who, authority: LookAuthority) =>
  value(looksUnder(looksOf(w), await w.as(who), authority, null, 50)).items;
const triedUnder = (project: Id<string> | null): LookAuthority => ({ kind: "capture", document: null, project });
const requests = async (w: World, who: Who = "ann") =>
  (await w.done(who, captureRequests, { which: "all", after: null, limit: 50 })).items;
const writes = (w: World, request: string, to: Partial<RequestRow>) =>
  stateOf(w).transact(null, (tx) => ({ ok: true as const, value: update(tx, REQUEST, { request } as never, to) }));

/** An act of a sweep's that stands until it is told not to. */
function sweep(w: World, over: Partial<StandingOrder> = {}) {
  const act = id("SWP-2026-1");
  const stands: { mandate: Mandate | null } = {
    mandate: { member: ann, covers: () => true, finishes: false, directsLogin: () => false },
  };
  outsideOf(w).mandates.set("sweep", (_ctx, asked) => (asked === act ? stands.mandate : null));
  value(registerAuthority(looksOf(w), "sweep", () => true));
  const order = (address: string): StandingOrder => ({
    address,
    directedBy: { directed: "act", kind: "sweep", act },
    look: { kind: "sweep", act },
    page: "as_served",
    weighing: null,
    purpose: { question: null, project: TIPS },
    archiveSave: "team_setting",
    formats: null,
    archives: "not_yet",
    ...over,
  });
  return { act, stands, order };
}

/** Signs Ann in at a source, as its page and hers do it together. */
async function signsIn(w: World) {
  const place = { site: "records.example.gov", whose: "own" } as const;
  const { visits, fetching } = outsideOf(w);
  const later = at(w.clock.now() + 15 * MINUTE);
  const now = at(w.clock.now());
  const presents = { identification: "a browser", hints: [] };
  const remembered = { ...place, way: "page", since: now, used: now, asksAgain: false, saved: false, presents };
  Object.assign(visits, {
    beginSignIn: async () => ({ ok: true, ticket: "a-ticket", until: later }),
    joinSignIn: async () => ({ ok: true, response: new Response(), ended: Promise.resolve({ ok: true, remembered }) }),
    open: async () => ({ ok: true, opening: "an-opening", until: at(w.clock.now() + 15 * MINUTE) }),
    close: async () => ({ ok: true }),
    remembered: async () => ({ ok: true, places: [remembered] }),
  });
  value(browserOwner(fetching, await w.as("ann")));
  const { ticket } = await w.done("ann", beginSourceSignIn, {
    ...place,
    page: "https://records.example.gov/signin",
    window: { width: 1000, height: 800 },
    told: browserNotices,
    charge: null,
    secret: SECRET,
  });
  const page = new Request("https://team.example.org/join");
  const { ended } = value(await joinSourceSignIn(fetching, await w.as("ann"), page, ticket));
  await ended;
  return place;
}

export const Cases = casesObject({
  "an address is captured, asked again by what its source gave, and each time told for what it was": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    serves(w, FILE, { body: "the minutes", headers: { etag: '"one"' } });
    const first = came(await capture(w, FILE, { purpose: { question: null, project: TIPS } }), "captured");
    assert.equal(first.page, null);
    assert.equal(first.grade.letter, "B");
    assert.equal(first.earlier, null);
    const [arrival] = arrivalRows(stateOf(w), first.document);
    assert.partialDeepStrictEqual(arrival, { came: "fetched", route: "publisher", address: FILE, own_act: true });
    const [request] = await requests(w);
    assert.partialDeepStrictEqual(request, { state: "captured", document: first.document, until: null });
    assert.equal(requestRow(stateOf(w), request?.request ?? "")?.served, null);
    // Whoever sees the document sees that Ann looked.
    const under = { kind: "capture", document: first.document } as const;
    const [look] = await looks(w, "dee", under);
    assert.partialDeepStrictEqual(look, { by: ann, state: "present", change: "first", level: "documents" });

    // Bo asks again: the source says that nothing changed, which is a sighting of its own and no new document.
    serves(w, FILE, (asked) => (headerOf(asked, "if-none-match") === '"one"' ? { status: 304 } : { body: "other" }));
    w.clock.advance(HOUR);
    const again = came(await capture(w, FILE, {}, "bo"), "already_held");
    assert.deepEqual([again.document, again.confirmed], [first.document, "said_unchanged"]);
    // Who asks an archive to save the page has that owed, though it is held already: the source is then asked for it whole.
    // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
    assert.equal(again.grade.owed.includes("archive_save"), false);
    serves(w, FILE, (asked) => (headerOf(asked, "if-none-match") ? { status: 304 } : { body: "the minutes" }));
    w.clock.advance(HOUR);
    const saved = came(await capture(w, FILE, { archiveSave: "ask" }), "already_held");
    assert.deepEqual([saved.document, saved.grade.owed.includes("archive_save")], [first.document, true]);
    // The same bytes come from an address of another name, which was never asked: that one is asked whole.
    const other = "https://records.example.gov/copy.txt";
    serves(w, other, { body: "the minutes" });
    assert.equal(came(await capture(w, other), "already_held").confirmed, "same_bytes");

    // New bytes are a new document, which names the one before it.
    serves(w, FILE, { body: "the minutes, corrected", headers: { etag: '"two"' } });
    w.clock.advance(HOUR);
    const second = came(await capture(w, FILE), "captured");
    assert.equal(second.earlier, first.document);
    const [changed] = await looks(w, "ann", { kind: "capture", document: second.document });
    assert.equal(changed?.change, "changed");

    // Ann declined a save for her capture alone: one left to the team's setting has it, and so asks for the whole.
    // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
    assert.equal(second.grade.owed.includes("archive_save"), false);
    const whole = { body: "the minutes, corrected", headers: { etag: '"two"' } };
    serves(w, FILE, (asked) => (headerOf(asked, "if-none-match") ? { status: 304 } : whole));
    w.clock.advance(HOUR);
    const left = came(await capture(w, FILE, { archiveSave: "team_setting" }, "bo"), "already_held");
    assert.deepEqual([left.document, left.grade.owed.includes("archive_save")], [second.document, true]);

    // By a document whose address was cut back, the source is asked nothing about any other page.
    const state = stateOf(w);
    state.transact(null, (tx) => ({
      ok: true as const,
      value: update(tx, ARRIVAL, { document: second.document }, { cut: true }),
    }));
    w.clock.advance(HOUR);
    await capture(w, FILE);
    assert.equal(headerOf(askedFor(w, FILE).at(-1), "if-none-match"), undefined);
  },

  // What asks an address was once let in where no receipt could state it, and its answer was then never filed.
  "an address no receipt could state is refused before it is asked, and the space around one is not kept": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    serves(w, FILE, { body: "the minutes" });
    const { document } = came(await capture(w, `${FILE}\n`), "captured");
    assert.equal((await w.done("bo", heldDocument, { document })).address, FILE);
    const refused = (address: string) => w.refused("ann", captureAddress, args(address) as never);
    const before = outsideOf(w).asked.length;
    for (const within of ["https://user:pw@other.example.org/x", "https%3A%2F%2Fuser%3Apw%40other.example.org%2Fx"])
      assert.equal(await refused(`https://records.example.gov/go?u=${within}`), "address_not_public");
    assert.equal(await refused("https://records.example.gov/min\nutes"), "address_malformed");
    assert.equal(outsideOf(w).asked.length, before);
  },

  "what a source refuses is told with where it stands, and shown to those who may see why it was tried": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    // Only http is offered there, so anyone on the way could have said it.
    const gone = "http://old.example.gov/notice.txt";
    serves(w, gone, { status: 404 });
    const refused = came(await capture(w, gone, { purpose: { question: null, project: TIPS } }), "not_captured");
    assert.partialDeepStrictEqual(refused, {
      why: "source_refused",
      reason: "not_found",
      status: 404,
      unprotected: true,
    });
    const [look] = await looks(w, "bo", triedUnder(TIPS));
    assert.partialDeepStrictEqual(look, { state: "looked_absent", level: "internet", change: null, by: ann });
    assert.equal(look?.detail?.values.unprotected, true);
    assert.deepEqual(await looks(w, "cy", triedUnder(TIPS)), []);

    // A page that asks for a password, where another was asked for, is the source's refusal, and says where it is.
    const report = "https://records.example.gov/report";
    const login = "https://records.example.gov/signin";
    serves(w, report, { status: 302, headers: { location: login } });
    serves(w, login, { type: "text/html", body: "<html><body><form><input type=password></form></body></html>" });
    const asks = came(await capture(w, report), "not_captured");
    assert.partialDeepStrictEqual(asks, { why: "source_refused", reason: "login", target: login });
    assert.deepEqual(
      asks.next.map((one) => one.step),
      ["sign_in", "own_browser", "upload"],
    );
    const [outside] = await looks(w, "dee", triedUnder(null));
    assert.partialDeepStrictEqual(outside, { state: "looked_indeterminate", condition: "login", by: ann });
    assert(!JSON.stringify(outside?.detail).includes("signin"));

    // What can't be asked for is refused before anything is sent, and leaves nothing.
    const before = (await requests(w)).length;
    assert.equal(await w.refused("ann", captureAddress, args("https://team.example.org/x") as never), "own_host");
    assert.equal(
      await w.refused("ann", captureAddress, args("ftp://records.example.gov") as never),
      "address_not_https",
    );
    assert.equal((await requests(w)).length, before);
  },

  "a source that fails is asked an hour on and a day on, and then no more; a browser that is down never counts": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const fails = came(await capture(w, FILE), "going_on");
    assert.deepEqual([fails.doing, fails.until], ["waiting", at(w.clock.now() + HOUR)]);
    // While its member is gone it is asked for by nobody, and it goes on once they are back.
    const member = w.here.members.get("ann");
    assert(member !== undefined);
    member.active = false;
    const asked = askedFor(w, FILE).length;
    await w.pass(2 * HOUR);
    assert.equal(askedFor(w, FILE).length, asked);
    member.active = true;
    outsideOf(w).sources.set(FILE, () => ({ ok: false, code: "browser-unreachable", status: null }));
    await w.settle();
    const [held] = await requests(w);
    assert.partialDeepStrictEqual(held, { state: "waiting", browser: "browser_down" });
    await w.pass(6 * HOUR);
    assert.equal((await requests(w))[0]?.state, "waiting");
    silent(w, FILE);
    await w.pass(HOUR);
    const waits = (await requests(w))[0]?.until;
    assert(waits != null && Date.parse(waits) > w.clock.now() + 20 * HOUR);
    await w.pass(DAY);
    const [over] = await requests(w);
    assert.partialDeepStrictEqual(over, { state: "refused", refusal: { why: "source_failed", reason: "unreachable" } });
    // The alarm ended it, and the look says who tried: once.
    await w.settle();
    const tried = await looks(w, "dee", triedUnder(null));
    assert.deepEqual(
      tried.map((one) => [one.by, one.class, one.condition]),
      [[ann, "interface", "source_unreachable"]],
    );
  },

  "a long body that breaks off is taken up where it broke, and is as unprotected as any piece of it": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const whole = new Uint8Array(20 * MiB).fill(97);
    whole.set(bytesOf("the long report"));
    const plain = FILE.replace("https:", "http:");
    const headers = { etag: '"long"', "content-length": String(whole.length) };
    const broken = () => {
      let sent = false;
      return new ReadableStream<Uint8Array>({
        pull(on) {
          if (sent) on.error(new Error("cut", { cause: "broke-off" }));
          else on.enqueue(whole.slice(0, 10 * MiB));
          sent = true;
        },
      });
    };
    serves(w, plain, () => ({ headers, body: broken() }));
    came(await capture(w, FILE), "going_on");
    silent(w, plain);
    serves(w, FILE, (request) => {
      const from = Number(/bytes=(\d+)-/.exec(headerOf(request, "range") ?? "")?.[1] ?? 0);
      const range = { "content-range": `bytes ${from}-${whole.length - 1}/${whole.length}` };
      return from === 0
        ? { headers, body: whole }
        : { status: 206, headers: { etag: '"long"', ...range }, body: whole.slice(from) };
    });
    await w.pass(HOUR);
    await w.settle();
    assert.equal(headerOf(askedFor(w, FILE).at(-1), "range"), `bytes=${8 * MiB}-`);
    const [request] = await requests(w);
    assert(request?.document != null);
    const held = docRow(stateOf(w), request.document);
    assert.equal(held?.bytes, whole.length);
    assert.equal(arrivalRows(stateOf(w), request.document)[0]?.unprotected, true);
    const grade = value(gradeOf(capturingOf(w), await w.as("bo"), request.document));
    assert.equal(grade.letter, "C");

    // One over its kind's limit is never told by the smaller size it was sent as.
    // canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
    const rows = "https://records.example.gov/rows.csv";
    const some = bytesOf("a,b,c\n".repeat(170_000));
    serves(w, rows, () => {
      let left = 60;
      const body = new ReadableStream<Uint8Array>({
        pull: (on) => (left-- > 0 ? on.enqueue(some.slice()) : on.close()),
      });
      return { type: "text/csv", headers: { "content-encoding": "gzip", "content-length": "4000000" }, body };
    });
    await capture(w, rows);
    await w.settle();
    const refusal = (await requests(w)).find((one) => one.address === rows)?.refusal;
    assert.partialDeepStrictEqual(refusal, { why: "over_limit_sheet", statedBytes: null });
  },

  "a long body begun anew gets all its calls again, but not for ever": async (storage, env) => {
    const w = world(storage, env);
    const whole = new Uint8Array(20 * MiB).fill(97);
    /** Brings more than a piece, by the time a call may read for. */
    const slowly = () =>
      new ReadableStream<Uint8Array>({
        pull(on) {
          w.clock.advance(11 * MINUTE);
          on.enqueue(whole.slice(0, 9 * MiB));
        },
      });
    const long = "https://records.example.gov/long.txt";
    const stated = { "content-length": String(whole.length) };
    serves(w, long, () => ({ headers: { etag: '"one"', ...stated }, body: slowly() }));
    const { request } = came(await capture(w, long), "going_on");
    writes(w, request, { tries: { read: 11 } });
    // The file has changed at its source, so that the rest of what is held is no longer to be had.
    serves(w, long, (asked) => {
      const headers = { etag: '"two"', ...stated };
      if (headerOf(asked, "if-range") !== '"two"') return { headers, body: slowly() };
      const from = Number(/bytes=(\d+)-/.exec(headerOf(asked, "range") ?? "")?.[1]);
      const range = { "content-range": `bytes ${from}-${whole.length - 1}/${whole.length}` };
      return { status: 206, headers: { etag: '"two"', ...range }, body: whole.slice(from) };
    });
    await w.settle();
    const [read] = await requests(w);
    assert.partialDeepStrictEqual(read, { state: "captured", until: null });

    // One that changes each time it is asked for never comes to its end: that is the source's failure.
    const changing = "https://records.example.gov/changing.txt";
    let version = 0;
    serves(w, changing, () => ({ headers: { etag: `"${version++}"`, ...stated }, body: slowly() }));
    const { request: endless } = came(await capture(w, changing), "going_on");
    await w.settle();
    const failed = (await requests(w)).find((one) => one.request === endless);
    assert(failed?.until != null && Date.parse(failed.until) > w.clock.now() + 30 * MINUTE);
  },

  "the browser's stops at a page add up only with no success between them": async (storage, env) => {
    const w = world(storage, env);
    // It stopped twice as the page was fetched, and once as it was fetched for whoever took it over.
    const page = "https://records.example.gov/page";
    const stops = () => outsideOf(w).sources.set(page, () => ({ ok: false, code: "browser-stopped" }));
    stops();
    const { request: over } = came(await capture(w, page, { page: "as_seen" }), "going_on");
    await w.pass(10 * MINUTE);
    serves(w, page, { type: "text/html", body: "<html><body><p>The agenda, item by item.</p></body></html>" });
    await w.pass(10 * MINUTE);
    const { state, step } = requestRow(stateOf(w), over) ?? {};
    assert.deepEqual([state, step], ["waiting", "render"]);
    const member = w.here.members.get("ann");
    assert(member !== undefined);
    member.active = false;
    stops();
    await w.done("bo", takeOverCaptureRequest, { request: over });
    const before = askedFor(w, page).length;
    await w.pass(10 * MINUTE);
    assert(askedFor(w, page).length > before);
    const taken = (await requests(w, "bo")).find((one) => one.request === over);
    assert.partialDeepStrictEqual(taken, { state: "waiting", browser: "browser_down" });

    // So it is where the page is asked for again for its parts alone, each time for another member.
    member.active = true;
    const image = "https://records.example.gov/seal.png";
    outsideOf(w).sources.set(image, () => ({ ok: false, code: "browser-unreachable", status: null }));
    const paged = "https://records.example.gov/paged";
    const said = { type: "text/html", body: '<html><body><p>The agenda.</p><img src="/seal.png"></body></html>' };
    serves(w, paged, said);
    const { document } = came(await capture(w, paged), "captured");
    const { request: parts } = (await requests(w)).find((one) => one.address === paged) ?? assert.fail();
    const stopped = () => outsideOf(w).sources.set(paged, () => ({ ok: false, code: "browser-stopped" }));
    const standsFor = async (who: Who) => {
      await w.settle();
      return (await requests(w, who)).find((one) => one.request === parts);
    };
    stopped();
    member.active = false;
    await w.done("bo", takeOverCaptureRequest, { request: parts });
    await w.pass(10 * MINUTE);
    await w.pass(HOUR);
    serves(w, paged, said);
    await w.pass(HOUR);
    assert.partialDeepStrictEqual(await standsFor("bo"), { state: "captured", outstanding: 1 });
    stopped();
    const other = w.here.members.get("bo");
    assert(other !== undefined);
    [member.active, other.active] = [true, false];
    await w.done("ann", takeOverCaptureRequest, { request: parts });
    const asks = askedFor(w, paged).length;
    await w.pass(10 * MINUTE);
    assert.equal(askedFor(w, paged).length, asks + 1);
    assert.partialDeepStrictEqual(await standsFor("ann"), { document, outstanding: 1 });
  },

  "what another package's act asks is judged by that act alone, ends with it, and is told of once": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const { act, stands, order } = sweep(w, { formats: ["pdf"] });
    const ctx = await w.as(SCHEDULER);
    const capturing = capturingOf(w);
    keepBrowser(outsideOf(w).fetching, await w.as("ann"));
    const under = async (address: string) => value(await captureUnder(capturing, ctx, order(address)));
    serves(w, FILE, { body: "no pdf" });
    assert.partialDeepStrictEqual(await under(FILE), { why: "format_not_taken", format: "text" });
    // A source that fails is asked again an hour and a day later, for an act as for a member.
    const down = "https://down.example.gov/a";
    const failing = came(await under(down), "going_on");
    assert.deepEqual([failing.doing, failing.until], ["waiting", at(w.clock.now() + HOUR)]);
    serves(w, "https://busy.example.gov/a", { status: 429, headers: { "retry-after": "3600" } });
    assert.partialDeepStrictEqual(await under("https://busy.example.gov/a"), { why: "source_refused" });
    // The team's own hold is no failure: the sweep's run waits for its end, and a member who asks there is told at once.
    const held = came(await under("https://busy.example.gov/b"), "going_on");
    assert.equal(held.doing, "waiting");
    const byAnn = value(await captureUnder(capturing, await w.as("ann"), order("https://busy.example.gov/c")));
    assert.partialDeepStrictEqual(byAnn, { why: "host_held" });
    const seen = await looks(w, "ann", { kind: "sweep", act });
    assert.deepEqual(
      seen.map((one) => [one.condition, one.governed]),
      [
        ["format_not_taken", false],
        ["too_many", false],
        ["host_held", true],
      ],
    );
    const ended = requestsEnded(capturing, null, 10);
    assert.deepEqual(new Set(ended.ended.map((one) => one.state)), new Set(["refused"]));
    assert.equal(ended.ended.length, 3);

    // One that waits is asked for no more once its act is over; no request of this package's is another's act.
    outsideOf(w).sources.set(FILE, () => ({ ok: false, code: "browser-full", until: at(w.clock.now() + MINUTE) }));
    const waits = came(await under(FILE), "going_on");
    assert.deepEqual([waits.doing, waits.browser], ["waiting", "browser_full"]);
    stands.mandate = null;
    await w.pass(HOUR);
    const last = requestsEnded(capturing, ended.next, 10).ended;
    assert.deepEqual(
      new Set(last.map((one) => [one.request, one.state].join())),
      new Set([failing, held, waits].map((one) => `${one.request},refused`)),
    );
    assert.equal(requestRow(stateOf(w), waits.request)?.refusal, "act_not_in_force");
    const own = { ...order(FILE), directedBy: { directed: "act", kind: "request", act: waits.request } } as const;
    assert.partialDeepStrictEqual(await captureUnder(capturing, ctx, own), { code: "act_not_in_force" });
  },

  "a request whose call was cut off is gone on with once its claim ends, and not for ever; one withdrawn or cut is let go":
    async (storage, env) => {
      const w = world(storage, env);
      const until = () => at(w.clock.now() + HOUR);
      outsideOf(w).sources.set(FILE, () => ({ ok: false, code: "browser-unreachable", status: null }));
      const { request } = came(await capture(w, FILE), "going_on");
      const dies = () => writes(w, request, { state: "working", claim_mark: "a call that died", claim_until: until() });
      dies();
      const asked = askedFor(w, FILE).length;
      await w.pass(HOUR - MINUTE);
      assert.equal(askedFor(w, FILE).length, asked);
      serves(w, FILE, { body: "the minutes" });
      await w.pass(2 * MINUTE);
      const [done] = await requests(w);
      assert.partialDeepStrictEqual(done, { state: "captured", request });

      // What ends the call each time is given up after three.
      const other = "https://records.example.gov/other";
      outsideOf(w).sources.set(other, () => ({ ok: false, code: "browser-unreachable", status: null }));
      const deadly = came(await capture(w, other), "going_on").request;
      writes(w, deadly, { state: "working", claim_mark: "dead", claim_until: until(), tries: { died: 2 } });
      await w.pass(HOUR);
      const given = (await requests(w)).find((one) => one.request === deadly);
      assert.partialDeepStrictEqual(given, { state: "refused", refusal: { why: "capture_stopped", reason: null } });
      await w.settle();
      // The log says nothing of the source by it either.
      assert.ok((await looks(w, "dee", triedUnder(null))).some((one) => one.condition === "capture_stopped"));

      // Calls cut off with one between them that got to its end were not cut off in a row, whatever else that counted.
      const patchy = "https://records.example.gov/patchy";
      const between = came(await capture(w, patchy), "going_on").request;
      const cutOff = async () => {
        writes(w, between, { state: "working", claim_mark: "dead", claim_until: at(w.clock.now()) });
        await armAll(stateOf(w));
        await w.settle();
        return requestRow(stateOf(w), between);
      };
      outsideOf(w).sources.set(patchy, () => ({ ok: false, code: "browser-stopped" }));
      for (const stopped_fetch of [1, 2])
        assert.partialDeepStrictEqual(await cutOff(), { state: "waiting", tries: { died: 0, stopped_fetch } });
      serves(w, patchy, { body: "whole at last" });
      assert.equal((await cutOff())?.state, "captured");

      // Withdrawn while a call is at it: what that call then brings is let go, and nothing is filed.
      const late = "https://records.example.gov/late";
      serves(w, late, () => {
        const row = stateOf(w).rows(sql`SELECT n FROM ${REQUEST} WHERE address = ${late}`)[0];
        stateOf(w).transact(null, (tx) => {
          endRequest(tx, stateOf(w), Number(row?.n), { state: "withdrawn" }, false);
          return { ok: true, value: true };
        });
        return { body: "too late" };
      });
      const answer = await w.ask("ann", captureAddress, args(late) as never);
      assert.partialDeepStrictEqual(answer, { ok: false, code: "act_not_in_force" });
      const withdrawn = (await requests(w)).find((one) => one.address === late);
      assert.partialDeepStrictEqual(withdrawn, { state: "withdrawn", document: null });

      // A cut leaves the shorter address in the request, and the look that is still to be carried.
      const paid = "https://paid.example.com/search/ann-lee";
      outsideOf(w).sources.set(paid, () => ({ ok: false, code: "browser-unreachable", status: null }));
      await capture(w, paid);
      const norm = normOf(paid);
      assert(norm !== null);
      stateOf(w).transact(null, (tx) => {
        cutRequests(tx, stateOf(w), norm, "https://paid.example.com/", () => true);
        return { ok: true, value: true };
      });
      const cut = (await requests(w)).find((one) => one.address === "https://paid.example.com/");
      assert.equal(cut?.state, "withdrawn");
      assert.deepEqual(w.keeps(CAPTURE_PACKAGE, "ann-lee"), []);
    },

  "what is asked signed in is asked in that call alone: a member's is filed there, and a run's by the system": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const place = await signsIn(w);
    const secret = SECRET;
    const signIn = { place, secret, chargeShown: null };
    const kept = "https://records.example.gov/subscribers/1";
    const visit = (body: string) => async (asked: { readonly address: string }) => ({
      ok: true as const,
      what: "document" as const,
      observed: {
        sent: [],
        redirects: [],
        servedFrom: asked.address,
        status: 200,
        headers: [{ name: "content-type", value: "text/plain" }],
        at: at(w.clock.now()),
      },
      body: new Response(body).body,
    });
    const { visits } = outsideOf(w);
    visits.visit = async () => ({ ok: false, code: "browser-stopped" });
    const waits = came(await capture(w, kept, { signIn }), "going_on");
    assert.deepEqual([waits.doing, waits.browser], ["needs_login", "browser_down"]);
    // The alarm asks nothing for it, signed in or not.
    await w.pass(DAY);
    assert.equal(askedFor(w, kept).length, 0);
    assert.equal((await requests(w))[0]?.state, "needs_login");
    visits.visit = visit("for subscribers") as never;
    const again = await w.done("ann", retryCaptureRequest, { request: waits.request, signIn } as never);
    assert.equal(again.state, "captured");
    assert(again.document !== null);
    const [arrival] = arrivalRows(stateOf(w), again.document);
    assert.partialDeepStrictEqual(arrival, { signed_in: true });

    // A run's is fetched in its own call, and only the system writes down that it was.
    const run = aiIn(TIPS);
    const ctx = await w.as(run);
    assert(ctx.run !== null);
    const mandate: Mandate = { member: ann, covers: () => true, finishes: false, directsLogin: () => true };
    outsideOf(w).mandates.set("run", () => mandate);
    visits.visit = visit("for subscribers, the second") as never;
    const { opening } = value(
      await openSourceSignIn(outsideOf(w).fetching, await w.as("ann"), {
        place,
        run: ctx.run.id as string as Id<string>,
        secret,
      }),
    );
    const second = "https://records.example.gov/subscribers/2";
    const asked = await w.done(run, requestCapture, {
      address: second,
      page: "as_served",
      signIn: { place, opening },
    } as never);
    assert.deepEqual([asked.state, asked.document], ["working", null]);
    await w.settle();
    const { ended } = requestsEnded(capturingOf(w), null, 10);
    assert.deepEqual(
      ended.map((one) => [one.request, one.state]),
      [[asked.request, "captured"]],
    );
    const document = ended[0]?.document;
    assert(document != null);
    const { capture: bytes } = docRow(stateOf(w), document) ?? {};
    assert(bytes != null);
    const [receipt] = receiptsOf(provenanceOf(w), await w.as("ann"), bytes);
    assert(JSON.stringify(receipt).includes('"signedInAs":"member"'));

    // A login that is refused before anybody is asked takes nothing from the request the run made publicly.
    keepBrowser(outsideOf(w).fetching, await w.as("ann"));
    const open = "https://records.example.gov/open/2";
    outsideOf(w).sources.set(open, () => ({ ok: false, code: "browser-unreachable", status: null }));
    const publicly = { address: open, page: "as_served", signIn: null } as const;
    const pending = await w.done(run, requestCapture, publicly);
    await w.settle();
    const waiting = await w.done(run, requestCapture, publicly);
    assert.partialDeepStrictEqual(waiting, { request: pending.request, state: "waiting", browser: "browser_down" });
    visits.visit = async () => ({ ok: false, code: "not-remembered" });
    const until = at(w.clock.now() + 15 * MINUTE);
    Object.assign(visits, { open: async () => ({ ok: true, opening: "another-opening", until }) });
    const anew = { place, run: ctx.run.id as string as Id<string>, secret };
    const other = value(await openSourceSignIn(outsideOf(w).fetching, await w.as("ann"), anew));
    const barred = { ...publicly, signIn: { place, opening: other.opening } } as never;
    assert.equal(await w.refused(run, requestCapture, barred), "not_remembered");
    assert.deepEqual(await w.done(run, requestCapture, publicly), waiting);
    serves(w, open, { status: 404 });
    await w.pass(HOUR);
    const last = requestsEnded(capturingOf(w), null, 10).ended.at(-1);
    assert.deepEqual([last?.request, last?.state], [pending.request, "refused"]);
  },

  "a page is all public or all signed in, its parts with it; and its removal forgets every place it came through":
    async (storage, env) => {
      const w = world(storage, env);
      const state = stateOf(w);
      const place = await signsIn(w);
      const { visits, fetching, mandates } = outsideOf(w);
      const signIn = { place, secret: SECRET, chargeShown: null };
      const html = (body: string) =>
        `<!doctype html><html><body><main><p>The minutes, item by item.</p>${body}</main></body></html>`;
      const visited: string[] = [];
      const pages = new Map<string, string>();
      let onPart: () => unknown = () => null;
      visits.visit = (async ({ address, as, what }: { address: string; as: unknown; what: string }) => {
        visited.push(`${what} ${as === null ? "publicly" : "signed in"} ${address}`);
        const refused = what === "part" ? onPart() : null;
        if (refused !== null) return refused;
        const type = what === "part" ? "image/png" : "text/html";
        const headers = [{ name: "content-type", value: type }];
        const observed = { sent: [], redirects: [], servedFrom: address, status: 200, headers, at: at(w.clock.now()) };
        return { ok: true, what, observed, body: new Response(pages.get(address) ?? `bytes of ${address}`).body };
      }) as never;
      const forgot: unknown[] = [];
      const forgetPlace = async (one: unknown) => {
        forgot.push(one);
        return { ok: true, places: 1 };
      };
      Object.assign(visits, { forgetPlace });
      const partsHeld = (document: string) =>
        state
          .rows(
            sql`SELECT address, capture IS NOT NULL AS held, signed_in FROM ${PART} WHERE document = ${document} ORDER BY seq`,
          )
          .map((row) => [row.address, Number(row.held), Number(row.signed_in)]);

      // A member's page is held; the source asks for the login again at its second part, so the rest waits for that.
      const page = "https://records.example.gov/members/1";
      const [one, two] = ["https://records.example.gov/one.png", "https://records.example.gov/two.png"];
      pages.set(page, html(`<img src="/one.png"><img src="/two.png">`));
      let asked = 0;
      onPart = () => (++asked === 2 ? { ok: false, code: "sign-in-asked" } : null);
      const { document } = came(await capture(w, page, { signIn }), "captured");
      const [mine] = await requests(w);
      assert.partialDeepStrictEqual(mine, { state: "needs_login", document, outstanding: 1 });
      const before = visited.length;
      await w.pass(DAY);
      assert.deepEqual([visited.length, askedFor(w, two).length], [before, 0]);
      assert(mine !== undefined);
      const gone = await w.done("ann", retryCaptureRequest, { request: mine.request, signIn });
      assert.partialDeepStrictEqual(gone, { state: "captured", outstanding: 0 });
      assert.deepEqual(partsHeld(document), [
        [one, 1, 1],
        [two, 1, 1],
      ]);
      // The member's secret is in no row of any package's.
      assert.deepEqual(w.keeps(CAPTURE_PACKAGE, SECRET), []);
      assert.deepEqual(w.keeps(FETCH_PACKAGE, SECRET), []);
      assert.deepEqual(forgot, []);
      await w.done("ann", expungeDocument, {
        document,
        ground: { ground: "unlawful_to_hold" },
        reason: "It names a child.",
      });
      await w.settle();
      assert.equal(forgot.length, 1);
      assert.partialDeepStrictEqual(forgot[0], place);

      // A run's page came publicly and only its shell; the run goes on signed in, and nothing of the public one is kept.
      const again = await signsIn(w);
      const run = aiIn(TIPS);
      const ctx = await w.as(run);
      assert(ctx.run !== null);
      const named = ctx.run.id as string as Id<string>;
      const mandate: Mandate = { member: ann, covers: () => true, finishes: false, directsLogin: () => true };
      mandates.set("run", () => mandate);
      keepBrowser(fetching, await w.as("ann"));
      const opens = async () =>
        value(await openSourceSignIn(fetching, await w.as("ann"), { place: again, run: named, secret: SECRET }))
          .opening;
      const asks = async (address: string, signed: boolean) => {
        const given = signed ? { place: again, opening: await opens() } : null;
        return w.done(run, requestCapture, { address, page: "as_served", signIn: given } as never);
      };
      const second = "https://records.example.gov/members/2";
      serves(w, second, () => ({ type: "text/html", body: html("Sign up to read on.") }));
      outsideOf(w).sources.set(second, () => ({ ok: false, code: "browser-full", until: at(w.clock.now() + HOUR) }));
      const public_ = await asks(second, false);
      await w.settle();
      // What a public asking had fetched, and was cut off with.
      pages.set(second, html(`<img src="/three.png">`));
      onPart = () => ({ ok: false, code: "browser-stopped" });
      const signed = await asks(second, true);
      assert.deepEqual([signed.request, signed.state], [public_.request, "working"]);
      await w.settle();
      const [end, ...more] = requestsEnded(capturingOf(w), null, 10).ended;
      assert.partialDeepStrictEqual(end, { request: signed.request, state: "captured" });
      assert.deepEqual(more, []);
      assert(end?.document != null);
      assert.partialDeepStrictEqual(arrivalRows(state, end.document)[0], { signed_in: true });
      const waiting = async () =>
        (await w.done(run, captureRequests, { which: "all", after: null, limit: 9 })).items[0];
      assert.partialDeepStrictEqual(await waiting(), { state: "needs_login", outstanding: 1 });
      // The login doesn't come within the day: the page then says what it lacks, and the end isn't told again.
      await w.pass(DAY + HOUR);
      assert.partialDeepStrictEqual(await waiting(), { state: "captured", outstanding: 0 });
      assert.deepEqual(requestsEnded(capturingOf(w), end.position, 10).ended, []);

      // A page held as it came publicly gets its parts so, though the run signs in while they are still to come.
      const third = "https://records.example.gov/open/3";
      serves(w, third, { type: "text/html", body: html(`<img src="/four.png">`) });
      const four = "https://records.example.gov/four.png";
      let down = true;
      outsideOf(w).sources.set(four, () =>
        down
          ? { ok: false, code: "browser-full", until: at(w.clock.now() + HOUR) }
          : answerOf(w, { type: "image/png", body: "picture four" }),
      );
      await asks(third, false);
      await w.settle();
      const had = visited.length;
      const held = await asks(third, true);
      assert.partialDeepStrictEqual(held, { state: "captured", browser: "browser_full", outstanding: 1 });
      down = false;
      await w.pass(2 * HOUR);
      assert.equal(visited.length, had);
      assert(held.document !== null);
      assert.deepEqual(partsHeld(held.document), [[four, 1, 0]]);
    },

  "a part is told of, lowered and cut as the capture that fetched it came, whichever capture brought the page in first":
    async (storage, env) => {
      const w = world(storage, env);
      const state = stateOf(w);
      const place = await signsIn(w);
      const signIn = { place, secret: SECRET, chargeShown: null };
      const html = (part: string) =>
        `<!doctype html><html><body><main><p>The minutes, item by item.</p><img src="${part}"></main></body></html>`;
      let body = "";
      let partAnswers = true;
      outsideOf(w).visits.visit = (async ({ address, what }: { address: string; what: string }) => {
        if (what === "part" && !partAnswers) return { ok: false, code: "browser-stopped" };
        const headers = [{ name: "content-type", value: what === "part" ? "image/png" : "text/html" }];
        const observed = { sent: [], redirects: [], servedFrom: address, status: 200, headers, at: at(w.clock.now()) };
        return { ok: true, what, observed, body: new Response(what === "part" ? `picture ${address}` : body).body };
      }) as never;
      const full = () => ({ ok: false, code: "browser-full", until: at(w.clock.now() + HOUR) }) as const;
      const partOf = async (page: InformationId, address: string, who: Who = "ann") => {
        const { items } = await w.done("ann", partsOf, { document: page, after: null, limit: 9 });
        const part = items.find((one) => one.address === address)?.held?.capture ?? assert.fail("the part isn't held");
        w.clock.advance(1);
        const weighing = { classification: "fact", criticality: "supporting" } as const;
        const { document } = await w.done(who, fileOnItsOwn, { page, part, weighing });
        return document;
      };
      const letterOf = async (document: InformationId) => value(gradeOf(capturingOf(w), await w.as("cy"), document));
      const cut = async (who: Who, document: InformationId) => {
        const ctx = await w.as(who);
        const arrived = arrivalRows(state, document)[0]?.at ?? assert.fail("no arrival");
        return askHold(state.given.store, { form: "whole" }, (hold) =>
          state.transact(ctx, (tx) => cutPaidAddress(capturingOf(w), tx, hold, ctx, document, arrived, null)),
        );
      };

      // Bo's public capture brings the page in; its part is still to come as Ann captures the same page signed in.
      const first = "https://records.example.gov/issue/1";
      const picture = "https://records.example.gov/picture.png?reader=ann";
      body = html(picture);
      serves(w, first, { type: "text/html", body });
      outsideOf(w).sources.set(picture, full);
      const { document: page } = came(await capture(w, first, {}, "bo"), "captured");
      w.clock.advance(MINUTE);
      came(await capture(w, first, { signIn }), "already_held");
      const paid = await partOf(page, picture);
      const [arrival] = arrivalsOf(capturingOf(w), paid);
      assert.partialDeepStrictEqual(arrival, { came: "with_page", by: ann, signedIn: true });
      assert.partialDeepStrictEqual(await letterOf(paid), { letter: "C", lowered: true });
      assert.partialDeepStrictEqual(await letterOf(page), { letter: "B", lowered: false });
      assert.deepEqual(value(await cut("ann", paid)), {
        address: "https://records.example.gov/picture.png",
        wholeElsewhere: false,
      });
      const kept = await w.done("cy", heldDocument, { document: paid });
      assert.deepEqual([kept.address, kept.addressCut], ["https://records.example.gov/picture.png", true]);

      // The reverse: Ann's brings the page in, her part doesn't come, and Bo's public capture fetches it.
      const second = "https://records.example.gov/issue/2";
      const open = "https://records.example.gov/open.png";
      body = html(open);
      partAnswers = false;
      const { document: other } = came(await capture(w, second, { signIn }), "captured");
      serves(w, second, { type: "text/html", body });
      serves(w, open, { type: "image/png", body: "picture for all" });
      w.clock.advance(MINUTE);
      came(await capture(w, second, {}, "bo"), "already_held");
      await w.settle();
      const free = await partOf(other, open, "bo");
      assert.partialDeepStrictEqual(arrivalsOf(capturingOf(w), free)[0], { by: actor("bo"), signedIn: false });
      assert.partialDeepStrictEqual(await letterOf(free), { letter: "B", lowered: false });
      // Bo filed it from Ann's page, so it is among the captures of each.
      // canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
      for (const member of [ann, actor("bo")]) {
        const list = { of: { member }, which: "held", after: null, limit: 20 } as const;
        const { items } = await w.done("cy", heldCaptures, list);
        const found = items.find((one) => one.held.document === free);
        assert.deepEqual([found?.by, found?.onBehalfOf], ["bo", "ann"], member);
      }
      // What a page showed was served by its publisher as the page was, so a paper may be matched with it.
      const { document: paper } = await bring(w, "the paper of it");
      const match = { held: paper, posted: free, reason: "They are alike." };
      assert.ok((await w.ask("ann", corroborateCopy, match)).ok);
    },

  "what another call lands is told as it was found: already held, where it was": async (storage, env) => {
    const w = world(storage, env);
    serves(w, FILE, { body: "the minutes" });
    const { document } = came(await capture(w, FILE), "captured");
    w.clock.advance(MINUTE);
    // As the member's own call waits for the source, its claim is lost, and the alarm asks and files.
    let begun = false;
    serves(w, FILE, () => ({ body: "the minutes" }));
    const answers = outsideOf(w).sources.get(FILE);
    outsideOf(w).sources.set(FILE, async (request) => {
      if (!begun) {
        begun = true;
        const [mine] = await requests(w);
        assert(mine !== undefined);
        writes(w, mine.request, { state: "waiting", claim_mark: null, claim_until: null, until_at: at(w.clock.now()) });
        await workRequest(stateOf(w), await w.as(SCHEDULER), mine.request, {
          signIn: null,
          until: w.clock.now() + HOUR,
        });
        // Another's comes before the call answers, which still names the arrival its own request made.
        came(await capture(w, FILE, {}, "bo"), "already_held");
      }
      return (await answers?.(request)) ?? assert.fail("no answer");
    });
    const told = came(await capture(w, FILE), "already_held");
    const [, own, last, ...more] = arrivalsOf(capturingOf(w), document);
    assert.deepEqual([own?.by, last?.by, more], [ann, actor("bo"), []]);
    assert.partialDeepStrictEqual(told, { document, arrival: own?.arrival, confirmed: "same_bytes" });
  },

  "what a run fetched for a member is among that member's captures, and its files cut out are theirs too": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const run = aiIn(TIPS);
    const mandate: Mandate = { member: ann, covers: () => true, finishes: false, directsLogin: () => false };
    outsideOf(w).mandates.set("run", () => mandate);
    keepBrowser(outsideOf(w).fetching, await w.as("ann"));
    const address = "https://records.example.gov/papers.zip";
    const packed = zip({ name: "a.txt", file: "the first paper" }, { name: "b.txt", file: "the second paper" });
    serves(w, address, { type: "application/zip", body: packed });
    await w.done(run, requestCapture, { address, page: "as_served", signIn: null } as never);
    await w.settle();
    const listed = async (member: string) =>
      (await w.done("cy", heldCaptures, { of: { member: actor(member) }, which: "held", after: null, limit: 9 })).items;
    assert.deepEqual(await listed("bo"), []);
    const [archive, ...more] = await listed("ann");
    assert.deepEqual(more, []);
    assert.partialDeepStrictEqual(archive, { onBehalfOf: ann, filesHeld: 2 });
    assert(archive !== undefined);
    const { entries } = await w.done("cy", archiveEntries, {
      document: archive.held.document,
      state: null,
      after: null,
      limit: 9,
    });
    const [entry] = entries.items;
    assert(entry?.state.entry === "filed");
    const cut = entry.state.document ?? assert.fail("not held");
    assert.partialDeepStrictEqual(arrivalsOf(capturingOf(w), cut)[0], { came: "unpacked", by: ann, signedIn: false });
  },

  "what a request came to is told once: withdrawn, expired, cut off signed in, or its document removed as it worked":
    async (storage, env) => {
      const w = world(storage, env);
      const state = stateOf(w);
      const place = await signsIn(w);
      const { sources, mandates, fetching } = outsideOf(w);
      const full = () => ({ ok: false as const, code: "browser-full" as const, until: at(w.clock.now() + HOUR) });

      // A call cut off as it asked signed in: the alarm asks nothing, and the member is told that it waits for them.
      const kept = "https://records.example.gov/subscribers/9";
      sources.set(kept, full);
      const { request: cut } = came(await capture(w, kept), "going_on");
      const claim = { claim_mark: "cut off", claim_until: at(w.clock.now() + MINUTE), sign_place: place } as const;
      writes(w, cut, { state: "working", ...claim });
      await w.pass(2 * HOUR);
      const waits = (await requests(w)).find((one) => one.request === cut);
      assert.equal(waits?.state, "needs_login");
      assert.equal(requestRow(state, cut)?.ended_unattended, true);

      // Withdrawn after its source failed it once: the team is shown that the address was tried, then, and by whom.
      const fails = "https://records.example.gov/fails";
      const tried = at(w.clock.now());
      const { request: failed } = came(await capture(w, fails), "going_on");
      w.clock.advance(MINUTE);
      assert.partialDeepStrictEqual(await w.done("ann", withdrawCaptureRequest, { request: failed }), {
        state: "withdrawn",
      });
      await w.settle();
      const shown = (await looks(w, "dee", triedUnder(null))).map((one) => [one.by, one.at, one.condition]);
      assert.deepEqual(shown, [[ann, tried, "source_unreachable"]]);

      // Withdrawn with its page in: the page stays and says what it lacks.
      const page = "https://records.example.gov/page";
      serves(w, page, { type: "text/html", body: "<!doctype html><p>The agenda.</p><img src='/a.png'>" });
      sources.set("https://records.example.gov/a.png", full);
      const { document } = came(await capture(w, page), "captured");
      const { request } = (await requests(w)).find((one) => one.document === document) ?? {};
      assert(request !== undefined);
      const stopped = await w.done("ann", withdrawCaptureRequest, { request });
      assert.partialDeepStrictEqual(stopped, { state: "withdrawn", document, outstanding: 0 });
      await w.pass(DAY);
      assert.equal(askedFor(w, "https://records.example.gov/a.png").length, 0);

      // Removed while the call that captured it still works: that call says what it captured, and throws nothing.
      const doomed = "https://records.example.gov/doomed";
      const signIn = { place, secret: SECRET, chargeShown: null };
      outsideOf(w).visits.visit = (async ({ address, what }: { address: string; what: string }) => {
        if (what === "part") {
          const [held] = state.rows(sql`SELECT document FROM ${REQUEST} WHERE address = ${doomed}`);
          const ground = { ground: "unlawful_to_hold" } as const;
          await w.done("ann", expungeDocument, {
            document: String(held?.document),
            ground,
            reason: "It names a child.",
          });
        }
        const headers = [{ name: "content-type", value: "text/html" }];
        const observed = { sent: [], redirects: [], servedFrom: address, status: 200, headers, at: at(w.clock.now()) };
        return { ok: true, what, observed, body: new Response("<!doctype html><p>A list.</p><img src='/b.png'>").body };
      }) as never;
      const told = came(await capture(w, doomed, { signIn }), "captured");
      assert.equal(docRow(state, told.document), null);
      assert.deepEqual(w.keeps(CAPTURE_PACKAGE, doomed), []);

      // A run's that nobody answers ends in a day, says what it waited for, and is told of once; so is one tried again.
      const run = aiIn(TIPS);
      mandates.set("run", () => ({ member: ann, covers: () => true, finishes: false, directsLogin: () => true }));
      keepBrowser(fetching, await w.as("ann"));
      const never = "https://records.example.gov/never";
      sources.set(never, full);
      const asked = await w.done(run, requestCapture, { address: never, page: "as_served", signIn: null });
      await w.pass(DAY + HOUR);
      const ended = requestsEnded(capturingOf(w), null, 10);
      assert.deepEqual(
        ended.ended.map((one) => [one.request, one.state]),
        [[asked.request, "expired"]],
      );
      const expired = await w.done(run, captureRequests, { which: "all", after: null, limit: 9 });
      assert.partialDeepStrictEqual(expired.items[0], { state: "expired", browser: "browser_full" });
      const tries = (await requests(w)).length;
      await w.pass(DAY);
      assert.equal((await requests(w)).length, tries);
      assert.deepEqual(requestsEnded(capturingOf(w), ended.next, 10).ended, []);

      // One whose source failed it before it ran out is in the log under its run.
      const down = "https://records.example.gov/down";
      await w.done(run, requestCapture, { address: down, page: "as_served", signIn: null });
      await w.settle();
      silent(w, down);
      outsideOf(w).sources.set(down, full);
      await w.pass(DAY + HOUR);
      const under_run = await looks(w, "ann", { kind: "run", act: (await w.as(run)).run?.id as never });
      assert.deepEqual(
        under_run.map((one) => one.condition),
        ["source_unreachable"],
      );

      // An act whose member has left is paused, and not ended; it goes on as the act does.
      const { act, stands, order } = sweep(w);
      const watched = "https://records.example.gov/watched";
      sources.set(watched, full);
      const under = value(await captureUnder(capturingOf(w), await w.as("ann"), order(watched)));
      const { request: swept } = came(under, "going_on");
      const mandate = stands.mandate;
      assert(mandate !== null);
      stands.mandate = { ...mandate, member: actor("who-left") };
      await w.pass(2 * HOUR);
      const stand = () =>
        value(requestsUnder(capturingOf(w), { directed: "act", kind: "sweep", act }, null, 9)).items[0];
      assert.partialDeepStrictEqual(stand(), { request: swept, state: "paused", refusal: null });
      stands.mandate = mandate;
      serves(w, watched, { body: "what the sweep looks for" });
      await w.pass(2 * HOUR);
      assert.equal(stand()?.state, "captured");
    },

  "a page that asks for a password at the very address asked is the document, an archive's copy of it too": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const box = "<!doctype html><main><p>Minutes for all to read.</p><form><input type=password></form></main>";
    for (const address of [
      "https://records.example.gov/minutes",
      "https://web.archive.org/web/20200102030405/https://records.example.gov/minutes",
      "https://web.archive.org/web/20200102030405/http://records.example.gov:80/older",
    ]) {
      // An archive is asked for the page as it was saved, without the archive's own frame around it.
      const headers = { "memento-datetime": "Thu, 02 Jan 2020 03:04:05 GMT" };
      const said = { type: "text/html", headers, body: `${box}<!-- ${address.length} -->` };
      serves(w, address.replace("20200102030405/", "20200102030405id_/"), said);
      await capture(w, address);
    }
    // The archive's host is asked one page at a time.
    await w.pass(HOUR);
    assert.deepEqual(
      (await requests(w)).map(({ state, refusal }) => [state, refusal]),
      [1, 2, 3].map(() => ["captured", null]),
    );
  },

  "what an archive's own address gives is told by what that address gave before, and by nothing else": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const page = "https://records.example.gov/minutes";
    serves(w, page, { body: "the minutes of today" });
    await capture(w, page);
    const copy = `https://web.archive.org/web/20200102030405/${page}`;
    const headers = { "memento-datetime": "Thu, 02 Jan 2020 03:04:05 GMT" };
    serves(w, copy.replace("20200102030405/", "20200102030405id_/"), { headers, body: "the minutes" });
    const seen: string[] = [];
    for (let time = 0; time < 2; time += 1) {
      await w.pass(HOUR);
      const answer = await capture(w, copy);
      assert(answer.outcome === "captured" || answer.outcome === "already_held", JSON.stringify(answer));
      seen.push(answer.document);
    }
    assert.equal(seen[0], seen[1]);
    const under = { kind: "capture", document: seen[0] as InformationId } as const;
    // The log counts a look that found the same on the look it repeats.
    const found = (await looks(w, "ann", under)).map((one) => [one.change, one.revisits]);
    assert.deepEqual(found, [["first", 1]]);
  },

  "a shell is rendered and never filed; what stops the browser each time is asked for three times and no more": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const { visits } = outsideOf(w);
    const html = (body: string) => ({ type: "text/html", body: `<!doctype html><html><body>${body}</body></html>` });
    // An empty place for a script to fill, the data it starts from, and no word of prose.
    const data = `<script id="__NEXT_DATA__" type="application/json">{"props":"${"x".repeat(4000)}"}</script>`;
    const shell = `<div id="root"></div>${data}<script src="/static/js/main.4f2a.js"></script>`;
    const app = "https://records.example.gov/app";
    let visited = 0;
    const shows = (document: string, over: object = {}) => {
      visits.visit = (async (asked: { readonly address: string }) => ({
        ok: true,
        what: "rendered",
        observed: {
          sent: [],
          redirects: [],
          servedFrom: asked.address,
          status: 200,
          headers: [{ name: "content-type", value: "text/html" }],
          at: at(w.clock.now()),
        },
        document: bytesOf(html(document).body),
        ended: "settled",
        asksPassword: false,
        engine: "an engine",
        window: null,
        locale: null,
        timeZone: null,
        origins: null,
        ...over,
      })) as never;
    };
    const refusalOf = async (request: string) => (await requests(w)).find((one) => one.request === request)?.refusal;

    // Whoever asks isn't kept waiting for the rendering, which the alarm sees to. What it shows is the document.
    serves(w, app, html(shell));
    shows("<main><p>The minutes of the meeting, item by item.</p></main>");
    assert.equal(came(await capture(w, app), "going_on").doing, "rendering");
    await w.settle();
    const [shown] = await requests(w);
    assert(shown?.document != null);
    assert.partialDeepStrictEqual(docRow(state, shown.document), { page: true, shell: false, rendered: "settled" });
    const parts = state.rows(sql`SELECT kind FROM ${PART} WHERE document = ${shown.document}`);
    assert(parts.some(({ kind }) => kind === "served_page"));

    // Still a shell in the browser is nothing at all; one that then asks for a password is the source's refusal.
    shows(shell);
    serves(w, `${app}/two`, html(shell));
    const { request: two } = came(await capture(w, `${app}/two`), "going_on");
    await w.settle();
    assert.partialDeepStrictEqual(await refusalOf(two), { why: "application_shell", reason: "render_empty" });
    shows("<form><input type=password></form>", { asksPassword: true });
    serves(w, `${app}/three`, html(shell));
    const { request: three } = came(await capture(w, `${app}/three`), "going_on");
    await w.settle();
    const login = { why: "source_refused", reason: "login", target: `${app}/three` };
    assert.partialDeepStrictEqual(await refusalOf(three), login);

    // While no browser is to be had both wait, for however long, and are then what the browser shows.
    // canon:v4374t — A shell is recognized and not captured as evidence
    visits.visit = async () => ({ ok: false, code: "browser-unreachable", status: null });
    serves(w, `${app}/waits`, html(shell));
    const { request: waits } = came(await capture(w, `${app}/waits`), "going_on");
    await w.pass(5 * HOUR);
    const waiting = (await requests(w)).find((one) => one.request === waits);
    assert.partialDeepStrictEqual(waiting, { state: "waiting", browser: "browser_down" });
    shows("<main><p>The minutes that came late, item by item.</p></main>");
    await w.pass(HOUR);
    assert.equal((await requests(w)).find((one) => one.request === waits)?.state, "captured");

    // The browser stops at it three times: a shell is then nothing, and any other page is held as it was served.
    visits.visit = async () => {
      visited += 1;
      return { ok: false, code: "browser-stopped" };
    };
    serves(w, `${app}/four`, html(shell));
    const { request: four } = came(await capture(w, `${app}/four`), "going_on");
    const plain = "https://records.example.gov/plain";
    serves(w, plain, html("<main><p>The agenda of the meeting, item by item.</p></main>"));
    const { request: five } = came(await capture(w, plain, { page: "as_seen" }), "going_on");
    await w.pass(3 * HOUR);
    assert.equal(visited, 6);
    assert.partialDeepStrictEqual(await refusalOf(four), { why: "application_shell", reason: "browser_stopped" });
    const served = (await requests(w)).find((one) => one.request === five);
    assert(served?.document != null);
    assert.partialDeepStrictEqual(docRow(state, served.document), { page: true, rendered: null });
    assert.equal(state.rows(sql`SELECT 1 AS kept FROM ${LOAD} LIMIT 1`).length, 0);
  },
});

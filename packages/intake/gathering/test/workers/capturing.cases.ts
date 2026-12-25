// Capturing an address: what is filed of what a source sends, what is not and why, how a page is rendered, how a file
// that comes slowly is taken up again, and what the log of looks then says.
import assert from "node:assert/strict";
import { documentFacts, transportOf } from "@civicsmith/intake-capture";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type CaptureOutcome,
  type CaptureRequest,
  captureAddress,
  captureRequests,
  captureUnder,
  type RunSignIn,
  requestCapture,
  requestsEnded,
  type StandingOrder,
} from "../../contract.ts";
import { bytesOf, codeOf, HOUR, TIPS, value, WATCH, type Who, type World, world } from "./world.ts";

const PLAN = "https://city.example.org/plan.pdf";
const PAGE = "https://city.example.org/minutes";
const pdf = (words = "a plan") => ({ type: "application/pdf", body: bytesOf(`%PDF-1.7\n${words}\n%%EOF`) });
const html = (body: string) => ({
  type: "text/html; charset=utf-8",
  body: bytesOf(`<!doctype html><title>t</title>${body}`),
});
/** A page that is nothing until its code has run. */
const SHELL = `<div id="root"></div>${"<div></div>".repeat(500)}<script>window.__INITIAL_STATE__={}</script><script src="/static/js/main.4f3a2b1c.js"></script>`;
const WORDS = `<main><h1>Minutes</h1><p>${"The council met and voted on the plan. ".repeat(20)}</p></main>`;
const LOGIN =
  '<main><p>Sign in to go on.</p><form><input type="text" name="u"><input type="password" name="p"></form></main>';

export const asking = (address: string, over = {}) => ({
  address,
  page: "as_served" as const,
  weighing: { classification: "fact", criticality: "supporting" } as const,
  purpose: { question: null, project: null },
  archiveSave: "declined" as const,
  signIn: null,
  ...over,
});
/** The arguments by which the run asks for an address, that it says no words of. */
export const requesting = (address: string, signIn: RunSignIn | null = null) => ({
  address,
  words: null as string | null,
  page: "as_served" as const,
  signIn,
});
/** The request that the run makes. */
export async function requested(w: World, args: ReturnType<typeof requesting>): Promise<CaptureRequest> {
  const answer = await w.done("assistant", requestCapture, args);
  return "outcome" in answer ? assert.fail("it was listed") : answer;
}
const capture = (w: World, address: string, over = {}, who: Who = "ann"): Promise<CaptureOutcome> =>
  w.done(who, captureAddress, asking(address, over));
const only = async (w: World, who: Who = "ann") => {
  const { items } = await w.done(who, captureRequests, { which: "all", after: null, limit: 10 });
  const [first] = items;
  assert.ok(first !== undefined);
  return first;
};
function got<K extends CaptureOutcome["outcome"]>(outcome: CaptureOutcome, as: K) {
  assert.equal(outcome.outcome, as, JSON.stringify(outcome));
  return outcome as Extract<CaptureOutcome, { readonly outcome: K }>;
}
const standing = (address: string, over: Partial<StandingOrder> = {}): StandingOrder => ({
  address,
  directedBy: WATCH,
  look: { kind: "follow", act: WATCH.act },
  page: "as_served",
  weighing: null,
  purpose: { question: null, project: null },
  archiveSave: "declined",
  formats: null,
  archives: "not_yet",
  ...over,
});

export const Cases = casesObject({
  // canon:kkz2bh — The path of a document
  // canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  "an address is captured in the member's call, and an unchanged source is asked only that": async (state, env) => {
    const w = await world(state, env);
    const etag = '"one"';
    const headers = { etag, "content-disposition": "attachment; filename*=utf-8''The%20plan.pdf" };
    w.pages.set(PLAN, { ...pdf(), headers });
    const first = got(await capture(w, PLAN), "captured");
    assert.equal(first.served?.route, "publisher");
    assert.equal(first.page, null);
    const [facts] = documentFacts(w.capturing, [first.document]);
    assert.deepEqual([facts?.name, facts?.address], ["The plan.pdf", PLAN]);
    const [receipt] = receiptsOf(w.provenance, await w.as("ann"), first.capture);
    assert.deepEqual(receipt?.fetch?.directedBy, { directed: "none" });
    assert.equal(value(transportOf(w.capturing, await w.as("ann"), first.document)).length, 1);
    const look = await w.looked("cy", PLAN);
    assert.deepEqual([look?.level, look?.state, look?.change, look?.by], ["documents", "present", "first", "ann"]);

    await w.pass(1000);
    const again = got(await capture(w, PLAN), "already_held");
    assert.deepEqual([again.document, again.confirmed], [first.document, "said_unchanged"]);
    assert.equal(w.sent.at(-1)?.headers["if-none-match"], etag);
    w.pages.set(PLAN, { ...pdf("a new plan"), headers: { etag: '"two"' } });
    const changed = got(await capture(w, PLAN, {}, "bo"), "captured");
    assert.equal(changed.earlier, first.document);
    assert.equal((await w.looked("cy", PLAN))?.change, "changed");
    assert.equal((await only(w, "bo")).state, "captured");
    // An attempt at an address that something is held from is a look among the documents too.
    await w.pass(1000);
    w.pages.set(PLAN, { ...pdf(), status: 404 });
    got(await capture(w, PLAN), "not_captured");
    const gone = await w.looked("cy", PLAN);
    assert.deepEqual([gone?.level, gone?.state, gone?.change], ["documents", "looked_absent", "gone"]);
  },

  // canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
  "an address or a purpose that can't stand is refused before anything is sent, and leaves no request": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const refused = (address: string, over = {}, who: Who = "ann") =>
      w.refused(who, captureAddress, asking(address, over));
    assert.equal(
      await refused("https://web.example.net/2020/https://ann:pass@city.example.org/"),
      "address_not_public",
    );
    const escaped = "https://web.example.net/?of=https%3A%2F%2Fann%3Apass%40city.example.org%2F";
    assert.equal(await refused(escaped), "address_not_public");
    assert.equal(await refused("ftp://city.example.org/plan"), "address_not_https");
    assert.equal(await refused("https://team.example.org/plan"), "own_host");
    assert.equal(
      await refused(PLAN, { purpose: { question: null, project: "PROJ-2026-bbbbbbbbbbbbbbbb" } }),
      "purpose_unknown",
    );
    assert.equal(await refused(PLAN, {}, "cy"), "capability_missing");
    const place = { site: "city.example.org", whose: "own" };
    assert.equal(await refused(PLAN, { signIn: { place, secret: "others", chargeShown: null } }), "not_remembered");
    assert.equal(w.sent.length, 0);
    assert.deepEqual((await w.done("ann", captureRequests, { which: "all", after: null, limit: 10 })).items, []);
    assert.equal(await w.looked("ann", PLAN), null);
  },

  // canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
  // canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
  "what a source refuses is told with what could be done next, and is in the log for who may see it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(PLAN, { ...pdf(), status: 404 });
    const gone = got(await capture(w, PLAN), "not_captured");
    assert.deepEqual(
      [gone.why, gone.reason, gone.status, gone.unprotected],
      ["source_refused", "not_found", 404, false],
    );
    assert.ok(gone.tried.length > 0 && gone.next.length > 0);
    const look = await w.looked("cy", PLAN);
    assert.deepEqual(
      [look?.level, look?.state, look?.by, look?.detail?.values.status],
      ["internet", "looked_absent", "ann", 404],
    );
    // Made in a project, it is shown to those who see that project alone.
    w.pages.set(PAGE, { ...html(WORDS), status: 403 });
    got(await capture(w, PAGE, { purpose: { question: null, project: TIPS } }), "not_captured");
    assert.equal((await w.looked("bo", PAGE))?.condition, "forbidden");
    assert.equal(await w.looked("cy", PAGE), null);
  },

  // canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
  "a page that asks for a password in a document's place is the source's refusal, and at its own address a page":
    async (state, env) => {
      const w = await world(state, env);
      const login = "https://city.example.org/login";
      w.pages.set(PAGE, { ...html(""), status: 302, headers: { location: login } });
      w.pages.set(login, html(LOGIN));
      const refused = got(await capture(w, PAGE), "not_captured");
      assert.deepEqual([refused.why, refused.reason, refused.target], ["source_refused", "login", login]);
      assert.equal(refused.next[0]?.step, "sign_in");
      got(await capture(w, login), "captured");

      // An archive's copy counts as the page it is a copy of, in a browser too.
      const copy = "https://web.archive.org/web/20200101000000/https://city.example.org/plans";
      const signs = {
        ...html(`${WORDS}${LOGIN}`),
        headers: {
          "memento-datetime": "Wed, 01 Jan 2020 00:00:00 GMT",
          link: '<https://city.example.org/plans>; rel="original"',
        },
        shown: { asksPassword: true },
      };
      for (const at of [copy, copy.replace("000000/", "000000id_/"), "https://city.example.org/plans"])
        w.pages.set(at, signs);
      got(await capture(w, copy, { page: "as_seen" }), "going_on");
      await w.settle();
      assert.equal((await only(w)).state, "captured");

      // A sign-in page that is built in the browser is no document, until whoever was told of its address names it.
      const app = "https://city.example.org/app";
      w.pages.set(app, {
        ...html(SHELL),
        shown: { html: `<!doctype html><title>t</title>${LOGIN}`, asksPassword: true },
      });
      for (const [at, target] of [
        ["refused", app],
        ["captured", undefined],
      ] as const) {
        await w.pass(HOUR);
        got(await capture(w, app), "going_on");
        await w.settle();
        const { state: stands, refusal } = await only(w);
        assert.deepEqual([stands, (refusal as { target?: string } | null)?.target], [at, target]);
      }
    },

  // canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
  "an address with another address in it is refused only where that one carries a login": async (state, env) => {
    const w = await world(state, env);
    const other = "https://city.example.org/share?u=https://other.example.org";
    for (const address of [`${other}&via=@city`, `${other}&email=clerk@city.example.org`]) {
      w.pages.set(address, pdf(address));
      got(await capture(w, address), "captured");
    }
    const refused = (address: string) => w.refused("ann", captureAddress, asking(address));
    const login = "https://city.example.org/share?by=me&u=https%3A%2F%2Fann%3Apa%26ss%40other.example.org";
    assert.equal(await refused(login), "address_not_public");
    // Its name or password may hold what is no text, or a space; and an act is refused it as a member is.
    const ctx = await w.as("scheduler");
    for (const pass of ["p%E9ss", "p%20ss"])
      assert.equal(
        codeOf(await captureUnder(w.gathering, ctx, standing(login.replace("pa%26ss", pass)))),
        "address_not_public",
      );
  },

  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  "an archive's own address says what came of it since it was last asked": async (state, env) => {
    const w = await world(state, env);
    const copy = "https://web.archive.org/web/20200101000000/https://city.example.org/plan.pdf";
    const headers = {
      "memento-datetime": "Wed, 01 Jan 2020 00:00:00 GMT",
      link: `<${PLAN}>; rel="original"`,
    };
    const each = [copy, copy.replace("000000/", "000000id_/")];
    const change = async () => {
      await capture(w, copy);
      await w.pass(HOUR);
      const look = await w.looked("cy", copy);
      return [look?.change, look?.revisits];
    };
    for (const at of each) w.pages.set(at, { ...pdf(), headers });
    assert.deepEqual(
      [await change(), await change()],
      [
        ["first", 0],
        ["first", 1],
      ],
    );
    for (const at of each) w.pages.set(at, { ...pdf(), status: 404 });
    assert.deepEqual(await change(), ["gone", 0]);
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "what was counted before an answer counts no more after it": async (state, env) => {
    const w = await world(state, env);
    got(await capture(w, PAGE), "going_on");
    await w.pass(HOUR);
    w.pages.set(PAGE, { ...html(SHELL), shown: { stands: "unreachable" } });
    await w.pass(24 * HOUR);
    assert.equal((await only(w)).state, "waiting");
    w.pages.set(PAGE, { ...html(SHELL), shown: { html: `<!doctype html><title>t</title>${WORDS}` } });
    await w.pass(HOUR);
    assert.equal((await only(w)).state, "captured");
  },

  // canon:v4374t — A shell is recognized and not captured as evidence
  // canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
  "a page that is only a shell is rendered in its place, and is nothing where that shows no more": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const script = "https://city.example.org/static/js/main.4f3a2b1c.js";
    w.pages.set(script, { type: "text/javascript", body: bytesOf("run()") });
    w.pages.set(PAGE, { ...html(SHELL), shown: { html: `<!doctype html><title>t</title>${WORDS}`, parts: [script] } });
    const goes = got(await capture(w, PAGE), "going_on");
    assert.equal(goes.doing, "rendering");
    await w.settle();
    const { document, state: at } = await only(w);
    assert.ok(document !== null);
    assert.equal(at, "captured");
    const [whole] = w.whole(document);
    assert.deepEqual([whole?.rendered, whole?.shell], ["settled", false]);
    // What the source sent, and what it loaded, are parts of it.
    assert.equal(whole?.partsHeld, 2);

    const empty = "https://city.example.org/empty";
    w.pages.set(empty, html(SHELL));
    got(await capture(w, empty), "going_on");
    await w.settle();
    const none = await only(w);
    assert.equal(none.state, "refused");
    assert.ok(none.refusal !== null && typeof none.refusal === "object");
    assert.equal(none.refusal.why, "application_shell");
    const look = await w.looked("cy", empty);
    assert.deepEqual([look?.state, look?.condition, look?.by], ["looked_indeterminate", "application_shell", "ann"]);
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a page that stops the browser each time is captured as it was served, and a shell is nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const shell = "https://city.example.org/shell";
    const began = w.now();
    w.pages.set(PAGE, { ...html(WORDS), shown: { stands: "browser-stopped" } });
    w.pages.set(shell, { ...html(SHELL), shown: { stands: "browser-stopped" } });
    got(await capture(w, PAGE, { page: "as_seen" }), "going_on");
    got(await capture(w, shell), "going_on");
    await w.settle();
    for (const after of [HOUR, 24 * HOUR]) await w.pass(after);
    const { items } = await w.done("ann", captureRequests, { which: "all", after: null, limit: 10 });
    const [nothing, served] = items;
    assert.equal(served?.state, "captured");
    assert.equal(w.whole(served?.document ?? "")[0]?.rendered, null);
    // It is seen as of when the source gave it.
    assert.equal((await w.looked("cy", PAGE))?.at, began);
    assert.ok(nothing?.refusal !== null && typeof nothing?.refusal === "object");
    assert.deepEqual([nothing.refusal.why, nothing.refusal.reason], ["application_shell", "browser_stopped"]);
    // The page was asked of the source once each time it had to be, and not for each rendering.
    assert.equal(w.sent.filter(({ as, address }) => address === PAGE && as === null).length <= 4, true);
  },

  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  "a large file that breaks off is asked only for its rest": async (state, env) => {
    const w = await world(state, env);
    const body = new Uint8Array(20 * 1024 * 1024).fill(32);
    body.set(bytesOf("%PDF-1.7\n"));
    w.pages.set(PLAN, { type: "application/pdf", body, headers: { etag: '"big"' }, isBroken: true });
    const waits = got(await capture(w, PLAN), "going_on");
    assert.equal(waits.doing, "waiting");
    await w.pass(HOUR);
    const asked = w.sent.filter(({ address }) => address === PLAN).map(({ headers }) => headers.range);
    assert.deepEqual(asked, [undefined, `bytes=${10 * 1024 * 1024}-`]);
    const { state: at, document } = await only(w);
    assert.equal(at, "captured");
    assert.equal(w.naming(body).length, 1);
    assert.ok(document !== null);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
  "a file that never comes whole is asked for no more in the end, and what is left to the member is told": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const slow = "https://city.example.org/slow.pdf";
    const body = new Uint8Array(17 * 1024 * 1024).fill(32);
    body.set(bytesOf("%PDF-1.7\n"));
    w.pages.set(slow, { type: "application/pdf", body, headers: { etag: '"slow"' }, isBroken: true });
    w.pages.set(PLAN, { ...pdf(), isBroken: true });
    for (const address of [slow, PLAN]) got(await capture(w, address), "going_on");
    // Of what is left of it less comes in a whole call than is kept of a file by itself.
    const left = { body: body.subarray(0, 12 * 1024 * 1024), headers: { etag: '"slow"' }, takes: 11 * 60_000 };
    w.pages.set(slow, { type: "application/pdf", ...left });
    for (const after of [HOUR, 24 * HOUR, 25 * HOUR]) await w.pass(after);
    const { items } = await w.done("ann", captureRequests, { which: "all", after: null, limit: 10 });
    const said = items.map(({ state: at, refusal }) => {
      assert.ok(refusal !== null && typeof refusal === "object", at);
      return [refusal.why, refusal.tried.map(({ outcome }) => outcome), refusal.next.map(({ step }) => step)];
    });
    const steps = ["own_browser", "upload", "records_request"];
    assert.deepEqual(said, [
      ["source_failed", ["source_failed"], steps],
      ["capture_stopped", [], steps],
    ]);
  },

  // canon:jzd4tr — A sweep names a scope, source constraints, a cadence and a breadth budget
  // canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
  "a standing order takes the formats it names, by what a file is, and each end of its is told once": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const ctx = await w.as("scheduler");
    w.pages.set(PAGE, html(WORDS));
    // Under an act, the member behind it is presented as their browser was read at an act of their own.
    assert.equal(codeOf(await captureUnder(w.gathering, ctx, standing(PAGE))), "browser_unread");
    got(await capture(w, PAGE), "captured");
    const refused = got(
      value(await captureUnder(w.gathering, ctx, standing(PAGE, { formats: ["pdf"] }))),
      "not_captured",
    );
    assert.deepEqual([refused.why, refused.format], ["format_not_taken", "html"]);
    w.pages.set(PLAN, { ...pdf(), type: "text/html" });
    const taken = got(value(await captureUnder(w.gathering, ctx, standing(PLAN, { formats: ["pdf"] }))), "captured");
    const [receipt] = receiptsOf(w.provenance, ctx, taken.capture);
    assert.deepEqual([receipt?.fetch?.directedBy, receipt?.fetch?.onBehalfOf], [WATCH, "ann"]);
    const { ended, next } = requestsEnded(w.gathering, null, 10);
    assert.deepEqual(
      ended.map(({ state: at }) => at),
      ["refused", "captured"],
    );
    assert.deepEqual(ended[1]?.askedBy, { by: "act", act: WATCH });
    assert.deepEqual(requestsEnded(w.gathering, next, 10).ended, []);
    // A member's own list has none of them.
    assert.equal((await w.done("ann", captureRequests, { which: "all", after: null, limit: 10 })).items.length, 1);
    w.acts.watch = false;
    assert.equal(codeOf(await captureUnder(w.gathering, ctx, standing(PLAN))), "act_not_in_force");
  },
});

// A request from its asking to its end: every state it goes through, what is counted on the way, and who is told of it.
import assert from "node:assert/strict";
import { documentsSeen } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForCapture,
  type CaptureRequest,
  captureAddress,
  captureRequests,
  captureUnder,
  filesInArchive,
  registerHeldLater,
  registerNamedRequests,
  registerReasonKept,
  registerRunReader,
  requestCapture,
  requestsEnded,
  requestsToPause,
  requestsUnder,
  retryCaptureRequest,
  type StandingOrder,
  takeOverCaptureRequest,
  withdrawCaptureRequest,
} from "../../contract.ts";
import { zip } from "./archives.ts";
import { asking, requested, requesting } from "./capturing.cases.ts";
import { bytesOf, codeOf, DAY, HOUR, TIPS, value, WATCH, type Who, type World, world } from "./world.ts";

const PLAN = "https://city.example.org/plan.pdf";
const PAGE = "https://city.example.org/minutes";
const PICTURE = "https://city.example.org/seal.png";
const pdf = { type: "application/pdf", body: bytesOf("%PDF-1.7\na plan\n%%EOF") };
const page = {
  type: "text/html",
  body: bytesOf(`<!doctype html><title>t</title><p>${"The council met. ".repeat(40)}</p><img src="${PICTURE}">`),
};

const ask = (w: World, address: string, over = {}, who: Who = "ann"): Promise<CaptureRequest> => {
  const { signIn: _, ...args } = asking(address, over);
  return w.done(who, askForCapture, args);
};
const all = async (w: World, who: Who, which: "open" | "refused" | "all" = "all") =>
  (await w.done(who, captureRequests, { which, after: null, limit: 50 })).items;
const now = async (w: World, { request }: { readonly request: string }, who: Who = "ann"): Promise<CaptureRequest> => {
  const found = (await all(w, who)).find((one) => one.request === request);
  assert.ok(found !== undefined, "the request is not told");
  return found;
};
const why = ({ refusal }: CaptureRequest) => (typeof refusal === "string" ? refusal : refusal?.why);
const login = {
  place: { site: "city.example.org", whose: "own" as const },
  secret: "theirs" as never,
  chargeShown: null,
};
const standing = (address: string): StandingOrder => {
  const { signIn: _, ...args } = asking(address);
  return { ...args, directedBy: WATCH, look: { kind: "follow", act: WATCH.act }, formats: null, archives: "not_yet" };
};

export const Cases = casesObject({
  // canon:q719ej — Standing intent
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a request waits its turn, and a source that fails is asked an hour and a day later before it reads refused": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const asked = await ask(w, PLAN);
    assert.equal(asked.state, "waiting");
    await w.settle();
    // The browser being down says nothing of the source, and is counted as no failure of its.
    w.stands.browser = "browser-absent";
    const other = await ask(w, PAGE);
    await w.settle();
    assert.deepEqual([(await now(w, other)).state, (await now(w, other)).browser], ["waiting", "browser_down"]);
    w.stands.browser = null;
    for (const [passed, expected] of [
      [0, "waiting"],
      // The waits of a slow machine's timers move the clock too, by some seconds.
      [HOUR - 60_000, "waiting"],
      [60_000, "waiting"],
      [DAY - 60_000, "waiting"],
      [60_000, "refused"],
    ] as const) {
      await w.pass(passed);
      assert.equal((await now(w, asked)).state, expected);
    }
    const ended = await now(w, asked);
    assert.equal(why(ended), "source_failed");
    assert.equal(w.sent.filter(({ address }) => address === PLAN).length, 3);
    // The last of it is in the log in its member's name, though the system made the attempt.
    const look = await w.looked("cy", PLAN);
    assert.deepEqual([look?.state, look?.condition, look?.by], ["looked_indeterminate", "source_unreachable", "ann"]);

    w.pages.set(PLAN, pdf);
    assert.equal(
      await w.refused("bo", retryCaptureRequest, { request: asked.request, signIn: null }),
      "request_unknown",
    );
    assert.equal((await w.done("ann", retryCaptureRequest, { request: asked.request, signIn: null })).state, "waiting");
    await w.settle();
    const captured = await now(w, asked);
    assert.deepEqual([captured.state, captured.refusal, captured.outstanding], ["captured", null, 0]);
    assert.ok(captured.document !== null);
    const refused = await w.refused("ann", retryCaptureRequest, { request: asked.request, signIn: null });
    assert.equal(refused, "request_standing");
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a request at which each call is cut off is let be for longer each time, and then says that we stopped": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.pages.set(PLAN, { ...pdf, stands: "throws" });
    const asked = await ask(w, PLAN);
    await w.stoppedIn(0);
    assert.equal((await now(w, asked)).state, "working");
    for (const passed of [20 * 60_000, HOUR, 20 * 60_000, DAY]) await w.stoppedIn(passed);
    assert.equal((await now(w, asked)).state, "working");
    assert.equal(w.sent.length, 3);
    await w.stoppedIn(20 * 60_000);
    assert.deepEqual([(await now(w, asked)).state, why(await now(w, asked))], ["refused", "capture_stopped"]);
    assert.equal((await w.looked("cy", PLAN))?.condition, "capture_stopped");
    // It says so of three in a row, which a failure of the source ends.
    const other = "https://city.example.org/other.pdf";
    const between = await ask(w, other);
    const stops = { ...pdf, stands: "throws" };
    const fails = { ...pdf, stands: "unreachable" };
    for (const [passed, next] of [
      [0, stops],
      [20 * 60_000, stops],
      [HOUR, fails],
      [HOUR, stops],
      [20 * 60_000, stops],
      [HOUR, fails],
      [DAY, stops],
      [20 * 60_000, stops],
    ] as const) {
      w.pages.set(other, next);
      await w.stoppedIn(passed);
    }
    assert.equal(w.sent.filter(({ address }) => address === other).length, 5);
    assert.equal((await now(w, between)).state, "waiting");
  },

  // canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
  "what is withdrawn is asked no more, and the log says what was tried where anything was": async (state, env) => {
    const w = await world(state, env);
    const untried = await ask(w, PAGE);
    assert.equal(await w.refused("bo", withdrawCaptureRequest, { request: untried.request }), "request_unknown");
    const { state: at } = await w.done("ann", withdrawCaptureRequest, { request: untried.request });
    assert.equal(at, "withdrawn");
    const tried = await ask(w, PLAN);
    await w.settle();
    await w.done("ann", withdrawCaptureRequest, { request: tried.request });
    assert.equal(await w.refused("ann", withdrawCaptureRequest, { request: tried.request }), "request_standing");
    await w.pass(2 * DAY);
    assert.equal(w.sent.filter(({ address }) => address === PLAN).length, 1);
    assert.equal(await w.looked("ann", PAGE), null);
    assert.equal((await w.looked("cy", PLAN))?.condition, "capture_unfinished");
    // One that our own pacing held back says so, and one that waited for the browser waits for it no more.
    const held = "https://busy.example.org/plan.pdf";
    w.pages.set("https://busy.example.org/", { ...pdf, status: 429 });
    await w.done("ann", captureAddress, asking("https://busy.example.org/"));
    const paced = await ask(w, held);
    w.stands.browser = "browser-absent";
    const waits = await ask(w, "https://city.example.org/later.pdf");
    await w.settle();
    assert.equal((await now(w, waits)).browser, "browser_down");
    for (const { request } of [paced, waits])
      assert.equal((await w.done("ann", withdrawCaptureRequest, { request })).browser, null);
    w.stands.browser = null;
    const look = await w.looked("cy", held);
    assert.deepEqual([look?.governed, look?.condition], [true, "cooling_off"]);
    // Once the browser is what it waits for, our pacing holds it back no more, whoever has it then.
    const later = await ask(w, held);
    await w.settle();
    const { until } = await now(w, later);
    w.stands.browser = "browser-absent";
    await w.pass(Date.parse(until ?? "") - Date.parse(w.now()));
    assert.equal((await now(w, later)).browser, "browser_down");
    w.active.delete("ann");
    await w.settle();
    await w.done("bo", takeOverCaptureRequest, { request: later.request });
    w.active.add("ann");
    w.stands.browser = null;
    await w.settle();
    const waited = await w.looked("cy", held);
    assert.deepEqual([waited?.governed, waited?.condition], [false, "capture_unfinished"]);
    // What a page still lacks is given up with the last request that brought it in.
    w.pages.set(PAGE, page);
    const filed = await w.done("ann", captureAddress, asking(PAGE));
    assert.ok(filed.outcome === "captured" && filed.page?.outstanding === 1);
    const [open] = await all(w, "ann", "open");
    assert.ok(open !== undefined && open.outstanding === 1);
    await w.done("ann", withdrawCaptureRequest, { request: open.request });
    assert.deepEqual(w.whole(filed.document)[0]?.partsNotHeld, [{ why: "deferred", count: 1 }]);
    assert.equal((await now(w, open)).document, filed.document);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  // canon:m3nb22 — A count is a disclosure
  "a request whose member left is paused until another takes it over, and is shown to who may see what it was for":
    async (state, env) => {
      const w = await world(state, env);
      const open = await ask(w, PLAN);
      const inProject = await ask(w, PAGE, { purpose: { question: null, project: TIPS } });
      await w.settle();
      const toPause = async (who: Who) =>
        value(requestsToPause(w.gathering, await w.as(who), "ann" as never, null, 10)).items;
      assert.deepEqual(
        (await toPause("bo")).map(({ request, state: at }) => [request, at]),
        [
          [inProject.request, "paused"],
          [open.request, "paused"],
        ],
      );
      assert.equal((await toPause("cy")).length, 1);
      assert.deepEqual(await all(w, "bo"), []);
      const over = await ask(w, `${PLAN}?over`);
      await w.done("ann", withdrawCaptureRequest, { request: over.request });
      w.active.delete("ann");
      // It is told at once, and written at the next firing.
      assert.equal((await now(w, open, "bo")).state, "paused");
      assert.deepEqual(
        (await w.items("cy")).map(({ subject }) => "id" in subject && subject.id),
        [open.request],
      );
      assert.deepEqual(await w.items("assistant"), []);
      // One that had ended has nothing to pause, and isn't there for another.
      assert.equal(await w.refused("bo", takeOverCaptureRequest, { request: over.request }), "request_unknown");
      await w.settle();
      await w.pass(HOUR);
      assert.deepEqual(
        (await all(w, "cy")).map(({ request }) => request),
        [open.request],
      );
      assert.equal(w.sent.filter(({ address }) => address === PLAN).length, 1);
      assert.equal(await w.refused("cy", takeOverCaptureRequest, { request: open.request }), "capability_missing");
      w.pages.set(PLAN, pdf);
      const taken = await w.done("bo", takeOverCaptureRequest, { request: open.request });
      assert.deepEqual([taken.state, taken.askedBy], ["waiting", { by: "member", member: "bo" }]);
      await w.settle();
      const { state: at, document } = await now(w, open, "bo");
      assert.equal(at, "captured");
      // Its weighing is still of who gave it.
      const [seen] = documentsSeen(w.capturingHold, await w.as("bo"), [document as Id<string>]);
      assert.equal(seen?.weighing.by, "ann");
      // What was tried for the member who left stands in their name.
      assert.equal((await w.looked("cy", PLAN))?.state, "present");
      w.active.add("ann");
      assert.equal((await now(w, inProject)).state, "paused");
      // One is taken over before its pause is written too, and what a call may have asked for ann stands in her name.
      const other = "https://city.example.org/other.pdf";
      w.pages.set(other, { ...pdf, stands: "throws" });
      const cut = await ask(w, other);
      await w.stoppedIn(0);
      w.active.delete("ann");
      await w.done("bo", takeOverCaptureRequest, { request: cut.request });
      w.pages.set(other, pdf);
      await w.done("bo", withdrawCaptureRequest, { request: cut.request });
      await w.settle();
      const look = await w.looked("cy", other);
      assert.deepEqual([look?.condition, look?.by], ["capture_unfinished", "ann"]);
    },

  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "a run's request is one for each address, runs out in a day, and its end is told once": async (state, env) => {
    const w = await world(state, env);
    await w.done("ann", captureAddress, asking(PAGE));
    w.pages.set(PLAN, pdf);
    const asked = await requested(w, requesting(PLAN));
    assert.deepEqual([asked.state, asked.askedBy], ["waiting", { by: "run", run: "run-1" }]);
    assert.equal((await requested(w, requesting(PLAN))).request, asked.request);
    await w.settle();
    const late = await requested(w, requesting(PAGE));
    await w.settle();
    assert.deepEqual(
      (await all(w, "assistant")).map(({ state: at }) => at),
      ["waiting", "captured"],
    );
    // A member who may see the run sees its requests; another doesn't.
    assert.equal((await all(w, "bo")).length, 2);
    assert.equal((await all(w, "cy")).length, 0);
    await w.pass(DAY);
    assert.equal((await now(w, late, "assistant")).state, "expired");
    const { ended, next } = requestsEnded(w.gathering, null, 10);
    assert.deepEqual(
      ended.map(({ request, state: at }) => [request, at]),
      [
        [asked.request, "captured"],
        [late.request, "expired"],
      ],
    );
    assert.equal(requestsEnded(w.gathering, next, 10).ended.length, 0);
    w.acts.covers = () => false;
    const refused = await w.refused("assistant", requestCapture, requesting("https://city.example.org/other"));
    assert.equal(refused, "address_not_covered");
  },

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  // canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
  "a run's request that was refused goes on signed in, is recorded by the system, and is told again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.done("ann", captureAddress, asking(PAGE));
    await w.signIn("city.example.org");
    w.pages.set(PLAN, { ...pdf, status: 401 });
    const asked = await requested(w, requesting(PLAN));
    await w.settle();
    assert.equal((await now(w, asked, "assistant")).state, "refused");
    const { next } = requestsEnded(w.gathering, null, 10);
    w.pages.set(PLAN, pdf);
    const opening = (await w.openForRun("city.example.org")) as never;
    const signedIn = requesting(PLAN, { place: login.place, opening });
    const going = await requested(w, signedIn);
    assert.deepEqual([going.request, going.document], [asked.request, null]);
    const sent = w.sent.filter(({ address }) => address === PLAN).length;
    await w.settle();
    assert.equal(w.sent.filter(({ address }) => address === PLAN).length, sent);
    const { ended } = requestsEnded(w.gathering, next, 10);
    assert.deepEqual(
      ended.map(({ request, state: at }) => [request, at]),
      [[asked.request, "captured"]],
    );
    assert.ok(ended[0]?.document != null);
  },

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  "a login that a run is given changes nothing where it can't be used, and else is used at once": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.done("ann", captureAddress, asking("https://city.example.org/before"));
    await w.signIn("city.example.org");
    const signedIn = async (address: string) =>
      requesting(address, { place: login.place, opening: (await w.openForRun("city.example.org")) as never });
    // A page on its way publicly, which waits for the browser.
    const shell = `<div id="root"></div>${"<div></div>".repeat(500)}<script>window.__INITIAL_STATE__={}</script><script src="/static/js/main.4f3a2b1c.js"></script>`;
    const app = { type: "text/html", body: bytesOf(`<!doctype html><title>t</title>${shell}`) };
    w.pages.set(PAGE, { ...app, shown: { stands: "browser-full" } });
    const waiting = await requested(w, requesting(PAGE));
    await w.settle();
    const signs = await signedIn(PAGE);
    w.stands.browser = "not-remembered";
    assert.equal(await w.refused("assistant", requestCapture, signs), "not_remembered");
    w.stands.browser = null;
    await w.settle();
    w.pages.set(PAGE, { ...app, shown: { html: String.fromCharCode(...page.body) } });
    await w.pass(HOUR);
    assert.equal((await now(w, waiting, "assistant")).state, "captured");

    // One that the system's own call is at.
    await w.pass(HOUR);
    w.pages.set(PLAN, { ...pdf, stands: "throws" });
    const asked = await requested(w, requesting(PLAN));
    await w.stoppedIn(0);
    assert.equal((await now(w, asked, "assistant")).state, "working");
    w.pages.set(PLAN, { ...pdf, status: 401 });
    const refused = await requested(w, await signedIn(PLAN));
    assert.deepEqual([refused.request, refused.state, why(refused)], [asked.request, "refused", "source_refused"]);
    // One taken up again after its day has another.
    await w.pass(DAY + HOUR);
    w.pages.set(PLAN, pdf);
    await requested(w, await signedIn(PLAN));
    await w.settle();
    assert.equal((await now(w, asked, "assistant")).state, "captured");
  },

  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  "a run's file that came whole and can't be filed runs out with its day, and doesn't stand in for a login": async (
    state,
    env,
  ) => {
    // A file of more than one part is read as its whole is made of them.
    const files: { read: (() => Promise<unknown>) | null } = { read: null };
    const FILES = new Proxy(env.FILES, {
      get: (target, name) => {
        const own = Reflect.get(target, name);
        return async (...args: unknown[]) => {
          if (name === "get") await files.read?.();
          return own.apply(target, args);
        };
      },
    });
    const w = await world(state, { ...env, FILES });
    await w.done("ann", captureAddress, asking("https://city.example.org/before"));
    await w.signIn("city.example.org");
    const large = (words: string) => {
      const body = new Uint8Array(9 * 1024 * 1024).fill(32);
      body.set(bytesOf(`%PDF-1.7\n${words}`));
      return { ...pdf, body };
    };
    w.pages.set(PLAN, large("a plan"));
    const asked = await requested(w, requesting(PLAN));
    files.read = () => Promise.reject(new Error("the files are out of reach"));
    await w.settle();
    await w.pass(HOUR);
    assert.equal((await now(w, asked, "assistant")).state, "waiting");
    await w.pass(23 * HOUR);
    assert.equal((await now(w, asked, "assistant")).state, "expired");
    assert.equal(w.sent.filter(({ address }) => address === PLAN).length, 1);
    // Another is asked for signed in while the system files it, and the opening ends once the source was asked.
    const other = "https://city.example.org/other.pdf";
    w.pages.set(other, large("another"));
    const { request } = await requested(w, requesting(other));
    await w.settle();
    assert.equal((await now(w, { request }, "assistant")).state, "waiting");
    w.pages.set(other, { ...pdf, stands: "opening-over" });
    const left: CaptureRequest[] = [];
    files.read = async () => {
      files.read = null;
      const opening = (await w.openForRun("city.example.org")) as never;
      left.push(await requested(w, requesting(other, { place: login.place, opening })));
    };
    await w.pass(HOUR);
    assert.deepEqual(
      left.map((one) => [one.request, one.state]),
      [[request, "needs_login"]],
    );
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a call signed in that is cut off at a page's parts leaves them to the next": async (state, env) => {
    const w = await world(state, env);
    await w.signIn("city.example.org");
    w.pages.set(PAGE, page);
    const seal = { type: "image/png", body: bytesOf("a seal") };
    w.pages.set(PICTURE, { ...seal, stands: "browser-full" });
    await w.done("ann", captureAddress, asking(PAGE, { signIn: login }));
    const [{ request }] = (await all(w, "ann")) as [CaptureRequest];
    await w.pass(HOUR);
    w.pages.set(PICTURE, { ...seal, stands: "throws" });
    await assert.rejects(w.ask("ann", retryCaptureRequest, { request, signIn: login }));
    await w.stoppedIn(HOUR);
    const left = await now(w, { request });
    assert.deepEqual([left.state, left.outstanding], ["needs_login", 1]);
    w.pages.set(PICTURE, seal);
    const whole = await w.done("ann", retryCaptureRequest, { request, signIn: login });
    assert.deepEqual([whole.state, whole.outstanding, w.whole(whole.document ?? "")[0]?.partsHeld], ["captured", 0, 1]);
    // Whoever takes one over is told, as the system finds it, that it needs a sign-in of theirs.
    w.pages.set(PAGE, {
      ...page,
      body: bytesOf(`<!doctype html><p>${"They met. ".repeat(40)}</p><img src="/new.png">`),
    });
    w.pages.set("https://city.example.org/new.png", { ...seal, stands: "browser-full" });
    await w.done("ann", captureAddress, asking(PAGE, { signIn: login }));
    w.active.delete("ann");
    const [paused] = (await all(w, "bo", "open")) as [CaptureRequest];
    assert.equal((await w.done("bo", takeOverCaptureRequest, { request: paused.request })).state, "waiting");
    await w.settle();
    assert.deepEqual(
      (await w.items("bo")).map(({ summary }) => summary.code),
      ["needs_login"],
    );
  },

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "a member goes on signed in, in their own calls alone": async (state, env) => {
    const w = await world(state, env);
    await w.signIn("city.example.org");
    w.pages.set(PAGE, { ...page, status: 401 });
    const refused = await w.done("ann", captureAddress, asking(PAGE));
    assert.ok(refused.outcome === "not_captured" && refused.reason === "login");
    const [{ request }] = (await all(w, "ann")) as [CaptureRequest];
    // A stop of our own is no refusal of the source's, but a sign-in isn't used by itself again.
    w.pages.set(PAGE, { ...page, stands: "browser-stopped" });
    const stopped = await w.done("ann", retryCaptureRequest, { request, signIn: login });
    assert.deepEqual([stopped.state, why(stopped)], ["refused", "browser_stopped"]);
    w.pages.set(PAGE, { ...page, stands: "browser-full" });
    const waits = await w.done("ann", retryCaptureRequest, { request, signIn: login });
    assert.deepEqual([waits.state, waits.browser], ["needs_login", "browser_full"]);
    assert.equal(await w.refused("ann", retryCaptureRequest, { request, signIn: null }), "request_standing");
    w.pages.set(PAGE, page);
    await w.pass(HOUR);
    const other = { ...login, secret: "others" as never };
    assert.equal(await w.refused("ann", retryCaptureRequest, { request, signIn: other }), "not_remembered");
    assert.equal((await now(w, { request })).state, "needs_login");
    w.pages.set(PICTURE, { type: "image/png", body: bytesOf("a seal"), stands: "browser-full" });
    const filed = await w.done("ann", retryCaptureRequest, { request, signIn: login });
    // Its document is in, and its picture must be asked for signed in too, which nothing does by itself.
    assert.deepEqual([filed.state, filed.outstanding, filed.browser], ["needs_login", 1, "browser_full"]);
    assert.ok(filed.document !== null);
    w.pages.set(PICTURE, { type: "image/png", body: bytesOf("a seal") });
    const asked = () => w.sent.filter(({ address }) => address === PICTURE).length;
    const before = asked();
    await w.pass(HOUR);
    assert.equal(asked(), before);
    const whole = await w.done("ann", retryCaptureRequest, { request, signIn: login });
    assert.deepEqual([whole.state, whole.outstanding, whole.document], ["captured", 0, filed.document]);
    assert.equal(w.whole(filed.document)[0]?.partsHeld, 1);
    // A page that is captured signed in is answered whole, as its call brought its parts in too.
    w.pages.set(PAGE, {
      ...page,
      body: bytesOf(`<!doctype html><p>${"They met again. ".repeat(40)}</p><img src="${PICTURE}">`),
    });
    const again = await w.done("ann", captureAddress, asking(PAGE, { signIn: login }));
    assert.ok(again.outcome === "captured");
    assert.deepEqual([again.page?.partsHeld, again.page?.outstanding], [1, 0]);
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a file cut from an archive that came signed in is known to have come through that place": async (state, env) => {
    const w = await world(state, env);
    await w.signIn("city.example.org");
    const body = zip([{ name: "letter.txt", data: bytesOf("a letter") }]);
    w.pages.set(PLAN, { type: "application/zip", body });
    const filed = await w.done("ann", captureAddress, asking(PLAN, { signIn: login }));
    assert.ok(filed.outcome === "captured");
    await w.settle();
    const { entries } = value(filesInArchive(w.gathering, filed.document, null, 10));
    const [cut] = entries.items;
    assert.ok(cut?.state.entry === "filed" && cut.state.document !== null);
    assert.deepEqual(await w.forgetPlaces(cut.state.document), ["city.example.org"]);
  },

  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an act's requests go on as the act does": async (state, env) => {
    const w = await world(state, env);
    await w.done("ann", captureAddress, asking(PAGE));
    const ctx = await w.as("scheduler");
    const going = value(await captureUnder(w.gathering, ctx, standing(PLAN)));
    assert.ok(going.outcome === "going_on" && going.doing === "waiting");
    // What waits already is not asked for a second time, but in a member's own call.
    const again = value(await captureUnder(w.gathering, ctx, standing(PLAN)));
    assert.ok(again.outcome === "going_on" && again.request === going.request);
    const asked = w.sent.length;
    const byHand = value(await captureUnder(w.gathering, await w.as("ann"), standing(PLAN)));
    assert.ok(byHand.outcome === "going_on" && byHand.request === going.request);
    assert.ok(w.sent.length > asked);
    const one = () => {
      const [first] = value(requestsUnder(w.gathering, WATCH, null, 10)).items;
      assert.ok(first !== undefined);
      return first;
    };
    w.active.delete("ann");
    await w.pass(HOUR);
    assert.equal(one().state, "paused");
    w.active.add("ann");
    await w.pass(DAY);
    assert.equal(one().state, "waiting");
    w.acts.watch = false;
    await w.pass(DAY);
    assert.deepEqual([one().state, one().refusal], ["refused", "act_not_in_force"]);
    assert.equal(requestsEnded(w.gathering, null, 10).ended.length, 1);
    // One that had its document in when its act was over captured it, and what was to come of the page is given up.
    w.acts.watch = true;
    w.pages.set(PICTURE, { type: "image/png", body: bytesOf("a seal"), stands: "browser-absent" });
    w.pages.set(PAGE, page);
    const filed = value(await captureUnder(w.gathering, ctx, standing(PAGE)));
    assert.ok(filed.outcome === "captured");
    await w.settle();
    w.active.delete("ann");
    await w.pass(HOUR);
    assert.equal(one().state, "paused");
    w.active.add("ann");
    w.acts.watch = false;
    await w.pass(DAY);
    assert.deepEqual([one().state, one().outstanding], ["captured", 0]);
    assert.deepEqual(w.whole(filed.document)[0]?.partsNotHeld, [{ why: "deferred", count: 1 }]);
  },

  // canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
  // canon:5h729s — Let the assistant request captures while it works
  "what a run found by words that name a better document held is listed, and else asked for": async (state, env) => {
    const w = await world(state, env);
    // A run presents as its member's browser does, which is known once they called.
    await w.signIn("city.example.org");
    const words = "Unofficial results, November 3, 2026";
    const held = { document: "INFO-2026-aaaaaaaaaaaaaaaa" as never, standing: "final", words: "Certified" } as const;
    value(
      registerHeldLater(w.gathering, async (whom, said) =>
        typeof whom !== "string" && whom.class === "assistant" && said === words ? [held] : [],
      ),
    );
    const listed = await w.done("assistant", requestCapture, { ...requesting(PLAN), words });
    assert.deepEqual(listed, { outcome: "listed", held });
    // It is refused as it would be, though it would be listed.
    w.acts.covers = () => false;
    assert.equal(await w.refused("assistant", requestCapture, { ...requesting(PLAN), words }), "address_not_covered");
    w.acts.covers = () => true;
    assert.deepEqual([await all(w, "assistant"), await w.looked("ann", PLAN), w.sent], [[], null, []]);
    const asked = await requested(w, { ...requesting(PLAN), words: "The plan" });
    assert.equal(asked.state, "waiting");
    // The request that the run made of the address is answered, whatever words it is found by then.
    const again = await requested(w, { ...requesting(PLAN), words });
    assert.equal(again.request, asked.request);
  },
  // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a reason goes with its request, whoever takes that over, and is handed on once as the document is filed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const kept: unknown[] = [];
    value(registerReasonKept(w.gathering, (_, document, reason, by, at) => void kept.push([document, reason, by, at])));
    for (const reason of [" ", "x".repeat(2001), `${PLAN}?q=budget`])
      assert.equal(await w.refused("ann", captureAddress, asking(PLAN, { reason })), "words_malformed");
    const asked = await ask(w, PLAN, { reason: " To show how the count changed " });
    await w.settle();
    assert.deepEqual(kept, []);
    w.active.delete("ann");
    await w.done("bo", takeOverCaptureRequest, { request: asked.request });
    w.pages.set(PLAN, pdf);
    await w.settle();
    const { document } = await now(w, asked, "bo");
    assert.ok(document !== null);
    assert.deepEqual(kept, [[document, "To show how the count changed", "ann", asked.asked]]);
  },

  "each slot is filled once": async (state, env) => {
    const w = await world(state, env);
    const readers = { mandate: () => null, seen: (_: unknown, act: Id<string>) => act === WATCH.act };
    value(registerNamedRequests(w.gathering, readers));
    assert.equal(codeOf(registerNamedRequests(w.gathering, readers)), "named_requests_registered");
    assert.equal(codeOf(registerRunReader(w.gathering, () => null)), "run_reader_registered");
    value(registerHeldLater(w.gathering, async () => []));
    assert.equal(codeOf(registerHeldLater(w.gathering, async () => [])), "held_later_registered");
    value(registerReasonKept(w.gathering, () => {}));
    assert.equal(codeOf(registerReasonKept(w.gathering, () => {})), "reason_kept_registered");
  },
});

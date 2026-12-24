// Requests: those that wait their turn, those another package's act or an assistant's run asks for, what needs a login,
// what is paused as its member leaves, and what is stopped.
import assert from "node:assert/strict";
import type { PublicAddress } from "@civicsmith/intake-fetch";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askForCapture,
  type CaptureRequest,
  captureRequests,
  captureUnder,
  expungeDocument,
  type NotCaptured,
  partsOf,
  registerNamedRequests,
  registerPaidReader,
  requestCapture,
  requestsEnded,
  requestsToPause,
  requestsUnder,
  retryCaptureRequest,
  reviewForRelease,
  type StandingOrder,
  takeOverCaptureRequest,
  withdrawCaptureRequest,
} from "../../contract.ts";
import {
  actor,
  type CallerName,
  type CasesEnv,
  DAY,
  FACT,
  HOUR,
  html,
  id,
  isSigned,
  MINUTE,
  NOTHING,
  openedFor,
  PAGE,
  RUN,
  refusedWith,
  signedInAt,
  stand,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

type Who = CallerName | CallContext;
const LATER = { page: "as_served", weighing: FACT, purpose: NOTHING, archiveSave: "declined" } as const;
const ask = (w: World, who: Who, address: string, given = {}): Promise<CaptureRequest> =>
  w.done(who, askForCapture, { address, ...LATER, ...given });
const mine = async (w: World, who: Who, which: "open" | "refused" | "all" = "all") =>
  (await w.done(who, captureRequests, { which, after: null, limit: 50 })).items;
const HTML = { headers: { "content-type": "text/html" } };
const text = (body: string) => ({ headers: { "content-type": "text/plain" }, body });
const order = (given: Partial<StandingOrder> = {}): StandingOrder => ({
  address: PAGE,
  directedBy: { directed: "act", kind: "sweep", act: id("SWEEP-1") },
  look: { kind: "sweep", act: id("SWEEP-1") },
  page: "as_served",
  weighing: null,
  purpose: NOTHING,
  archiveSave: "team_setting",
  formats: null,
  archives: "not_yet",
  ...given,
});
const LOGIN_WANTED = { status: 401, headers: { "www-authenticate": "Basic" } };
const signsIn = (w: World, address: string, page: { readonly headers: object; readonly body: string }) =>
  w.net.on(address, (request) => (isSigned(request) ? (page as ReturnType<typeof text>) : LOGIN_WANTED));

/** A run of a member's that may direct sign-ins, and the team's browser, which stops at every rendering. */
async function runWaiting(state: DurableObjectState, env: CasesEnv) {
  const w = await world(state, env);
  const fay = await w.founder();
  const { run, ctx } = await w.runFor(fay);
  stand(w, "run", run, "fay", { directsLogin: () => true });
  // The member's browser is read as they act.
  await w.capture(fay, "https://records.example.gov/other");
  w.team.stopsAt = (visit) => visit.what === "rendered";
  return { w, fay, run, ctx };
}

export const Cases = casesObject({
  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "a request for later is fetched on the alarm, as its member, and tells them alone how it ended": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(PAGE, text("the minutes"));
    const asked = await ask(w, "ann", PAGE);
    assert.equal(asked.state, "waiting");
    assert.deepEqual(asked.askedBy, { by: "member", member: "ann" });
    assert.deepEqual(w.net.asked(), []);
    await w.settle();
    const [held] = await mine(w, "ann");
    assert.equal(held?.state, "captured");
    assert.ok(held?.document);
    const agent = w.net.sent[0]?.headers.find(({ name }) => name === "user-agent")?.value;
    assert.equal(agent, "Mozilla/5.0 (ann's own browser)");
    assert.deepEqual(await mine(w, "bo"), []);
    // canon:j59hcx — A capture's grade note is shown whole, once, when the capture completes
    const [item] = await w.items("ann");
    assert.equal(item?.summary.code, "captured");
    assert.equal(item?.summary.values.letter, "B");
    assert.deepEqual(await w.items("bo"), []);
    const [receipt] = await w.receipts("ann", sha256("the minutes"));
    assert.equal(receipt?.fetch?.onBehalfOf, "ann");
    assert.deepEqual(receipt?.fetch?.directedBy, { directed: "act", kind: "request", act: asked.request });
    const [others] = await w.receipts("bo", sha256("the minutes"));
    assert.deepEqual(others?.fetch?.directedBy, { directed: "withheld", under: null });
  },

  "a source that fails is asked again an hour and a day later, and then the request reads refused": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(PAGE, "unreachable");
    await ask(w, "ann", PAGE);
    await w.settle();
    const [first] = await mine(w, "ann", "open");
    assert.equal(first?.state, "waiting");
    assert.equal(first?.until, new Date(w.clock.now() + HOUR).toISOString());
    w.clock.advance(HOUR);
    await w.settle();
    assert.equal((await mine(w, "ann", "open"))[0]?.until, new Date(w.clock.now() + DAY).toISOString());
    w.clock.advance(DAY);
    await w.settle();
    const [last] = await mine(w, "ann", "refused");
    assert.equal(last?.state, "refused");
    assert.equal((await w.items("ann"))[0]?.summary.code, "brought_nothing");
    w.net.on(PAGE, text("back"));
    const again = await w.done("ann", retryCaptureRequest, { request: last?.request ?? "", signIn: null });
    assert.equal(again.state, "waiting");
    w.clock.advance(MINUTE);
    await w.settle();
    assert.equal((await mine(w, "ann"))[0]?.state, "captured");
  },

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "a request refused for a login goes on with one, in its member's own call, and what is left waits for it again":
    async (state, env) => {
      const w = await world(state, env);
      const fay = await w.founder();
      signsIn(w, PAGE, {
        headers: { "content-type": "text/html" },
        body: html('<img src="/a.png"><img src="/b.png">'),
      });
      // Each part takes longer than a call may run, so each call brings one in.
      for (const part of ["a", "b"])
        w.net.on(`https://records.example.gov/${part}.png`, (request) => {
          if (!isSigned(request)) return LOGIN_WANTED;
          w.clock.advance(11 * MINUTE);
          return { headers: { "content-type": "image/png" }, body: part };
        });
      const refused = await w.capture(fay, PAGE);
      assert.equal(refused.outcome === "not_captured" && refused.reason, "login");
      const [request] = await mine(w, fay);
      const signIn = await signedInAt(w, fay);
      refusedWith(
        await w.ask("bo", retryCaptureRequest, { request: request?.request ?? "", signIn }),
        "request_unknown",
      );
      const went = await w.done(fay, retryCaptureRequest, { request: request?.request ?? "", signIn });
      assert.ok(went.document);
      assert.deepEqual([went.state, went.outstanding], ["needs_login", 1]);
      const held = await w.heldBy("ann", went.document);
      // canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
      assert.equal(held.grade.letter, "C");
      assert.equal(held.grade.lowered, true);
      // canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
      value(registerPaidReader(w.capturing, () => false));
      const free = await w.heldBy("ann", went.document);
      assert.deepEqual([free.grade.letter, free.grade.lowered], ["B", false]);
      const [receipt] = await w.receipts("ann", held.capture ?? sha256(""));
      assert.equal(receipt?.fetch?.signedInAs, "member");
      const before = w.net.asked().length;
      w.clock.advance(HOUR);
      await w.settle();
      assert.deepEqual(
        w.net
          .asked()
          .slice(before)
          .filter((address) => address.startsWith("https://records")),
        [],
      );
      const whole = await w.done(fay, retryCaptureRequest, { request: went.request, signIn });
      assert.deepEqual([whole.state, whole.outstanding], ["captured", 0]);
      const { items } = await w.done("bo", partsOf, { document: went.document, after: null, limit: 5 });
      assert.deepEqual(
        items.map((part) => part.held?.capture),
        [sha256("a"), sha256("b")],
      );
    },

  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  // canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
  "a run's request is captured by the system, once for one address, under the run and for its member": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(PAGE, text("the minutes"));
    const asking = { address: PAGE, page: "as_served", signIn: null } as const;
    refusedWith(await w.ask("loose", requestCapture, asking), "run_missing");
    refusedWith(await w.ask("run", requestCapture, asking), "act_not_in_force");
    stand(w, "run", RUN, "ann", { covers: (address) => address === PAGE });
    refusedWith(
      await w.ask("run", requestCapture, { ...asking, address: "https://b.example.gov/" }),
      "address_not_covered",
    );
    refusedWith(await w.ask("run", requestCapture, { ...asking, address: "ftp://b" }), "address_not_https");
    await w.capture("ann", "https://records.example.gov/other");
    const asked = await w.done("run", requestCapture, asking);
    assert.equal(asked.state, "waiting");
    assert.equal((await w.done("run", requestCapture, asking)).request, asked.request);
    await w.settle();
    const [held] = await mine(w, "run");
    assert.equal(held?.state, "captured");
    assert.deepEqual((await mine(w, "ann")).find(({ askedBy }) => askedBy.by === "run")?.request, asked.request);
    const { ended } = requestsEnded(w.capturing, null, 10);
    assert.deepEqual(
      ended.map(({ request, state: stands }) => ({ request, stands })),
      [{ request: asked.request, stands: "captured" }],
    );
    const document = await w.heldBy("ann", held?.document ?? "");
    assert.equal(document.weighing.by, null);
    assert.equal(document.state, "collected");
    // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
    w.here.seesRun = false;
    assert.equal(
      (await mine(w, "ann")).some(({ askedBy }) => askedBy.by === "run"),
      false,
    );
  },

  // canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
  "the receipt of an address a run made from one it found says from which, and what was changed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [found, made] = ["2025", "2024"].map((year) => `https://a.example.gov/budget${year}`) as [string, string];
    w.net.on(made, text("the budget"));
    await w.capture("ann", PAGE);
    stand(w, "run", RUN, "ann", { covers: () => false, variedFrom: () => found as PublicAddress });
    await w.done("run", requestCapture, { address: made, page: "as_served", signIn: null });
    await w.settle();
    const [receipt] = await w.receipts("ann", sha256("the budget"));
    const varied = { from: found, changed: [{ was: "2025", now: "2024" }] };
    assert.deepEqual(receipt?.fetch?.directedBy, { directed: "act", kind: "run", act: RUN, varied });
  },

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  "a run signed in as its member directed asks the source in its own call, and the system files what came": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const fay = await w.founder();
    const { run, ctx } = await w.runFor(fay);
    signsIn(w, PAGE, text("behind a login"));
    await w.capture(fay, PAGE);
    const given = await signedInAt(w, fay);
    stand(w, "run", run, "fay", { directsLogin: () => true });
    const asking = { address: PAGE, page: "as_served", signIn: await openedFor(w, fay, run, given) } as const;
    stand(w, "run", run, "fay");
    refusedWith(await w.ask(ctx, requestCapture, asking), "login_not_directed");
    assert.deepEqual(await mine(w, ctx), []);
    stand(w, "run", run, "fay", { directsLogin: () => true });
    const asked = await w.done(ctx, requestCapture, asking);
    assert.equal(asked.state, "waiting");
    assert.equal(asked.document, null);
    await w.settle();
    const [held] = await mine(w, ctx);
    assert.equal(held?.state, "captured");
    const [receipt] = await w.receipts("operator", sha256("behind a login"));
    assert.equal(receipt?.class, "scheduler");
    assert.equal(receipt?.fetch?.signedInAs, "member");
    assert.deepEqual(receipt?.fetch?.directedBy, { directed: "act", kind: "run", act: run });
  },

  // canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  "a run's page that came publicly and waits to be rendered is asked for anew once the run is signed in": async (
    state,
    env,
  ) => {
    const { w, fay, run, ctx } = await runWaiting(state, env);
    w.net.on(PAGE, (request) => ({ ...HTML, body: html(isSigned(request) ? "<p>theirs</p>" : "<p>public</p>") }));
    w.team.shown.set(PAGE, { html: html("<p>theirs, drawn</p>") });
    const asking = { address: PAGE, page: "as_seen" } as const;
    await w.done(ctx, requestCapture, { ...asking, signIn: null });
    await w.settle();
    assert.equal((await mine(w, ctx))[0]?.browser, "browser_down");
    w.team.stopsAt = null;
    const signIn = await openedFor(w, fay, run, await signedInAt(w, fay));
    await w.done(ctx, requestCapture, { ...asking, signIn });
    await w.settle();
    const [held] = await mine(w, ctx);
    assert.equal(held?.state, "captured");
    const document = held?.document ?? "";
    const { items } = await w.done(fay, partsOf, { document, after: null, limit: 5 });
    assert.deepEqual(
      items.map((part) => part.held?.capture),
      [sha256(html("<p>theirs</p>"))],
    );
    const [receipt] = await w.receipts("operator", sha256(html("<p>theirs, drawn</p>")));
    assert.equal(receipt?.fetch?.signedInAs, "member");
    await w.done(fay, expungeDocument, { document, ground: { ground: "unlawful_to_hold" }, reason: "found out" });
    await w.settle();
    assert.equal(
      [...w.team.members.values()].some((member) => member.places.size > 0),
      false,
    );
  },

  // canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "the parts of a run's page that came publicly are never asked for signed in": async (state, env) => {
    const { w, fay, run, ctx } = await runWaiting(state, env);
    const seal = "https://records.example.gov/seal.png";
    const image = { headers: { "content-type": "image/png" } };
    w.net.on(PAGE, { ...HTML, body: html('<img src="/seal.png">') });
    w.net.on(seal, { ...image, body: "a", breaks: "browser-stopped" });
    const asking = { address: PAGE, page: "as_served" } as const;
    await w.done(ctx, requestCapture, { ...asking, signIn: null });
    await w.settle();
    w.net.on(seal, (request) => ({ ...image, body: isSigned(request) ? "for members" : "for all" }));
    const signIn = await openedFor(w, fay, run, await signedInAt(w, fay));
    const told = await w.done(ctx, requestCapture, { ...asking, signIn });
    assert.deepEqual([told.state, told.outstanding, told.browser], ["captured", 1, "browser_down"]);
    w.clock.advance(5 * MINUTE);
    await w.settle();
    const [held] = await mine(w, ctx);
    assert.deepEqual([held?.state, held?.outstanding], ["captured", 0]);
    const { items } = await w.done(fay, partsOf, { document: held?.document ?? "", after: null, limit: 5 });
    assert.equal(items[0]?.held?.capture, sha256("for all"));
  },

  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a run's request that waited out its day for the browser says so as it expires": async (state, env) => {
    const { w, ctx } = await runWaiting(state, env);
    w.team.down = { ok: false, code: "browser-absent" };
    await w.done(ctx, requestCapture, { address: PAGE, page: "as_served", signIn: null });
    await w.settle();
    w.clock.advance(DAY);
    await w.settle();
    const [held] = await mine(w, ctx);
    assert.deepEqual([held?.state, held?.browser, held?.until], ["expired", "browser_down", null]);
  },

  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  "a run's request that nothing answers in a day expires, and is told once": async (state, env) => {
    const w = await world(state, env);
    stand(w, "run", RUN, "ann");
    await w.capture("ann", "https://records.example.gov/other");
    w.net.on(PAGE, "unreachable");
    const asked = await w.done("run", requestCapture, { address: PAGE, page: "as_served", signIn: null });
    assert.equal(asked.expires, new Date(w.clock.now() + DAY).toISOString());
    await w.settle();
    w.clock.advance(HOUR);
    await w.settle();
    w.clock.advance(DAY - HOUR);
    await w.settle();
    assert.equal((await mine(w, "run"))[0]?.state, "expired");
    const { ended, next } = requestsEnded(w.capturing, null, 10);
    assert.deepEqual(
      ended.map(({ state: stands }) => stands),
      ["expired"],
    );
    assert.deepEqual(requestsEnded(w.capturing, next, 10).ended, []);
  },

  // canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
  "another package's order is captured under its act, seen through that package alone": async (state, env) => {
    const w = await world(state, env);
    w.net.on(PAGE, text("the minutes"));
    const scheduler = await w.as("scheduler");
    refusedWith(await captureUnder(w.capturing, scheduler, order()), "act_not_in_force");
    refusedWith(await captureUnder(w.capturing, scheduler, order({ address: "nowhere" })), "address_malformed");
    stand(w, "sweep", "SWEEP-1", "bo");
    w.here.gate = false;
    refusedWith(await captureUnder(w.capturing, scheduler, order()), "unattended_paused");
    w.here.gate = true;
    // Bo's browser is read as they act.
    await w.capture("bo", "https://records.example.gov/other");
    const outcome = value(await captureUnder(w.capturing, scheduler, order()));
    assert.equal(outcome.outcome, "captured");
    const under = value(requestsUnder(w.capturing, order().directedBy, null, 10)).items;
    assert.deepEqual(
      under.map(({ state: stands }) => stands),
      ["captured"],
    );
    assert.deepEqual((await mine(w, "bo")).length, 1);
    assert.deepEqual(
      requestsEnded(w.capturing, null, 10).ended.map(({ askedBy }) => askedBy.by),
      ["act"],
    );
    refusedWith(requestsUnder(w.capturing, order().directedBy, "CREQ-none", 10), "position_malformed");
    const held = await w.heldBy("ann", outcome.outcome === "captured" ? outcome.document : "");
    assert.equal(held.weighing.by, null);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  "a member's requests pause as they leave, and go on once another takes each over": async (state, env) => {
    const w = await world(state, env);
    const project = { purpose: { question: null, project: TIPS } };
    w.net.on(/^https:\/\/records/, text("x"));
    const seen = await ask(w, "ann", PAGE, project);
    await ask(w, "ann", "https://records.example.gov/loose");
    const toPause = async (who: CallerName) =>
      value(requestsToPause(w.capturing, await w.as(who), actor("ann"), null, 10)).items.map(({ address }) => address);
    assert.deepEqual(await toPause("bo"), ["https://records.example.gov/loose", PAGE]);
    // canon:m3nb22 — A count is a disclosure
    assert.deepEqual(await toPause("cy"), ["https://records.example.gov/loose"]);
    w.here.gone.add("ann");
    await w.settle();
    const paused = await mine(w, "bo", "open");
    assert.deepEqual(
      paused.map(({ state: stands }) => stands),
      ["paused", "paused"],
    );
    assert.deepEqual(
      (await mine(w, "cy", "open")).map(({ address }) => address),
      ["https://records.example.gov/loose"],
    );
    const [, item] = await w.items("bo");
    assert.equal(item?.summary.code, "asker_left");
    assert.equal(item?.addressed, "nobody_yet");
    refusedWith(await w.ask("cy", takeOverCaptureRequest, { request: seen.request }), "request_unknown");
    const taken = await w.done("bo", takeOverCaptureRequest, { request: seen.request });
    assert.deepEqual(taken.askedBy, { by: "member", member: "bo" });
    refusedWith(await w.ask("bo", takeOverCaptureRequest, { request: seen.request }), "request_standing");
    await w.settle();
    assert.equal((await mine(w, "bo")).find(({ request }) => request === seen.request)?.state, "captured");
    const [receipt] = await w.receipts("bo", sha256("x"));
    assert.equal(receipt?.fetch?.onBehalfOf, "bo");
  },

  "a request is stopped by its own member, and what it captured stays and says what is missing": async (state, env) => {
    const w = await world(state, env);
    const waiting = await ask(w, "ann", PAGE);
    refusedWith(await w.ask("bo", withdrawCaptureRequest, { request: waiting.request }), "request_unknown");
    assert.equal((await w.done("ann", withdrawCaptureRequest, { request: waiting.request })).state, "withdrawn");
    refusedWith(await w.ask("ann", withdrawCaptureRequest, { request: waiting.request }), "request_standing");
    await w.settle();
    assert.deepEqual(w.net.asked(), []);
    const page = html(Array.from({ length: 4 }, (_, i) => `<img src="/p${i}.png">`).join(""));
    w.net.on(PAGE, { headers: { "content-type": "text/html" }, body: page });
    // Each part takes longer than the answer waits.
    w.net.on(/\/p\d\.png$/, () => {
      w.clock.advance(9000);
      return { headers: { "content-type": "image/png" }, body: "p" };
    });
    const outcome = await w.captured("ann", PAGE);
    assert.equal(outcome.page?.outstanding, 3);
    const [open] = await mine(w, "ann", "open");
    assert.equal(open?.outstanding, 3);
    await w.done("ann", withdrawCaptureRequest, { request: open?.request ?? "" });
    const { items } = await w.done("ann", partsOf, { document: outcome.document, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ held, why }) => (held === null ? why : "held")),
      ["held", "fetch_failed", "fetch_failed", "fetch_failed"],
    );
    assert.equal((await w.heldBy("ann", outcome.document)).page?.outstanding, 0);
  },

  // canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
  "a named request another package keeps directs a fetch once its readers are registered": async (state, env) => {
    const w = await world(state, env);
    w.net.on(PAGE, text("the minutes"));
    await w.capture("bo", "https://records.example.gov/other");
    const act = { directed: "act", kind: "request", act: id("NREQ-1") } as const;
    const named = order({ directedBy: act, look: { kind: "request", act: act.act } });
    const scheduler = await w.as("scheduler");
    refusedWith(await captureUnder(w.capturing, scheduler, named), "act_not_in_force");
    const readers = {
      mandate: () => ({ member: actor("bo"), covers: () => true, finishes: false, directsLogin: () => false }),
      seen: () => true,
    };
    value(registerNamedRequests(w.capturing, readers));
    refusedWith(registerNamedRequests(w.capturing, readers), "named_requests_registered");
    assert.equal(value(await captureUnder(w.capturing, scheduler, named)).outcome, "captured");
    const [receipt] = await w.receipts("cy", sha256("the minutes"));
    assert.deepEqual(receipt?.fetch?.directedBy, act);
    const own = await ask(w, "ann", PAGE);
    const ours = order({ directedBy: { directed: "act", kind: "request", act: own.request } });
    refusedWith(await captureUnder(w.capturing, scheduler, ours), "act_not_in_force");
  },

  "a request for later that meets a login ends refused with that step, and one short of a part says so": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.net.on(PAGE, LOGIN_WANTED);
    await ask(w, "ann", PAGE);
    await w.settle();
    const [refused] = await mine(w, "ann", "refused");
    assert.equal((refused?.refusal as NotCaptured | null)?.next[0]?.step, "sign_in");
    assert.equal((await w.items("ann"))[0]?.summary.code, "brought_nothing");
    const page = "https://records.example.gov/page";
    w.net.on(page, { headers: { "content-type": "text/html" }, body: html('<img src="/gone.png">') });
    w.net.on("https://records.example.gov/gone.png", { status: 404 });
    await ask(w, "ann", page);
    await w.settle();
    const [short] = await w.items("ann");
    assert.equal(short?.summary.code, "not_whole");
    const [held] = await mine(w, "ann");
    const { cautions } = await w.done("ann", reviewForRelease, { document: held?.document ?? "" });
    assert.ok(cautions.includes("page_incomplete"));
  },

  "one page of requests is read after another, and a position nobody was given is refused": async (state, env) => {
    const w = await world(state, env);
    for (const path of ["a", "b", "c"]) await ask(w, "ann", `https://records.example.gov/${path}`);
    const first = await w.done("ann", captureRequests, { which: "all", after: null, limit: 2 });
    assert.deepEqual(
      first.items.map(({ address }) => address.at(-1)),
      ["c", "b"],
    );
    const second = await w.done("ann", captureRequests, { which: "all", after: first.next, limit: 2 });
    assert.deepEqual(
      second.items.map(({ address }) => address.at(-1)),
      ["a"],
    );
    assert.equal(second.next, null);
    refusedWith(await w.ask("ann", captureRequests, { which: "all", after: "7", limit: 2 }), "position_malformed");
  },
});

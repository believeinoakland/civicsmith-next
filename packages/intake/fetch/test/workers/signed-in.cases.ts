// A fetch made signed in, by the places another package answers of: whose sign-in it may use, what it brings and tells
// of, and what that package asks here of a run and of a sign-in's own requests.
import assert from "node:assert/strict";
import type { Browser, Opening, Oversight } from "@civicsmith/fleet-browser";
import { beginCapture } from "@civicsmith/found-html-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attemptsAfter,
  fetchAddress,
  fetchPart,
  judgeOrder,
  keepBrowser,
  loginDirected,
  type MemberPlaces,
  type Order,
  type OrderCode,
  openVisit,
  reachabilityOf,
  registerMemberPlaces,
  type Served,
  type SignIn,
  type SourcePlace,
  signInOversight,
} from "../../contract.ts";
import { KNOWN_BY } from "./browser.ts";
import { headerIn, type Page, type Sent } from "./internet.ts";
import {
  bounds,
  MINUTE,
  named,
  type Options,
  openedFor,
  PAGE,
  RUN,
  refusedWith,
  SITE,
  signedInAt,
  stand,
  under,
  value,
  type World,
  web,
  world,
} from "./support.ts";

const OWN: SourcePlace = { site: SITE, whose: "own" };
const NEXT = ["sign_in", "own_browser", "upload"].map((step) => ({ step }));

/** The page behind a sign-in, which only what the member is known by opens. */
const behind =
  (header: string, secret: string, page: Page = { body: "minutes" }) =>
  ({ headers }: Sent): Page =>
    headerIn(headers, header) === secret ? page : { status: 401 };

async function begun(state: DurableObjectState, options: Options = {}) {
  const w = await world(state, options);
  w.net.on(PAGE, behind("cookie", KNOWN_BY.page));
  return { w, ann: await w.as("ann"), bo: await w.as("bo") };
}

const get = (w: World, ctx: CallContext, order: Order) => fetchAddress(w.fetching, ctx, order, bounds());

/** Fetches signed in and reads the body to its end, by which the place is closed. */
async function served(w: World, ctx: CallContext, order: Order): Promise<Served> {
  const answer = value(await get(w, ctx, order));
  if (answer.answer !== "served") assert.fail("nothing was served");
  while (value(await answer.body.next()) !== null);
  return answer;
}

/** Judges the order and makes the fetch: both refuse alike, with nothing sent. `late` is one only the fetch can tell. */
async function refused(w: World, ctx: CallContext, order: Order, code: OrderCode, late = false, next: object[] = NEXT) {
  const asked = w.net.sent.length;
  if (late) value(judgeOrder(w.fetching, ctx, order));
  else refusedWith(judgeOrder(w.fetching, ctx, order), code);
  refusedWith(await get(w, ctx, order), code, { tried: [], next });
  assert.equal(w.net.sent.length, asked, "nothing was sent");
}

/** Every row this package and the others keep, as text. */
const rowsOf = (state: DurableObjectState): readonly string[] =>
  [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '_cf%'")]
    .flatMap(({ name }) => [...state.storage.sql.exec(`SELECT * FROM "${String(name)}"`)])
    .map((row) => JSON.stringify(row));

export const Cases = casesObject({
  // canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "once a member has signed in, the system fetches for them at that place, and closes it once the body is read": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    const refusal = await get(w, ann, named());
    refusedWith(refusal, "source_refused", { reason: "login", takesLogin: true, signedIn: false });
    const signIn = await signedInAt(w, ann);
    w.net.on(
      PAGE,
      behind("cookie", KNOWN_BY.page, {
        headers: { etag: '"v1"', "content-type": "text/html", "content-location": "/x?key=1", "set-cookie": "s=2" },
        body: ["min", "utes"],
      }),
    );
    const answer = value(await get(w, ann, named(PAGE, signIn)));
    assert.ok(answer.answer === "served");
    assert.deepEqual(w.team.closed, [], "the body is still to be read");
    assert.equal(new TextDecoder().decode(value(await answer.body.next()) ?? undefined), "min");
    while (value(await answer.body.next()) !== null);
    assert.equal(w.team.closed.length, 1);
    const { at: _at, ...observed } = answer.observed;
    assert.deepEqual(observed, {
      requested: PAGE,
      sent: [{ name: "accept", value: "text/html" }],
      presented: true,
      redirects: [],
      servedFrom: PAGE,
      servedBy: SITE,
      unprotected: false,
      status: 200,
      headers: [
        { name: "etag", value: '"v1"' },
        { name: "content-type", value: "text/html" },
      ],
      mediaType: "text/html",
      statedBytes: null,
    });
    assert.deepEqual(answer.made, {
      retrievedFrom: PAGE,
      onBehalfOf: "ann",
      directedBy: { directed: "none" },
      signedInAs: "member",
    });
    assert.deepEqual(answer.validators, { etag: '"v1"', lastModified: null });
    assert.equal(w.net.sent.at(-1)?.by, "visit");
    // A body its reader stops, and an answer with none, close it too.
    const again = value(await get(w, ann, named(PAGE, signIn)));
    assert.ok(again.answer === "served");
    await again.body.stop();
    w.net.on(PAGE, { status: 404 });
    refusedWith(await get(w, ann, named(PAGE, signIn)), "source_refused", { signedIn: true, takesLogin: false });
    assert.equal(w.team.closed.length, 3);
    // What opens a place, and what the source knows them by, is in no row and in no answer.
    const held = [...rowsOf(state), JSON.stringify([answer, attemptsAfter(w.fetching, null, 9)])];
    assert.ok(held.some((row) => row.includes(SITE)));
    for (const secret of ["secret-of-", KNOWN_BY.page, ".opening-", ".ticket-"])
      assert.ok(
        held.every((row) => !row.includes(secret)),
        secret,
      );
  },

  "what is asked only of the copy held goes with a fetch signed in, and a chain is told without what may hold a key":
    async (state) => {
      const { w, ann } = await begun(state);
      const signIn = await signedInAt(w, ann);
      w.net.on(PAGE, ({ headers }) =>
        headerIn(headers, "if-none-match") === '"v1"' ? { status: 304 } : { body: "x" },
      );
      const unlessChanged = { etag: '"v1"', lastModified: null };
      const same = value(await fetchAddress(w.fetching, ann, named(PAGE, signIn), bounds({ unlessChanged })));
      assert.deepEqual([same.answer, same.made.signedInAs], ["unchanged", "member"]);
      const led = "https://files.example.org/x?session=key-1";
      w.net.on(PAGE, { status: 302, headers: { location: led } });
      w.net.on(led, { body: "minutes" });
      const { observed, made } = await served(w, ann, named(PAGE, signIn));
      const shown = "https://files.example.org/x";
      assert.equal(headerIn(w.net.sent.at(-1)?.headers ?? [], "cookie"), undefined);
      assert.deepEqual(observed.redirects, [{ from: PAGE, to: shown, status: 302 }]);
      assert.deepEqual([observed.servedFrom, made.retrievedFrom], [shown, shown]);
      // canon:y0zxhv — How a fetch is admitted
      const [first, second] = w.net.sent.slice(-2).map((sent) => sent.at);
      assert.equal(first, second, "another host's own pace");
      w.net.on(PAGE, { status: 302, headers: { location: `${PAGE}/2` } });
      w.net.on(`${PAGE}/2`, { body: "x" });
      await served(w, ann, named(PAGE, signIn));
      const [one, two] = w.net.sent.slice(-2).map((sent) => sent.at);
      assert.ok(Number(two) - Number(one) >= 3000, "the same host's gap");
    },

  // canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
  "a fetch signed in is led nowhere a fetch does not go, and never to http": async (state) => {
    const { w, ann } = await begun(state);
    const signIn = await signedInAt(w, ann);
    w.team.privately.add("inside.example.org");
    for (const [location, target, why] of [
      ["https://team.example.org/x?session=k", "https://team.example.org/x", "own_host"],
      ["https://10.0.0.1/x?session=k", "https://10.0.0.1/x", "address_not_public"],
      ["https://inside.example.org/x?session=k", "https://inside.example.org/x", "private_address"],
      ["http://records.example.gov/x?session=k", null, "address_not_https"],
    ] as const) {
      w.net.on(PAGE, { status: 302, headers: { location } });
      w.clock.advance(MINUTE);
      const asked = w.net.sent.length;
      refusedWith(await get(w, ann, named(PAGE, signIn)), "redirect_refused", { target, why });
      assert.equal(w.net.sent.length, asked + 1);
    }
    // An http address is asked signed in over https alone.
    const open = "http://records.example.gov/old";
    w.net.on(open, { body: "x" });
    refusedWith(await get(w, ann, named(open, signIn)), "source_failed", { reason: "unreachable" });
    w.net.on("https://records.example.gov/old", { body: "x" });
    w.clock.advance(MINUTE);
    const { observed } = await served(w, ann, named(open, signIn));
    assert.deepEqual([observed.requested, observed.servedFrom], [open, "https://records.example.gov/old"]);
    assert.ok(!w.net.asked().some((address) => address.startsWith("http:")));
    w.net.on(PAGE, { headers: { "content-length": "9000001" }, body: "x" });
    w.clock.advance(MINUTE);
    refusedWith(await get(w, ann, named(PAGE, signIn)), "body_too_large", {
      statedBytes: 9_000_001,
      limitBytes: 1_000_000,
    });
    assert.equal(w.team.closed.length, 7);
  },

  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  "a source that sends its visitor away and back leads to the very address asked, which the act names": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    const signIn = await signedInAt(w, ann);
    const [doc, hop] = [`https://${SITE}/doc?id=5`, `https://${SITE}/hop`];
    const asked: string[] = [];
    stand(w, "request", "REQ-1", "ann", "https://", {
      covers: (address) => {
        if (address.startsWith("https:")) asked.push(address);
        return address === doc || address === hop;
      },
    });
    let came = 0;
    w.net.on(doc, () => (came++ === 0 ? { status: 302, headers: { location: hop } } : { body: "minutes" }));
    w.net.on(hop, { status: 302, headers: { location: doc } });
    await served(w, ann, { ...under("request", "REQ-1", doc), signIn });
    assert.deepEqual(asked, [doc, hop, doc]);
    w.clock.advance(MINUTE);
    came = 0;
    w.net.on(hop, { status: 302, headers: { location: `https://${SITE}/doc?id=6` } });
    const other = await get(w, ann, { ...under("request", "REQ-1", doc), signIn });
    refusedWith(other, "redirect_refused", { target: `https://${SITE}/doc`, why: "address_not_covered" });
  },

  // canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
  // canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
  "a source that asks for a sign-in again is told as that, with no other way tried, and stays so until it is made":
    async (state) => {
      const { w, ann } = await begun(state);
      const signIn = await signedInAt(w, ann);
      w.net.on(PAGE, { status: 302, headers: { location: `https://${SITE}/sign-in` } });
      w.net.on(`https://${SITE}/sign-in`, { body: "<form>", asksPassword: true });
      const answer = await fetchAddress(w.fetching, ann, named(PAGE, signIn), bounds({ archive: "may" }));
      refusedWith(answer, "sign_in_asked", { next: NEXT });
      w.net.on(PAGE, behind("cookie", KNOWN_BY.page));
      await signedInAt(w, ann);
      await served(w, ann, named(PAGE, signIn));
    },

  // canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
  "a place whose charge the member was not shown is refused": async (state) => {
    const { w, ann } = await begun(state);
    const signIn = await signedInAt(w, ann, { charge: "$3 a page" });
    for (const chargeShown of [null, "$2 a page"])
      await refused(w, ann, named(PAGE, { ...signIn, chargeShown }), "charge_unshown");
    await served(w, ann, named(PAGE, signIn));
  },

  "a fetch is signed in under no act or under a request of that member's own, and never unattended": async (state) => {
    const { w, ann } = await begun(state);
    const signIn = await signedInAt(w, ann);
    const order = (kind: "request" | "sweep" | "follow" | "run" | "import", act: string): Order => ({
      ...under(kind, act),
      signIn,
    });
    for (const kind of ["request", "sweep", "follow", "run", "import"] as const) stand(w, kind, "ACT-1", "ann");
    stand(w, "request", "ACT-2", "bo");
    for (const kind of ["sweep", "follow", "run", "import"] as const)
      await refused(w, ann, order(kind, "ACT-1"), "fetch_not_callers", false, []);
    await refused(w, ann, order("request", "ACT-2"), "fetch_not_callers", false, []);
    await refused(w, await w.as("scheduler"), order("request", "ACT-1"), "fetch_not_callers", false, []);
    const opening: SignIn = { place: OWN, opening: "x" as Opening };
    await refused(w, ann, named(PAGE, opening), "fetch_not_callers", false, []);
    assert.equal((await served(w, ann, order("request", "ACT-1"))).made.signedInAs, "member");
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a fetch made signed in is told to no one else, by the attempts or by how reachable the address is": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    const signIn = await signedInAt(w, ann);
    await get(w, ann, named());
    const before = reachabilityOf(w.fetching, web(PAGE));
    await served(w, ann, named(PAGE, signIn));
    w.net.on(PAGE, { status: 500 });
    refusedWith(await get(w, ann, named(PAGE, signIn)), "source_failed");
    assert.deepEqual(reachabilityOf(w.fetching, web(PAGE)), before);
    assert.equal(attemptsAfter(w.fetching, null, 10).attempts.length, 1);
  },

  "a signed-in page's parts are asked for as that page asks, in the same place, each a signed-in act": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    const order = named(PAGE, await signedInAt(w, ann));
    const page = await served(w, ann, order);
    const fonts = "https://fonts.example.org/b.css";
    w.net.on(/css/, { body: "body{}" });
    const planned = (href: string) => {
      const made = beginCapture({ html: `<link rel="stylesheet" href="${href}">`, base: PAGE });
      return made.ok ? made.plan : assert.fail(made.code);
    };
    const part = (href: string) =>
      fetchPart(w.fetching, ann, order, page.visit, planned(href), { mostBytes: 99, answerWithinMs: 9000 });
    for (const [href, cookie] of [
      ["/a.css", KNOWN_BY.page],
      [fonts, undefined],
      ["http://records.example.gov/c.css", KNOWN_BY.page],
    ] as const) {
      const got = value(await part(href));
      assert.equal(got.made.signedInAs, "member");
      assert.deepEqual(w.team.visits.at(-1), { ...w.team.visits.at(-1), what: "part", page: PAGE });
      assert.equal(headerIn(w.net.sent.at(-1)?.headers ?? [], "cookie"), cookie);
      const closed = w.team.closed.length;
      await got.body.stop();
      assert.equal(w.team.closed.length, closed + 1);
    }
    w.net.on(fonts, { status: 302, headers: { location: "https://team.example.org/a?k=1" } });
    refusedWith(await part(fonts), "redirect_refused", { target: "https://team.example.org/", why: "own_host" });
    w.net.on(fonts, { status: 503 });
    refusedWith(await part(fonts), "source_refused", { reason: "unavailable", signedIn: true });
    refusedWith(await part(fonts), "host_held", { host: "fonts.example.org" });
    // Another visit is opened with the place left shut, since the host is asked nothing.
    const visits = w.team.closed.length;
    value(await openVisit(w.fetching, ann, order, page.visit));
    assert.equal(w.team.closed.length, visits);
  },

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  "a run is signed in by the opening made for it at the place its member directed, and by nothing else": async (
    state,
  ) => {
    const { w, ann, bo } = await begun(state);
    const own = await signedInAt(w, ann);
    const charged = await signedInAt(w, ann, { whose: "team", charge: "$3 a page" });
    const run = await w.as("run");
    let directed = true;
    stand(w, "run", RUN, "ann", "https://", { directsLogin: () => directed });
    await get(w, ann, named());
    const opening = await openedFor(w, ann, own, RUN);
    const order = (given: SignIn = { place: OWN, opening }): Order => ({ ...under("run", RUN), signIn: given });
    const { made } = await served(w, run, order());
    assert.deepEqual([made.signedInAs, String(made.onBehalfOf)], ["member", "ann"]);
    assert.deepEqual(w.team.closed, [], "it is the run's until it ends");
    await refused(w, run, order(own), "fetch_not_callers", false, []);
    const other = await openedFor(w, ann, own, "RUN-2");
    await refused(w, run, order({ place: OWN, opening: other }), "opening_over");
    await refused(w, run, order({ place: charged.place, opening }), "charge_members_act");
    // canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
    w.here.idle.add("ann");
    await refused(w, run, order({ place: charged.place, opening }), "login_absent");
    w.here.idle.delete("ann");
    directed = false;
    await refused(w, run, order(), "login_not_directed");
    stand(w, "run", RUN, "bo", "https://", { directsLogin: () => true });
    await get(w, bo, named());
    await refused(w, run, order(), "not_remembered");
  },

  // canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
  "a place of the team's account is used only while its member contributes": async (state) => {
    const { w, ann } = await begun(state);
    const team = await signedInAt(w, ann, { whose: "team" });
    assert.equal((await served(w, ann, named(PAGE, team))).made.signedInAs, "team");
    w.here.idle.add("ann");
    await refused(w, ann, named(PAGE, team), "login_absent");
  },

  "nothing is fetched signed in until somebody answers of members' places, nor where they can't or say no": async (
    state,
  ) => {
    const { w, ann } = await begun(state, { noPlaces: true });
    const signIn = await signedInAt(w, ann);
    await refused(w, ann, named(PAGE, signIn), "not_remembered");
    const failing = { place: true, open: true };
    const place = { site: SITE, whose: "own" } as const;
    const places: MemberPlaces = {
      placeFor: () => (failing.place ? assert.fail("it can't tell") : { ok: true, value: { place, charge: null } }),
      standsFor: () => assert.fail("it can't tell"),
      open: async () => (failing.open ? assert.fail("it can't open one") : { ok: false, code: "login_other_host" }),
    };
    value(registerMemberPlaces(w.fetching, places));
    refusedWith(registerMemberPlaces(w.fetching, places), "member_places_registered");
    await refused(w, ann, named(PAGE, signIn), "not_remembered");
    failing.place = false;
    await refused(w, ann, named(PAGE, signIn), "not_remembered", true);
    failing.open = false;
    await refused(w, ann, named(PAGE, signIn), "login_other_host", true);
    keepBrowser(w.fetching, ann);
    stand(w, "run", RUN, "ann", "https://", { directsLogin: () => true });
    const order = { ...under("run", RUN), signIn: { place, opening: "x" as Opening } };
    await refused(w, await w.as("run"), order, "not_remembered");
  },

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  "a run is told to be directed to a place only to its own member, in their session, while it is in force": async (
    state,
  ) => {
    const { w, ann, bo } = await begun(state);
    const told = (ctx: CallContext, whose: "own" | "team" = "own") =>
      loginDirected(w.fetching, ctx, RUN, { site: SITE, whose });
    refusedWith(told(ann), "act_not_in_force");
    stand(w, "run", RUN, "ann", "https://", {
      directsLogin: ({ whose }) => (whose === "own" ? true : assert.fail("it can't be told")),
    });
    assert.equal(value(told(ann)), true);
    refusedWith(told(ann, "team"), "login_not_directed");
    for (const ctx of [bo, await w.as("run"), await w.as("away")]) refusedWith(told(ctx), "fetch_not_callers");
  },

  // canon:y0zxhv — How a fetch is admitted
  "of a sign-in's requests the page signed in on goes at its host's pace, and each other unless its host is held":
    async (state) => {
      const { w } = await begun(state);
      const oversight = signInOversight(w.fetching);
      const leaving = { given: "origin", kind: "document" } as const;
      const rule = (address: string, by: "asked" | "member" | "page", what: "document" | "part" = "document") =>
        oversight.rule({ ...leaving, address, by, for: what });
      assert.deepEqual(await rule(`https://${SITE}/`, "asked"), { go: true, to: null });
      const before = w.clock.now();
      assert.deepEqual(await rule("https://accounts.example.com/", "member"), { go: true, to: null });
      assert.deepEqual(await rule(`https://${SITE}/`, "page", "part"), { go: true, to: null });
      assert.equal(w.clock.now(), before, "nothing else waits");
      await rule(`https://${SITE}/`, "asked");
      assert.ok(w.clock.now() - before >= 3000);
      for (const address of ["https://team.example.org/", "https://10.0.0.1/"])
        assert.deepEqual(await rule(address, "page"), { go: false });
      oversight.answered(SITE, 429, "600");
      assert.deepEqual(await rule(`https://${SITE}/`, "member"), { go: false });
    },

  // canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
  "a visit that ended as it was used says whether the source was asked by then": async (state) => {
    const { w, ann } = await begun(state);
    const signIn = await signedInAt(w, ann);
    const endsOnce = async (
      asks: (oversight: Oversight) => Promise<unknown>,
      [code, told]: readonly ["opening-over" | "no-answer", string] = ["opening-over", "opening_over"],
    ) => {
      const visit: Browser["visit"] = async (_visit, oversight) => {
        await asks(oversight);
        return { ok: false, code };
      };
      Object.assign(w.team.browser, { visit });
      const got = await fetchAddress(w.fetching, ann, named(PAGE, signIn), bounds());
      refusedWith(got, told);
      return got.source;
    };
    const leaving = { address: PAGE, given: "whole", for: "document", by: "asked", kind: "document" } as const;
    assert.deepEqual(await endsOnce(async () => {}), { asked: "no", archive: false });
    assert.partialDeepStrictEqual(await endsOnce(({ rule }) => rule(leaving)), { asked: "perhaps", host: SITE });
    // Of a visit that no answer came to in time, the browser doesn't say that the host was ever connected to.
    const late = await endsOnce(({ rule }) => rule(leaving), ["no-answer", "source_failed"]);
    assert.partialDeepStrictEqual(late, { asked: "perhaps", host: SITE });
    const answers = async ({ rule, answered }: Oversight) => {
      await rule(leaving);
      answered(SITE, 200, null);
    };
    assert.partialDeepStrictEqual(await endsOnce(answers), { asked: "yes", host: SITE });
  },
});

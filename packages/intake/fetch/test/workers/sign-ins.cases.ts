// A member's own sign-ins at a source: begun by their hand alone and joined in their own session, used at their own act
// or at their direction, shown to no one else and kept by the browser alone, and destroyed when they are to be.
import assert from "node:assert/strict";
import { type Browser, browserNotices, type Opening, type Oversight } from "@civicsmith/fleet-browser";
import { beginCapture } from "@civicsmith/found-html-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Observation } from "@civicsmith/kernel-provenance";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  armAttestations,
  attemptsAfter,
  beginSourceSignIn,
  browserOwner,
  closeSourceSignIn,
  fetchAddress,
  fetchPart,
  forgetDocument,
  forgetMemberSignIns,
  forgetSavedPassword,
  giveUpTeamAccount,
  joinSourceSignIn,
  judgeOrder,
  keepDocumentPlace,
  mendSourceSignIns,
  type Order,
  type OrderCode,
  openSourceSignIn,
  openVisit,
  reachabilityOf,
  type Served,
  type SignIn,
  type SourcePlace,
  sourceLogins,
  withdrawSourceLogin,
} from "../../contract.ts";
import { KNOWN_BY } from "./browser.ts";
import { headerIn, type Page, type Sent } from "./internet.ts";
import {
  actor,
  at,
  BROWSERS,
  bounds,
  DAY,
  HOUR,
  MINUTE,
  named,
  PAGE,
  RUN,
  refusedWith,
  SITE,
  START,
  secretOf,
  signedInAt,
  stand,
  under,
  value,
  type World,
  web,
  world,
} from "./support.ts";

const OWN: SourcePlace = { site: SITE, whose: "own" };
const TEAM: SourcePlace = { site: SITE, whose: "team" };
const NEXT = ["sign_in", "own_browser", "upload"].map((step) => ({ step }));

/** The page behind a sign-in, which only what the member is known by opens. */
const behind =
  (header: string, secret: string, page: Page = { body: "minutes" }) =>
  ({ headers }: Sent): Page =>
    headerIn(headers, header) === secret ? page : { status: 401 };

async function begun(state: DurableObjectState) {
  const w = await world(state);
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

const begin = (w: World, ctx: CallContext, given: object = {}) =>
  w.ask(ctx, beginSourceSignIn, {
    ...OWN,
    page: `https://${SITE}/sign-in`,
    window: { width: 1200, height: 800 },
    told: browserNotices,
    charge: null,
    secret: secretOf(value(browserOwner(w.fetching, ctx))),
    ...given,
  });

const logins = async (w: World, ctx: CallContext) => value(await w.ask(ctx, sourceLogins, {}));

/** The name this package's table of places is kept under, which alone says when each was begun at. */
const loginTable = (state: DurableObjectState): string => {
  const [found] = [
    ...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND sql LIKE '%begun_at%'"),
  ];
  return found === undefined ? assert.fail("no table of places") : String(found.name);
};

/** Every row this package and the others keep, as text. */
const rowsOf = (state: DurableObjectState): readonly string[] =>
  [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '_cf%'")]
    .flatMap(({ name }) => [...state.storage.sql.exec(`SELECT * FROM "${String(name)}"`)])
    .map((row) => JSON.stringify(row));

const direct = (ctx: CallContext, address = PAGE): Observation => ({
  route: "direct",
  locator: { locator: "address", address },
  fetch: {
    retrievedFrom: address,
    onBehalfOf: ctx.caller,
    directedBy: { directed: "none" },
    signedInAs: "member",
  },
  servedBy: SITE,
  hostAlone: true,
  otherOrigins: [],
});

/** What a fetch of the same address says that nobody signed in for. */
const publicly = (ctx: CallContext): Observation => {
  const seen = direct(ctx);
  if (seen.route !== "direct") assert.fail(seen.route);
  return { ...seen, fetch: { ...seen.fetch, signedInAs: null } };
};

/** Runs the consumers at their own wake. */
async function atWake(w: World): Promise<void> {
  const wake = await armAttestations(w.fetching);
  if (wake === null) assert.fail("nothing is due");
  w.clock.advance(Math.max(0, Date.parse(wake) - w.clock.now()));
  const fired = await w.fire();
  assert.deepEqual([fired.threw, fired.held], [[], []]);
}

export const Cases = casesObject({
  // canon:bm1s5j — The system's own capture works signed in, on a site with a sign-in form on its page included
  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "once a member has signed in, the system fetches for them at that place, and closes it once the body is read": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    const refusal = await get(w, ann, named());
    refusedWith(refusal, "source_refused", { reason: "login", takesLogin: true, signedIn: false });
    const signIn = await signedInAt(w, ann, { site: "Records.Example.gov." });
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
    const held = [...rowsOf(state), JSON.stringify([answer, await logins(w, ann), attemptsAfter(w.fetching, null, 9)])];
    assert.ok(held.some((row) => row.includes(SITE)));
    for (const secret of ["secret-first", KNOWN_BY.page, ".opening-", ".ticket-"])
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
      assert.equal((await logins(w, ann))[0]?.asksAgain, true);
      w.net.on(PAGE, behind("cookie", KNOWN_BY.page));
      await signedInAt(w, ann);
      assert.equal((await logins(w, ann))[0]?.asksAgain, false);
      await served(w, ann, named(PAGE, signIn));
    },

  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  "a place presents to its source as the browser it was signed in from, whichever its member uses now": async (
    state,
  ) => {
    const { w } = await begun(state);
    const laptop = await w.as("ann", "Mozilla/5.0 (laptop)", { "sec-ch-ua": '"Chromium"' });
    const signIn = await signedInAt(w, laptop);
    await served(w, await w.as("ann", "Mozilla/5.0 (phone)"), named(PAGE, signIn));
    const { headers = [] } = w.net.sent.at(-1) ?? {};
    assert.deepEqual(
      [headerIn(headers, "user-agent"), headerIn(headers, "sec-ch-ua")],
      ["Mozilla/5.0 (laptop)", '"Chromium"'],
    );
  },

  "a box's answer and a key are used for their one host alone, however that is learned": async (state) => {
    for (const [way, header] of [
      ["box", "authorization"],
      ["key", "x-api-key"],
    ] as const) {
      const { w, ann } = await begun(state);
      w.net.on(PAGE, behind(header, KNOWN_BY[way]));
      const signIn = await signedInAt(w, ann, { way });
      const other = named(`https://www.${SITE}/x`, signIn);
      // How they are known there was not told to this copy yet: the browser is asked, once.
      await refused(w, ann, other, "login_other_host", true);
      await refused(w, ann, other, "login_other_host");
      await served(w, ann, named(PAGE, signIn));
      assert.equal((await logins(w, ann))[0]?.kind, way);
      value(await w.ask(ann, withdrawSourceLogin, OWN));
    }
  },

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  "a sign-in is begun in a contributing member's session alone, on a public page, and once all was told": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    for (const [given, code] of [
      [{ site: "records.example.gov/x" }, "host_malformed"],
      [{ site: "10.0.0.1" }, "host_malformed"],
      [{ site: "team.example.org" }, "own_host"],
      [{ page: "https://team.example.org/x" }, "own_host"],
      [{ page: `http://${SITE}/sign-in` }, "address_not_https"],
      [{ page: "https://10.0.0.1/x" }, "address_not_public"],
      [{ page: "sign-in" }, "address_malformed"],
      [{ charge: "x".repeat(2001) }, "charge_malformed"],
      [{ told: browserNotices.slice(1) }, "notices_untold"],
      [{ secret: "no secret" }, "secret_other"],
    ] as const)
      refusedWith(await begin(w, ann, given), code);
    w.team.down = { ok: false, code: "browser-not-started" };
    refusedWith(await begin(w, ann), "browser_down", { browser: "not_started" });
    w.team.down = { ok: false, code: "browser-full", until: at(START + HOUR) };
    refusedWith(await begin(w, ann), "browser_full", { askAgain: at(START + HOUR) });
    w.team.down = null;
    // A secret made before the browser had a name is of no browser.
    refusedWith(
      await w.ask(await w.as("bo"), beginSourceSignIn, {
        ...OWN,
        page: null,
        window: { width: 1, height: 1 },
        told: browserNotices,
        charge: null,
        secret: secretOf(value(browserOwner(w.fetching, ann))),
      }),
      "secret_other",
    );
    assert.deepEqual(await logins(w, ann), []);
    w.here.idle.add("ann");
    refusedWith(await begin(w, ann), "capability_missing");
    w.here.gone.add("ann");
    for (const outcome of [
      await w.ask(ann, sourceLogins, {}),
      await w.ask(ann, withdrawSourceLogin, OWN),
      await w.ask(ann, giveUpTeamAccount, { site: SITE }),
      await w.ask(ann, forgetSavedPassword, OWN),
      await w.ask(ann, mendSourceSignIns, { from: secretOf("x" as never), to: secretOf("x" as never) }),
      browserOwner(w.fetching, ann),
      browserOwner(w.fetching, await w.as("scheduler")),
      browserOwner(w.fetching, await w.as("away")),
      await joinSourceSignIn(w.fetching, ann, new Request("https://x.example/"), "t"),
      await openSourceSignIn(w.fetching, ann, { place: OWN, run: RUN, secret: secretOf("x" as never) }),
    ])
      refusedWith(outcome, "not_a_session");
  },

  "a page is joined to a sign-in in the session it was begun in, again and again, and by no one else": async (
    state,
  ) => {
    const { w, ann, bo } = await begun(state);
    const { ticket, until } = (value(await begin(w, ann)) as { written: { ticket: string; until: string } }).written;
    assert.equal(until, at(START + 5 * MINUTE));
    const request = () => new Request("https://team.example.org/sign-in", { headers: { upgrade: "websocket" } });
    const join = (ctx: CallContext, given: unknown = ticket) => joinSourceSignIn(w.fetching, ctx, request(), given);
    refusedWith(await join(bo), "sign_in_over");
    refusedWith(await join(ann, "another"), "sign_in_over");
    refusedWith(await join(ann, 7), "sign_in_over");
    for (let n = 0; n < 2; n++) assert.equal(await value(await join(ann)).response.text(), "joined");
    const { oversight } = w.team.joined.at(-1) ?? assert.fail("nothing was joined");
    const { ended } = value(await join(ann));
    // Each request is told by its origin: the first page goes at its host's pace, and all else as a page's parts do.
    // canon:y0zxhv — How a fetch is admitted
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
    w.team.signedIn(ticket as never, "box");
    await ended;
    w.inTx(() =>
      refusedWith(
        judgeOrder(
          w.fetching,
          ann,
          named(`https://www.${SITE}/x`, { place: OWN, secret: "x" as never, chargeShown: null }),
        ),
        "login_other_host",
      ),
    );
    w.team.down = { ok: false, code: "browser-stopped" };
    refusedWith(await join(ann), "browser_down", { fault: "stopped" });
    w.team.down = null;
    w.clock.advance(26 * MINUTE);
    refusedWith(await join(ann), "sign_in_over");
  },

  "a sign-in that another takes the place of, or whose place is forgotten, ends under its page, which is told": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    const ticketOf = async () => (value(await begin(w, ann)) as { written: { ticket: string } }).written.ticket;
    const join = (ticket: string) =>
      joinSourceSignIn(w.fetching, ann, new Request("https://team.example.org/sign-in"), ticket);
    const first = await ticketOf();
    const replaced = value(await join(first));
    const second = await ticketOf();
    await replaced.ended;
    refusedWith(await join(first), "sign_in_over");
    const forgotten = value(await join(second));
    assert.deepEqual(await w.done(ann, withdrawSourceLogin, OWN), { destroyed: true });
    await forgotten.ended;
    refusedWith(await join(second), "sign_in_over");
    assert.deepEqual(await logins(w, ann), []);
    // What follows the end of one may fail, and `ended` tells of it to nobody.
    const third = await ticketOf();
    const { ended } = value(await join(third));
    w.state.storage.sql.exec(`ALTER TABLE "${loginTable(state)}" RENAME COLUMN way TO gone`);
    w.team.signedIn(third as never);
    await ended;
    w.state.storage.sql.exec(`ALTER TABLE "${loginTable(state)}" RENAME COLUMN gone TO way`);
    assert.equal((await logins(w, ann)).length, 1);
  },

  "a member sees their own places, the team's among them only while they contribute, and no one is told of another's":
    async (state) => {
      const { w, ann, bo } = await begun(state);
      const own = await signedInAt(w, ann, { charge: "$3 a page" });
      const team = await signedInAt(w, ann, { whose: "team" });
      assert.deepEqual(await logins(w, ann), [
        {
          ...OWN,
          kind: "page",
          charge: "$3 a page",
          since: at(START),
          used: at(START),
          asksAgain: false,
          saved: false,
        },
        { ...TEAM, kind: "page", charge: null, since: at(START), used: at(START), asksAgain: false, saved: false },
      ]);
      for (const ctx of [bo, await w.as("adm")]) assert.deepEqual(await logins(w, ctx), []);
      // Another's place opens nothing for them, and is told as none.
      for (const signIn of [own, team]) await refused(w, bo, named(PAGE, signIn), "not_remembered");
      assert.equal((await served(w, ann, named(PAGE, team))).made.signedInAs, "team");
      // canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
      w.here.idle.add("ann");
      assert.deepEqual(
        (await logins(w, ann)).map(({ whose }) => whose),
        ["own"],
      );
      await refused(w, ann, named(PAGE, team), "login_absent");
      refusedWith(await w.ask(ann, giveUpTeamAccount, { site: SITE }), "capability_missing");
      w.team.down = { ok: false, code: "browser-stopped" };
      refusedWith(await w.ask(ann, sourceLogins, {}), "browser_down", { browser: "stopped" });
      const secret = secretOf(value(browserOwner(w.fetching, ann)));
      w.team.down = { ok: false, code: "browser-full", until: at(START + HOUR) };
      const askAgain = at(START + HOUR);
      refusedWith(await w.ask(ann, sourceLogins, {}), "browser_full", { askAgain });
      refusedWith(await w.ask(ann, forgetSavedPassword, OWN), "browser_full", { askAgain });
      refusedWith(await w.ask(ann, mendSourceSignIns, { from: secret, to: secret }), "browser_full", { askAgain });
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

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  // canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
  "a run is signed in by an opening its member's own page made for it, at the place they directed, for fifteen minutes":
    async (state) => {
      const { w, ann, bo } = await begun(state);
      const { secret } = await signedInAt(w, ann);
      const charged = await signedInAt(w, ann, { whose: "team", charge: "$3 a page" });
      const run = await w.as("run");
      const directed = new Set<string>();
      const directsLogin = ({ site, whose }: SourcePlace) => directed.has(`${whose} ${site}`);
      const open = (ctx: CallContext, given: object = {}) =>
        openSourceSignIn(w.fetching, ctx, { place: OWN, run: RUN, secret, ...given });
      refusedWith(await open(ann), "act_not_in_force");
      stand(w, "run", RUN, "ann", "https://", { directsLogin });
      refusedWith(await open(bo), "fetch_not_callers");
      refusedWith(await open(ann), "login_not_directed");
      directed.add(`own ${SITE}`).add(`team ${SITE}`);
      refusedWith(await open(ann, { place: { site: "other.example.gov", whose: "own" } }), "not_remembered");
      refusedWith(await open(ann, { secret: secretOf("x" as never, "second") }), "secret_other");
      refusedWith(await open(ann, { place: TEAM, secret: charged.secret }), "charge_members_act");
      w.team.down = { ok: false, code: "browser-unreachable", status: null };
      refusedWith(await open(ann), "browser_down", { fault: "unreachable" });
      w.team.down = { ok: false, code: "browser-full", until: at(START + HOUR) };
      refusedWith(await open(ann), "browser_full", { until: at(START + HOUR) });
      w.team.down = null;
      w.here.idle.add("ann");
      refusedWith(await open(ann, { place: TEAM }), "login_absent");
      w.here.idle.delete("ann");
      const { opening, until } = value(await open(ann));
      assert.equal(until, at(w.clock.now() + 15 * MINUTE));

      const order = (given: SignIn = { place: OWN, opening }, act: string = RUN): Order => ({
        ...under("run", act),
        signIn: given,
      });
      const answer = await served(w, run, order());
      assert.deepEqual([answer.made.signedInAs, String(answer.made.onBehalfOf)], ["member", "ann"]);
      await served(w, run, order());
      assert.deepEqual(w.team.closed, [], "it is the run's until it ends");
      // The assistant holds no secret, and uses an opening nowhere but where it was made for.
      await refused(w, run, order({ place: OWN, secret, chargeShown: null }), "fetch_not_callers", false, []);
      await refused(w, run, order({ place: OWN, opening: "another" as Opening }), "opening_over");
      await refused(w, run, order({ place: TEAM, opening }), "charge_members_act");
      directed.clear();
      await refused(w, run, order(), "login_not_directed");
      directed.add(`own ${SITE}`);
      stand(w, "run", RUN, "bo", "https://", { directsLogin: () => true });
      await get(w, bo, named());
      await refused(w, run, order(), "not_remembered");
      stand(w, "run", RUN, "ann", "https://", { directsLogin });
      w.clock.advance(15 * MINUTE);
      await refused(w, run, order(), "opening_over");
      const next = value(await open(ann)).opening;
      await served(w, run, order({ place: OWN, opening: next }));
      await closeSourceSignIn(w.fetching, actor("ann"), next);
      await refused(w, run, order({ place: OWN, opening: next }), "opening_over");
      // One the browser has let go of by itself is told so too.
      const last = value(await open(ann)).opening;
      await w.team.browser.close({ owner: value(browserOwner(w.fetching, ann)), opening: last });
      refusedWith(await get(w, run, order({ place: OWN, opening: last })), "opening_over");
      await closeSourceSignIn(w.fetching, actor("ann"), null);
      assert.equal(w.team.closed.at(-1), null);
    },

  // canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
  "a secret changed since opens nothing until what is remembered is sealed anew under it": async (state) => {
    const { w, ann } = await begun(state);
    const signIn = await signedInAt(w, ann);
    const owner = value(browserOwner(w.fetching, ann));
    const later = { ...signIn, secret: secretOf(owner, "second") };
    await refused(w, ann, named(PAGE, later), "secret_other", true);
    const mend = (from: string, to = "second") =>
      w.ask(ann, mendSourceSignIns, { from: secretOf(owner, from), to: secretOf(owner, to) });
    refusedWith(await mend("third"), "secret_other");
    refusedWith(await w.ask(ann, mendSourceSignIns, { from: "x" as never, to: "y" as never }), "secret_other");
    w.team.down = { ok: false, code: "browser-stopped" };
    refusedWith(await mend("first"), "browser_down");
    w.team.down = null;
    for (let n = 0; n < 2; n++) value(await mend("first"));
    await served(w, ann, named(PAGE, later));
    // One with nothing kept has nothing to mend.
    value(await w.ask(await w.as("bo"), mendSourceSignIns, { from: later.secret, to: later.secret }));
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

  // ---- forgetting ----

  "a place its member gives up is used no more from then on, and is destroyed as soon as the browser can be asked":
    async (state) => {
      const { w, ann } = await begun(state);
      const signIn = await signedInAt(w, ann);
      const forget = async () => w.done(ann, withdrawSourceLogin, { site: "Records.example.gov", whose: "own" });
      refusedWith(await w.ask(ann, withdrawSourceLogin, { site: "x", whose: "own" }), "host_malformed");
      w.team.down = { ok: false, code: "browser-not-started" };
      assert.deepEqual(await forget(), { destroyed: false });
      await refused(w, ann, named(PAGE, signIn), "not_remembered");
      await atWake(w);
      assert.equal(await armAttestations(w.fetching), at(w.clock.now() + 5 * MINUTE), "it is asked for again");
      w.team.down = null;
      const owner = value(browserOwner(w.fetching, ann));
      assert.equal(w.team.members.get(owner)?.places.size, 1);
      assert.deepEqual(await logins(w, ann), [], "it is shown no more");
      await atWake(w);
      assert.equal(w.team.members.get(owner)?.places.size, 0);
      assert.equal(await armAttestations(w.fetching), null);
      await signedInAt(w, ann);
      assert.deepEqual(await forget(), { destroyed: true });
      assert.deepEqual(await forget(), { destroyed: true }, "again, for nothing");
      assert.deepEqual(await w.done(await w.as("bo"), withdrawSourceLogin, OWN), { destroyed: true });
    },

  "a sign-in begun where one is still to be destroyed waits for that, and is not destroyed with it": async (state) => {
    const { w, ann } = await begun(state);
    await signedInAt(w, ann);
    w.team.down = { ok: false, code: "browser-stopped" };
    await w.done(ann, withdrawSourceLogin, OWN);
    refusedWith(await begin(w, ann), "browser_down");
    w.team.down = null;
    const signIn = await signedInAt(w, ann);
    await w.fire();
    assert.equal(await armAttestations(w.fetching), null, "nothing is left to destroy");
    await served(w, ann, named(PAGE, signIn));
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a sign-in made while a run destroys what was owed before is not destroyed with it": async (state) => {
    const { w, ann, bo } = await begun(state);
    const other = "a.example.gov";
    await signedInAt(w, ann, { site: other });
    await signedInAt(w, ann);
    w.team.down = { ok: false, code: "browser-stopped" };
    for (const site of [other, SITE]) await w.done(ann, withdrawSourceLogin, { site, whose: "own" });
    w.team.down = null;
    w.team.whileForgetting = async () => void (await signedInAt(w, ann));
    await atWake(w);
    assert.equal(w.team.whileForgetting, null);
    assert.deepEqual(
      (await logins(w, ann)).map(({ site }) => site),
      [SITE],
    );
    // One signed in to since and owed anew, all while the first is being destroyed, is still to be.
    await signedInAt(w, ann, { whose: "team" });
    w.team.whileForgetting = async () => {
      await signedInAt(w, ann, { whose: "team" });
      w.clock.advance(MINUTE);
      await w.done(bo, giveUpTeamAccount, { site: SITE });
    };
    await w.done(ann, withdrawSourceLogin, TEAM);
    const places = () => [...(w.team.members.get(value(browserOwner(w.fetching, ann)))?.places.keys() ?? [])];
    assert.deepEqual(places(), [`own ${SITE}`, `team ${SITE}`]);
    await atWake(w);
    assert.deepEqual(places(), [`own ${SITE}`]);
  },

  "a copy with no browser asks for what it is to destroy ever more seldom, at least once a day": async (state) => {
    const { w, ann } = await begun(state);
    await signedInAt(w, ann);
    w.team.down = { ok: false, code: "browser-absent" };
    await w.done(ann, withdrawSourceLogin, OWN);
    const waits: number[] = [];
    for (let n = 0; n < 5; n++) {
      await atWake(w);
      waits.push((Date.parse(String(await armAttestations(w.fetching))) - w.clock.now()) / HOUR);
    }
    assert.deepEqual(waits, [6, 12, 24, 24, 24]);
  },

  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "the team's account given up is destroyed in every member's browser, and nothing else there": async (state) => {
    const { w, ann, bo } = await begun(state);
    const other = "other.example.gov";
    for (const ctx of [ann, bo]) {
      await signedInAt(w, ctx, { whose: "team" });
      await signedInAt(w, ctx);
    }
    await signedInAt(w, bo, { whose: "team", site: other });
    assert.deepEqual(await w.done(bo, giveUpTeamAccount, { site: "Records.example.gov" }), { site: SITE });
    refusedWith(await w.ask(bo, giveUpTeamAccount, { site: "x" }), "host_malformed");
    await atWake(w);
    const kept = [...w.team.members.values()].map(({ places }) => [...places.keys()]);
    assert.deepEqual(kept, [[`own ${SITE}`], [`own ${SITE}`, `team ${other}`]]);
  },

  "a saved name and password go by themselves, and with them a sign-in that is no more than they are": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    const begunIt = value(await begin(w, ann)) as { written: { ticket: string } };
    w.team.signedIn(begunIt.written.ticket as never, "page", true);
    assert.equal((await logins(w, ann))[0]?.saved, true);
    w.team.down = { ok: false, code: "browser-stopped" };
    refusedWith(await w.ask(ann, forgetSavedPassword, OWN), "browser_down");
    w.team.down = null;
    assert.deepEqual(await w.done(ann, forgetSavedPassword, OWN), { destroyed: true });
    assert.deepEqual(
      (await logins(w, ann)).map(({ saved }) => saved),
      [false],
    );
    const signIn = await signedInAt(w, ann, { way: "box" });
    await w.done(ann, forgetSavedPassword, OWN);
    await refused(w, ann, named(PAGE, signIn), "not_remembered", true);
    refusedWith(await w.ask(ann, forgetSavedPassword, { site: "x", whose: "own" }), "host_malformed");
    assert.deepEqual(await w.done(await w.as("bo"), forgetSavedPassword, OWN), { destroyed: true });
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a document captured signed in takes with it what is remembered for its member at that place, and nothing else":
    async (state) => {
      const { w, ann, bo } = await begun(state);
      for (const ctx of [ann, bo]) await signedInAt(w, ctx);
      await signedInAt(w, ann, { site: "other.example.gov" });
      const arrival = { givenByPerson: false, place: { site: "Records.example.gov", whose: "own" } } as const;
      const { document } = w.capture(ann, "minutes", direct(ann), "declined", undefined, arrival);
      assert.throws(
        () => w.capture(ann, "other", direct(ann), "declined", undefined, { givenByPerson: false, place: null }),
        TypeError,
        "the place is always stated",
      );
      w.inTx((tx) => forgetDocument(w.fetching, tx, document));
      assert.deepEqual(
        (await logins(w, ann)).map(({ site }) => site),
        ["other.example.gov"],
      );
      await atWake(w);
      const [annas, bos] = [...w.team.members.values()].map(({ places }) => [...places.keys()]);
      assert.deepEqual([annas, bos], [["own other.example.gov"], [`own ${SITE}`]]);
      // Once more, for a document that goes when nothing is left of its place.
      w.inTx((tx) => forgetDocument(w.fetching, tx, document));
      await w.fire();
      assert.equal(await armAttestations(w.fetching), null);
    },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a document forgets each further place kept with it, and every place of the document it is a part of, each kept once":
    async (state) => {
      const { w, ann, bo } = await begun(state);
      const other = "other.example.gov";
      for (const ctx of [ann, bo]) await signedInAt(w, ctx);
      await signedInAt(w, ann, { site: other });
      await signedInAt(w, ann, { whose: "team" });
      const given = { givenByPerson: false, place: { site: SITE, whose: "own" } } as const;
      const { document: page } = w.capture(ann, "a page", direct(ann), "declined", undefined, given);
      const none = { givenByPerson: false, place: null } as const;
      const { document: part } = w.capture(ann, "a part", publicly(ann), "declined", undefined, none);
      const teams = { member: actor("ann"), place: { site: "Records.Example.gov", whose: "team" } } as const;
      const held = () => rowsOf(state).filter((row) => row.includes(part) && row.includes(`"site"`));
      const { length: before } = held();
      w.inTx((tx) => {
        for (let n = 0; n < 2; n++) {
          keepDocumentPlace(w.fetching, tx, page, teams);
          keepDocumentPlace(w.fetching, tx, part, { document: page });
        }
        assert.throws(
          () => keepDocumentPlace(w.fetching, tx, page, { ...teams, place: { site: "no host", whose: "own" } }),
          TypeError,
        );
      });
      assert.equal(held().length - before, 2);
      w.inTx((tx) => forgetDocument(w.fetching, tx, part));
      assert.deepEqual(
        (await logins(w, ann)).map(({ site }) => site),
        [other],
      );
      await atWake(w);
      assert.deepEqual(
        [...w.team.members.values()].map(({ places }) => [...places.keys()]),
        [[`own ${other}`], [`own ${SITE}`]],
      );
    },

  // canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
  "the browser of a member who has left is destroyed, and one who comes back is given another": async (state) => {
    const { w, ann, bo } = await begun(state);
    const signIn = await signedInAt(w, ann);
    await signedInAt(w, bo);
    const owner = value(browserOwner(w.fetching, ann));
    assert.equal(value(browserOwner(w.fetching, ann)), owner, "it is drawn once");
    assert.ok(!owner.includes("ann"));
    assert.equal(await armAttestations(w.fetching), null);
    w.here.gone.add("ann");
    await atWake(w);
    assert.equal(w.team.members.has(owner), false);
    assert.equal(w.team.members.size, 1);
    w.here.gone.delete("ann");
    await refused(w, ann, named(PAGE, signIn), "not_remembered");
    const next = value(browserOwner(w.fetching, ann));
    assert.notEqual(next, owner);
    // Whoever sees a member leave may say so in the same commit.
    await signedInAt(w, ann);
    w.inTx((tx) => forgetMemberSignIns(w.fetching, tx, actor("ann")));
    assert.notEqual(value(browserOwner(w.fetching, ann)), next);
    await atWake(w);
    assert.equal(w.team.members.size, 1);
    w.inTx((tx) => forgetMemberSignIns(w.fetching, tx, actor("adm")));
    assert.equal(await armAttestations(w.fetching), null);
  },

  "an order signed in is judged inside a transaction, and what is remembered outlives a restart": async (state) => {
    const { w, ann } = await begun(state);
    const signIn = await signedInAt(w, ann);
    w.inTx(() => value(judgeOrder(w.fetching, ann, named(PAGE, signIn))));
    const again = await world(state, { kept: w.team, startedAt: START + DAY });
    again.net.on(PAGE, behind("cookie", KNOWN_BY.page));
    await served(again, await again.as("ann"), named(PAGE, signIn));
    assert.equal(headerIn(again.net.sent.at(-1)?.headers ?? [], "user-agent"), BROWSERS.ann);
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
      const got = await get(w, ann, named(PAGE, signIn));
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

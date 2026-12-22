// The logins members give for a source: kept sealed and shown to no one, used only for their host, by whoever may, and
// what a fetch made signed in tells and does not tell.
import assert from "node:assert/strict";
import { beginCapture, settleFetch } from "@civicsmith/found-html-capture";
import { deactivateMember } from "@civicsmith/kernel-authority";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attemptsAfter,
  fetchAddress,
  fetchPart,
  judgeOrder,
  keepBrowser,
  type LoginGiven,
  type Order,
  type OrderCode,
  reachabilityOf,
  type SourceLogin,
  type SourceLoginId,
  sourceLogins,
  supplySourceLogin,
  withdrawSourceLogin,
} from "../../contract.ts";
import { headerIn, type Page } from "./internet.ts";
import {
  actor,
  at,
  bounds,
  named,
  PAGE,
  refusedWith,
  START,
  stand,
  under,
  value,
  type World,
  web,
  world,
} from "./support.ts";

const HOST = "records.example.gov";
const STYLE = "https://www.records.example.gov/style.css";
const PASSWORD = "pass: wörd 🗝";
const BASIC = `Basic ${btoa(String.fromCharCode(...new TextEncoder().encode(`ann@example.org:${PASSWORD}`)))}`;

const given = (w: Partial<LoginGiven> = {}): LoginGiven => ({
  host: HOST,
  whose: "own",
  login: { kind: "password", name: "ann@example.org", password: PASSWORD },
  charge: null,
  ...w,
});

const signedIn = (login: SourceLogin, order: Order = named(), chargeShown: string | null = null): Order => ({
  ...order,
  signIn: { login: login.id, chargeShown },
});

/** The page behind a sign-in, which only the login given opens. */
const behind =
  (header: string, secret: string, page: Page = { body: "minutes" }) =>
  ({ headers }: { readonly headers: Parameters<typeof headerIn>[0] }): Page =>
    headerIn(headers, header) === secret ? page : { status: 401, headers: { "www-authenticate": 'Basic realm="x"' } };

/** Members signed in for real, since a login opens only in a session of its own member's. */
async function begun(state: DurableObjectState) {
  const w = await world(state);
  const { fay, ann, bo } = await w.members("ann", "bo");
  w.net.on(PAGE, behind("authorization", BASIC));
  return { w, fay: await w.as(fay), ann: await w.as(ann), bo: await w.as(bo), session: ann };
}

const fetched = (w: World, ctx: CallContext, order: Order) => fetchAddress(w.fetching, ctx, order, bounds());

async function refusedOrder(w: World, ctx: CallContext, order: Order, code: OrderCode, next: readonly string[]) {
  const asked = w.net.sent.length;
  if (code !== "login_unreadable") refusedWith(judgeOrder(w.fetching, ctx, order), code);
  refusedWith(await fetched(w, ctx, order), code, { tried: [], next: next.map((step) => ({ step })) });
  assert.equal(w.net.sent.length, asked, "nothing was sent");
}

const SIGN_IN = ["sign_in", "own_browser", "upload"];

export const Cases = casesObject({
  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  "a login given for a host opens it for its member, and no answer or row holds any part of it": async (state) => {
    const { w, ann } = await begun(state);
    refusedWith(await fetched(w, ann, named()), "source_refused", {
      reason: "login",
      takesLogin: true,
      signedIn: false,
    });
    const login = await w.done(ann, supplySourceLogin, given({ host: "Records.Example.gov." }));
    assert.deepEqual(
      { ...login, id: "" },
      {
        id: "",
        host: HOST,
        whose: "own",
        kind: "password",
        charge: null,
        givenBy: "ann",
        given: at(START),
        withdrawn: null,
      },
    );
    w.net.on(PAGE, (sent) =>
      behind("authorization", BASIC, {
        headers: { "x-echo": BASIC, "x-plain": PASSWORD, "content-location": "/x?key=1", "x-other": "1" },
        body: "minutes",
      })(sent),
    );
    const answer = value(await fetched(w, ann, signedIn(login)));
    assert.ok(answer.answer === "served");
    assert.equal(answer.made.signedInAs, "member");
    assert.deepEqual(answer.observed.headers, [{ name: "x-other", value: "1" }]);
    assert.deepEqual(answer.observed.sent, [{ name: "accept", value: "*/*" }]);
    for (const shown of [answer, login, value(await w.ask(ann, sourceLogins, {})), attemptsAfter(w.fetching, null, 9)])
      for (const secret of [PASSWORD, BASIC.slice(6), "ann@example.org"])
        assert.ok(!JSON.stringify(shown).includes(secret));
    const rows = [
      ...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '_cf%'"),
    ]
      .flatMap(({ name }) => [...state.storage.sql.exec(`SELECT * FROM "${String(name)}"`)])
      .map((row) => JSON.stringify(row));
    assert.ok(rows.some((row) => row.includes(HOST)));
    assert.ok(rows.every((row) => !row.includes("ann@example.org") && !row.includes("wörd")));
  },

  "neither the validators nor the media type of a signed-in answer hold a part of the login, nor does any header its name":
    async (state) => {
      const { w, ann } = await begun(state);
      const login = await w.done(
        ann,
        supplySourceLogin,
        given({ login: { kind: "password", name: "ann@example.org", password: "p4ss/1" } }),
      );
      w.net.on(PAGE, {
        headers: {
          etag: '"p4ss/1"',
          "last-modified": "p4ss%2F1",
          "content-type": "text/p4ss/1",
          "x-user": "Ann@example.org",
          "x-next": "u=ann%40example.org",
          "x-other": "joann@example.organization",
        },
        body: "minutes",
      });
      const answer = value(await fetched(w, ann, signedIn(login)));
      assert.ok(answer.answer === "served");
      assert.deepEqual(answer.validators, { etag: null, lastModified: null });
      assert.equal(answer.observed.mediaType, null);
      assert.deepEqual(answer.observed.headers, [{ name: "x-other", value: "joann@example.organization" }]);
    },

  "a key is presented in the header its source reads it from": async (state) => {
    const { w, ann } = await begun(state);
    w.net.on(PAGE, behind("x-api-key", "k-1"));
    const login = await w.done(
      ann,
      supplySourceLogin,
      given({ whose: "team", login: { kind: "key", header: "X-Api-Key", key: "k-1" } }),
    );
    assert.deepEqual([login.kind, login.whose], ["key", "team"]);
    assert.equal(value(await fetched(w, ann, signedIn(login))).made.signedInAs, "team");
  },

  "what is no login, or names a header that tells of a browser, is refused, and nothing is kept": async (state) => {
    const { w, ann } = await begun(state);
    const key = (header: string, secret = "k") => ({ kind: "key", header, key: secret }) as const;
    const password = (name: string, secret: string) => ({ kind: "password", name, password: secret }) as const;
    for (const [args, code] of [
      [given({ host: "records.example.gov/x" }), "host_malformed"],
      [given({ host: "10.0.0.1" }), "host_malformed"],
      [given({ host: "team.example.org" }), "own_host"],
      [given({ login: password("", "x") }), "login_malformed"],
      [given({ login: password("ann", "") }), "login_malformed"],
      [given({ login: password("a:b", "x") }), "login_malformed"],
      [given({ login: password("ann", "a\nb") }), "login_malformed"],
      [given({ login: password("ann", "x".repeat(20_000)) }), "login_malformed"],
      [given({ charge: "x".repeat(2001) }), "login_malformed"],
      [given({ login: key("cookie") }), "login_malformed"],
      [given({ login: key("User-Agent") }), "login_malformed"],
      [given({ login: key("host") }), "login_malformed"],
      [given({ login: key("x api") }), "login_malformed"],
      [given({ login: key("x-api-key", "a\r\nb: c") }), "login_malformed"],
      [given({ login: key("x-api-key", " ") }), "login_malformed"],
    ] as const)
      refusedWith(await w.ask(ann, supplySourceLogin, args), code);
    assert.deepEqual(value(await w.ask(ann, sourceLogins, {})), []);
  },

  "with no key to seal under, no login is kept": async (state) => {
    const w = await world(state, { sealKey: null });
    const { ann } = await w.members("ann");
    refusedWith(await w.ask(await w.as(ann), supplySourceLogin, given()), "logins_unready");
  },

  "a member sees their own logins and the team's, and no one is told of another's": async (state) => {
    const { w, fay, ann, bo } = await begun(state);
    const own = await w.done(ann, supplySourceLogin, given());
    const team = await w.done(bo, supplySourceLogin, given({ whose: "team", charge: "$3 a page" }));
    const seen = async (ctx: CallContext) => value(await w.ask(ctx, sourceLogins, {})).map(({ id }) => id);
    assert.deepEqual(await seen(ann), [own.id, team.id]);
    // The founder administers, and is told no more.
    for (const ctx of [bo, fay]) assert.deepEqual(await seen(ctx), [team.id]);
    for (const ctx of [bo, fay]) refusedWith(await w.ask(ctx, withdrawSourceLogin, { login: own.id }), "login_absent");
    await refusedOrder(w, bo, signedIn(own), "login_absent", SIGN_IN);
  },

  // canon:n87k5b — Four capabilities: contribute, publish, create projects, administer
  "only a member who contributes gives a login, or sees, uses or withdraws one of the team's": async (state) => {
    const { w, ann } = await begun(state);
    const team = await w.done(ann, supplySourceLogin, given({ whose: "team" }));
    const idle = await w.as("ann");
    w.here.idle.add("ann");
    refusedWith(await w.ask(idle, supplySourceLogin, given()), "capability_missing");
    assert.deepEqual(value(await w.ask(idle, sourceLogins, {})), []);
    refusedWith(await w.ask(idle, withdrawSourceLogin, { login: team.id }), "login_absent");
    await refusedOrder(w, idle, signedIn(team), "login_absent", SIGN_IN);
    w.here.gone.add("ann");
    refusedWith(await w.ask(idle, sourceLogins, {}), "not_a_session");
    refusedWith(await w.ask(idle, supplySourceLogin, given()), "not_a_session");
    refusedWith(await w.ask(idle, withdrawSourceLogin, { login: team.id }), "not_a_session");
  },

  "a login withdrawn is destroyed and its entry kept, and so is one whose member was deactivated": async (state) => {
    const { w, fay, ann, bo } = await begun(state);
    const own = await w.done(ann, supplySourceLogin, given());
    const team = await w.done(ann, supplySourceLogin, given({ whose: "team" }));
    w.clock.advance(1000);
    const gone = await w.done(bo, withdrawSourceLogin, { login: team.id });
    assert.deepEqual(gone, { ...team, withdrawn: at(START + 1000) });
    w.clock.advance(1000);
    assert.deepEqual(await w.done(ann, withdrawSourceLogin, { login: team.id }), gone, "answered as it stands");
    await refusedOrder(w, ann, signedIn(team), "login_absent", SIGN_IN);
    assert.deepEqual(value(await w.ask(ann, sourceLogins, {})), [own, gone]);
    refusedWith(await w.ask(ann, withdrawSourceLogin, { login: "none" as SourceLoginId }), "login_absent");
    value(await w.ask(fay, deactivateMember, { member: actor("ann"), reason: null }));
    // One who has come back finds it gone when it is opened, and one who has not may have nothing fetched for them.
    refusedWith(await fetched(w, ann, signedIn(own)), "login_absent");
    w.here.gone.add("ann");
    assert.equal(judgeOrder(w.fetching, ann, signedIn(own)).ok, false);
  },

  // canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
  "a login for another host, and one whose charge the member was not shown, are refused": async (state) => {
    const { w, ann } = await begun(state);
    const login = await w.done(ann, supplySourceLogin, given({ charge: "$3 a page" }));
    for (const address of ["https://www.records.example.gov/x", "https://example.gov/x"])
      await refusedOrder(w, ann, signedIn(login, named(address), "$3 a page"), "login_other_host", SIGN_IN);
    for (const shown of [null, "$2 a page"])
      await refusedOrder(w, ann, signedIn(login, named(), shown), "charge_unshown", SIGN_IN);
    value(await fetched(w, ann, signedIn(login, named(), "$3 a page")));
  },

  "a fetch is signed in under no act or under a request of that member's own, and never unattended": async (state) => {
    const { w, ann } = await begun(state);
    const login = await w.done(ann, supplySourceLogin, given());
    for (const kind of ["request", "sweep", "follow", "run"] as const) stand(w, kind, "ACT-1", "ann");
    stand(w, "request", "ACT-2", "bo");
    for (const kind of ["sweep", "follow", "run"] as const)
      await refusedOrder(w, ann, signedIn(login, under(kind, "ACT-1")), "fetch_not_callers", []);
    await refusedOrder(w, ann, signedIn(login, under("request", "ACT-2")), "fetch_not_callers", []);
    await refusedOrder(w, await w.as("scheduler"), signedIn(login, under("request", "ACT-1")), "fetch_not_callers", []);
    const answer = value(await fetched(w, ann, signedIn(login, under("request", "ACT-1"))));
    assert.equal(answer.made.signedInAs, "member");
  },

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  "the assistant signs in under its own run, with the login its member directed it to use, and never where it is charged":
    async (state) => {
      const { w, ann, session } = await begun(state);
      const login = await w.done(ann, supplySourceLogin, given());
      const team = await w.done(ann, supplySourceLogin, given({ whose: "team" }));
      const charged = await w.done(ann, supplySourceLogin, given({ charge: "$3 a page" }));
      const { run, ctx } = await w.assistantFor(session);
      const order = under("run", run);
      const directed = new Set<SourceLoginId>();
      stand(w, "run", run, "ann", "https://", { directsLogin: (asked) => directed.has(asked) });
      await refusedOrder(w, ctx, signedIn(login, order), "login_not_directed", SIGN_IN);
      directed.add(login.id).add(team.id).add(charged.id);
      const answer = value(await fetched(w, ctx, signedIn(login, order)));
      assert.deepEqual([answer.made.signedInAs, String(answer.made.onBehalfOf)], ["member", "ann"]);
      assert.ok(!JSON.stringify(answer).includes("wörd"));
      assert.equal(value(await fetched(w, ctx, signedIn(team, order))).made.signedInAs, "team");
      await refusedOrder(w, ctx, signedIn(charged, order, "$3 a page"), "charge_members_act", SIGN_IN);
      // Another member's own login is not told apart from none.
      stand(w, "run", run, "bo", "https://", { directsLogin: () => true });
      await refusedOrder(w, ctx, signedIn(login, order), "browser_unread", []);
      keepBrowser(w.fetching, await w.as("bo"));
      await refusedOrder(w, ctx, signedIn(login, order), "login_absent", SIGN_IN);
      w.here.idle.add("bo");
      await refusedOrder(w, ctx, signedIn(team, order), "login_absent", SIGN_IN);
    },

  "a login goes to its own host and to no other a redirect leads to, whose address is then told without its query":
    async (state) => {
      const { w, ann } = await begun(state);
      const login = await w.done(ann, supplySourceLogin, given());
      const led = "https://files.example.org/x?session=key-1";
      w.net.on(PAGE, { status: 302, headers: { location: led } });
      w.net.on(led, { body: "minutes" });
      const { observed, made } = value(await fetched(w, ann, signedIn(login)));
      assert.equal(headerIn(w.net.sent.at(-1)?.headers ?? [], "authorization"), undefined);
      assert.deepEqual(observed.redirects, [{ from: PAGE, to: "https://files.example.org/x", status: 302 }]);
      assert.deepEqual(
        [observed.servedFrom, made.retrievedFrom, made.signedInAs],
        ["https://files.example.org/x", "https://files.example.org/x", "member"],
      );
      w.net.on(PAGE, { status: 302, headers: { location: "https://team.example.org/x?session=key-1" } });
      refusedWith(await fetched(w, ann, signedIn(login)), "redirect_refused", { target: "https://team.example.org/x" });
    },

  "a login its source refuses is told so, and no other is tried": async (state) => {
    const { w, ann } = await begun(state);
    const login = await w.done(
      ann,
      supplySourceLogin,
      given({ login: { kind: "password", name: "ann", password: "old" } }),
    );
    await w.done(ann, supplySourceLogin, given());
    refusedWith(await fetchAddress(w.fetching, ann, signedIn(login), bounds({ routes: "any" })), "source_refused", {
      reason: "login",
      signedIn: true,
      takesLogin: true,
    });
    assert.equal(w.net.sent.length, 1);
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a fetch made signed in is told to no one else, by the attempts or by how reachable the address is": async (
    state,
  ) => {
    const { w, ann } = await begun(state);
    const login = await w.done(ann, supplySourceLogin, given());
    await fetched(w, ann, named());
    const before = reachabilityOf(w.fetching, web(PAGE));
    value(await fetched(w, ann, signedIn(login)));
    w.net.on(PAGE, { status: 500 });
    await fetched(w, ann, signedIn(login));
    assert.deepEqual(reachabilityOf(w.fetching, web(PAGE)), before);
    assert.equal(attemptsAfter(w.fetching, null, 10).attempts.length, 1);
  },

  "a page's login goes only with a part on its own host": async (state) => {
    const { w, ann } = await begun(state);
    const login = await w.done(ann, supplySourceLogin, given());
    const page = value(await fetched(w, ann, signedIn(login)));
    assert.ok(page.answer === "served");
    w.net.on(/css/, { body: "body{}" });
    const html = '<link rel="stylesheet" href="/a.css"><link rel="stylesheet" href="https://fonts.example.org/b.css">';
    const made = beginCapture({ html, base: PAGE });
    if (!made.ok) assert.fail(made.code);
    const parts: (string | null)[] = [];
    for (let n = 0; n < 2; n++) {
      const part = value(
        await fetchPart(w.fetching, ann, signedIn(login), page.visit, made.plan, { mostBytes: 99, answerWithinMs: 9 }),
      );
      parts.push(part.made.signedInAs);
      settleFetch(made.plan, { outcome: "failed", fetchedAt: part.observed.at });
    }
    assert.deepEqual(parts, ["member", null]);
    assert.deepEqual(
      w.net.sent.slice(-2).map(({ headers }) => headerIn(headers, "authorization")),
      [BASIC, undefined],
    );
  },

  "a hop made before the login was first sent is told without its query as every other is": async (state) => {
    const { w, ann } = await begun(state);
    const login = await w.done(ann, supplySourceLogin, given());
    const page = value(await fetched(w, ann, signedIn(login)));
    assert.ok(page.answer === "served");
    const part = "https://files.example.org/a.css";
    w.net.on(part, { status: 302, headers: { location: `https://${HOST}/a.css?session=KEY` } });
    w.net.on(`https://${HOST}/a.css?session=KEY`, { body: "body{}" });
    const made = beginCapture({ html: `<link rel="stylesheet" href="${part}">`, base: PAGE });
    if (!made.ok) assert.fail(made.code);
    const got = value(
      await fetchPart(w.fetching, ann, signedIn(login), page.visit, made.plan, { mostBytes: 99, answerWithinMs: 9 }),
    );
    assert.equal(got.made.signedInAs, "member");
    assert.deepEqual(got.observed.redirects, [{ from: part, to: `https://${HOST}/a.css`, status: 302 }]);
    assert.equal(got.observed.servedFrom, `https://${HOST}/a.css`);
  },

  "an order signed in is judged inside a transaction, though another member's login waits to be destroyed": async (
    state,
  ) => {
    const { w, fay, ann, bo } = await begun(state);
    const own = await w.done(ann, supplySourceLogin, given());
    await w.done(bo, supplySourceLogin, given());
    value(await w.ask(fay, deactivateMember, { member: actor("bo"), reason: null }));
    w.inTx(() => value(judgeOrder(w.fetching, ann, signedIn(own))));
    w.inTx(() => refusedWith(judgeOrder(w.fetching, ann, signedIn(own, named(STYLE))), "login_other_host"));
    value(await w.ask(ann, withdrawSourceLogin, { login: own.id }));
    w.inTx(() => refusedWith(judgeOrder(w.fetching, ann, signedIn(own)), "login_absent"));
  },

  "a login that opens under no key set is unreadable, and nothing is sent": async (state) => {
    const { w, ann, session } = await begun(state);
    const login = await w.done(ann, supplySourceLogin, given());
    const again = await world(state, { sealKey: "another seal key of these cases, long enough" });
    await refusedOrder(again, await again.as(session), signedIn(login), "login_unreadable", SIGN_IN);
  },
});

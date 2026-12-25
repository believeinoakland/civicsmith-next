// A fetch in a member's own browser: begun by their act alone once they were shown what it costs them, and handed over
// once, by them.
import assert from "node:assert/strict";
import { fetchAddress, type PublicAddress } from "@civicsmith/intake-fetch";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginOwnBrowserFetch,
  cutHandOvers,
  type HandOver,
  type HandOverTicket,
  judgeOwnBrowserAddress,
  OWN_BROWSER_COSTS,
  type OwnBrowserCost,
  takeHandOver,
} from "../../contract.ts";
import { at, bounds, HOUR, PAGE, refusedWith, START, stand, under, value, type World, web, world } from "./support.ts";

const begin = async (w: World, who: "ann" | "bo" = "ann", address: unknown = PAGE, costsShown = OWN_BROWSER_COSTS) =>
  w.ask(await w.as(who), beginOwnBrowserFetch, { address: address as PublicAddress, costsShown });

const ticketOf = async (w: World): Promise<HandOverTicket> => value(await begin(w)).written.ticket;

const take = async (
  w: World,
  ticket: unknown,
  who: "ann" | "bo" | "run" | "scheduler" = "ann",
  ...copy: readonly [HandOver["copy"]?]
) => {
  const ctx = await w.as(who);
  return w.inTx((tx) => takeHandOver(w.signIns, tx, ctx, ticket, "saved_file", "member", ...copy));
};

const judged = async (w: World, address: unknown, who: "ann" | "bo" = "ann") =>
  w.ask(await w.as(who), judgeOwnBrowserAddress, { address: address as string });

/** The rows held in the table of that name. */
const held = (state: DurableObjectState, table: string) =>
  [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE ?", `%${table}`)].flatMap(({ name }) => [
    ...state.storage.sql.exec(`SELECT * FROM "${String(name)}"`),
  ]);

export const Cases = casesObject({
  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  "a member begins one fetch and hands it over once, stating what the record is to say": async (state) => {
    const w = await world(state);
    const begun = value(await begin(w)).written;
    const { ticket, ...said } = begun;
    assert.deepEqual(said, { address: PAGE, unprotected: false, until: at(START + HOUR) });
    w.clock.advance(HOUR - 1);
    assert.deepEqual(value(await take(w, ticket)), {
      address: PAGE,
      member: "ann",
      began: at(START),
      means: "saved_file",
      signedInAs: "member",
      unprotected: false,
      copy: null,
    });
    refusedWith(await take(w, ticket), "hand_over_absent");
    assert.deepEqual(w.net.sent, [], "Civicsmith asks the source nothing");
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  "one over http is said to be unprotected from its judging to its hand-over, which states the copy as the browser did":
    async (state) => {
      const w = await world(state);
      const address = "http://old.example.gov/minutes.pdf";
      assert.deepEqual(value(await judged(w, "HTTP://old.example.gov/minutes.pdf#p2")), { address, unprotected: true });
      const { ticket, unprotected } = value(await begin(w, "ann", address)).written;
      assert.equal(unprotected, true);
      const copy: HandOver["copy"] = { copy: "as_shown", takenAt: at(START - 1), left: [{ what: "media", count: 1 }] };
      const taken = value(await take(w, ticket, "ann", copy));
      assert.deepEqual([taken.address, taken.unprotected, taken.copy], [address, true, copy]);
      assert.deepEqual(w.net.sent, [], "https is not tried in its place");
    },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "an address is judged as the fetch would take it, by every member's session, and nothing is begun or kept": async (
    state,
  ) => {
    const w = await world(state);
    w.here.idle.add("bo");
    for (const who of ["ann", "bo"] as const)
      assert.deepEqual(value(await judged(w, PAGE, who)), { address: PAGE, unprotected: false });
    for (const [address, code] of [
      ["ftp://records.example.gov/x", "address_not_https"],
      ["https://10.0.0.1/x", "address_not_public"],
      [7, "address_malformed"],
      ["https://team.example.org/x", "own_host"],
    ] as const) {
      refusedWith(await judged(w, address), code);
      refusedWith(await begin(w, "ann", address), code);
    }
    assert.deepEqual(held(state, "hand_over"), []);
    stand(w, "sweep", "SWP-1", "ann");
    const order = under("sweep", "SWP-1");
    refusedWith(await fetchAddress(w.fetching, await w.as("scheduler"), order, bounds()), "browser_unread");
  },

  "a ticket is taken by the member who began it, within the hour, and by no one else": async (state) => {
    const w = await world(state);
    const ticket = await ticketOf(w);
    for (const who of ["bo", "run", "scheduler"] as const) refusedWith(await take(w, ticket, who), "hand_over_absent");
    for (const other of ["hand-over-0", null, 7, { ticket }]) refusedWith(await take(w, other), "hand_over_absent");
    w.clock.advance(HOUR);
    refusedWith(await take(w, ticket), "hand_over_absent");
  },

  "a ticket is spent only if the commit it was taken in lands, and is kept only as its digest": async (state) => {
    const w = await world(state);
    const ticket = await ticketOf(w);
    const ctx = await w.as("ann");
    assert.throws(() =>
      w.inTx((tx) => {
        value(takeHandOver(w.signIns, tx, ctx, ticket, "page", null));
        throw new Error("the upload could not begin");
      }),
    );
    const rows = held(state, "hand_over");
    assert.equal(rows.length, 1);
    assert.ok(!JSON.stringify(rows).includes(ticket));
    value(await take(w, ticket));
  },

  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  "it is not begun until every cost was shown": async (state) => {
    const w = await world(state);
    for (const cost of OWN_BROWSER_COSTS)
      refusedWith(
        await begin(
          w,
          "ann",
          PAGE,
          OWN_BROWSER_COSTS.filter((shown) => shown !== cost),
        ),
        "costs_unshown",
      );
  },

  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  "it is begun in a member's own session alone": async (state) => {
    const w = await world(state);
    const args = { address: PAGE as PublicAddress, costsShown: OWN_BROWSER_COSTS as readonly OwnBrowserCost[] };
    refusedWith(await w.ask(await w.as("run"), beginOwnBrowserFetch, args), "assistant_fenced");
    for (const who of ["scheduler", "operator"] as const)
      refusedWith(await w.ask(await w.as(who), beginOwnBrowserFetch, args), "class_refused");
    w.here.gone.add("ann");
    refusedWith(await begin(w), "not_a_session");
  },

  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  "beginning one keeps the member's browser for when they are away": async (state) => {
    const w = await world(state);
    stand(w, "sweep", "SWP-1", "ann");
    w.net.on(PAGE, { body: "x" });
    const fetched = async () => fetchAddress(w.fetching, await w.as("scheduler"), under("sweep", "SWP-1"), bounds());
    refusedWith(await fetched(), "browser_unread");
    await begin(w);
    value(await fetched());
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address cut back ends every hand-over of it still open, however it is spelled, and no other's": async (state) => {
    const w = await world(state);
    const paid = "https://paid.example.org/results?name=jane+doe&b=1";
    const near = "https://paid.example.org/results?b=1&name=jane+doe2";
    const shorter = web("https://paid.example.org/results");
    const open = [
      paid,
      paid.replace("https:", "http:"),
      "https://paid.example.org/results?b=1&name=jane+doe",
      `https://web.archive.org/web/20260101000000/${paid.replace("paid.example.org", "PAID.example.org")}`,
    ];
    for (const address of [...open, near]) value(await begin(w, "ann", address));
    // Of the two schemes of one address, neither is shorter.
    w.inTx((tx) => cutHandOvers(w.signIns, tx, web(paid), web(paid.replace("https:", "http:"))));
    assert.equal(held(state, "hand_over").length, 5);
    w.inTx((tx) => cutHandOvers(w.signIns, tx, web("http://paid.example.org/results?b=1&name=jane+doe"), shorter));
    assert.deepEqual(
      held(state, "hand_over").map(({ address }) => address),
      [near],
    );
  },
});

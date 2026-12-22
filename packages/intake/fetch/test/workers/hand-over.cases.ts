// A fetch in a member's own browser: begun by their act alone once they were shown what it costs them, and handed over
// once, by them.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  beginOwnBrowserFetch,
  fetchAddress,
  type HandOverTicket,
  OWN_BROWSER_COSTS,
  type OwnBrowserCost,
  type PublicAddress,
  takeHandOver,
} from "../../contract.ts";
import { at, bounds, HOUR, PAGE, refusedWith, START, stand, under, value, type World, world } from "./support.ts";

const begin = async (w: World, who: "ann" | "bo" = "ann", address: unknown = PAGE, costsShown = OWN_BROWSER_COSTS) =>
  w.ask(await w.as(who), beginOwnBrowserFetch, { address: address as PublicAddress, costsShown });

const ticketOf = async (w: World): Promise<HandOverTicket> => value(await begin(w)).written.ticket;

const take = async (w: World, ticket: unknown, who: "ann" | "bo" | "run" | "scheduler" = "ann") => {
  const ctx = await w.as(who);
  return w.inTx((tx) => takeHandOver(w.fetching, tx, ctx, ticket, "saved_file", "member"));
};

export const Cases = casesObject({
  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  "a member begins one fetch and hands it over once, stating what the record is to say": async (state) => {
    const w = await world(state);
    const begun = value(await begin(w)).written;
    assert.deepEqual([begun.address, begun.until], [PAGE, at(START + HOUR)]);
    w.clock.advance(HOUR - 1);
    assert.deepEqual(value(await take(w, begun.ticket)), {
      address: PAGE,
      member: "ann",
      began: at(START),
      means: "saved_file",
      signedInAs: "member",
    });
    refusedWith(await take(w, begun.ticket), "hand_over_absent");
    assert.deepEqual(w.net.sent, [], "Civicsmith asks the source nothing");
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
        value(takeHandOver(w.fetching, tx, ctx, ticket, "page", null));
        throw new Error("the upload could not begin");
      }),
    );
    const tables = [...state.storage.sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%hand_over'")];
    const rows = tables.flatMap(({ name }) => [...state.storage.sql.exec(`SELECT * FROM "${String(name)}"`)]);
    assert.equal(rows.length, 1);
    assert.ok(!JSON.stringify(rows).includes(ticket));
    value(await take(w, ticket));
  },

  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  "it is not begun until every cost was shown, nor for an address no fetch goes to": async (state) => {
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
    refusedWith(await begin(w, "ann", "http://records.example.gov/x"), "address_not_https");
    refusedWith(await begin(w, "ann", "https://10.0.0.1/x"), "address_not_public");
    refusedWith(await begin(w, "ann", 7), "address_malformed");
    refusedWith(await begin(w, "ann", "https://team.example.org/x"), "own_host");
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
});

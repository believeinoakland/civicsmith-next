// Removing what may not be held of an action, across the packages that keep it; and one letter's course through all four.
import assert from "node:assert/strict";
import { ACTION_PACKAGE, actionsExpungedUnderHold, correspondence } from "@civicsmith/slice-action";
import { ACTION_KEEPING_PACKAGE } from "@civicsmith/slice-action-keeping";
import { holdCheck, placeHold } from "@civicsmith/slice-litigation-holds";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id, type Who } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  ACTION_DATES_PACKAGE,
  acceptForAction,
  actionHistory,
  clocks,
  datesExpungedUnderHold,
  expungeFromAction,
  openActionProposals,
  proposeForAction,
  readAction,
  recordReceived,
  setActionProposalAside,
  settleClock,
} from "../../contract.ts";
import {
  actionsOf,
  clock,
  datesOf,
  day,
  holdsOf,
  opened,
  replyTo,
  sent,
  shown,
  stated,
  takenBack,
  words,
  world,
} from "./world.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const CONFIDENTIAL = { ground: "confidential" } as const;
const REASON = "It names a child.";
const FAMILY = [ACTION_DATES_PACKAGE, ACTION_PACKAGE, ACTION_KEEPING_PACKAGE];

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "words of an action go by one act wherever they show, and what happened stays": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const secret = words("The Child of Pier Street");
    const [one, two] = [await opened(w, office, { name: secret }), await opened(w, office, { name: secret })];
    const { entry } = await sent(w, one, "2026-12-21", { held: { account: secret } });
    const because = { basis: "window", date: day("2027-01-04") };
    const date = await stated(w, one, { says: secret, basis: because });
    await w.done("ann", settleClock, { clock: date.clock, as: { waived: true }, why: secret });
    const proposal = {
      ...{ action: one, propose: "clock", entry: null, says: secret.words, basis: because, owedBy: "us", law: null },
    } as const;
    const held = (await w.done("bo", proposeForAction, { request: null, proposal: proposal as never })).proposal;
    const acts = async (action: string) =>
      (await w.done("ann", actionHistory, { action, after: null, limit: 50 })).items;
    const wrote = (await acts(one)).filter((each) => each.wrote?.words === secret.words).map(({ act }) => ({ act }));
    const what = [...wrote, { entry }, { proposal: String(held) }];
    const name = async (action: string) => ({ act: (await shown(w, action)).name.act });
    const all = { what: [...what, await name(one), await name(two)], ground: UNLAWFUL, reason: REASON };

    const refused = (more: object, who = "ann") => w.refused(who, expungeFromAction, { ...all, ...more });
    assert.equal(await refused({ reason: " " }), "text_malformed");
    assert.equal(await refused({ reason: "https://example.org/child is hers" }), "text_malformed");
    assert.equal(await refused({ ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    const demand = { ground: "lawful_demand", demandKind: "a wish", demand: "Theirs" };
    assert.equal(await refused({ ground: demand }), "demand_kind_unlisted");
    assert.equal(await refused({ what: [...what, { act: "action-dates.none" }] }), "nothing_there");
    assert.equal(await refused({}, "cy"), "nothing_there");
    // A hold on the second of two actions leaves the first as it was, too.
    w.here.hold = two;
    assert.equal(await refused({ ground: CONFIDENTIAL }), "hold_in_place");
    w.here.hold = null;
    assert.equal(await refused({ ground: CONFIDENTIAL }), "hold_unknown");
    assert.ok(w.keeps(ACTION_DATES_PACKAGE, secret.words).length > 0);

    w.here.hold = one;
    const missing = await w.ask("ann", expungeFromAction, all, { password: null });
    assert.equal(missing.ok, false);
    await w.done("ann", expungeFromAction, all);
    for (const of of FAMILY) assert.deepEqual(w.keeps(of, secret.words), []);
    const { items } = await w.done("ann", correspondence, { action: one, after: null, limit: 9 } as never);
    assert.equal((items as readonly unknown[]).length, 1);
    const [left] = (
      await w.done("ann", clocks, {
        ...{ project: null, action: one, owedBy: null },
        stands: null,
        after: null,
        limit: 9,
      })
    ).items;
    assert.deepEqual([left?.says.words, left?.why?.words, left?.stands], [null, null, "waived"]);
    assert.deepEqual(await w.done("ann", openActionProposals, { request: null, after: null, limit: 9 }), []);
    // Both packages lost words in it, and it is told once, by the one beneath.
    const beneath = actionsExpungedUnderHold(actionsOf(w), null, 9);
    assert.deepEqual(
      [beneath.removed.length, datesExpungedUnderHold(datesOf(w), null, 9)],
      [1, { removed: [], next: null }],
    );
    // Done again, as after a stop, it passes over what is gone.
    const told = (await acts(one)).length;
    await w.done("ann", expungeFromAction, all);
    assert.equal((await acts(one)).length, told);

    // Of a date's words alone, it is told here; and why it was done can't be removed by another.
    const [again] = [await stated(w, one, { says: secret })];
    const only = (await acts(one)).find((each) => each.on === again.clock) ?? assert.fail();
    await w.done("bo", expungeFromAction, { what: [{ act: only.act }], ground: UNLAWFUL, reason: REASON });
    const { removed, next } = datesExpungedUnderHold(datesOf(w), null, 9);
    assert.deepEqual(
      removed.map(({ over, ground, by, hold }) => [over, ground, by, hold]),
      [[one, "unlawful_to_hold", "bo", "in_place"]],
    );
    assert.deepEqual(datesExpungedUnderHold(datesOf(w), next, 9), { removed: [], next });
    const why = (await acts(one)).find((each) => each.did === "expunged" && each.on === again.clock) ?? assert.fail();
    assert.equal(why.wrote?.words, REASON);

    // Of words that were proposed first no copy is left with the proposal, though only the date's act is named; nor where
    // it had been set aside before, and is still told of with its words.
    const later = { ...proposal, basis: { basis: "window", date: day("2027-02-01") } } as never;
    const sentIn = (await w.done("bo", proposeForAction, { request: null, proposal: later })).proposal as never;
    const asideIn = (await w.done("bo", proposeForAction, { request: null, proposal: later })).proposal as never;
    await w.done("ann", setActionProposalAside, { proposal: asideIn, reason: `Not ${secret.words}.` });
    const { seen } = await shown(w, one);
    await w.done("ann", acceptForAction, { proposal: asideIn, taken: { uptake: "as_proposed" }, seen, reason: null });
    await w.done("ann", acceptForAction, { proposal: sentIn, taken: { uptake: "as_proposed" }, seen, reason: null });
    const [taken, second] = (await acts(one)).filter((each) => each.wrote?.words === secret.words);
    const wrong = [taken, second].map((each) => ({ act: String(each?.act) }));
    await w.done("ann", expungeFromAction, { what: wrong, ground: UNLAWFUL, reason: REASON });
    assert.deepEqual(w.keeps(ACTION_DATES_PACKAGE, secret.words), []);
    assert.equal(await refused({ what: [{ act: why.act }] }), "nothing_there");
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what was proposed about a letter goes with it, and all that names something since gone goes at once": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const action = await opened(w, office);
    const [first, second] = [await sent(w, action, "2026-12-21"), await sent(w, action, "2026-12-22")];
    const window = { basis: "window", date: day("2027-01-20") };
    const propose = async (says: string, entry: string | null, basis: object = window) => {
      const proposal = { action, propose: "clock", entry, says, basis, owedBy: "them", law: null } as never;
      return (await w.done("ann", proposeForAction, { request: null, proposal })).proposal as never;
    };
    const aside = async (says: string, entry: string) =>
      w.done("ann", setActionProposalAside, { proposal: await propose(says, entry), reason: `Not ${says}` });
    const kept = (...says: readonly string[]) => says.map((one) => w.keeps(ACTION_DATES_PACKAGE, one).length > 0);
    const removes = (what: object, who: Who = "ann") =>
      w.refused(who, expungeFromAction, { what: [what], ground: UNLAWFUL, reason: REASON } as never);

    await propose("Child one", first.entry);
    await aside("Child two", first.entry);
    await propose("Child three", second.entry);
    await aside("Child four", second.entry);
    assert.equal(await removes({ entry: first.entry }), "accepted");
    assert.deepEqual(kept("Child one", "Child two", "Child three", "Child four"), [false, false, true, true]);

    const { document } = await bring(w, "The board will answer on 20 January 2027.");
    const cites = { document, extent: paragraph(0) };
    await limit(w, document, [DUES]);
    await propose("Child five", second.entry, { basis: "commitment", date: day("2027-01-20"), cites });
    await propose("Child six", null, { basis: "commitment", date: day("2027-01-20"), cites });
    await propose("Child seven", null);
    const all = { proposalsOfGone: action };
    // What is hidden from a member alone is not gone.
    assert.equal(await removes(all, "bo"), "nothing_there");
    await takenBack(w, second.entry);
    assert.deepEqual([await removes(all, "bo"), await removes(all, "bo")], ["accepted", "nothing_there"]);
    assert.deepEqual(kept("Child three", "Child four", "Child five"), [false, false, true]);
    // The one that names a hidden thing too is there for whoever may see that.
    assert.deepEqual([await removes(all), await removes(all)], ["accepted", "nothing_there"]);
    assert.deepEqual(kept("Child five", "Child six", "Child seven"), [false, true, true]);
  },

  // canon:1j8n2m — A records request and its reply are one round trip
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a letter is sent, answered with a threat, held, its date met, and a word of it removed": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const action = await opened(w, office);
    const elsewhere = await opened(w, office, { kind: "other" });
    const { entry } = await sent(w, action, "2026-12-21", { next: clock() });
    const threat = words("They write that the Child will be sued.");
    const pressure = { kind: "legal", note: words("They threaten to sue.") } as const;
    const reply = replyTo(action, "2026-12-22", { answers: entry, held: { account: threat }, pressure });
    const { entry: came } = await w.done("ann", recordReceived, reply);
    // The hold is on another action, and what prompted it is kept with its whole action.
    const from = { entry: came.entry } as never;
    await w.done("ann", placeHold, {
      ...{ on: { action: elsewhere }, why: words("They threaten to sue."), from },
      ...{ dispute: words("The lease."), tell: [] },
    });
    const isHeld = holdCheck(holdsOf(w));
    assert.equal(await isHeld({ form: "bundle", bundle: id(action) }), true);
    w.here.hold = action;

    const dated = { project: null, action, owedBy: null, stands: null, after: null, limit: 9 };
    const [date] = (await w.done("ann", clocks, dated)).items;
    const met = { clock: String(date?.clock), as: { met: "2026-12-22" }, why: threat };
    assert.equal((await w.done("ann", settleClock, met)).clock.stands, "met");
    const { items } = await w.done("ann", actionHistory, { action, after: null, limit: 50 });
    const settled = items.find((one) => one.did === "date_settled") ?? assert.fail();
    const asked = { what: [{ entry: came.entry }, { act: settled.act }], reason: REASON };
    assert.equal(await w.refused("ann", expungeFromAction, { ...asked, ground: CONFIDENTIAL }), "hold_in_place");
    await w.done("ann", expungeFromAction, { ...asked, ground: UNLAWFUL });
    for (const of of FAMILY) assert.deepEqual(w.keeps(of, "Child"), []);
    const { action: left } = await w.done("ann", readAction, { action });
    assert.deepEqual([left.state, left.next], ["active", null]);
    const [after] = (await w.done("ann", clocks, dated)).items;
    assert.deepEqual([after?.stands, after?.metOn, after?.why?.words], ["met", "2026-12-22", null]);
    assert.deepEqual(
      actionsExpungedUnderHold(actionsOf(w), null, 9).removed.map((one) => [one.over, one.hold]),
      [[action, "in_place"]],
    );
  },
});

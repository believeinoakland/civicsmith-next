// Who sees an action, and what each call sees of what it names.
import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import { planStep } from "@civicsmith/slice-steps";
import { declareRelation } from "@civicsmith/substrate-entities";
import { recordLine } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, id, MINE, STRANGER, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened as asked } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf } from "@civicsmith/world-actions";
import {
  type ActionsBy,
  actionOf,
  actionOfAct,
  actionsHeld,
  correspondence,
  deedsOf,
  entriesOf,
  entryOf,
  mayGoOut,
  projectActions,
  responsesOf,
  sightOf,
  toldOfAction,
  writeAction,
} from "../../contract.ts";
import {
  acting,
  DAY_ZONE,
  heldOf,
  moved,
  opened,
  recorded,
  said,
  shown,
  words,
  world,
  writingOf,
  wrote,
} from "./world.ts";

const NOBODY = { heldBy: null, holderRemoved: [] } as const;
const EVERY: ActionsBy = {
  ...{ project: null, kind: null, state: null, move: null, to: null, restsOn: null, basisMoved: false },
};
const listed = async (w: World, who: Who, by: Partial<ActionsBy> = {}) =>
  value(actionsHeld(heldOf(w), await w.as(who), { ...EVERY, ...by }, null, 50)).items.map((one) => one.action);
/** Every answer that a call gets of an action by its id, its entry's and its first act's. */
async function answersOf(w: World, who: Who, action: string, entry: string, act: string) {
  const [held, ctx] = [heldOf(w), await w.as(who)];
  return [
    ...[sightOf(held, ctx, action), sightOf(held, ctx, entry), actionOf(held, ctx, action)],
    ...[entryOf(held, ctx, entry), entriesOf(held, ctx, action), actionOfAct(held, ctx, act)],
    ...[deedsOf(held, ctx, action, null, 5), await listed(w, who)],
    await w.refused(who, correspondence, { action, after: null, limit: 5 }),
  ];
}

export const Cases = casesObject({
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  // canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
  "an action is seen by its project's members, and to any other call is as none": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const none = ["ACTN-2026-aaaaaaaaaaaaaaaa", "CORR-2026-aaaaaaaaaaaaaaaa", "an act"] as const;
    const before = await answersOf(w, "dee", ...none);
    const ofOffice = { office, after: null, limit: 5 };
    const replies = await w.done("dee", responsesOf, ofOffice);

    const hidden = await opened(w, office, { project: MINE });
    await recorded(w, hidden, "sent", "2026-05-01");
    const entry = await recorded(w, hidden, "received", "2026-05-20");
    const act = (await shown(w, hidden)).name.act;
    for (const who of ["dee", "bo"]) assert.deepEqual(await answersOf(w, who, hidden, entry, act), before);
    assert.deepEqual(await w.done("dee", responsesOf, ofOffice), replies);
    const [sight, ofEntry] = await answersOf(w, "ann", hidden, entry, act);
    assert.deepEqual([sight, ofEntry], ["sees", "sees"]);

    // One made in no project is every member's, and nobody's outside.
    const open = await opened(w, office, { project: null, follows: { action: hidden, entry: null } });
    assert.deepEqual(await listed(w, "dee"), [open]);
    assert.deepEqual(await listed(w, STRANGER), []);
    const [ofDee, ofAnn] = [await shown(w, open, "dee"), await shown(w, open)];
    assert.deepEqual([ofDee.follows, ofDee.withheld], [null, true]);
    assert.deepEqual([ofAnn.follows?.action, ofAnn.withheld], [hidden, false]);
    // One that follows and can't be seen is not told of at all.
    const next = await opened(w, office, { project: MINE, follows: { action: open, entry: null } });
    assert.deepEqual((await shown(w, open, "dee")).followedBy, []);
    assert.deepEqual((await shown(w, open)).followedBy, [next]);
    // Listed by what the call may not see, it is as by an id that names nothing.
    assert.deepEqual(await listed(w, "dee", { project: MINE }), []);
    assert.deepEqual(await listed(w, "ann", { project: MINE }), [next, hidden]);
  },
  // canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  "whom a published case lets in may look, sees nothing that tells of a source, and writes nothing": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const action = await opened(w, office, { project: MINE, asks: words("Every lease since 2019.") });
    const entry = await recorded(w, action, "sent", "2026-05-01", { note: words("Sent by hand.") });
    const { opened: open, tells } = aboveOf(w);
    open.set(MINE, "team");
    const [held, ctx] = [heldOf(w), await w.as("dee")];
    assert.equal(sightOf(held, ctx, action), "opened");
    assert.equal((await shown(w, action, "dee")).withheld, false);
    const written = value(entryOf(held, ctx, entry)).note;
    tells.add(String(written?.act));
    assert.equal(value(entryOf(held, ctx, entry)).note?.words, null);
    assert.equal(value(entryOf(held, await w.as("ann"), entry)).note?.words, "Sent by hand.");
    tells.add((await shown(w, action)).name.act);
    const [ofDee, ofAnn] = [await shown(w, action, "dee"), await shown(w, action)];
    assert.deepEqual([ofDee.name.words, ofDee.withheld, ofAnn.withheld], [null, true, false]);
    const write = { write: "take_back", entry, why: words("No.") } as const;
    assert.throws(() => acting(w, ctx, (tx) => writeAction(writingOf(w), tx, ctx, action, write)));

    const mine = w.here.projects.get(MINE);
    if (mine === undefined) throw new TypeError("no such project");
    mine.counsel = true;
    assert.equal(sightOf(held, ctx, action), null);
  },
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:37bgcp — A reply to a request for comment is laid out claim by claim by a member, and nothing rates it
  "each thing named that tells of a source is withheld from whom a published case lets in, and said to be": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const claim = await asked(w, "Was the lease published?");
    const { step } = await w.done("ann", planStep, {
      ...{ work: "Ask the clerk for the lease.", place: { on: "team" }, project: null, day: null },
      ...{ apart: [], start: false },
    });
    const before = await opened(w, office, { project: null });
    const follows = { action: before, entry: await recorded(w, before, "received", "2026-04-20") };
    const action = await opened(w, office, { project: MINE, follows, step: step.step });
    const later = await opened(w, office, { project: null, follows: { action, entry: null } });
    const entry = await recorded(w, action, "received", "2026-05-20");
    const claims = [{ claim: claim as never, bearing: "not_addressed", note: null }] as const;
    const { seen } = await shown(w, action);
    value(await wrote(w, action, { write: "layout", entry, claims, seen }));
    value(await wrote(w, action, { write: "arisen", entry, arisen: { project: TIPS } }));
    const { opened: open, tells } = aboveOf(w);
    open.set(MINE, "team");
    const read = async () => {
      const it = await shown(w, action, "dee");
      const of = value(entryOf(heldOf(w), await w.as("dee"), entry));
      const { items } = await w.done("dee", responsesOf, { office, after: null, limit: 5 });
      const reply = items.find((one) => one.entry === entry);
      return [
        [it.follows, it.followedBy, it.step, it.withheld],
        [of.claims?.length, of.arisen.length, of.withheld],
        [reply?.arisen.length, reply?.withheld],
      ];
    };
    assert.deepEqual(await read(), [
      [follows, [later], step.step, false],
      [1, 1, false],
      [1, false],
    ]);
    for (const one of [follows.entry, later, step.step, claim, TIPS]) tells.add(one);
    assert.deepEqual(await read(), [
      [{ action: before, entry: null }, [], null, true],
      [0, 0, true],
      [0, true],
    ]);
    tells.add(before);
    assert.equal((await shown(w, action, "dee")).follows, null);
    const deeds = async () => value(deedsOf(heldOf(w), await w.as("dee"), action, null, 9));
    const made = value(await wrote(w, action, { write: "promise", kind: "embargo", says: words("Nothing yet.") }));
    assert.deepEqual([(await deeds())[0]?.wrote?.words, (await deeds())[0]?.withheld], ["Nothing yet.", false]);
    tells.add(made.act);
    assert.deepEqual([(await deeds())[0]?.wrote?.words, (await deeds())[0]?.withheld], [null, true]);
  },
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "of what an action names and a reader may not see, only that something is withheld is told": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const { document } = await bring(w, "A letter given in confidence.");
    await limit(w, document, [TIPS]);
    const action = await opened(w, office, {
      project: null,
      rests: [{ on: { document: id(document) }, as: "rests_on" }] as never,
    });
    const entry = await recorded(w, action, "received", "2026-05-20", { held: { document: document as never } });
    const ofCy = await shown(w, action, "cy");
    assert.deepEqual([ofCy.rests, ofCy.withheld], [[], true]);
    assert.deepEqual(await listed(w, "cy", { restsOn: document }), []);
    assert.deepEqual(value(entryOf(heldOf(w), await w.as("cy"), entry)).held, { document: null });
    const ofBo = await shown(w, action, "bo");
    assert.deepEqual([ofBo.rests.length, ofBo.withheld], [1, false]);
    assert.deepEqual(await listed(w, "bo", { restsOn: document }), [action]);
  },
  // canon:9k444v — Skeleton
  // canon:7cvd5p — The skeleton excludes the project's own content and participants
  // canon:htx6k7 — A confidential act is seen inside the team and never in anything published
  "somebody invited sees what the project sent, in short, and nothing planned, confidential or counsel's": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const outlet = await entity(w, "body", "The Port Ledger");
    await opened(w, office);
    const [sent, press, secret, back] = [
      await opened(w, office),
      await opened(w, office, {
        kind: "other" as never,
        to: { is: "press", role: words("The harbour desk"), outlet: outlet as never, name: words("Pat Doe") },
      }),
      await opened(w, office, { confidential: true }),
      await opened(w, office),
    ];
    for (const action of [sent, press, secret]) await recorded(w, action, "sent", "2026-05-01");
    const entry = await recorded(w, back, "sent", "2026-05-01");
    value(await wrote(w, back, { write: "take_back", entry, why: words("It never went.") }));
    w.here.projects.get(TIPS)?.invited.add("dee");
    const args = { project: TIPS, after: null, limit: 1 };
    const first = await w.done("dee", projectActions, args);
    assert.deepEqual(first.items, [
      { action: press, kind: "other", label: null, to: { is: "press", of: outlet }, state: "active" },
    ]);
    const rest = await w.done("dee", projectActions, { ...args, after: first.next, limit: 5 });
    assert.deepEqual(rest, {
      items: [
        {
          action: sent,
          kind: "records_request",
          label: "request under the records act",
          to: { is: "office", office, ...NOBODY },
          state: "active",
        },
      ],
      next: null,
    });
    assert.deepEqual(await listed(w, "dee"), []);
    assert.equal(await w.refused("cy", projectActions, args), "not_a_participant");
    assert.equal(await w.refused("cy", projectActions, { ...args, project: MINE }), "project_absent");
    assert.deepEqual(
      [sent, secret, back].map((one) => mayGoOut(heldOf(w), one)),
      [true, false, false],
    );
    const tips = w.here.projects.get(TIPS);
    if (tips !== undefined) tips.counsel = true;
    assert.deepEqual((await w.done("dee", projectActions, { ...args, limit: 5 })).items, []);
  },
  // canon:9egx2d — The Action dashboard
  "actions are listed by what is asked, the newest first, page by page": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const clerk = await entity(w, "office", "Town Clerk");
    const [a, b, c] = [
      await opened(w, office),
      await opened(w, clerk, { project: DUES, kind: "other" as never }),
      await opened(w, office, { replyOwed: true }),
    ];
    await recorded(w, c, "sent", "2026-05-01");
    value(await moved(w, a, "resolved"));
    assert.deepEqual(await listed(w, "ann"), [c, b, a]);
    assert.deepEqual(await listed(w, "bo"), [c, a]);
    assert.deepEqual(await listed(w, "ann", { to: office }), [c, a]);
    assert.deepEqual(await listed(w, "ann", { to: office, move: "nobody" }), [a]);
    assert.deepEqual(await listed(w, "ann", { move: "theirs" }), [c]);
    assert.deepEqual(await listed(w, "ann", { state: "planned", kind: "other" }), [b]);
    assert.deepEqual(await listed(w, "ann", { move: "theirs", state: "planned" }), []);
    const [held, ctx] = [heldOf(w), await w.as("bo")];
    const first = value(actionsHeld(held, ctx, EVERY, null, 1));
    assert.deepEqual(
      first.items.map((one) => one.action),
      [c],
    );
    const second = value(actionsHeld(held, ctx, EVERY, first.next, 1));
    assert.deepEqual([second.items.map((one) => one.action), second.next], [[a], null]);
    const other = actionsHeld(held, ctx, { ...EVERY, project: TIPS }, first.next, 1);
    assert.equal(other.ok ? "accepted" : other.code, "position_malformed");
  },
  // canon:nfxtgf — Addressees and names
  "a list may be read in anybody's open transaction, and by an office that only hidden documents name": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const { document } = await bring(w, "The harbour master stands in for the clerk.");
    await w.done("ann", declareRelation, {
      ...{ from: office, to: await entity(w, "office", "Town Clerk"), kind: "proxy_for" },
      ...{ justification: "The letter says so.", cites: { document, extent: paragraph(0) } },
    });
    await limit(w, document, [TIPS]);
    const [first, second] = [await opened(w, office, { project: null }), await opened(w, office, { project: null })];
    const cy = await w.as("cy");
    const page = (after: string | null) => value(actionsHeld(heldOf(w), cy, { ...EVERY, to: office }, after, 1));
    const pages: ReturnType<typeof page>[] = [];
    // The first page there ever is, read while somebody's own transaction is open.
    acting(w, cy, () => ({ ok: true, value: pages.push(page(null)) }));
    pages.push(page(pages[0]?.next ?? null));
    assert.deepEqual(
      pages.map(({ items }) => items.map((it) => it.action)),
      [[second], [first]],
    );
    assert.deepEqual(await listed(w, "cy", { to: "ENT-none" }), []);
  },
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  // canon:tnxf4b — The removal of cited material is never silent
  "whoever sees a letter is told that who held an office was read in what went from it, beside who holds it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    lettersOf(w);
    const office = await entity(w, "office", "Harbour Master");
    const [before, after] = [await entity(w, "person", "Pat Doe"), await entity(w, "person", "Sam Roe")];
    const letter = await bring(w, "Sam Roe took the office over in March.", { limitedTo: [TIPS] });
    const holds = async (from: string, valid: readonly [string, string | null], basis: object) =>
      w.done("ann", recordLine, {
        ...{ kind: "holds", from, to: office, role: null, capacity: "appointed", title: null },
        valid: { valid: { from: valid[0], to: valid[1], precision: "day", zone: DAY_ZONE } },
        basis,
      } as never);
    await holds(before, ["2020-01-01", "2030-01-01"], { testimony: { author: "ann", statement: "Ann was told so." } });
    const passage = { document: letter.document, extent: paragraph(0) };
    await holds(after, ["2026-03-01", "2030-01-01"], { passage });
    const action = await opened(w, office, { project: null });
    const to = async (who: Who) => (await shown(w, action, who)).to;
    // Two held it, as the record had it, so nobody could be named.
    assert.deepEqual(await to("ann"), { is: "office", office, ...NOBODY });
    const note = await passageGone(w, letter.document);
    assert.deepEqual(await to("ann"), { is: "office", office, heldBy: before, holderRemoved: [note] });
    assert.deepEqual(await to("cy"), { is: "office", office, heldBy: before, holderRemoved: [] });

    // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
    const sent = await opened(w, office);
    await recorded(w, sent, "sent", "2026-05-01");
    await w.done("ann", openToTeam, { documents: [letter.document], reason: "It may be seen." });
    const { opened: open, tells } = aboveOf(w);
    open.set(TIPS, "team");
    const outlined = async () => {
      const { items } = await w.done("dee", projectActions, { project: TIPS, after: null, limit: 5 });
      return items.map((one) => one.to);
    };
    assert.deepEqual(await outlined(), [{ is: "office", office, heldBy: before, holderRemoved: [note] }]);
    tells.add(letter.document);
    assert.deepEqual(await outlined(), [{ is: "office", office, heldBy: before, holderRemoved: [] }]);
    tells.add(before);
    assert.deepEqual(await outlined(), [{ is: "office", office, ...NOBODY }]);
  },

  "who is told of an action: its contact, else who started it, else the owners": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const action = await opened(w, office, {}, "bo");
    const none = await opened(w, office, { project: null }, "dee");
    const told = () => [toldOfAction(heldOf(w), action), toldOfAction(heldOf(w), none)];
    assert.deepEqual(told(), [["bo"], ["dee"]]);
    value(await said(w, action, "contact", { contact: "ann" as never }));
    assert.deepEqual(told()[0], ["ann"]);
    value(await said(w, action, "contact", { contact: null }));
    w.here.projects.get(TIPS)?.joined.delete("bo");
    const dee = w.here.members.get("dee");
    if (dee !== undefined) dee.active = false;
    assert.deepEqual(told(), [["ann"], "all_who_see"]);
  },
});

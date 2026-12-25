// What members are told of a passage they rest on, once a newer copy of its document is held or its text is gone; and
// that what they cite is handed over to be interpreted. Over the real packages beneath, by the consumers themselves.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { interpretedParts } from "@civicsmith/intake-interpretation";
import * as kernelStore from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  acceptSuggestedVersion,
  citingRebuild,
  hideVersion,
  keepCited,
  moveVersion,
  narrowLeg,
  newerCopiesNoticed,
  restoreLeg,
  suggestVersion,
  withdrawLeg,
  writeVersion,
} from "../../contract.ts";
import { PAIRED, TO_INTERPRET } from "../../src/tables.ts";
import { asked, cited, paragraph, proposed, REASON, type World, writing } from "./support.ts";
import { MINE, type Who, world } from "./world.ts";

const ADDRESS = "https://port.example.org/letter.txt";
const LETTER =
  "The port paid Harbor Freight twice.\n\nHarbor Freight sent the port one invoice for its work on the third berth.\n\nNobody asked why.";
const CHANGED = LETTER.replace("one invoice", "two invoices");
const DOORS = ["adopt_newer_copy", "keep_cited"];

const pairs = (w: World) => w.rows(PAIRED).map(({ leg, document, state }) => [leg, document, state]);
const told = async (w: World, who: Who = "ann") => (await w.items(who)).map(({ says, to }) => [...says, to]);

export const Cases = casesObject({
  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  // canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
  // canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
  "who cited a passage is told once for each newer copy that doesn't hold it": async (state, env) => {
    const w = await world(state, env);
    const first = await w.captured(ADDRESS, LETTER);
    const question = await asked(w, "Was the port billed once?");
    const one = await cited(w, question, { document: first, place: paragraph(1) }, {}, "bo");
    const two = await cited(w, question, { document: first, place: paragraph(2) });
    await w.settle();
    assert.deepEqual([await told(w), pairs(w)], [[], []]);

    const second = await w.captured(ADDRESS, CHANGED);
    const [item, ...more] = await w.items("cy");
    assert.deepEqual(more, [], "the other passage stands there, and nothing is said of it");
    assert.deepEqual(
      [item?.says, item?.to, item?.doors, item?.subject, item?.case, item?.basis.rests.map(({ id }) => id)],
      [
        ["changed", "newer_copy"],
        "bo",
        DOORS,
        { kind: "question", id: question, title: "Was the port billed once?" },
        { kind: "question", id: question },
        [first, second],
      ],
    );
    assert.deepEqual(pairs(w), [
      [one, second, "told"],
      [two, second, "unaffected"],
    ]);
    const open = (leg: string, version: string | null = null) =>
      w.done("cy", newerCopiesNoticed, { question, version, leg });
    assert.deepEqual(
      (await open(one)).map(({ document, survives }) => [document, survives?.grade]),
      [[second, "C"]],
    );
    assert.deepEqual(await open(two), []);

    const third = await w.captured(ADDRESS, `${CHANGED}\n\nSigned.`);
    assert.equal((await told(w)).length, 2, "each newer copy is a pairing of its own");
    await w.done("bo", keepCited, { question, leg: one, document: second, reason: null });
    assert.deepEqual(
      (await open(one)).map(({ document }) => document),
      [third],
    );
    // Where who cited it has left it is the asker's, and then everybody's.
    w.here.left.add("bo");
    assert.deepEqual(await told(w), [["changed", "newer_copy", "ann"]]);
    w.here.left.add("ann");
    assert.deepEqual(await told(w), [["changed", "newer_copy", "all"]]);
    w.here.left.clear();

    await w.done("bo", withdrawLeg, { question, leg: one, reason: REASON });
    assert.deepEqual(await told(w), [], "a leg withdrawn has no notice");
    const back = { question, leg: one, role: "supports", limited: false, reason: REASON } as const;
    await w.done("ann", restoreLeg, back);
    assert.deepEqual(await told(w), [["changed", "newer_copy", "ann"]]);

    // The source goes back to the first text, which is the newest again, and nothing is newer than it.
    await w.captured(ADDRESS, LETTER);
    assert.deepEqual(await told(w), []);
    const late = await cited(w, question, { document: second, place: paragraph(1) }, {}, "bo");
    await w.settle();
    assert.deepEqual(await told(w), [["changed", "newer_copy", "bo"]], "one cited while a newer copy is held already");
    assert.deepEqual(
      pairs(w).filter(([leg]) => leg === late),
      [[late, first, "told"]],
      "of several held already, the newest alone",
    );
  },

  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a copy put back tells nobody of a copy that they were not told of before": async (state, env) => {
    const w = await world(state, env);
    const first = await w.captured(ADDRESS, LETTER);
    await w.pass(DAY);
    await w.captured(ADDRESS, CHANGED);
    await w.pass(DAY);
    const third = await w.captured(ADDRESS, `${LETTER}\n\nSigned.`);
    await w.pass(DAY);
    const question = await asked(w, "Was the port billed once?");
    const leg = await cited(w, question, { document: first, place: paragraph(1) });
    await w.settle();
    assert.deepEqual(pairs(w), [[leg, third, "unaffected"]]);

    const copy = takeCopy(kernelStore, state, w.store, w.own.name);
    const stood = w.clock.now();
    await state.storage.deleteAll();
    const back = await world(state, env);
    back.clock.advance(stood + DAY - back.clock.now());
    putBack(kernelStore, back.store, back.own.name, copy);
    for (const one of back.rebuilds()) rebuilt(one);
    await back.settle();
    assert.deepEqual([pairs(back), await told(back)], [[[leg, third, "unaffected"]], []]);
    const fourth = await back.captured(ADDRESS, `${CHANGED}\n\nSigned again.`);
    assert.deepEqual(pairs(back).at(-1), [leg, fourth, "told"], "and is told of each that comes in later");
  },

  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  "a leg that versions alone hold is told of while one of them is neither hidden nor rejected": async (state, env) => {
    const w = await world(state, env);
    const first = await w.captured(ADDRESS, LETTER);
    const question = await asked(w, "Was the port billed once?");
    const leg = await cited(w, question, { document: first, place: paragraph(1) });
    await w.done("ann", writeVersion, await writing(w, question, "One", [leg]));
    await w.done("ann", withdrawLeg, { question, leg, reason: REASON });
    const hide = (hidden: boolean) => w.done("ann", hideVersion, { question, version: "One", hidden });
    await hide(true);
    const second = await w.captured(ADDRESS, CHANGED);
    assert.deepEqual([await told(w), pairs(w)], [[], [[leg, second, "to_compare"]]], "it waits for one that is back");
    await hide(false);
    await w.settle();
    assert.deepEqual(await told(w), [["changed", "newer_copy", "ann"]]);
    const noticed = { question, version: "One", leg };
    assert.equal((await w.done("ann", newerCopiesNoticed, noticed)).length, 1);
    assert.equal(await w.refused("ann", newerCopiesNoticed, { ...noticed, version: null }), "leg_unknown");
    assert.equal(await w.refused("ann", newerCopiesNoticed, { ...noticed, version: "Two" }), "version_unknown");
    const move = { question, version: "One", reason: REASON };
    await w.done("ann", moveVersion, { ...move, to: "rejected" });
    assert.deepEqual([await told(w), await w.done("ann", newerCopiesNoticed, noticed)], [[], []]);

    // Of an account taken up as the machine proposed it, whoever took that up is told.
    const legs = [
      { rests: { document: first, place: paragraph(1) }, role: "cuts_against", note: null, limited: false },
    ] as const;
    const { proposal } = await w.done("ai", suggestVersion, proposed(question, legs));
    assert.ok(proposal !== null);
    await w.settle();
    assert.deepEqual(await told(w), [], "an account suggested is no part of the question");
    await w.done("bo", acceptSuggestedVersion, { proposal, taken: { uptake: "as_proposed" } });
    await w.done("ann", moveVersion, { ...move, version: "One invoice", to: "considering", reason: null });
    await w.settle();
    assert.deepEqual(await told(w), [["changed", "newer_copy", "bo"]]);
  },

  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  "a leg narrowed to words that a version rests on already tells nobody of them again": async (state, env) => {
    const w = await world(state, env);
    const first = await w.captured(ADDRESS, LETTER);
    const question = await asked(w, "Was the port billed once?");
    const whole = await cited(w, question, { document: first, place: null });
    const part = await cited(w, question, { document: first, place: paragraph(1) });
    await w.done("ann", writeVersion, await writing(w, question, "One", [part]));
    await w.done("ann", withdrawLeg, { question, leg: part, reason: REASON });
    await w.captured(ADDRESS, CHANGED);
    const ofPart = () => w.rows(PAIRED).filter(({ leg }) => leg === part);
    const before = ofPart();
    assert.deepEqual(
      before.map((one) => one.state),
      ["told"],
    );
    await w.done("ann", narrowLeg, { question, leg: whole, where: { in: "live" }, place: paragraph(1) });
    await w.settle();
    assert.deepEqual(ofPart(), before);
  },

  // canon:rmtb4v — Silence is earned, and only a member re-points a reference
  "what can't be told is told so after a day, once, and asked again until it can": async (state, env) => {
    const w = await world(state, env);
    const first = await w.captured(ADDRESS, LETTER);
    const question = await asked(w, "Was the port billed once?");
    const one = await cited(w, question, { document: first, place: paragraph(1) });
    const two = await cited(w, question, { document: first, place: paragraph(2) });
    w.here.scans = false;
    const second = await w.captured(ADDRESS, CHANGED);
    const states = () => pairs(w).map(([, , stands]) => stands);
    assert.deepEqual([states(), await told(w)], [["to_compare", "to_compare"], []], "it may be told in a moment");
    await w.pass(DAY);
    assert.deepEqual(states(), ["undetermined", "undetermined"]);
    const undetermined = ["undetermined", "newer_copy", "ann"];
    assert.deepEqual(await told(w), [undetermined, undetermined]);
    const [before] = await w.items("ann");

    w.here.scans = true;
    await w.pass(DAY);
    assert.deepEqual(
      [states(), await told(w)],
      [["told", "unaffected"], [["changed", "newer_copy", "ann"]]],
      "of the one that changed the same notice says more, and the other's is gone",
    );
    const [after] = await w.items("ann");
    assert.deepEqual([after?.id, after?.raised], [before?.id, before?.raised]);
    assert.deepEqual(
      pairs(w).map(([leg, document]) => [leg, document]),
      [
        [one, second],
        [two, second],
      ],
    );
  },

  // canon:rmtb4v — Silence is earned, and only a member re-points a reference
  "a text cleared is told to who cited it, and only keeping the citation answers it": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const leg = await cited(w, question, { document, place: paragraph(1) });
    const other = await cited(w, question, { document, place: paragraph(2) });
    await w.settle();
    // Of the other a new reading was told before, which this world has no second reader to bring about.
    const at = "2026-01-01T00:00:00Z";
    w.put(
      sql`INSERT INTO ${PAIRED} (question, leg, document, state, said, at) VALUES (${question}, ${other}, ${document}, 'told', 'changed', ${at})`,
    );
    await w.alter(document);
    await w.settle();
    const items = await w.items("ann");
    const cleared = [["undetermined", "text_cleared"], ["keep_cited"]];
    assert.deepEqual(
      items.map(({ says, doors }) => [says, doors]),
      [cleared, cleared],
    );
    assert.equal(items.filter(({ raised }) => raised?.at === at).length, 1, "the same notice says so");
    await w.done("ann", keepCited, { question, leg: other, document, reason: null });
    const noticed = await w.done("ann", newerCopiesNoticed, { question, version: null, leg });
    assert.deepEqual(noticed, [{ document, survives: null }]);
    await w.done("ann", keepCited, { question, leg, document, reason: REASON });
    assert.deepEqual(await told(w), []);
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "nobody is told of a question they may not see": async (state, env) => {
    const w = await world(state, env);
    const first = await w.captured(ADDRESS, LETTER);
    const question = await asked(w, "Was the port billed once?", { project: MINE });
    const leg = await cited(w, question, { document: first, place: paragraph(1) });
    await w.captured(ADDRESS, CHANGED);
    assert.deepEqual([(await told(w)).length, await told(w, "bo")], [1, []]);
    assert.equal(await w.refused("bo", newerCopiesNoticed, { question, version: null, leg }), "question_unknown");
  },

  // canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a passage cited is handed over to be interpreted, and again in a copy put back": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    await cited(w, question, { document, place: paragraph(1) });
    const gone = await cited(w, question, { document, place: paragraph(2) });
    assert.equal(w.rows(TO_INTERPRET).length, 2);
    await w.settle();
    assert.equal(w.rows(TO_INTERPRET).length, 0);
    const { items } = await w.done("ann", interpretedParts, { document, after: null, limit: 10 });
    assert.equal(items.length, 2);

    await w.done("ann", writeVersion, await writing(w, question, "One", [gone]));
    await w.done("ann", withdrawLeg, { question, leg: gone, reason: REASON });
    await w.done("ann", moveVersion, { question, version: "One", to: "rejected", reason: REASON });
    const { owner, tables, inPart, rebuild } = citingRebuild(w.citing);
    assert.deepEqual([owner, tables, inPart], [w.own.name, [], ["to_interpret"]]);
    assert.equal(rebuild(null), null);
    assert.equal(rebuild(null), null, "it may be asked again");
    assert.equal(w.rows(TO_INTERPRET).length, 1, "what a leg cites, and nothing withdrawn or rejected");
    await w.done("ann", moveVersion, { question, version: "One", to: "considering", reason: null });
    assert.equal(w.rows(TO_INTERPRET).length, 2, "what counts again is owed from then on");

    await w.done("ann", moveVersion, { question, version: "One", to: "rejected", reason: REASON });
    await w.settle();
    assert.equal(rebuild(null), null);
    assert.equal(w.rows(TO_INTERPRET).length, 1);
    await w.done("ann", writeVersion, await writing(w, question, "Two", [gone], { derivedFrom: "One" }));
    assert.equal(w.rows(TO_INTERPRET).length, 2, "and what one that counts takes from one that didn't");
  },
});

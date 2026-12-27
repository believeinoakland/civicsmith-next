// A leg narrowed to the words that matter, moved to a newer copy of its document, or kept, over the real packages
// beneath.
import assert from "node:assert/strict";
import { sql } from "@civicsmith/kernel-store";
import { markCitable, proposeCitable } from "@civicsmith/slice-content";
import { actsHeld } from "@civicsmith/slice-question-keeping";
import { questionHistory } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  adoptNewerCopy,
  groupLegs,
  keepCited,
  narrowerParts,
  narrowLeg,
  readVersion,
  writeVersion,
} from "../../contract.ts";
import { PAIRED, TO_INTERPRET } from "../../src/tables.ts";
import { asked, cited, legOf, means, paragraph, REASON, type World, writing } from "./support.ts";
import { MINE, world } from "./world.ts";

const LETTER = "The port paid Harbor Freight twice.\n\nHarbor Freight sent one invoice.\n\nNobody asked why.";
const LIVE = { in: "live" } as const;

/** Keeps a pairing as `inquiry-newer` would, once it has told the holder. */
const told = (w: World, question: string, leg: string, document: string) =>
  w.put(
    sql`INSERT INTO ${PAIRED} (question, leg, document, state, said, at) VALUES (${question}, ${leg}, ${document}, 'told', 'changed', '2026-01-01T00:00:00Z')`,
  );
const pairs = (w: World) => w.rows(PAIRED).map(({ leg, document, state }) => [leg, document, state]);

export const Cases = casesObject({
  // canon:fjkdhm — The machine may propose candidate passages for narrowing, and never narrows
  // canon:rc826r — Narrowing is a member's act that writes a new version of the basis, one leg narrower
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a leg is narrowed to a part the record points at, and keeps all but its letters": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const firm = await w.entity("body", "Harbor Freight");
    const question = await asked(w, "Did Harbor Freight bill once?", { about: [{ entity: firm }] });
    const given = { stated: { capture: null, connection: "D" }, note: "It says how often." } as const;
    const whole = await cited(w, question, { document, place: null }, given);
    const parts = async (leg: string) => await w.done("ai", narrowerParts, { question, version: null, leg });
    assert.deepEqual(await parts(whole), { parts: [], truncated: false, textRead: true });

    await means(w, document, 1, "Harbor Freight", firm);
    await w.done("bo", markCitable, { document, place: paragraph(2), quote: "Nobody asked why." });
    const quote = "The port paid Harbor Freight twice.";
    await w.done("ai", proposeCitable, { document, place: paragraph(0), quote });
    const found = await parts(whole);
    assert.deepEqual(
      found.parts.map((one) => [one.because, one.words, one.readInPart, one.wordsWider]),
      [
        ["marked_by_member", "Nobody asked why.", false, false],
        ["mention", "Harbor Freight sent one invoice.", false, false],
        ["marked_by_assistant", quote, false, false],
      ],
    );

    // Of a text kept inside the team a member is given the words, and the assistant none.
    w.keptIn.set(document, (one) => one.kind !== "doc-para" || one.para !== 0);
    const withheld = await parts(whole);
    assert.deepEqual(
      [withheld.parts.map((one) => [one.because, one.words]), withheld.membersOnly],
      [
        [
          ["marked_by_member", null],
          ["marked_by_assistant", quote],
        ],
        true,
      ],
    );
    assert.deepEqual(await w.done("bo", narrowerParts, { question, version: null, leg: whole }), found);
    w.keptIn.clear();

    const { seen } = await w.read(question);
    const grounds = [{ label: "The letter", legs: [whole], statement: null, drafted: null }];
    await w.done("ann", groupLegs, { question, seen, grounds, reason: null });
    told(w, question, whole, "INFO-2026-other");
    const place = found.parts[1]?.place ?? null;
    const narrowing = { question, leg: whole, where: LIVE, place };
    assert.equal(await w.refused("bo", narrowLeg, { ...narrowing, place: { kind: "nowhere" } }), "place_malformed");
    const { target } = legOf(await w.read(question), whole);
    const { leg, version } = await w.done("bo", narrowLeg, narrowing);
    // canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
    const [line] = (await w.done("ann", questionHistory, { question, after: null, limit: 1 })).items;
    assert.deepEqual([line?.did, line?.leg, line?.target], ["leg_narrowed", whole, target], "what it cited is read on");
    const after = await w.read(question);
    const { ground, stated, note, by } = legOf(after, leg.leg);
    assert.deepEqual(
      [after.live.legs.length, version, ground, stated, note, by],
      [1, null, "The letter", {}, "It says how often.", { by: "member", member: "bo" }],
    );
    assert.deepEqual(pairs(w), [[leg.leg, "INFO-2026-other", "to_compare"]], "what is kept by the key went along");
    assert.equal(w.rows(TO_INTERPRET).length, 2);

    const again = { ...narrowing, leg: leg.leg };
    assert.equal(await w.refused("ann", narrowLeg, again), "not_narrower", "the same place");
    assert.equal(await w.refused("ann", narrowLeg, { ...again, place: paragraph(2) }), "not_narrower");
    assert.equal(await w.refused("bo", narrowLeg, { ...again, place: null }), "not_narrower", "the whole is wider");
    assert.equal(await w.refused("ann", narrowLeg, narrowing), "leg_unknown");
    const other = await asked(w, "Was the port billed once?");
    const rests = await cited(w, other, { target: { kind: "inquiry", inquiry: question } });
    assert.equal(await w.refused("ann", narrowLeg, { ...again, question: other, leg: rests }), "no_passage");
    assert.equal(await w.refused("ann", narrowerParts, { question: other, version: null, leg: rests }), "no_passage");
  },

  // canon:tkrc1g — A version is frozen once written, and editing makes a new version
  // canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
  "narrowing a leg of a version writes another beside it, alike in all but that leg": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const whole = await cited(w, question, { document, place: null }, { hunch: true, note: "It must be there." });
    const third = await cited(w, question, { document, place: paragraph(2) });
    const args = await writing(w, question, "One", [whole, third]);
    await w.done("ann", writeVersion, args);
    const { live } = await w.read(question);

    const where = { in: "version", version: "One", name: "Two", description: "The words alone." } as const;
    const narrowing = { question, leg: whole, where, place: paragraph(1) };
    const refused = (given: object) => w.refused("bo", narrowLeg, { ...narrowing, ...given });
    assert.equal(await refused({ where: { ...where, version: "None" } }), "version_unknown");
    assert.equal(await refused({ where: { ...where, name: "One" } }), "version_name_refused, version One");
    assert.equal(await refused({ place: paragraph(2) }), `leg_held, leg ${third}`);
    const { leg, version } = await w.done("bo", narrowLeg, narrowing);
    assert.equal(version, "Two");
    const after = await w.read(question);
    assert.deepEqual(after.live, live, "the live basis is as it was");
    const [one, two] = after.versions;
    const legs = (of: typeof one) =>
      of?.legs.map(({ leg: key, hunch, by }) => [key, hunch, by.by === "member" && by.member]);
    assert.deepEqual(legs(one), [
      [whole, true, "ann"],
      [third, false, "ann"],
    ]);
    assert.deepEqual(legs(two), [
      [leg.leg, true, "bo"],
      [third, false, "ann"],
    ]);
    assert.deepEqual(
      [two?.derivedFrom, two?.claim, two?.state, two?.regrouped],
      ["One", args.claim, "considering", null],
    );
    assert.equal((await w.done("cy", readVersion, { question, version: "Two" })).description, "The words alone.");

    // In the live basis, the thing narrowed to is rested on as no hunch, so the leg can't be one beside it there.
    const against = await cited(w, question, { document, place: paragraph(1) }, { role: "cuts_against" });
    assert.equal(await refused({ where: LIVE }), `held_unmarked, leg ${against}`);
  },

  // canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
  // canon:ge2m5x — The record never moves an authored edge's target without a member's act, even when the passage is byte-identical
  "a leg is moved to a newer copy, or kept where it is, and either is answered for good": async (state, env) => {
    const w = await world(state, env);
    const address = "https://port.example.org/letter.txt";
    const first = await w.captured(address, LETTER);
    const question = await asked(w, "Was the port billed once?");
    const stated = { capture: null, connection: "D" } as const;
    const moved = await cited(w, question, { document: first, place: paragraph(1) }, { stated, note: "It says so." });
    const kept = await cited(w, question, { document: first, place: paragraph(2) });
    const elsewhere = await w.document("Another letter.");
    const adopting = { question, leg: moved, where: LIVE, place: paragraph(1), limited: false };
    const keep = { question, leg: kept, reason: REASON };
    assert.equal(await w.refused("bo", keepCited, { ...keep, document: elsewhere }), "nothing_to_keep");
    const changed = LETTER.replace("one invoice", "two invoices").replace(
      "Nobody asked why.",
      "It was signed on time.",
    );
    const second = await w.captured(address, changed);
    const third = await w.captured(address, `${changed}\n\nSigned.`);
    for (const document of [first, elsewhere, "INFO-2026-none"])
      assert.equal(await w.refused("bo", adoptNewerCopy, { ...adopting, document }), "not_a_newer_copy");

    const keeping = { ...keep, document: second };
    await w.done("bo", keepCited, keeping);
    assert.equal(await w.refused("bo", keepCited, keeping), "nothing_to_keep");

    const { leg } = await w.done("bo", adoptNewerCopy, { ...adopting, document: second });
    const after = await w.read(question);
    const now = legOf(after, leg.leg);
    assert.deepEqual(
      [now.target.kind === "content" && now.target.document, now.stated, now.note, now.by],
      [second, {}, "It says so.", { by: "member", member: "bo" }],
    );
    assert.deepEqual(
      pairs(w),
      [
        [moved, second, "answered"],
        [kept, second, "answered"],
        [kept, third, "told"],
        [leg.leg, third, "to_compare"],
      ],
      "a copy newer still is compared with the words the leg has now",
    );
    await w.settle();
    assert.deepEqual(pairs(w).at(-1), [leg.leg, third, "unaffected"], "which stand there");
    const [adopted, before] = actsHeld(w.held, question as never, null, 10);
    assert.deepEqual([adopted?.did, before?.did], ["newer_copy_adopted", "cited_copy_kept"]);
    // canon:1kn3nb — A leg that is not yet in a basis version can be narrowed too
    assert.equal(adopted?.on?.leg, moved, "the history says what the leg was");
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "narrowing in a version leaves no leg behind, one the member may not see among them": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const secret = await w.document("Told in confidence.", { limitedTo: [MINE] });
    const question = await asked(w, "Was the port billed once?");
    const whole = await cited(w, question, { document, place: null });
    const hidden = await cited(w, question, { document: secret, place: null }, { limited: true });
    await w.done("ann", writeVersion, { ...(await writing(w, question, "One", [whole, hidden])), limited: true });
    const where = { in: "version", version: "One", name: "Two", description: "The words alone." } as const;
    const narrowing = { question, leg: whole, where, place: paragraph(1) };
    assert.equal(await w.refused("bo", narrowLeg, { ...narrowing, leg: hidden }), "leg_unknown");
    assert.equal(await w.refused("ann", narrowLeg, narrowing), `target_limited, leg ${hidden}`);
    assert.equal(await w.refused("bo", narrowLeg, narrowing), "target_limited", "nothing says which");
    await w.done("bo", narrowLeg, { ...narrowing, where: { ...where, limited: true } });
    const two = (await w.read(question)).versions[1];
    assert.deepEqual(
      [two?.legs[1]?.leg, two?.legs[1]?.by, two?.legLeftBehind],
      [hidden, { by: "member", member: "ann" }, false],
    );
  },
});

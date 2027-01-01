// An open paper that was laid for a hidden event under another office, once that event was joined to one that everybody
// sees: that the paper is unread for the open one would tell who didn't know the hidden one that the two are one.
import assert from "node:assert/strict";
import { recordLine } from "@civicsmith/substrate-organisations";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, type Who } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { normsHeld } from "../../contract.ts";
import { begun, contract, eventOn, laid, laying, questionOf, read } from "./support.ts";
import { answersOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "it is named as unread to who knew that event, and to anybody else the norm is withheld": async (state, env) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    const price = (document: string) => laying(w, document, "signed_contract", 1, [0]);
    await laid(w, of, "over_limit", await price(paper));
    const office = await entity(w, "office", "The Works Desk");
    await w.done("ann", recordLine, {
      ...{ kind: "part_of", from: office, to: of.office, role: null, capacity: null, title: null },
      valid: { valid: { from: "2015-01-01", to: null, precision: "day", zone: "America/Halifax" } },
      basis: { testimony: { author: "ann", statement: "Ann was told so." } },
    } as never);
    const { document: note } = await bring(w, "The award is of 3 March 2026.");
    const hidden = { ...of, office, event: await eventOn(w, note, "2026-03-03") };
    const { document: other } = await bring(w, "Signed on 3 March 2026 again.\n\nThe total price is £49,000.");
    await laid(w, hidden, "over_limit", await price(other));
    await limit(w, note, [DUES]);
    const told = async (who: Who) => {
      const norm = await read(w, of, who);
      const names = JSON.stringify(norm).includes(other);
      return [norm.reads, norm.withheld, questionOf(norm, "over_limit")?.unread, names];
    };
    const isToldToAll = () => normsHeld(answersOf(w), [of], null)[0]?.toldToAll;
    assert.deepEqual([await told("bo"), isToldToAll()], [["asked_nothing", false, [], false], true]);

    await w.pass(SECOND);
    await w.done("ann", mergeEvents, { keep: of.event, absorb: hidden.event, reason: "They are one signing." });
    await w.pass(SECOND);
    assert.deepEqual([await told("bo"), isToldToAll()], [[null, true, [], false], false]);
    const [reads, , unread] = await told("ann");
    assert.deepEqual([reads, unread], ["undetermined", [other]]);
  },
});

import assert from "node:assert/strict";
import { arrivalsUntold, documentFacts, documentsSeen, madeFrom } from "@civicsmith/intake-capture";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import * as storeContract from "@civicsmith/kernel-store";
import { type ExpungeGround, parsePackageName } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack } from "@civicsmith/workers-test/copies";
import {
  expungeDocument,
  type GivingWay,
  giveWayToCopy,
  handOver,
  openToTeam,
  registerDocumentForgetter,
} from "../../contract.ts";
import { zip } from "./archive.ts";
import { actor, bytesOf, codeOf, DAY, DUES, stream, TIPS, value, type Who, type World, world } from "./world.ts";

const DAY_ONE = "2026-12-22";
const remove = (w: World, who: Who, document: string, ground: ExpungeGround["ground"]) =>
  w.done(who, expungeDocument, { document, ground: { ground } as ExpungeGround, reason: "It may not be held." });
/** What a member is told, each by its document and ground. */
const told = async (w: World, who: Who) =>
  (await w.items(who)).map((one) => [one.subject.id, one.detail.code, one.detail.values.on]);
const TEXTS = value(parsePackageName("@civicsmith/texts-stand-in"));

export const Cases = casesObject({
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "whoever holds removed bytes is told the ground and the day, and of the confidential only who could see it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const forTips = await w.bring("ann", "the same words", { limitedTo: [TIPS] });
    const forDues = await w.bring("cy", "the same words", { limitedTo: [DUES] });
    const open = await w.bring("ann", "the same words");
    const archive = await w.bring("bo", zip({ "a.txt": "the same words" }), { name: "a.zip" });
    await w.settle();
    await remove(w, "bo", forTips, "confidential");
    const confided = [open, archive].sort().map((one) => [one, "confidential", DAY_ONE]);
    assert.deepEqual([...(await told(w, "bo"))].sort(), confided.sort());
    // Ann sees every project, so the other home too.
    assert.equal((await told(w, "ann")).length, 3);
    assert.deepEqual([await told(w, "cy"), await told(w, "dee")], [[], []]);

    await remove(w, "ann", open, "unlawful_to_hold");
    assert.deepEqual(await told(w, "dee"), [[archive, "unlawful_to_hold", DAY_ONE]]);
    assert.deepEqual([...(await told(w, "cy"))].sort(), [
      ...[archive, forDues].sort().map((one) => [one, "unlawful_to_hold", DAY_ONE]),
    ]);
    const of = async (who: Who, document: string) =>
      (await w.items(who)).find((one) => one.subject.id === document) ?? assert.fail("not told");
    const limited = await of("cy", forDues);
    assert.deepEqual(
      [limited.subject.title, limited.case, limited.addressed, limited.summary, limited.raised],
      [
        "minutes.txt",
        { kind: "project", id: DUES },
        [{ to: "member", member: "cy" }],
        { code: "removed_elsewhere", values: { on: DAY_ONE } },
        { at: `${DAY_ONE}T00:00:00.000Z` },
      ],
    );
    assert.equal(limited.options[0]?.op.name, "expunge_document");
    assert.deepEqual(limited.options[0]?.on, { kind: "document", id: forDues });

    // Once its holder has left, it is the project's owners' to see to, and of what is open the administrators'.
    w.active.delete("cy");
    w.active.delete("bo");
    assert.deepEqual((await of("ann", forDues)).addressed, [{ to: "owners", project: DUES }]);
    assert.deepEqual((await of("dee", archive)).addressed, [{ to: "administrators" }]);
    w.active.add("cy");

    await remove(w, "ann", archive, "unlawful_to_hold");
    assert.deepEqual(await told(w, "dee"), []);
    await w.pass(DAY);
    assert.equal((await told(w, "cy")).length, 1);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "in a copy put back each stands under the same key, but for what was removed as confidential": async (state, env) => {
    const w = await world(state, env);
    const first = await w.bring("ann", "the same words", { limitedTo: [TIPS] });
    const second = await w.bring("ann", "the same words", { limitedTo: [DUES] });
    const open = await w.bring("ann", "the same words");
    const archive = await w.bring("ann", zip({ "a.txt": "the same words" }), { name: "a.zip" });
    await w.settle();
    await remove(w, "ann", first, "confidential");
    await remove(w, "ann", second, "unlawful_to_hold");
    const before = await w.items("ann");
    assert.equal(before.length, 4);
    const copy = w.copy();
    const team = state.id.toString();
    await state.storage.deleteAll();
    const back = await world(state, env, { team });
    putBack(storeContract, back.store, "@civicsmith/slice-restore", copy);
    const kept = before.filter((one) => one.detail.code !== "confidential");
    assert.deepEqual(
      (await back.items("ann")).map((one) => one.id),
      kept.map((one) => one.id),
    );
    assert.deepEqual(kept.map((one) => one.subject.id).sort(), [open, archive].sort());
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a document gives way to a copy at its own sight, with what its caller writes, in one act or not at all": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { forgetters: [TEXTS] });
    const heard: unknown[] = [];
    value(
      registerDocumentForgetter(w.withholding, TEXTS, (_tx, document, _ground, _by, hold) => {
        heard.push([document, hold.stands]);
      }),
    );
    const document = await w.bring("ann", "name,home\nx,1 Main St", { limitedTo: [TIPS] });
    await w.done("ann", handOver, { documents: [document], to: actor("bo"), reason: "I am leaving." });
    const way: GivingWay = {
      document,
      ground: { ground: "confidential" },
      reason: "It gives homes.",
      removed: { class: "home_address", reason: "Where people live." },
    };
    const give = async (who: Who, over: Partial<GivingWay> = {}, also: () => void = () => {}, words = "name\nx") => {
      const ctx = await w.as(who);
      return giveWayToCopy(w.withholding, ctx, { ...way, ...over }, stream(bytesOf(words)), also);
    };
    assert.equal(codeOf(await give("cy")), "document_unknown");
    assert.equal(codeOf(await give("ann", { ground: { ground: "court_order", order: "" } })), "ground_incomplete");
    w.litigation.stands = true;
    assert.equal(codeOf(await give("ann")), "hold_in_place");
    const broken = () => {
      throw new Error("it can't");
    };
    await assert.rejects(give("ann", { ground: { ground: "unlawful_to_hold" } }, broken));
    assert.ok(documentFacts(w.capturing, [document])[0]);
    assert.deepEqual([heard, madeFrom(w.capturing, document)], [[], []]);

    let isThere = false;
    const also = () => {
      isThere = documentFacts(w.capturing, [document])[0] !== null;
    };
    const { copy, underHold } = value(await give("ann", { ground: { ground: "unlawful_to_hold" } }, also));
    assert.deepEqual([underHold, isThere, heard], [true, true, [[document, true]]]);
    assert.equal(documentFacts(w.capturing, [document])[0], null);
    const [seen] = documentsSeen(w.captureHold, await w.as("bo"), [copy]);
    assert.deepEqual(
      [seen?.capture, seen?.limitedTo, seen?.grade.letter, seen?.redacted?.withheld],
      [sha256(bytesOf("name\nx")), [TIPS], "B", [way.removed]],
    );
    assert.deepEqual(madeFrom(w.capturing, document), [{ document: copy, as: "redacted" }]);
    // It is its holder's still, who may open it.
    const [opened] = await w.done("bo", openToTeam, { documents: [copy], reason: "They let me." });
    assert.ok(opened?.outcome.ok);
    w.litigation.stands = false;

    // Where the team holds the copy's bytes openly already, it is that document, which says nothing of where from.
    const other = await w.bring("cy", "name,home\nx,2 Main St", { limitedTo: [DUES] });
    assert.deepEqual(value(await give("cy", { document: other })), { copy, underHold: false });
    assert.deepEqual(arrivalsUntold(w.capturing, copy), [other]);
    assert.equal(documentFacts(w.capturing, [other as Id<string>])[0], null);
  },
});

import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { publishedEdition, readPublishedFile } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { archived } from "@civicsmith/world/intake-fetch";
import { publicationOf } from "@civicsmith/world/slice-publication";
import {
  enterCourtOrder,
  fileToDocket,
  type OrderAsked,
  placings,
  prepareEntry,
  withdrawEditions,
} from "../../contract.ts";
import { aCase, inPublic, sent, signs, stands, withdrawal } from "./signing.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  "a withdrawal stands once and is never lifted, in a counsel matter too": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    const project = w.here.projects.get(TIPS) ?? assert.fail("the project is there");
    project.counsel = true;
    const signed = await signs(w, withdrawal(one.case));
    const { final, stamps } = signed.prepared.told;
    assert.deepEqual([final, stamps], [true, [{ case: one.case, edition: 1 }]]);
    assert.equal(await w.refused("bo", withdrawEditions, sent(signed)), "not_an_owner");
    const placed = await w.done("ann", withdrawEditions, sent(signed));
    assert.deepEqual(await w.done("ann", withdrawEditions, sent(signed)), placed);
    assert.equal(inPublic(w, one.case).length, 1);
    assert.equal(await w.refused("ann", prepareEntry, withdrawal(one.case)), "already_withdrawn");
    const lifts = { place: "take_back", case: one.case, entry: 1, reason: "We stand by it." } as const;
    assert.equal(await w.refused("ann", prepareEntry, lifts), "entry_final");
  },

  "an order is complied with whatever stands against its copy, and a later one ends its hold": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    const paper = await bring(w, "It is ordered that the title be sealed.\n");
    const ref = { case: one.case, edition: one.edition };
    const stated = {
      kind: "court_order",
      case: one.case,
      edition: 1,
      reason: "It came by courier.",
      received: "2026-12-22",
      origin: null,
      printed: null,
    } as never;
    await limit(w, paper.document, [TIPS]);
    const filing = await w.done("ann", fileToDocket, {
      states: stated,
      rests: { document: paper.document },
    });
    const order: OrderAsked = {
      place: "court_order",
      case: one.case,
      editions: 1,
      document: paper.document,
      origin: "The county court",
      carries: false,
      printed: null,
      order: { effect: "seal", parts: [{ part: "field", edition: 1, at: "title" }] },
      says: "A court ordered part of it sealed.",
      drafted: null,
      filing: filing.filing,
    };
    const code = (over: Partial<OrderAsked>) => w.refused("ann", prepareEntry, { ...order, ...over });
    assert.equal(await code({ carries: true, printed: { is: "none" } }), "document_barred");
    // Its address isn't told in its place: whoever enters it says where it came from.
    assert.equal(await code({ origin: null }), "text_malformed");
    assert.equal(await code({ says: "The harbor lease" }), "words_under_order");
    const nowhere = { effect: "seal", parts: [{ part: "entry", entry: 9 }] } as const;
    assert.equal(await code({ order: nowhere }), "order_unmatched");

    const signed = await signs(w, order);
    assert.deepEqual([signed.prepared.told.reaches, signed.prepared.told.copy], [[ref], null]);
    // What the copy holds could be tried against its plain digest.
    assert.ok(!signed.text.includes(sha256(paper.bytes)));
    await w.done("ann", enterCourtOrder, sent(signed));
    assert.deepEqual(await stands(w, filing.filing), { is: "placed", entry: 1, takenBackBy: null });
    const named = async (who: string) =>
      (await w.done(who, placings, { case: one.case, after: null, limit: 1 })).items.map((its) => its.filing);
    assert.deepEqual([await named("ann"), await named("dee")], [[filing.filing], [null]]);
    const shown = () => {
      const read = publishedEdition(publicationOf(w), ref);
      return read.ok ? read.value.document.shown : assert.fail("it is published");
    };
    assert.equal(shown(), "in_part");
    const later = await capture(w, "https://example.org/order", "The seal is lifted.\n");
    const ends: OrderAsked = {
      ...order,
      document: later.document,
      origin: null,
      carries: true,
      printed: { is: "none" },
      order: { effect: "unseal", order: 1, parts: null },
      says: "The seal was lifted.",
      filing: null,
    };
    // That an archive has it is not said where its copy doesn't go.
    const held = await archived(w, "https://example.org/order", later.bytes);
    const without = await signs(w, { ...ends, carries: false, printed: null });
    assert.ok(!without.text.includes(held));
    assert.deepEqual([without.prepared.told.pointsToOriginal, signed.prepared.told.pointsToOriginal], [true, false]);
    await w.done("ann", enterCourtOrder, sent(await signs(w, ends)));
    const { says } = inPublic(w, one.case)[1] ?? assert.fail("it is public");
    const body = "entry" in says ? says.entry.body : assert.fail("nothing withholds it");
    assert.ok(body.kind === "court_order" && body.captured.carried);
    const file = await readPublishedFile(publicationOf(w), body.captured.sha256, { offset: 0, length: 100 });
    assert.deepEqual(file.ok && file.value.bytes, later.bytes);
    assert.equal(shown(), "whole");
  },
});

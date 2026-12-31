// Whether what a prepared case rests on still stands, asked in one turn, and what is told of what members did.
import assert from "node:assert/strict";
import { inbox, knock, pullItem } from "@civicsmith/intake-inbox";
import { answerAsSource, recordAnswer, recordConsent, sourcesOf } from "@civicsmith/intake-sources";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Actor } from "@civicsmith/kernel-store";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { at, SECOND, STRANGER, TIPS, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { draftOn } from "@civicsmith/world-drafts";
import * as C from "../../contract.ts";
import { account, finding, hereOf, lapsed, lookThrough, on, pause, pinned } from "./support.ts";
import { evidenceOf, PREPARING, world } from "./world.ts";

const did = (w: World) => C.evidenceMovedAfter(evidenceOf(w), TIPS, null, 100).moved.map((one) => one.did);
const LIST = { status: null, order: "received", descending: true, after: null, limit: 50 } as const;
export const Cases = casesObject({
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "each thing decided anew lapses what was pinned before it, though it was only decided the same again": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const seen = await account(w, "bo", "The clerk read the lease aloud.");
    const { document } = await capture(w, "https://port.example/minutes", "The Board approved the lease.");
    const draft = await draftOn(w, [{ question: await finding(w, [seen, document]) }]);
    const its = { ...on(draft), for: { observation: seen } } as const;
    const choose = () => w.done("bo", C.chooseCredit, { on: its, credit: { level: "team" }, reason: "It is enough." });
    await choose();
    await lookThrough(w, draft, document);
    const before = await pinned(w, draft);
    assert.deepEqual(await lapsed(w, draft, before.pins), []);
    assert.deepEqual(await lapsed(w, draft, before.pins, null), []);

    await choose();
    assert.deepEqual(await lapsed(w, draft, before.pins), ["credit_changed"]);
    await lookThrough(w, draft, document);
    assert.deepEqual(await lapsed(w, draft, before.pins), ["cover_changed", "credit_changed"]);
    const after = await pinned(w, draft);
    assert.deepEqual(await lapsed(w, draft, after.pins), []);
    assert.deepEqual(did(w), ["credit", "cover", "credit", "cover"]);

    await w.done("ann", expungeDocument, {
      document,
      ground: { ground: "unlawful_to_hold" },
      reason: "It names a child.",
    });
    assert.deepEqual(await lapsed(w, draft, after.pins), ["material_removed"]);
    assert.deepEqual(await lapsed(w, draft, after.pins, null), ["material_removed"]);
    // What was decided here of it goes with it, and the removal is told.
    await w.settle();
    assert.equal(did(w).at(-1), "expunged");
    assert.ok(!w.keeps(C.CASE_EVIDENCE_PACKAGE, document).some((table) => table.endsWith("look")));
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "of a document expunged since it was reached no credit is answered, and no digest of its text is kept": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await bring(w, "The Board heard Rosa Lind, 510 555 0142, on the lease.");
    await givenBySomeone(w, document);
    const draft = await draftOn(w, [{ question: await finding(w, [document]) }]);
    await lookThrough(w, draft, document, "none");
    const { reach, materials } = await pinned(w, draft);
    const [one] = materials;
    assert.ok(one !== undefined && "own" in one && one.text !== null);
    assert.notDeepEqual(w.keeps(C.CASE_EVIDENCE_PACKAGE, one.text), []);
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
    await w.settle();
    assert.deepEqual(w.keeps(C.CASE_EVIDENCE_PACKAGE, one.text), []);
    const words = reach.contributions.flatMap(({ of }) => ("attested" in of ? [of] : []));
    assert.equal(words.length, 1);
    const { credits, pins } = C.creditOf(evidenceOf(w), hereOf(w, draft), words);
    assert.deepEqual([credits, await lapsed(w, draft, [pins])], [[], ["credit_changed"]]);
  },

  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:jp8djv — A withdrawal waiting in the inbox holds publication
  "a source's withdrawal holds the case as it waits, whoever asks, and once recorded their consent lacks": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const material = { text: "The lease was never put to a vote." };
    const handed = await w.done(STRANGER, knock, { material, note: null, contact: null, secret: "make_one" });
    await w.settle();
    const { filed } = await w.done("ann", pullItem, {
      item: handed.receipt,
      stated: {
        evidence: "document",
        letter: "C",
        weighing: { classification: "fact", criticality: "supporting" },
        purpose: { question: null, project: null },
        limitedTo: null,
      },
      reason: "It bears on the lease.",
    } as never);
    const { document } = filed as { readonly document: string };
    await w.settle();
    const [arrival] = (await w.done("ann", sourcesOf, { document })).arrivals;
    const source = arrival?.source ?? assert.fail("nobody gave it");
    await w.pass(SECOND);
    await w.done("ann", recordConsent, {
      source,
      to: { detail: "pseudonym", audience: "public" },
      given: at(w.clock.now()),
      evidence: { words: "They told me.", cites: null },
    } as never);
    const draft = await draftOn(w, [{ question: await finding(w, [document]) }]);
    await lookThrough(w, draft, document);
    const { pins, materials } = await pinned(w, draft);
    const [one] = materials;
    assert.ok(one !== undefined && "own" in one && one.source.sources[0]?.shown.length === 1);
    assert.deepEqual(await lapsed(w, draft, pins), []);

    await w.pass(SECOND);
    await w.done(STRANGER, answerAsSource, { secret: handed.secret ?? "", ask: null, answer: "withdraw" });
    for (const who of ["ann", null])
      assert.ok((await lapsed(w, draft, pins, who)).includes("withdrawal_waits"), `${who}`);
    await w.settle();
    const inside = await w.done("ann", inbox, { ...LIST, kind: "answer" } as never);
    const item = inside.items[0]?.item ?? assert.fail("no answer came in");
    await w.done("ann", recordAnswer, { item, reason: "They took it back." });
    assert.deepEqual(await lapsed(w, draft, pins), ["consent_lacking"]);
    assert.deepEqual(await lapsed(w, draft, pins, null), []);
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "in a team's copy put back a level chosen stands, nothing pinned before does, and the feed goes on past its end":
    async (state, env) => {
      const w = world(state, env);
      const draft = await draftOn(w, []);
      const mine = { ...on(draft), for: "everything_else" } as const;
      const choose = (of: World) =>
        of.done("bo", C.chooseCredit, { on: mine, credit: { level: "name" }, reason: "It is mine." });
      await choose(w);
      await pause();
      const its = [{ everythingElse: "bo" as Actor }] as const;
      const { pins } = C.creditOf(evidenceOf(w), hereOf(w, draft), its);
      assert.deepEqual(await lapsed(w, draft, [pins], null), []);
      const { next } = C.evidenceMovedAfter(evidenceOf(w), TIPS, null, 100);

      await pause();
      const copy = takeCopy(kernelStore, state, w.store, PREPARING.name);
      await state.storage.deleteAll();
      const back = world(state, env);
      putBack(kernelStore, back.store, PREPARING.name, copy);
      await pause();
      rebuilt(C.caseEvidenceRebuild(evidenceOf(back)));
      await pause();
      const [credit] = C.creditOf(evidenceOf(back), hereOf(back, draft), its).credits;
      assert.deepEqual([credit?.credit, credit?.chosen], [{ level: "name", name: "bo" }, true]);
      assert.deepEqual(await lapsed(back, draft, [pins], null), ["credit_changed"]);
      await choose(back);
      const { moved } = C.evidenceMovedAfter(evidenceOf(back), TIPS, next, 100);
      assert.deepEqual(
        moved.map(({ did: what }) => what),
        ["credit"],
      );
    },
});

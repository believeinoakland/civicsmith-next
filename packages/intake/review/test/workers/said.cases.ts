// What is said of a document: a suggestion that it bears on a question, its origin, its match with a posted copy, and a
// signed account of its capture.
import assert from "node:assert/strict";
import { captureAccountStatement } from "@civicsmith/found-signatures";
import type { SigningKey } from "@civicsmith/kernel-credentials";
import { sha256 } from "@civicsmith/kernel-grammar";
import { readBundle } from "@civicsmith/kernel-record";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { takeCopy } from "@civicsmith/workers-test/copies";
import {
  addCaptureAccount,
  answerSuggestion,
  captureAccounts,
  corroborateCopy,
  corroborationOf,
  declareOrigin,
  heldAt,
  heldSuggestions,
  matchesRecorded,
  originReader,
  originsDeclared,
  releaseDocuments,
  retireDocument,
  suggestHeldCapture,
  suggestionsAnswered,
  wantSuggestions,
  withdrawMatch,
} from "../../contract.ts";
import { zip } from "./archive.ts";
import { bytesOf, codeOf, DUES, TIPS, value, world } from "./world.ts";

const PLAN = "https://city.example.org/plan.pdf";

export const Cases = casesObject({
  // canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
  "a suggestion stands until a member answers it, and one dismissed comes back only for something new": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [document, question] = [await w.bring("ann", "a lease"), await w.question()];
    const suggested = { document, question, reason: "Both name the lessee.", connects: ["the lessee"] };
    assert.equal(await w.refused("ann", suggestHeldCapture, suggested), "class_refused");
    const standing = await w.done("assistant", suggestHeldCapture, suggested);
    const { suggestion } = standing;
    assert.deepEqual(await w.done("bo", heldSuggestions, { question }), [standing]);
    // One that stands is answered again, whatever more is named.
    const more = { ...suggested, connects: ["the lessee", "the year"] };
    assert.deepEqual(await w.done("assistant", suggestHeldCapture, more), standing);

    // A member who wants none is shown none, and nobody else's are changed.
    await w.done("bo", wantSuggestions, { wanted: false });
    assert.deepEqual(await w.done("bo", heldSuggestions, { question }), []);
    assert.deepEqual(await w.done("cy", heldSuggestions, { question }), [standing]);
    await w.done("bo", wantSuggestions, { wanted: true });

    assert.deepEqual(await w.done("bo", answerSuggestion, { suggestion, taken: false }), { ended: true });
    assert.equal(await w.refused("cy", answerSuggestion, { suggestion, taken: true }), "suggestion_unknown");
    assert.equal(await w.refused("assistant", suggestHeldCapture, suggested), "suggestion_dismissed");
    assert.equal(
      await w.refused("assistant", suggestHeldCapture, { ...suggested, connects: [] }),
      "suggestion_dismissed",
    );
    const second = await w.done("assistant", suggestHeldCapture, more);
    assert.notEqual(second.suggestion, suggestion);
    await w.done("ann", answerSuggestion, { suggestion: second.suggestion, taken: true });
    assert.deepEqual(await w.done("assistant", suggestHeldCapture, suggested), second, "it was taken up");
    assert.deepEqual(await w.done("ann", heldSuggestions, { question }), []);
    assert.deepEqual(suggestionsAnswered(w.reviewing), { taken: 1, dismissed: 1 });
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
  "a run is answered the suggestion it made and never another run's, and members see and answer the like of both once":
    async (state, env) => {
      const w = await world(state, env);
      const [document, question] = [await w.bring("ann", "a lease"), await w.question()];
      const suggested = { document, question, reason: "Both name the lessee.", connects: ["the lessee"] };
      const first = await w.done("assistant", suggestHeldCapture, suggested);
      const other = await w.done("assistant-bo", suggestHeldCapture, { ...suggested, reason: "One lessee." });
      assert.notEqual(other.suggestion, first.suggestion);
      assert.deepEqual(await w.done("assistant", suggestHeldCapture, suggested), first);
      assert.deepEqual(await w.done("assistant-bo", suggestHeldCapture, suggested), other);
      assert.deepEqual(await w.done("cy", heldSuggestions, { question }), [first]);
      await w.done("cy", answerSuggestion, { suggestion: first.suggestion, taken: false });
      assert.deepEqual(await w.done("cy", heldSuggestions, { question }), []);
      assert.equal(await w.refused("assistant-bo", suggestHeldCapture, suggested), "suggestion_dismissed");
      assert.deepEqual(suggestionsAnswered(w.reviewing), { taken: 0, dismissed: 1 });
    },

  // canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
  "of several runs' suggestions the one answered last governs, and answers that cover all another names end it too":
    async (state, env) => {
      const w = await world(state, env);
      const [document, question] = [await w.bring("ann", "a lease"), await w.question()];
      const naming = (...connects: string[]) => ({ document, question, reason: "Both name them.", connects });
      const first = await w.done("assistant", suggestHeldCapture, naming("the lessee"));
      const second = await w.done("assistant-bo", suggestHeldCapture, naming("the year"));
      await w.done("cy", answerSuggestion, { suggestion: second.suggestion, taken: false });
      assert.deepEqual(await w.done("cy", heldSuggestions, { question }), [first]);
      await w.done("cy", answerSuggestion, { suggestion: first.suggestion, taken: true });
      assert.deepEqual(await w.done("assistant", suggestHeldCapture, naming("the lessee")), first);

      const third = await w.done("assistant", suggestHeldCapture, naming("the street"));
      await w.done("assistant-bo", suggestHeldCapture, naming("the year", "the street"));
      await w.done("cy", answerSuggestion, { suggestion: third.suggestion, taken: false });
      assert.deepEqual(await w.done("cy", heldSuggestions, { question }), []);
      assert.equal(await w.refused("assistant", suggestHeldCapture, naming("the lessee")), "suggestion_dismissed");
    },

  // canon:ceh9dm — A question the viewer may not see is withheld whole from the list
  "a suggestion is known only to who sees its document and its question": async (state, env) => {
    const w = await world(state, env);
    const [open, hidden] = [await w.question(), await w.question([DUES])];
    const document = await w.bring("ann", "a lease", { limitedTo: [DUES] });
    const words = { reason: "Both name the lessee.", connects: [] };
    const { suggestion } = await w.done("assistant", suggestHeldCapture, { document, question: open, ...words });
    assert.deepEqual(await w.done("bo", heldSuggestions, { question: open }), []);
    assert.equal(await w.refused("bo", heldSuggestions, { question: hidden }), "purpose_unknown");
    assert.equal(await w.refused("bo", answerSuggestion, { suggestion, taken: true }), "suggestion_unknown");
    assert.equal((await w.done("cy", heldSuggestions, { question: open })).length, 1);
    const other = { document, question: document, ...words };
    assert.equal(await w.refused("assistant", suggestHeldCapture, other), "purpose_unknown");
    // Once released it is no held capture, and nothing more is suggested of it.
    const release = { documents: [{ document, seen: null }], reason: "I read it.", alike: null };
    assert.equal((await w.done("ann", releaseDocuments, release))[0]?.outcome.ok, true);
    assert.deepEqual(await w.done("cy", heldSuggestions, { question: open }), []);
    assert.equal(
      await w.refused("assistant", suggestHeldCapture, { document, question: hidden, ...words }),
      "not_collected",
    );
  },

  // canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
  "a document's origin is what a member last declared, else what its address names": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", "https://agendas.example.org/today", "an agenda");
    const [given, limited] = [await w.bring("ann", "given"), await w.bring("ann", "l", { limitedTo: [DUES] })];
    const originOf = originReader(w.reviewing);
    const ann = await w.as("ann");
    assert.deepEqual([originOf(ann, document), originOf(ann, given)], [{ origin: "agendas" }, { origin: null }]);
    const says = { document, system: "permits", reason: "Its number is a permit's." };
    assert.equal(await w.refused("ann", declareOrigin, { ...says, system: "tides" }), "system_unknown");
    assert.equal(await w.refused("dee", declareOrigin, says), "capability_missing");
    await w.done("bo", declareOrigin, says);
    assert.deepEqual(originOf(ann, document), { origin: "permits" });
    await w.done("ann", declareOrigin, { ...says, system: "agendas", reason: "It is an agenda after all." });
    const { origin, declared } = await w.done("dee", originsDeclared, { document });
    assert.deepEqual(
      [origin, declared.map((one) => [one.system, one.by])],
      [
        { system: "agendas", by: "declaration" },
        [
          ["agendas", "ann"],
          ["permits", "bo"],
        ],
      ],
    );
    await w.done("ann", declareOrigin, { document: limited, system: "permits", reason: "It says so." });
    assert.deepEqual(originOf(await w.as("bo"), limited), { origin: null });
  },

  // canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
  // canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
  "a member's match of a document in hand with a posted copy corroborates each": async (state, env) => {
    const w = await world(state, env);
    const archive = await w.bring("ann", zip({ "plan.pdf": "%PDF-1.7\nin hand\n%%EOF" }), { name: "all.zip" });
    await w.settle();
    const capture = sha256(bytesOf("%PDF-1.7\nin hand\n%%EOF"));
    const [cut] = (await w.done("ann", heldAt, { at: { capture }, after: null, limit: 1 })).items;
    const held = cut?.document ?? assert.fail("the archive's file is held");
    const posted = await w.fetched("ann", PLAN, "as posted");
    const other = await w.fetched("ann", `${PLAN}/2`, "another");
    const limited = await w.bring("ann", "l", { limitedTo: [TIPS] });
    const match = { held, posted, reason: "Page by page." };
    assert.equal(await w.refused("ann", corroborateCopy, { ...match, held: other }), "not_in_hand");
    for (const wrong of [archive, limited, held])
      assert.equal(await w.refused("ann", corroborateCopy, { ...match, posted: wrong }), "not_posted");
    assert.equal(await w.refused("cy", corroborateCopy, { ...match, held: limited }), "document_unknown");
    assert.equal(await w.refused("bo", corroborateCopy, { ...match, reason: "" }), "words_malformed");
    w.use(posted, "scan_threat");
    assert.equal(await w.refused("bo", corroborateCopy, match), "document_not_in_use");
    w.use(posted, null);
    await w.done("bo", corroborateCopy, { ...match, reason: "Page by page.\nThe seals too." });
    await w.done("bo", corroborateCopy, { ...match, held: limited });
    const of = async (who: "ann" | "cy", document: typeof held) =>
      value(corroborationOf(w.reviewing, await w.as(who), document)).map((one) => one.record);
    assert.deepEqual([await of("ann", held), await of("ann", other)], [[posted], []]);
    assert.deepEqual([(await of("ann", posted)).sort(), await of("cy", posted)], [[held, limited].sort(), [held]]);
    assert.equal(codeOf(corroborationOf(w.reviewing, await w.as("cy"), limited)), "document_unknown");
  },

  // canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
  // canon:gse9ge — Retirement is refused while a live edge cites the item
  "a match is withdrawn by a member who didn't record it, whatever became of its documents, is told with both, and can be recorded again":
    async (state, env) => {
      const w = await world(state, env);
      const [held, limited] = [await w.bring("ann", "in hand"), await w.bring("ann", "l", { limitedTo: [TIPS] })];
      const posted = await w.fetched("ann", PLAN, "as posted");
      for (const document of [held, posted])
        await w.done("ann", releaseDocuments, { documents: [{ document, seen: null }], reason: "Read.", alike: null });
      const pair = { held, posted };
      await w.done("ann", corroborateCopy, { ...pair, reason: "Page by page." });
      const first = { ...pair, by: "ann", at: w.now(), reason: "Page by page.", withdrawn: null };
      w.wait(1000);
      await w.done("ann", corroborateCopy, { held: limited, posted, reason: "The seals." });
      const toldTo = async (who: "ann" | "cy", document = posted, after: string | null = null, limit = 9) =>
        w.done(who, matchesRecorded, { document, after, limit });
      assert.deepEqual(
        (await toldTo("ann")).items.map((one) => one.held),
        [limited, held],
      );
      assert.deepEqual(await toldTo("cy", posted, null, 1), { items: [first], next: null });

      const retire = (document: string) => w.ask("ann", retireDocument, { document, reason: "It was replaced." });
      assert.equal(codeOf(await retire(posted)), "retirement_cited");
      value(await retire(held));
      const reason = "It is an earlier draft.";
      const round = { held: posted, posted: held, reason };
      assert.equal(await w.refused("bo", withdrawMatch, round), "not_matched");
      w.use(posted, "scan_threat");
      assert.deepEqual(await w.done("bo", withdrawMatch, { ...pair, reason }), pair);
      const withdrawn = { ...first, withdrawn: { by: "bo", at: w.now(), reason } };
      assert.equal(await w.refused("bo", withdrawMatch, { ...pair, reason }), "not_matched");
      w.use(posted, null);
      const corroborating = async () => value(corroborationOf(w.reviewing, await w.as("cy"), posted));
      assert.deepEqual([await corroborating(), await toldTo("cy", held)], [[], { items: [withdrawn], next: null }]);

      w.wait(1000);
      await w.done("bo", corroborateCopy, { ...pair, reason: "It is the same after all." });
      assert.deepEqual(
        (await corroborating()).map((one) => one.record),
        [held],
      );
      const again = { ...pair, by: "bo", at: w.now(), reason: "It is the same after all.", withdrawn: null };
      const page = await toldTo("cy", posted, null, 1);
      assert.deepEqual(
        [page.items, await toldTo("cy", posted, page.next, 1)],
        [[again], { items: [withdrawn], next: null }],
      );
      for (const one of [held, limited]) await w.done("bo", withdrawMatch, { held: one, posted, reason });
      value(await retire(posted));
    },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a match's reason and its withdrawal's that are the address are cut with it": async (state, env) => {
    const w = await world(state, env);
    const kept = "https://records.example.org/search";
    const [held, posted] = [await w.bring("bo", "in hand"), await w.fetched("ann", `${kept}?q=Doe`, "what was found")];
    const pair = { held, posted, reason: `${kept}?q=Doe` };
    await w.done("bo", corroborateCopy, pair);
    await w.done("bo", withdrawMatch, pair);
    await w.cutBack(posted, kept);
    const { items } = await w.done("cy", matchesRecorded, { document: held, after: null, limit: 9 });
    assert.deepEqual(
      items.map((one) => [one.reason, one.withdrawn?.reason]),
      [[kept, kept]],
    );
    assert.deepEqual(
      value(readBundle(w.record, await w.as("bo"), held)).edges.map((edge) => edge.note),
      [kept],
    );
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "who recorded a match stays with the document in hand when the posted copy is expunged, told to nobody, and leaves a tombstone when it goes itself":
    async (state, env) => {
      const w = await world(state, env);
      const [held, gone] = [await w.bring("ann", "in hand"), await w.bring("ann", "in hand too")];
      const [first, second] = [await w.fetched("ann", PLAN, "one"), await w.fetched("ann", `${PLAN}/2`, "two")];
      for (const pair of [
        { held, posted: first },
        { held, posted: second },
        { held: gone, posted: second },
      ])
        await w.done("ann", corroborateCopy, { ...pair, reason: "Page by page." });
      await w.expunge(first);
      await w.expunge(gone);
      for (const document of [held, second]) {
        const { items } = await w.done("ann", matchesRecorded, { document, after: null, limit: 9 });
        assert.deepEqual(
          items.map((one) => [one.held, one.posted]),
          [[held, second]],
        );
      }
      const copy = takeCopy(kernelStore, state, w.store, "@civicsmith/slice-export");
      const acts = Object.entries(copy.rows).find(([table]) => table.endsWith("match_act"))?.[1];
      assert.deepEqual(
        acts?.map((act) => [act.document, Number(act.n), act.posted]),
        [
          [held, 1, first],
          [held, 2, second],
        ],
      );
      const markers = Object.values(copy.markers).flat() as readonly { readonly table: string; readonly key: object }[];
      assert.deepEqual(
        markers.filter(({ table }) => table === "match_act").map(({ key }) => key),
        [{ document: gone }],
      );
    },

  // canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
  "the member who captured a document signs an account of it, over its words and its bytes": async (state, env) => {
    const w = await world(state, env);
    const document = await w.bring("ann", "a lease");
    const words = "The clerk copied it while I waited.";
    const capture = sha256(bytesOf("a lease")) as unknown as Parameters<typeof captureAccountStatement>[0];
    const { key, signature } = await w.sign("ann", captureAccountStatement(capture, words));
    const account = { document, words, signature, key: key as SigningKey };
    assert.equal(await w.refused("bo", addCaptureAccount, account), "not_the_capturer");
    const altered = { ...account, words: `${words} Twice.` };
    assert.equal(await w.refused("ann", addCaptureAccount, altered), "signature_refused");
    w.keys.delete("ann");
    assert.equal(await w.refused("ann", addCaptureAccount, account), "signature_refused");
    w.keys.set("ann", key);
    const added = await w.done("ann", addCaptureAccount, account);
    assert.deepEqual([added.by, added.words, added.signature, added.key], ["ann", words, signature, key]);
    assert.deepEqual(await w.done("ann", addCaptureAccount, account), added, "given twice, it is held once");
    assert.deepEqual(await w.done("dee", captureAccounts, { document }), [added]);
  },
});

import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { publicDocketRebuild } from "@civicsmith/slice-public-docket";
import { createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DUES, TIPS } from "@civicsmith/world-docket";
import { asCoveredCopy, publish } from "@civicsmith/world-docket/cases";
import { citationsMoved, publishedLane, settleCaseNumbers } from "../../contract.ts";
import { codesTold, placed, told } from "./support.ts";
import { world } from "./world.ts";

const DAY = 86_400_000;
const LEASE = "The Board approved the lease of pier one.";
const VOTE = "The motion carried, five to none.";
const FIRST = `${LEASE}\n\n${VOTE}\n`;

export const Cases = casesObject({
  // canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  // canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
  "the owners alone are told, once for each newer copy, of a passage that no longer stands there": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("minutes", FIRST);
    const finding = await w.claimed("lease", "The lease was approved without a vote", FIRST, { document, para: 0 });
    const { case: of } = await publish(w, { project: TIPS, findings: [finding] });
    await w.settle();
    const moved = () => w.done("bo", citationsMoved, { case: of, after: null, limit: 10 });
    const none = { items: [], next: null, untold: [], laterLost: false, of: "copies_you_may_see" };
    assert.deepEqual(await moved(), none);

    w.clock.advance(DAY);
    await w.fetched("minutes", `The Board met.\n\n${LEASE}\n\n${VOTE}\n`);
    assert.deepEqual(await moved(), none, "it stands elsewhere in the copy");
    assert.deepEqual(await codesTold(w, "bo"), []);

    w.clock.advance(DAY);
    const newer = await w.fetched("minutes", `The motion failed for want of a second.\n\n${VOTE}\n`);
    const expected = { edition: 1, document, newer, quoted: LEASE, survives: { grade: "not_found" } };
    assert.deepEqual(await moved(), { ...none, items: [expected] });
    const items = await told(w, "bo");
    assert.deepEqual(
      items.map((one) => [one.summary.code, one.detail.code, one.kind.class]),
      [["not_found", "newer_copy", "noticed"]],
    );
    assert.deepEqual(await codesTold(w, "ann"), []);
    assert.equal(await w.refused("ann", citationsMoved, { case: of, after: null, limit: 10 }), "not_an_owner");

    // A newer edition that quotes the same passage raises nothing for the same pair.
    await publish(w, { project: TIPS, findings: [finding] }, of);
    await w.pass(DAY / 24);
    assert.deepEqual(await codesTold(w, "bo"), ["edition_owed"]);
    const [again] = (await moved()).items;
    assert.equal(again?.edition, 2, "and whoever asks is told still");
    // Nor does one that states the document by a sealed fingerprint, under which the passage has another address.
    await publish(w, { project: TIPS, findings: [finding], over: asCoveredCopy }, of);
    await w.pass(DAY / 24);
    assert.deepEqual(await codesTold(w, "bo"), ["edition_owed", "edition_owed"]);
  },

  // canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
  // canon:mb132s — An item carries its basis, and one about a public body shows how it was derived or says it cannot
  "a newer copy nobody can read is told of at once, never as compared, and no item names a document its reader may not see":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("minutes", FIRST);
      // Nothing in the record cites it, so that it may be limited.
      const papers = [await w.paper(document, FIRST)];
      const finding = { key: "lease", question: "INQ-2026-aaaaaaaaaaaaaaaa", claim: "It was leased", papers };
      await publish(w, { project: TIPS, findings: [finding] });
      await w.settle();
      w.clock.advance(DAY);
      const held = "Nothing was approved.\n";
      w.verdicts.set(sha256(bytesOf(held)), ["Eicar-Signature"]);
      const newer = await w.fetched("minutes", held);
      const onPassages = async () => (await told(w, "bo")).filter((one) => one.kind.class === "noticed");
      const [item, ...more] = await onPassages();
      assert.equal(more.length, 0);
      assert.deepEqual([item?.summary.code, item?.summary.values.why], ["undetermined", "there_held"]);
      assert.deepEqual(item?.basis.derivation, { shown: false, why: "undetermined" });
      const named = async () => {
        const items = await onPassages();
        return items.map((one) => one.basis.rests.filter(({ kind }) => kind === "document").map(({ id }) => id));
      };
      assert.deepEqual(await named(), [[document, newer]]);
      await w.limit(document, [DUES]);
      assert.deepEqual(await named(), [[newer]]);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:cs5gc8 — An undetermined answer names its cause, and keeps facts about the document apart from facts about the record
  "a document that can't be compared is named with why, and never read as unmoved": async (state, env) => {
    const w = await world(state, env);
    const finding = await w.claimed("lease", "The lease was approved without a vote", FIRST);
    const { case: of } = await publish(w, { project: TIPS, findings: [finding] });
    await w.settle();
    await w.hold(FIRST);
    const { items, untold } = await w.done("bo", citationsMoved, { case: of, after: null, limit: 10 });
    assert.deepEqual([items, untold], [[], [{ document: finding.papers[0]?.document, why: "not_in_use" }]]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "of a case whose newest edition a copy put back lacks, no older one's passages are answered in its place, and it is said":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("minutes", FIRST);
      const finding = await w.claimed("lease", "The lease was approved without a vote", FIRST, { document, para: 0 });
      const { case: of } = await publish(w, { project: TIPS, findings: [finding] });
      await w.settle();
      w.clock.advance(DAY);
      await w.fetched("minutes", `The motion failed for want of a second.\n\n${VOTE}\n`);
      const moved = () => w.done("bo", citationsMoved, { case: of, after: null, limit: 10 });
      assert.equal((await moved()).items.length, 1);
      publicDocketRebuild(w.publicDocket).rebuild(null);
      await w.done("bo", settleCaseNumbers, {
        case: of,
        project: TIPS,
        edition: { number: 2, sha256: sha256("the second edition") },
        entry: null,
        why: "The old address shows it.",
      });
      const none = { items: [], next: null, untold: [], of: "copies_you_may_see" };
      assert.deepEqual(await moved(), { ...none, laterLost: true });
      assert.deepEqual(await codesTold(w, "bo"), ["not_looked_for"]);
    },

  // canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
  "the published lane gives each edition and each entry of a case about something asked for, on its day": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { entity } = await w.done("ann", createEntity, { kind: "body", label: "The Port", aliases: [] });
    const claim = "The lease was approved without a vote";
    const finding = await w.claimed("lease", claim, FIRST, { about: [entity] });
    const { case: of } = await publish(w, { project: TIPS, findings: [finding] });
    await w.settle();
    const day = w.today();
    w.clock.advance(DAY);
    await placed(w, {
      place: "standing_granted",
      case: of,
      edition: 1,
      holder: "Tenants' Union",
      reason: "They asked.",
    });
    const lane = publishedLane(w.signing);
    const ctx = await w.as("ann");
    const read = (over: readonly string[], from: string | null = null) => {
      const answer = lane(ctx, { over: over as never, from, to: null });
      return answer.ok ? answer.value.map((one) => [one.id, one.kind, one.lane, one.when?.value]) : answer.code;
    };
    assert.deepEqual(read([entity]), [
      [`${of}#edition-1`, "edition_published", "what_we_did", day],
      [`${of}#entry-1`, "entry_standing_granted", "what_we_did", w.today()],
    ]);
    assert.equal(read([entity], w.today()).length, 1);
    assert.deepEqual(read([]), []);
  },
});

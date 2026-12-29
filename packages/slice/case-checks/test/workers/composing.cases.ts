// A case composed: what it states of its documents and accounts, from what the record holds, and what it wants of them.
import assert from "node:assert/strict";
import { contentAddress } from "@civicsmith/found-passages";
import { sha256 } from "@civicsmith/kernel-grammar";
import { recordObservation, typePart } from "@civicsmith/slice-content";
import { markPhoto } from "@civicsmith/slice-renditions";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { paragraph } from "@civicsmith/world/slice-content";
import { composed, drafted, finding, PIXEL, wants } from "./support.ts";
import { world } from "./world.ts";

const MINUTES = "Item 7. The Board approved the lease.\n\nNo vote was taken.";
const passageOf = (document: string, para: number) => ({ document, place: paragraph(para) });
/** What a case still wants of a part that this test is about. */
const wanted = (made: Parameters<typeof wants>[0], part: string) =>
  wants(made).filter((one) => !one.startsWith("readable") || one === `readable ${part}`);

export const Cases = casesObject({
  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  "a page the team fetched is stated with its site, its custody and its author, and wants a word where nothing confirms it":
    async (state, env) => {
      const w = world(state, env);
      const address = "https://port.example.gov/minutes";
      const { document } = await capture(w, address, MINUTES);
      const draft = await drafted(w, [await finding(w, [document])], [document], { role: "relied_on" });
      const made = await composed(w, draft);
      assert.deepEqual(wanted(made, "materials"), ["self_attested_acknowledged"]);
      const [one] = made.evidence.facts.materials ?? [];
      if (one === undefined || one.is === "observation") assert.fail("no document");
      assert.deepEqual([one.origin, one.sealed, one.captureGrade], [address, false, "B"]);
      assert.deepEqual(one.source, { named: "port.example.gov", basis: "published_it" });
      assert.deepEqual(one.author, { named: "port.example.gov" });
      assert.deepEqual(
        one.custody.map(({ who, did }) => [who, did]),
        [
          [{ named: "port.example.gov" }, "served it"],
          [{ member: { level: "team" } }, "brought it into the team's record"],
        ],
      );
      // Its text travels with it, and each file is one the case would carry.
      assert.deepEqual(made.files.map(({ sha256 }) => sha256).sort(), [one.sha256, one.text].sort());
    },

  // canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "a document from an unnamed source states every when by its day, and wants how they know": async (state, env) => {
    const w = world(state, env);
    const { document } = await bring(w, MINUTES);
    await givenBySomeone(w, document);
    const draft = await drafted(w, [await finding(w, [document])], [document]);
    const made = await composed(w, draft);
    assert.deepEqual(wanted(made, "materials"), ["credit", "how_they_know", "knows_source"]);
    const [one] = made.evidence.facts.materials ?? [];
    if (one === undefined || one.source === null || !("withheld" in one.source)) assert.fail("no unnamed source");
    assert.deepEqual([one.source.knows, one.origin, one.archivedCopy], [null, null, null]);
    assert.deepEqual(made.withheld.length, 1);
    assert.doesNotMatch(JSON.stringify(one), /T\d\d:|clerk at the counter/);
  },

  // canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
  "a member's account is vouched for by its author, by the level they chose": async (state, env) => {
    const w = world(state, env);
    const { observation } = await w.done("ann", recordObservation, {
      words: "Nobody voted.",
      observedAt: "2026-12-01",
      where: null,
      basis: "I stood there.",
      relays: null,
      project: null,
      draft: null,
    } as never);
    const draft = await drafted(w, [await finding(w, [observation])], []);
    const made = await composed(w, draft);
    assert.deepEqual(wanted(made, "materials"), ["credit"]);
    const [one] = made.evidence.facts.materials ?? [];
    if (one?.is !== "observation") assert.fail("no account");
    assert.deepEqual([one.source, one.attestations[0]?.by, one.travels.as], [null, "member", "whole"]);
    assert.doesNotMatch(JSON.stringify(one), /"ann"/);
  },

  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
  "a passage of a document in which something is covered is quoted as its copy has it, at an address of its own":
    async (state, env) => {
      const w = world(state, env);
      const text = `${MINUTES}\n\nMr. Ruiz, 123 Elm Street, Oakland, CA 94607, spoke against it.`;
      const { document, bytes } = await capture(w, "https://port.example.gov/minutes", text);
      const rests = [passageOf(document, 0), passageOf(document, 2)];
      const draft = await drafted(w, [await finding(w, rests)], [document], { covers: true });
      const made = await composed(w, draft);
      const [chained] = made.evidence.facts.chain ?? [];
      const passages = chained?.legs.flatMap((leg) => ("passages" in leg ? leg.passages : [])) ?? [];
      assert.equal(passages[0]?.quoted, "Item 7. The Board approved the lease.");
      assert.match(passages[1]?.quoted ?? "", /^Mr\. Ruiz, .*spoke against it\.$/);
      assert.doesNotMatch(JSON.stringify(made.evidence.facts), /Elm Street/);
      const [one] = made.evidence.facts.materials ?? [];
      assert.deepEqual([one?.travels.as, passages[0]?.capture], ["covered_copy", one?.sha256]);
      // The original's own fingerprint, by which what is covered could be found by trying, stands nowhere.
      assert.ok(!JSON.stringify(made.evidence.facts).includes(sha256(bytes)));
    },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:yybfhc — A typing is authored text: its fidelity is undetermined and stated, and no machine's letter bounds it
  "what a member typed is quoted, and its fingerprint told, only where nothing of it is covered": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const says = "Mr. Ruiz, 123 Elm Street, Oakland, CA 94607, spoke against it.";
    const { document } = await capture(w, "https://port.example.gov/minutes", `${MINUTES}\n\n${says}`);
    const photo = await bring(w, PIXEL, { name: "board.png" });
    const area = { box: [0, 0, 1, 1], shows: "person", reason: null } as never;
    await w.done("ann", markPhoto, { document: photo.document, areas: [area] });
    await w.pass(SECOND);
    const whole = { kind: "document", ref: "document" };
    const typed = async (of: string, place: unknown, words: string) => {
      const { address } = await w.done("ann", typePart, { document: of, place: place as never, typed: words });
      return { target: { kind: "content", document: of, address } } as never;
    };
    const composedOf = async (rests: never, documents: readonly string[]) => {
      const made = await composed(w, await drafted(w, [await finding(w, [rests])], documents, { covers: true }));
      const { facts } = made.evidence;
      return { again: wants(made).includes("cited_again"), told: JSON.stringify(facts), facts };
    };
    const vote = await composedOf(await typed(document, paragraph(1), "No vote was taken."), [document]);
    assert.deepEqual([vote.again, vote.told.includes(sha256("No vote was taken."))], [false, true]);
    const spoke = await composedOf(await typed(document, paragraph(2), says), [document]);
    assert.deepEqual(
      [spoke.again, spoke.told.includes(sha256(says)), spoke.told.includes("Elm")],
      [true, false, false],
    );
    // A photo has no words to be read, so what is typed stands for all of it, and is told by nothing.
    const { again, told, facts } = await composedOf(
      await typed(photo.document, whole, "Jane Doe, 9 Elm Row, denied"),
      [],
    );
    assert.deepEqual([again, told.includes("Jane Doe")], [false, false]);
    const [leg] = facts.chain?.[0]?.legs ?? [];
    const own = contentAddress(facts.materials?.[0]?.sha256 as never, whole as never, null, sha256);
    assert.equal(leg !== undefined && "address" in leg.target && leg.target.address, own);
  },
});

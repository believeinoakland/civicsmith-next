// What an owner is told of a case before anyone signs it; and the numbers of cases and findings in a copy put back, which
// may lack what the team published since it was made.
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { type CaseDocument, writeCaseDocument } from "@civicsmith/slice-case-document";
import { publicDocketRebuild, settleNumbers } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { rebuilt } from "@civicsmith/workers-test/copies";
import { findingEdition, foreseeEdition, publishedCases, settleFinding } from "../../contract.ts";
import {
  ANA_M,
  BO_M,
  CLAIM,
  CY_M,
  caseOf,
  clearing,
  DAY,
  finding,
  json,
  LEASE_Q,
  MINUTES,
  newCase,
  now,
  OTHER_PROJECT,
  order,
  PROJECT,
  place,
  publish,
  refused,
  revised,
  value,
  type World,
  world,
} from "./support.ts";

/** A case whose finding has another version than the fixtures' own, by its claim. */
const claiming = (of: Id<"CASE">, claim: string, edition: number, over: Partial<CaseDocument> = {}): CaseDocument =>
  caseOf(of, { chain: [finding({ claim })], ...over }, [{ key: "lease", edition }]);
const digestOf = (doc: CaseDocument) => {
  const [its] = doc.findings;
  assert.ok(its !== undefined);
  return its.sha256;
};

/** A copy of the team is put back here, as the docket is told of it. */
const comeBack = (w: World): void => {
  w.clock.advance(DAY);
  rebuilt(publicDocketRebuild(w.docket));
  w.clock.advance(1_000);
};

export const Cases = casesObject({
  // canon:36t8tj — The checks before signing
  // canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
  "an owner is told of everything that would refuse a case, and anyone else that they own nothing of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    await publish(w, caseOf(one));
    const foreseen = (doc: CaseDocument, by = ANA_M) => foreseeEdition(w.publication, writeCaseDocument(doc), by);
    const fine = caseOf(two, { title: "The same lease again" });
    assert.deepEqual(value(foreseen(fine)), []);

    const by = { case: one, entry: await place(w, one, order("seal", [{ part: "material", material: MINUTES }])) };
    const words = {
      case: one,
      entry: await place(w, one, order("seal", [{ part: "field", edition: 1, at: "title" }])),
    };
    w.clock.advance(-2 * DAY);
    const doc = claiming(two, CLAIM, 4);
    const told = value(foreseen(doc));
    const codes = told.map(({ refused: code }) => code);
    assert.deepEqual(
      new Set(codes),
      new Set(["finding_edition_differs", "material_under_order", "words_under_order", "signing_misdated"]),
    );
    assert.deepEqual(told[0], { refused: "finding_edition_differs", detail: { finding: "lease" } });
    assert.ok(told.some(({ detail }) => json(detail) === json({ file: MINUTES, order: by })));
    assert.ok(told.some(({ detail }) => json(detail) === json({ at: "title", order: words })));
    // Signing refuses it for the first of these.
    const [first] = told;
    refused(await clearing(w, doc), first?.refused ?? "", first?.detail);
    w.clock.advance(2 * DAY);

    assert.deepEqual(value(foreseen(doc, CY_M)), [{ refused: "signer_not_owner", detail: {} }]);
    refused(foreseeEdition(w.publication, "not a case", ANA_M), "case_format_unknown", { at: null });
    refused(foreseen({ ...fine, team: { ...fine.team, slug: "another-team" as never } }), "team_differs");
    assert.deepEqual(
      publishedCases(w.publication, null, null, 5).items.map((its) => its.case),
      [one],
      "and nothing is stored",
    );
  },

  // canon:krb8v7 — A published case is revised only as a new edition
  // canon:6cn64k — A finding serves many cases, and a project may span several
  "in a copy put back no edition and no version of a finding is numbered until an owner has compared it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, drawn] = [newCase(w), newCase(w)];
    const receipt = await publish(w, caseOf(one));
    comeBack(w);

    const versions = ["It was never voted on", "The vote came after the signing"] as const;
    refused(await clearing(w, revised(w, one)), "numbers_unsure");
    refused(
      await clearing(w, caseOf(drawn, { title: "Drawn before" })),
      "numbers_unsure",
      {},
      "one never published too",
    );
    const last = { number: 1, sha256: receipt.document };
    value(settleNumbers(w.docket, { case: one, project: PROJECT }, { edition: last, entry: null }, ANA_M));
    // A version held here keeps its number; another may be one the copy lacks.
    await publish(w, revised(w, one));
    const fresh = newCase(w);
    const doc = claiming(fresh, versions[0], 2);
    refused(await clearing(w, doc), "numbers_unsure", { finding: "lease" });

    const its = { finding: LEASE_Q, project: OTHER_PROJECT };
    const lost = digestOf(claiming(fresh, versions[1], 2));
    const settle = (later: Parameters<typeof settleFinding>[2], by = BO_M) =>
      settleFinding(w.publication, its, later, by);
    refused(settle([], CY_M), "signer_not_owner");
    refused(settle([{ edition: 1, sha256: lost }]), "numbers_unsure", {}, "another text has that number here");
    refused(settle([{ edition: 2, sha256: digestOf(caseOf(one)) }]), "numbers_unsure", {}, "that text has another");
    value(settle([{ edition: 2, sha256: lost }]));
    assert.equal(findingEdition(w.publication, LEASE_Q, lost), 2, "a lost version keeps the number it had");
    refused(await clearing(w, doc), "finding_edition_differs", { finding: "lease" });
    await publish(w, claiming(fresh, versions[0], 3));

    // Put back once more, it is compared once more, and what was found before still has its number.
    comeBack(w);
    const later = newCase(w);
    refused(await clearing(w, claiming(later, versions[1], 2)), "numbers_unsure", { finding: "lease" });
    assert.equal(findingEdition(w.publication, LEASE_Q, lost), 2);
    value(settle([]));
    assert.equal(findingEdition(w.publication, LEASE_Q, sha256("a new version")), 4);
    await publish(w, claiming(later, versions[1], 2));

    // One number is never two texts', though an owner says of it otherwise later: the later word governs.
    const [first, second] = [sha256("one text of version nine"), sha256("another text of version nine")];
    const numbers = () => [first, second].map((digest) => findingEdition(w.publication, LEASE_Q, digest));
    value(settle([{ edition: 9, sha256: first }]));
    assert.deepEqual(numbers(), [9, 10]);
    comeBack(w);
    value(settle([{ edition: 9, sha256: second }]));
    assert.deepEqual(numbers(), [10, 9]);

    // A question begun since needs no comparing.
    const begun = "INQ-2026-0077-begun-since" as Id<"INQ">;
    const asked = { chain: [finding({ inquiry: begun, claim: "It is all new" })] };
    const another = newCase(w);
    refused(await clearing(w, caseOf(another, asked)), "numbers_unsure", { finding: "lease" });
    w.now.begun.set(begun, now(w));
    value(await clearing(w, caseOf(another, asked)));
  },

  // canon:krb8v7 — A published case is revised only as a new edition
  "a case that lost its last edition gets no other": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    comeBack(w);
    const lost = { number: 2, sha256: sha256("an edition this copy lacks") };
    value(settleNumbers(w.docket, { case: of, project: PROJECT }, { edition: lost, entry: null }, ANA_M));
    refused(await clearing(w, revised(w, of)), "numbers_unsure");
  },
});

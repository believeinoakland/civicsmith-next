// Court orders: whatever one names is gone from every read and every file, in every edition, case and docket that has
// it, until a later order ends it. What is shown is gathered whole and searched, so a read that forgets an order fails.
import assert from "node:assert/strict";
import { evaluate, type Figure, type Recipe } from "@civicsmith/found-calc";
import { type Id, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type CaseDocument, orderedWords, type Sentence, writeCaseDocument } from "@civicsmith/slice-case-document";
import { type CaseLeg, calculationKey, calculationResults, writeCalculationInput } from "@civicsmith/slice-case-facts";
import {
  anyFindingWithheld,
  docketEntryAt,
  docketOf,
  type EntryBody,
  type OrderedPart,
} from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  caseFileOf,
  editionsNaming,
  editionsOf,
  findingAt,
  linkPublished,
  movesAfter,
  nextEdition,
  placesCarrying,
  publishedCases,
  publishedEdition,
  publishedFileSize,
  readPublishedFile,
  signaturesOf,
  whereIs,
} from "../../contract.ts";
import {
  at,
  CLAIM,
  captured,
  caseOf,
  clearing,
  clearingEntry,
  contentLeg,
  DREDGING_Q,
  document,
  documentOfFile,
  entryOf,
  file,
  finding,
  LEASE,
  LEASE_ID,
  LEASE_Q,
  MINUTES,
  MINUTES_ID,
  MINUTES_TEXT,
  newCase,
  now,
  order,
  own,
  PREPARED,
  place,
  publish,
  QUOTED,
  REPLY,
  refused,
  response,
  revised,
  runCaseFiles,
  said,
  target,
  unseal,
  value,
  type World,
  world,
} from "./support.ts";

const whole = { offset: 0, length: 4_000_000 };
const SECRET_TITLE = "Title of INFO-2026-0001-port-minutes";
const HEARD = "The clerk read the lease aloud";
const SIDE = "Approved with no vote";
const DONE = "The Board approved the lease with none";
const WHY = "The agenda listed the lease as a report";
const CAME = "The Board now lists leases as votes";

/** A case in which much is said of the minutes, and the claim stands in fields of its own alone. */
function rich(of: Id<"CASE">): Partial<CaseDocument> {
  const first = caseOf(of);
  const [minutes, lease] = [
    { to: "leg", finding: "lease", leg: 0 },
    { to: "leg", finding: "lease", leg: 1 },
  ] as const;
  const carried = { on: "2026-08-20", carriedBy: { level: "team" }, carriedAt: first.preparedAt } as const;
  const aboutLease: Sentence = said("The lease names the Port of Oakland.", {
    cites: [{ to: "leg", finding: "lease", leg: 1 }],
  });
  return {
    statements: {
      ...first.statements,
      says: [aboutLease],
    },
    account: [
      said('The minutes say "approved the lease on March 3, 2024".', {
        cites: [{ to: "leg", finding: "lease", leg: 0 }],
      }),
      said("The minutes are held by the city.", { cites: [{ to: "material", material: MINUTES }], as: "opinion" }),
      aboutLease,
    ],
    timeline: {
      theyDid: [
        { when: null, what: HEARD, source: { material: MINUTES } },
        { when: null, what: "The lease was signed", source: { material: LEASE } },
      ],
      weDid: [],
    },
    determinations: [
      {
        determination: "DETR-2026-2k7m2p9qa3xtn6bw" as Id<"DETR">,
        act: { what: "It approved the lease", office: "The Port Board", when: null, actedBy: [] },
        rests: [{ from: "this_case", finding: "lease" }],
        norms: [
          {
            norm: "STD-2026-0001-port-rules" as Id<string>,
            title: "Port rules",
            citedAs: "Port rules, section 4",
            portion: null,
            inForce: { answer: "in_force", because: "it was adopted in 2019" },
            binding: { answer: "binds", body: "The Port Board", because: "the council adopted it" },
            outcome: "noncompliant",
            asked: { says: "Every lease is put to a vote", shownBy: [{ notCarried: true }] },
            done: { says: DONE, shownBy: [minutes, { notCarried: true }] },
            questions: [],
          },
        ],
        cause: { says: WHY, shownBy: [minutes, lease] },
        by: { level: "team" },
        at: first.preparedAt,
      },
    ],
    outcomes: [
      {
        ...carried,
        is: "success",
        success: "GAIN-2026-2k7m2p9qa3xtn6bw" as Id<"GAIN">,
        says: CAME,
        shownBy: [{ to: "material", material: MINUTES }],
      },
    ],
    contradictions: [
      {
        findings: ["lease"],
        standing: "in_tension",
        acknowledged: { by: { level: "team" }, at: first.preparedAt },
        sides: [
          { at: { to: "leg", finding: "lease", leg: 0 }, says: SIDE },
          { at: { to: "leg", finding: "lease", leg: 1 }, says: "Signed after a vote" },
        ],
        publisherSays: null,
      },
    ],
  };
}

/** What an edition states of the findings of the one before it. */
const findingsBefore = (before: CaseDocument["previous"]) =>
  before !== null && "findings" in before ? before.findings : assert.fail("it states none");

const decode = (given: Uint8Array): string => new TextDecoder().decode(given);

/** Everything a reader can be given, but the ten reads made for the packages that judge by the record. */
async function shown(w: World): Promise<string> {
  const all: unknown[] = [];
  const digests = new Set<Sha256Hex>();
  for (const its of publishedCases(w.publication, null, null, 200).items) {
    all.push(its);
    for (const { edition } of editionsOf(w.publication, its.case)) {
      all.push(value(publishedEdition(w.publication, at(its.case, edition))));
      const caseFile = value(caseFileOf(w.publication, at(its.case, edition)));
      all.push(caseFile);
      digests.add(caseFile.sha256);
      for (const { sha256: digest } of caseFile.manifest.files) digests.add(digest);
    }
    for (const entry of value(docketOf(w.docket, its.case, null, 200)).items) {
      all.push(entry);
      digests.add(entry.sha256);
      if ("entry" in entry.says && "captured" in entry.says.entry.body && entry.says.entry.body.captured !== null)
        digests.add(entry.says.entry.body.captured.sha256);
    }
  }
  all.push(movesAfter(w.publication, null, 200).items);
  for (const digest of digests) {
    const read = await readPublishedFile(w.publication, digest, whole);
    const size = publishedFileSize(w.publication, digest);
    const where = whereIs(w.publication, digest);
    // The three answers for one digest agree.
    const code = read.ok ? null : read.code;
    assert.deepEqual([size.ok ? null : size.code, where.ok ? null : where.code], [code, code]);
    if (read.ok) all.push(decode(read.value.bytes));
  }
  return JSON.stringify(all);
}

const pathOf = (w: World, of: Id<"CASE">, path: string, edition = 1): Sha256Hex =>
  value(caseFileOf(w.publication, at(of, edition))).manifest.files.find((one) => one.path === path)?.sha256 ??
  assert.fail(path);

const facts = (w: World, of: Id<"CASE">, edition = 1): CaseDocument => {
  const { document: its } = value(publishedEdition(w.publication, at(of, edition)));
  assert.ok(its.shown === "in_part");
  return its.facts as unknown as CaseDocument;
};

const says = (text: string): EntryBody => ({ kind: "disclosure", shelf: "listed", says: text, captured: null });

export const Cases = casesObject({
  // canon:0dzqr5 — A court order addressed to the team is complied with, never silently
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  // canon:h8z6wy — A court order's hold ends only by a later order's signed docket entry, which names the order it ends and what it ends it for
  "an order over a claim reaches the same words wherever they are the whole of a field, and ends whole": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two, none] = [newCase(w), newCase(w), newCase(w)];
    await publish(w, caseOf(one, rich(one)));
    w.clock.advance(1_000);
    await publish(w, revised(w, one, { account: rich(one).account ?? [] }));
    await publish(w, caseOf(two, rich(two)));
    const plain = finding({ claim: "Nobody recorded a vote" });
    await publish(w, caseOf(none, { ...rich(none), chain: [plain] }, [{ key: "lease", edition: 2 }]));
    const quoting = await place(w, two, says(CLAIM));
    const before = await shown(w);
    assert.ok(before.includes(CLAIM));
    const editions = [at(one), at(one, 2), at(two)];
    const read = () => editions.map((ref) => value(publishedEdition(w.publication, ref)).document);
    const wholeBefore = read();

    const part: OrderedPart = { part: "field", edition: 1, at: "chain[0].claim" };
    const itself = { case: one, entry: 1 };
    refused(await clearingEntry(w, entryOf(w, one, order("redact", [part], CLAIM))), "words_under_order", {
      at: "body.says",
      order: itself,
    });
    const by = { case: one, entry: await place(w, one, order("redact", [part])) };
    // The one sentence of the second edition that has the claim in a longer text is not found, as the contract says.
    const during = await shown(w);
    assert.ok(!during.replaceAll(`${CLAIM}.`, "").includes(CLAIM));
    const withholding = { part, at: "chain[0].claim", effect: "redact", by };
    assert.deepEqual(facts(w, one).chain[0]?.claim, withholding);
    assert.equal(facts(w, one).title, "The harbor lease");
    assert.deepEqual(facts(w, one, 2).chain[0]?.claim, withholding);
    assert.deepEqual(findingsBefore(facts(w, one, 2).previous)[0]?.claim, {
      ...withholding,
      at: "previous.findings[0].claim",
    });
    assert.deepEqual(facts(w, two).chain[0]?.claim, withholding);
    const stamp = { at: now(w), is: "ordered", by, effect: "redact", parts: [part], endedBy: [] };
    for (const ref of editions)
      assert.deepEqual(value(publishedEdition(w.publication, ref)).standing.stamps, [stamp], JSON.stringify(ref));
    assert.equal(value(publishedEdition(w.publication, at(none))).document.shown, "whole");
    assert.deepEqual(value(docketEntryAt(w.docket, two, quoting)).says, { withheld: by });
    for (const path of ["case.md", "complete-edition.html", "findings/lease/finding.json"])
      for (const ref of editions)
        refused(
          await readPublishedFile(w.publication, pathOf(w, ref.case, path, ref.edition), whole),
          "file_withheld",
          { order: by },
        );
    assert.ok(whereIs(w.publication, MINUTES).ok);
    const at1 = value(findingAt(w.publication, at(two), LEASE_Q));
    assert.deepEqual([at1.claim, at1.role], [null, "relied_on"]);
    assert.equal(anyFindingWithheld(w.docket), false);
    const told = movesAfter(w.publication, null, 200).items.flatMap((move) =>
      move.happened === "ordered" ? [[move.case, move.edition, move.by, move.effect]] : [],
    );
    assert.deepEqual(told, [
      [one, 1, by, "redact"],
      [one, 2, by, "redact"],
      [two, 1, by, "redact"],
    ]);

    // Nothing says the words again: not another case, not the next edition, not an entry.
    const again = { ...rich(newCase(w)), chain: [finding({ question: "Was there a vote?" })] };
    refused(await clearing(w, caseOf(newCase(w), again, [{ key: "lease", edition: 3 }])), "words_under_order", {
      at: "chain[0].claim",
      order: by,
    });
    refused(await clearingEntry(w, entryOf(w, two, says(` ${CLAIM.replace(" ", "\n")}`))), "words_under_order", {
      at: "body.says",
      order: by,
    });
    // The very finding is withheld as the file it is.
    const finding1 = pathOf(w, one, "findings/lease/finding.json");
    refused(await clearing(w, caseOf(newCase(w), rich(one))), "material_under_order", { file: finding1, order: by });
    // The case can still be revised, saying that the claim is withheld.
    const next = nextEdition(w.publication, one);
    assert.deepEqual(findingsBefore(next.previous)[0]?.claim, { withheldBy: by });
    assert.deepEqual(next.withheld.map((its) => its.at).sort(), ["chain[0].claim", "previous.findings[0].claim"]);
    w.clock.advance(1_000);
    const { claim: _, ...rest } = findingsBefore(next.previous)[0] ?? assert.fail("no finding");
    const { statements, ...others } = rich(one);
    const stated = revised(w, one, { ...others, chain: [plain] }, [{ key: "lease", edition: 2 }]);
    const said3 = { ...stated.statements, says: statements?.says ?? [] };
    const openly = { ...next.previous, findings: [{ ...rest, claim: CLAIM }] } as CaseDocument["previous"];
    refused(await clearing(w, { ...stated, statements: said3, previous: openly }), "edition_stale");
    await publish(w, { ...stated, statements: said3 });
    assert.ok(value(publishedEdition(w.publication, at(one, 3))).document.shown === "whole");

    const ending = await place(w, one, unseal(1));
    assert.deepEqual(read(), wholeBefore);
    assert.ok((await shown(w)).includes(CLAIM));
    assert.deepEqual(value(publishedEdition(w.publication, at(two))).standing.stamps, [
      { ...stamp, endedBy: [ending] },
    ]);
    assert.ok("text" in value(docketEntryAt(w.docket, two, quoting)).says);
    refused(await clearingEntry(w, entryOf(w, one, unseal(1))), "order_unmatched");
  },

  "an order over a document reaches every file of it, and all that is said of it but its id and digest": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    await publish(w, caseOf(one, rich(one)));
    await publish(w, caseOf(two, rich(two)));
    const minutes = file("the minutes of the port board");
    const same: EntryBody = {
      ...(response() as Extract<EntryBody, { kind: "response" }>),
      captured: {
        sha256: minutes,
        sealed: false,
        copy: null,
        origin: "a second copy",
        grade: null,
        archived: null,
        carried: true,
      },
    };
    const brought = await place(w, two, same);
    const by = { case: one, entry: await place(w, one, order("seal", [{ part: "material", material: MINUTES }])) };
    const during = await shown(w);
    for (const words of [
      QUOTED,
      SECRET_TITLE,
      HEARD,
      SIDE,
      DONE,
      CAME,
      "approved the lease on March 3",
      "the minutes",
      "a second copy",
    ])
      assert.ok(!during.includes(words), words);
    // What is said of the lease, and what only cites the minutes and quotes nothing, stays; and so does what something
    // else the case carries shows as well.
    for (const words of [
      WHY,
      "The minutes are held by the city.",
      "The lease was signed",
      "Signed after a vote",
      CLAIM,
    ])
      assert.ok(during.includes(words), words);
    const its = facts(w, two);
    assert.equal(its.materials[0]?.sha256, MINUTES);
    assert.equal(its.materials[0]?.document, MINUTES_ID);
    assert.deepEqual(
      value(publishedEdition(w.publication, at(two)))
        .standing.withheld.map((one) => one.at)
        .filter((one) => !one?.startsWith("materials[0].")),
      [
        "chain[0].legs[0].passages[0]",
        "determinations[0].norms[0].done",
        "outcomes[0].says",
        "timeline.theyDid[0]",
        "contradictions[0].sides[0]",
        "account[0]",
      ],
    );
    for (const digest of [MINUTES, MINUTES_TEXT, pathOf(w, two, `materials/${MINUTES}/material.sig`)]) {
      refused(whereIs(w.publication, digest), "file_withheld", { order: by });
      refused(publishedFileSize(w.publication, digest), "file_withheld", { order: by });
    }
    assert.ok(whereIs(w.publication, LEASE).ok);
    assert.deepEqual(value(docketEntryAt(w.docket, two, brought)).says, { withheld: by });
    // Its id and digest are still given, so its naming is not withheld.
    const naming = editionsNaming(w.publication, { capture: MINUTES }, null, 5).items;
    assert.deepEqual(
      naming.map((one) => one.withheld),
      [null, null],
    );
    assert.equal(value(signaturesOf(w.publication, at(two))).length, 3);

    // It cannot be published again, carried or only named, nor brought to a docket.
    const refusal = { file: MINUTES, order: by };
    const third = newCase(w);
    const lease = finding({ question: "Was there a vote?" });
    refused(
      await clearing(w, caseOf(third, { ...rich(third), chain: [lease] }, [{ key: "lease", edition: 2 }])),
      "material_under_order",
      refusal,
    );
    refused(await clearingEntry(w, entryOf(w, one, same)), "material_under_order", refusal);
    await place(w, one, unseal(by.entry));
    assert.ok(whereIs(w.publication, MINUTES).ok);
    await place(w, one, same);
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "words quoted from a sealed document are gone from every docket and case, and are not said again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, two, three] = [newCase(w), newCase(w), newCase(w)];
    await publish(w, caseOf(one, rich(one)));
    w.clock.advance(1_000);
    const what = 'We now quote the minutes: "approved the lease on March 3, 2024".';
    const cites = [{ to: "leg", finding: "lease", leg: 0 }] as const;
    const statements = { ...caseOf(one).statements, says: rich(one).statements?.says ?? [] };
    await publish(
      w,
      revised(w, one, { ...rich(one), statements: { ...statements, what_changed: [said(what, { cites })] } }),
    );
    await publish(w, caseOf(two));
    // A case that does not have the document at all, and has its words as a title.
    await publish(w, caseOf(three, { ...onLease(three), title: SIDE }, [{ key: "dredging" }]));
    const announced = await place(w, one, { kind: "new_edition", shelf: "listed", newer: 2, whatChanged: [what] });
    const quoted = await place(w, two, says(QUOTED));
    const plain = await place(w, two, says("The clerk wrote back."));
    const texts = [
      value(docketEntryAt(w.docket, one, announced)).sha256,
      value(docketEntryAt(w.docket, two, quoted)).sha256,
    ];
    const part: OrderedPart = { part: "material", material: MINUTES };
    const itself = { case: one, entry: announced + 1 };
    refused(
      await clearingEntry(w, entryOf(w, one, order("seal", [part], HEARD), { edition: 2 })),
      "words_under_order",
      { at: "body.says", order: itself },
    );
    const by = { case: one, entry: await place(w, one, order("seal", [part]), { edition: 2 }) };
    const during = await shown(w);
    for (const words of [what, QUOTED, SIDE, HEARD]) assert.ok(!during.includes(words), words);
    assert.deepEqual(value(docketEntryAt(w.docket, one, announced)).says, { withheld: by });
    assert.deepEqual(value(docketEntryAt(w.docket, two, quoted)).says, { withheld: by });
    assert.ok("text" in value(docketEntryAt(w.docket, two, plain)).says);
    for (const digest of texts)
      refused(await readPublishedFile(w.publication, digest, whole), "file_withheld", { order: by });
    assert.deepEqual(facts(w, three).title, { part, at: "title", effect: "seal", by });
    assert.equal(value(publishedEdition(w.publication, at(three))).standing.stamps.length, 1);
    // Who the document came from is said of the lease too, and stays there.
    assert.deepEqual(facts(w, two).materials[1]?.author, { named: "City Clerk" });

    // The next edition leaves the document out, and may not say its words elsewhere.
    w.clock.advance(1_000);
    const next = (over: Partial<CaseDocument>) => {
      const its = onLease(one);
      const changed = [own("We left out the minutes.")];
      return revised(
        w,
        one,
        { ...its, statements: { ...caseOf(one).statements, ...its.statements, what_changed: changed }, ...over },
        [{ key: "dredging" }],
      );
    };
    refused(await clearing(w, next({ title: SIDE })), "words_under_order", { at: "title", order: by });
    const bar = { capture: "B", connection: "C", declaredAt: PREPARED, reason: QUOTED } as const;
    refused(await clearing(w, next({ bar })), "words_under_order", { at: "bar.reason", order: by });
    refused(await clearingEntry(w, entryOf(w, two, says(what))), "words_under_order", { at: "body.says", order: by });
    await publish(w, next({}));

    await place(w, one, unseal(by.entry), { edition: 2 });
    const after = await shown(w);
    for (const words of [QUOTED, SIDE, HEARD]) assert.ok(after.includes(words), words);
  },

  "an edition that only shares a file an order withholds is stamped, says so, and is told of": async (state, env) => {
    const w = await world(state, env);
    const [one, two, three] = [newCase(w), newCase(w), newCase(w)];
    await publish(w, caseOf(one));
    await publish(w, caseOf(two));
    const reply = file(REPLY);
    const sharing = onLease(three);
    const chain = (sharing.chain ?? []).map((one) => ({
      ...one,
      legs: [...one.legs, contentLeg(reply, "INFO-2026-0004-reply", "We put it to a vote.")],
    }));
    const materials = [
      ...(sharing.materials ?? []),
      document(reply, "INFO-2026-0004-reply", { text: file("the reply, as text") }),
    ];
    await publish(w, caseOf(three, { ...sharing, chain, materials }, [{ key: "dredging" }]));
    const brought = await place(w, one, response());
    const told = () =>
      movesAfter(w.publication, null, 200).items.flatMap((move) =>
        move.happened === "ordered" ? [[move.case, move.effect]] : [],
      );
    const parts: readonly (readonly [OrderedPart, Id<"CASE">, Sha256Hex])[] = [
      [{ part: "entry", entry: brought }, three, reply],
      // A role is no words, so the same finding elsewhere is reached as the file it is.
      [{ part: "field", edition: 1, at: "chain[0].legs[0].role" }, two, pathOf(w, two, "findings/lease/finding.json")],
    ];
    let before = 0;
    for (const [part, sharer, digest] of parts) {
      const by = { case: one, entry: await place(w, one, order("seal", [part])) };
      refused(await readPublishedFile(w.publication, digest, whole), "file_withheld", { order: by });
      const its = value(publishedEdition(w.publication, at(sharer)));
      assert.equal(its.document.shown, "whole");
      assert.deepEqual(its.standing.withheld, [{ part, at: null, effect: "seal", by }]);
      const stamp = { at: now(w), is: "ordered", by, effect: "seal", parts: [part] };
      assert.deepEqual(its.standing.stamps, [{ ...stamp, endedBy: [] }]);
      assert.deepEqual(told().slice(before), [
        [one, "seal"],
        [sharer, "seal"],
      ]);
      const ending = await place(w, one, unseal(by.entry));
      const { standing } = value(publishedEdition(w.publication, at(sharer)));
      assert.deepEqual([standing.withheld, standing.stamps], [[], [{ ...stamp, endedBy: [ending] }]]);
      before = told().length;
    }
  },

  "an order over a document reaches the figures and tables a calculation was given from it, and one over a figure its file":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      const [rent, asked]: readonly Figure[] = [
        { value: "4200", sign: "+", precision: "exact", asRead: "4,200 a month" },
        { value: "3100", sign: "+", precision: "exact", asRead: "3,100 a month" },
      ];
      assert.ok(rent !== undefined && asked !== undefined);
      const recipe: Recipe = {
        method: "bio-calc/1",
        inputs: [
          { name: "rent", kind: "figure" },
          { name: "asked", kind: "figure" },
        ],
        steps: [{ as: "over", op: "difference", a: "rent", b: "asked" }],
        output: "over",
      };
      const evaluation = evaluate(recipe, { rent, asked }, {});
      assert.ok(evaluation.ok);
      const input = (name: string, figure: Figure, from: Sha256Hex) =>
        ({
          name,
          is: "figure",
          figure,
          sha256: file(writeCalculationInput(figure)),
          readFrom: [from],
          people: false,
          carried: true,
        }) as const;
      const inputs = [input("rent", rent, LEASE), input("asked", asked, MINUTES)];
      const calculation = "CALC-2026-0001-rent-over" as Id<"CALC">;
      const leg = {
        target: target({ kind: "calculation", calculation }),
        role: "supports",
        ground: null,
        facts: finding().legs[0]?.facts,
      } as unknown as CaseLeg;
      await publish(
        w,
        caseOf(of, {
          chain: [finding({ legs: [...finding().legs, leg] })],
          calculations: [
            {
              calculation,
              question: "How far over the asking rent was it?",
              terms: { counts: "Rent over the asking rent", population: null, definition: null, measuresOn: null },
              period: { value: "2024", precision: "edtf", zone: "America/Los_Angeles" },
              kind: null,
              recipe,
              methodNote: null,
              settings: { calendar: null, identifiers: [] },
              moneyFacts: null,
              inputs,
              results: calculationResults(evaluation),
              resultKey: calculationKey(recipe, inputs, "bio-calc/1"),
              workbook: null,
              method: "bio-calc/1",
              recomputed: "agrees",
              disclosed: null,
            },
          ],
        }),
      );
      const [rentFile, askedFile] = inputs.map((its) => its.sha256);
      assert.ok(rentFile !== undefined && askedFile !== undefined);
      const by = await place(w, of, order("seal", [{ part: "material", material: LEASE }]));
      const figure = "calculations[0].inputs[0].figure";
      assert.ok(value(publishedEdition(w.publication, at(of))).standing.withheld.some((its) => its.at === figure));
      refused(whereIs(w.publication, rentFile), "file_withheld", { order: { case: of, entry: by } });
      assert.ok(whereIs(w.publication, askedFile).ok);
      await place(w, of, unseal(by));
      const part: OrderedPart = { part: "field", edition: 1, at: "calculations[0].inputs[1].figure.asRead" };
      const own = { case: of, entry: await place(w, of, order("seal", [part])) };
      refused(whereIs(w.publication, askedFile), "file_withheld", { order: own });
      assert.ok(whereIs(w.publication, rentFile).ok);
    },

  "an order over a whole edition leaves what others carry, and the case can be revised": async (state, env) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    const memo = file("a memo only the first edition carries");
    const first = caseOf(one, {
      chain: [finding({ legs: [...finding().legs, contentLeg(memo, "INFO-2026-0004-memo", "Skip the vote.")] })],
      materials: [...caseOf(one).materials, document(memo, "INFO-2026-0004-memo", { text: MINUTES_TEXT })],
      title: "The first title",
    });
    const receipt = await publish(w, first);
    await publish(w, caseOf(two, {}, [{ key: "lease", edition: 2 }]));
    const by = { case: one, entry: await place(w, one, order("remove", [{ part: "edition" }])) };
    const part = { part: "edition" } as const;
    const read = value(publishedEdition(w.publication, at(one)));
    assert.deepEqual([read.document, read.sha256], [{ shown: "withheld" }, sha256(writeCaseDocument(first))]);
    assert.deepEqual(read.standing.withheld, [{ part, at: null, effect: "remove", by }]);
    const during = await shown(w);
    for (const words of ["Skip the vote.", "The first title", "a memo only"]) assert.ok(!during.includes(words), words);
    // The manifest's paths state the findings' keys, which are words of the withheld text.
    for (const digest of [memo, receipt.document, receipt.manifest])
      refused(await readPublishedFile(w.publication, digest, whole), "file_withheld", { order: by });
    // What the other case carries stays there.
    assert.ok((await readPublishedFile(w.publication, MINUTES, whole)).ok);
    assert.equal(value(publishedEdition(w.publication, at(two))).document.shown, "whole");
    assert.equal(publishedCases(w.publication, null, null, 5).items.find((its) => its.case === one)?.title, null);
    const its = value(findingAt(w.publication, at(one), LEASE_Q));
    assert.deepEqual([its.claim, its.role], [null, "relied_on"]);
    assert.equal(anyFindingWithheld(w.docket), true);
    assert.deepEqual(
      editionsNaming(w.publication, { id: LEASE_Q }, null, 5).items.map((its) => its.withheld),
      [by, null],
    );

    const { previous } = nextEdition(w.publication, one);
    const withheldBy = { withheldBy: by };
    assert.deepEqual(previous, {
      edition: 1,
      document: receipt.document,
      preparedAt: first.preparedAt,
      title: withheldBy,
      findings: [{ inquiry: LEASE_Q, claim: withheldBy, role: withheldBy, strength: withheldBy }],
    });
    w.clock.advance(1_000);
    await publish(w, revised(w, one, {}, [{ key: "lease", edition: 2 }]));
    assert.equal(value(publishedEdition(w.publication, at(one, 2))).document.shown, "whole");
    await place(w, one, unseal(by.entry));
    assert.equal(anyFindingWithheld(w.docket), false);
  },

  "an order over a whole edition, or its text, withholds what the next edition, already published, says of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of, { title: "The first title" }));
    w.clock.advance(1_000);
    await publish(w, revised(w, of, { title: "The second title" }));
    assert.ok((await shown(w)).includes("The first title"));
    const second = () => value(publishedEdition(w.publication, at(of, 2)));
    const paths = ["title", "findings[0].claim", "findings[0].role", "findings[0].strength"];
    const parts: OrderedPart[] = [{ part: "edition" }, { part: "file", edition: 1, path: "case.md" }];
    for (const [i, part] of parts.entries()) {
      const by = { case: of, entry: await place(w, of, order("remove", [part])) };
      const { document: its, standing } = second();
      assert.equal(its.shown, "in_part");
      assert.deepEqual(
        standing.withheld.map((one) => [one.at, one.by]),
        paths.map((path) => [`previous.${path}`, by]),
      );
      assert.equal(standing.stamps.length, i + 1);
      const during = await shown(w);
      assert.ok(!during.includes("The first title"));
      assert.ok(during.includes("The second title"));
      await place(w, of, unseal(by.entry));
      assert.equal(second().document.shown, "whole");
    }
  },

  "an order over a document's file, by its path, is over each of its files; over a signed text, over all it says":
    async (state, env) => {
      const w = await world(state, env);
      const [one, two, three] = [newCase(w), newCase(w), newCase(w)];
      for (const of of [one, two, three]) await publish(w, caseOf(of, rich(of)));
      const over = (path: string): OrderedPart => ({ part: "file", edition: 1, path });
      const original = over(`materials/${MINUTES}/original`);
      const by = { case: one, entry: await place(w, one, order("seal", [original])) };
      for (const digest of [MINUTES, MINUTES_TEXT])
        refused(await readPublishedFile(w.publication, digest, whole), "file_withheld", { order: by });
      assert.ok(whereIs(w.publication, pathOf(w, one, `materials/${MINUTES}/material.sig`)).ok);
      for (const of of [one, two]) {
        const { document: its, standing } = value(publishedEdition(w.publication, at(of)));
        assert.equal(its.shown, "whole");
        assert.deepEqual(standing.withheld, [{ part: original, at: null, effect: "seal", by }]);
        assert.equal(standing.stamps.length, 1);
      }
      await place(w, one, unseal(by.entry));

      const text = { case: two, entry: await place(w, two, order("seal", [over("case.md")])) };
      assert.deepEqual(value(publishedEdition(w.publication, at(two))).document, { shown: "withheld" });
      for (const path of ["case.md", "complete-edition.html"])
        refused(await readPublishedFile(w.publication, pathOf(w, two, path), whole), "file_withheld", { order: text });
      assert.ok(whereIs(w.publication, LEASE).ok);
      assert.equal(value(publishedEdition(w.publication, at(three))).document.shown, "whole");
      await place(w, two, unseal(text.entry));

      // A finding's text says the claim, the question and the quotations, which the case's text says too.
      await place(w, three, order("remove", [over("findings/lease/finding.json")]));
      const during = await shown(w);
      for (const words of [QUOTED, "Was the harbor lease put to a vote?", "Minutes that record a vote"])
        assert.ok(!during.includes(words), words);
      assert.ok(during.includes(HEARD));
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a manifest is withheld, with its archives, while a finding's key or a document's digest that its paths state is":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      const { manifest } = await publish(w, caseOf(of));
      await runCaseFiles(w);
      const { archives } = value(caseFileOf(w.publication, at(of)));
      assert.ok(archives.state === "written");
      const digests = [manifest, ...archives.parts.map((one) => one.sha256)];
      const over = (path: string): OrderedPart => ({ part: "field", edition: 1, at: path });
      for (const path of ["chain[0].key", "chain[0]", "findings[0].key", "findings", "materials[0].sha256"]) {
        const by = { case: of, entry: await place(w, of, order("seal", [over(path)])) };
        for (const digest of digests) {
          refused(await readPublishedFile(w.publication, digest, whole), "file_withheld", { order: by });
          refused(whereIs(w.publication, digest), "file_withheld", { order: by });
        }
        await place(w, of, unseal(by.entry));
      }
      // The claim is in no path, so the manifest stays, though not the archive that holds the text.
      const by = { case: of, entry: await place(w, of, order("seal", [over("chain[0].claim")])) };
      assert.ok((await readPublishedFile(w.publication, manifest, whole)).ok);
      refused(await readPublishedFile(w.publication, digests[1] ?? manifest, whole), "file_withheld", { order: by });
      await place(w, of, unseal(by.entry));
      for (const digest of digests) assert.ok((await readPublishedFile(w.publication, digest, whole)).ok);
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a case's signature whose own file an order withholds is not given beside its text": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    const signature = () => {
      const { document: its } = value(publishedEdition(w.publication, at(of)));
      return its.shown === "whole" ? its.signature : assert.fail(its.shown);
    };
    const given = signature();
    assert.notEqual(given, null);
    const entry = await place(w, of, order("seal", [{ part: "file", edition: 1, path: "case.md.sig" }]));
    assert.equal(signature(), null);
    await place(w, of, unseal(entry));
    assert.equal(signature(), given);
  },

  "a role or a strength an order names is withheld in what the next edition says of it too": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    w.clock.advance(1_000);
    await publish(w, revised(w, of));
    const [role, letter] = ["findings[0].role", "findings[0].strength.capture"].map(
      (path): OrderedPart => ({ part: "field", edition: 1, at: path }),
    );
    assert.ok(role !== undefined && letter !== undefined);
    const by = { case: of, entry: await place(w, of, order("seal", [role, letter])) };
    const paths = (edition: number) =>
      value(publishedEdition(w.publication, at(of, edition))).standing.withheld.map((one) => one.at);
    assert.deepEqual(paths(1), ["findings[0].role", "findings[0].strength.capture"]);
    assert.deepEqual(paths(2), ["previous.findings[0].role", "previous.findings[0].strength.capture"]);
    // The next edition states only the second, whose own role is not withheld.
    assert.equal(findingsBefore(nextEdition(w.publication, of).previous)[0]?.role, "relied_on");

    // Part of an order may be ended, and the rest stands.
    refused(await clearingEntry(w, entryOf(w, of, unseal(by.entry, [role, { part: "edition" }]))), "order_unmatched", {
      part: 1,
    });
    const ending = await place(w, of, unseal(by.entry, [role]));
    assert.deepEqual(paths(2), ["previous.findings[0].strength.capture"]);
    refused(await clearingEntry(w, entryOf(w, of, unseal(by.entry, [role]))), "order_unmatched", { part: 0 });
    const [stamp] = value(publishedEdition(w.publication, at(of))).standing.stamps;
    assert.ok(stamp?.is === "ordered");
    assert.deepEqual([stamp.parts, stamp.endedBy], [[role, letter], [ending]]);
  },

  "of two orders over one thing, it stays withheld until both end": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    const title: OrderedPart = { part: "field", edition: 1, at: "title" };
    const first = await place(w, of, order("seal", [title]));
    const second = await place(w, of, order("remove", [title], "Another judge ordered the same."));
    await place(w, of, unseal(first));
    assert.deepEqual(facts(w, of).title, {
      part: title,
      at: "title",
      effect: "remove",
      by: { case: of, entry: second },
    });
    assert.equal(publishedCases(w.publication, null, null, 5).items[0]?.title, null);
    await place(w, of, unseal(second));
    assert.equal(publishedCases(w.publication, null, null, 5).items[0]?.title, "The harbor lease");
  },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "an entry that carries a copy made of its document is found by that file's digest and by the sealed fingerprint":
    async (state, env) => {
      const w = await world(state, env);
      const [one, two] = [newCase(w), newCase(w)];
      await publish(w, caseOf(one, rich(one)));
      await publish(w, caseOf(two, rich(two)));
      const [cleaned, sealed] = [file("the letter, cleaned"), sha256("the line its original is sealed in")];
      const disclosure = (over: object): EntryBody => ({
        kind: "disclosure",
        shelf: "listed",
        says: "We learned more",
        captured: { ...captured("the letter"), sha256: sealed, sealed: true, ...over },
      });
      w.now.bytes.set(documentOfFile(sealed), sha256("the letter itself"));
      const carrying = disclosure({ copy: { as: "cleaned_copy", copy: cleaned, nothingToClean: false } });
      const docket = { case: one, entry: await place(w, one, carrying) };
      const stating = { case: two, entry: await place(w, two, disclosure({ carried: false })) };
      const at = [{ docket, as: "captured_copy" }];
      assert.deepEqual(placesCarrying(w.publication, [cleaned, sealed]), [
        { file: cleaned, at },
        { file: sealed, at: [] },
      ]);

      // Each of the two digests names it to an order, which reaches both entries on the document by the fingerprint.
      const by = { case: one, entry: await place(w, one, order("seal", [{ part: "material", material: sealed }])) };
      refused(whereIs(w.publication, cleaned), "file_withheld", { order: by });
      for (const its of [docket, stating])
        assert.ok("withheld" in value(docketEntryAt(w.docket, its.case, its.entry)).says);
      refused(await clearingEntry(w, entryOf(w, two, disclosure({ carried: false }))), "material_under_order", {
        file: sealed,
        order: by,
      });
      // An order that goes without its copy is complied with all the same.
      const bare = { ...order("seal", [{ part: "edition" }]), captured: { ...captured("the letter"), sha256: sealed } };
      const complied = { ...bare, captured: { ...bare.captured, sealed: true, carried: false } } as EntryBody;
      assert.ok((await clearingEntry(w, entryOf(w, two, complied))).ok);
      await place(w, one, unseal(by.entry));
      const again = { case: one, entry: await place(w, one, order("seal", [{ part: "material", material: cleaned }])) };
      refused(whereIs(w.publication, cleaned), "file_withheld", { order: again });

      // By the copy an entry carries, what the editions say of the same document goes too.
      const copy = { as: "cleaned_copy", copy: file("the minutes, cleaned"), nothingToClean: false };
      w.now.bytes.set(documentOfFile(MINUTES), MINUTES);
      await place(w, two, disclosure({ sha256: MINUTES, copy }));
      assert.ok((await shown(w)).includes(QUOTED));
      const last = {
        case: two,
        entry: await place(w, two, order("seal", [{ part: "material", material: copy.copy }])),
      };
      const during = await shown(w);
      for (const words of [QUOTED, SECRET_TITLE, HEARD]) assert.ok(!during.includes(words), words);
      refused(whereIs(w.publication, MINUTES_TEXT), "file_withheld", { order: last });
    },

  // canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
  "an order over an entry withholds its text, its captured copy and the reason it put on a stamp": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    const reply = await place(w, of, response());
    const withdrawn = await place(w, of, { kind: "withdrawal", shelf: "listed", reason: "Bo Chen asked us to" });
    const parts = [
      { part: "entry", entry: reply },
      { part: "entry", entry: withdrawn },
    ] as const;
    const by = { case: of, entry: await place(w, of, order("seal", parts)) };
    const during = await shown(w);
    for (const words of [REPLY, "Bo Chen asked us to"]) assert.ok(!during.includes(words), words);
    const { standing, document: its } = value(publishedEdition(w.publication, at(of)));
    assert.equal(its.shown, "whole");
    assert.equal(standing.withdrawn, true);
    assert.deepEqual(standing.stamps[0], { at: now(w), is: "withdrawn", entry: withdrawn, reason: { withheld: by } });
    const read = value(docketEntryAt(w.docket, of, reply));
    assert.deepEqual([read.kind, read.says], ["response", { withheld: by }]);
    refused(whereIs(w.publication, file(REPLY)), "file_withheld", { order: by });
    refused(await clearingEntry(w, entryOf(w, of, response())), "material_under_order", {
      file: file(REPLY),
      order: by,
    });
    await place(w, of, unseal(by.entry));
    assert.ok((await shown(w)).includes(REPLY));
  },

  "an order must name what is there, in an edition its entry concerns": async (state, env) => {
    const w = await world(state, env);
    const [of, other] = [newCase(w), newCase(w)];
    await publish(w, caseOf(of));
    await publish(w, caseOf(other, { ...onLease(other) }, [{ key: "dredging" }]));
    w.clock.advance(1_000);
    await publish(w, revised(w, of));
    const unmatched: readonly OrderedPart[] = [
      { part: "field", edition: 1, at: "chain[9].claim" },
      { part: "field", edition: 1, at: "Title" },
      { part: "field", edition: 1, at: "title." },
      { part: "field", edition: 1, at: "title.length" },
      { part: "field", edition: 1, at: "chain[00].claim" },
      { part: "field", edition: 2, at: "title" },
      { part: "file", edition: 1, path: "manifest.json" },
      { part: "file", edition: 2, path: "case.md" },
      { part: "entry", entry: 9 },
      { part: "material", material: sha256("nobody's document") },
    ];
    for (const part of unmatched)
      refused(
        await clearingEntry(w, entryOf(w, of, order("seal", [{ part: "edition" }, part]))),
        "order_unmatched",
        { part: 1 },
        JSON.stringify(part),
      );
    // A document only another case has is not this case's to name.
    refused(
      await clearingEntry(w, entryOf(w, other, order("seal", [{ part: "material", material: MINUTES }]))),
      "order_unmatched",
      { part: 0 },
    );
    // An order about every edition may name a field of any, and stamps each.
    await place(w, of, order("seal", [{ part: "field", edition: 2, at: "area" }]), { edition: { through: 2 } });
    for (const edition of [1, 2]) assert.equal(facts(w, of, edition).title, "The harbor lease");
  },

  // canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a link names no question an order leaves unnamed, and says which order it is": async (state, env) => {
    const w = await world(state, env);
    const [child, parent] = [newCase(w), newCase(w)];
    const dividedFrom = { parent: "not_published", siblings: [], othersNotPublished: false } as const;
    await publish(w, caseOf(child, { chain: [finding({ dividedFrom })] }));
    await publish(w, caseOf(parent, onLease(parent), [{ key: "dredging" }]));
    const to = { ...at(parent), finding: DREDGING_Q };
    const link = value(linkPublished(w.publication, { at: at(child), finding: LEASE_Q, as: "parent", to }));
    const links = () => value(publishedEdition(w.publication, at(child))).links;
    assert.deepEqual(links(), [link]);
    const hidden = await place(w, parent, order("seal", [{ part: "field", edition: 1, at: "chain[0].inquiry" }]));
    const unnamed = { at: at(child), as: "parent" };
    assert.deepEqual(links(), [{ ...unnamed, finding: LEASE_Q, withheld: { case: parent, entry: hidden } }]);
    assert.equal(anyFindingWithheld(w.docket), true);
    await place(w, parent, unseal(hidden));
    assert.deepEqual(links(), [link]);
    const all = await place(w, child, order("seal", [{ part: "edition" }]));
    assert.deepEqual(links(), [{ ...unnamed, finding: null, withheld: { case: child, entry: all } }]);
  },

  "a sentence of what changed is said to be withheld, by the order that does it": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    await publish(w, caseOf(of));
    w.clock.advance(1_000);
    await publish(w, revised(w, of));
    const what = "We corrected how the dredging is described.";
    const quoting = await place(w, of, { kind: "new_edition", shelf: "listed", newer: 2, whatChanged: [what] });
    const part: OrderedPart = { part: "field", edition: 2, at: "statements.what_changed[0].text" };
    const by = { case: of, entry: await place(w, of, order("redact", [part]), { edition: 2 }) };
    assert.ok(!(await shown(w)).includes(what));
    assert.deepEqual(value(docketEntryAt(w.docket, of, quoting)).says, { withheld: by });
    const format = "civicsmith-case/1";
    await place(w, of, { kind: "new_edition", shelf: "listed", newer: 2, whatChanged: [orderedWords(by, format)] });
  },
});

/** A case about the dredging alone, resting on the lease. */
const onLease = (of: Id<"CASE">): Partial<CaseDocument> => ({
  chain: [
    finding({
      key: "dredging",
      inquiry: DREDGING_Q,
      question: "What did the dredging cost?",
      claim: "The dredging cost nine million dollars",
      legs: [contentLeg(LEASE, LEASE_ID, "Dredging: nine million dollars.")],
    }),
  ],
  account: [],
  materials: caseOf(of).materials.filter((one) => one.sha256 === LEASE),
  statements: { ...caseOf(of).statements, says: [own("We looked at what the dredging cost.")] },
});

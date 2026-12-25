// The reads over many cases: lists and their positions, findings, what is named and rested on, links and the feed.
import assert from "node:assert/strict";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { openFiles, parseStoreName } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import {
  type EntryBody,
  type PublishedPage,
  type PublishedPosition,
  startPublicDocket,
} from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  casesResting,
  editionAsSigned,
  editionsNaming,
  editionsOf,
  editionsOfFinding,
  findingAt,
  hasPublished,
  isPublished,
  linkPublished,
  movesAfter,
  type PublishedList,
  publishedCases,
  publishedEdition,
  readPosition,
  restingDocuments,
  signingKeys,
  startPublication,
} from "../../contract.ts";
import {
  ANA_M,
  at,
  BO_M,
  CLAIM,
  captured,
  caseOf,
  contentLeg,
  DREDGING_Q,
  deleteEdition,
  document,
  file,
  finding,
  id,
  keyOf,
  LEASE,
  LEASE_ID,
  LEASE_Q,
  LEASE_TEXT,
  MINUTES,
  MINUTES_ID,
  newCase,
  now,
  OTHER_PROJECT,
  own,
  PROJECT,
  place,
  publish,
  QUOTED,
  questionLeg,
  REPLY,
  refused,
  response,
  revised,
  target,
  value,
  world,
} from "./support.ts";

const NEITHER = "PROJ-2026-1111222233334444" as Id<string>;

/** Every item of a list, read a page of so many at a time, each position going out as text and back. */
function every<T>(
  list: PublishedList,
  most: number,
  read: (after: PublishedPosition | null, limit: number) => PublishedPage<T>,
): readonly T[] {
  const all: T[] = [];
  for (let after: PublishedPosition | null = null; ; ) {
    const { items, next } = read(after, most);
    assert.ok(items.length <= most);
    all.push(...items);
    if (next === null) return all;
    after = value(readPosition(list, String(next)));
  }
}

const dredging = () =>
  finding({
    key: "dredging",
    inquiry: DREDGING_Q,
    question: "What did the dredging cost?",
    claim: "The dredging cost nine million dollars",
    legs: [contentLeg(LEASE, LEASE_ID, "Dredging: nine million dollars.")],
  });
/** A case whose finding rests on another question, which is no finding of the case. */
const overDredging = (of: Id<"CASE">): Partial<CaseDocument> => ({
  chain: [finding({ legs: [contentLeg(MINUTES, MINUTES_ID, QUOTED), questionLeg(DREDGING_Q)] }), dredging()],
  materials: caseOf(of).materials,
});

export const Cases = casesObject({
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:gpxv9c — The public reads need no credential and are answered from the published record only
  "cases are listed the most recently published first, by project or all, a page at a time": async (state, env) => {
    const w = await world(state, env);
    const [one, two, three] = [newCase(w), newCase(w), newCase(w)];
    await publish(w, caseOf(one));
    const first = now(w);
    w.clock.advance(1_000);
    await publish(w, caseOf(two, { project: OTHER_PROJECT }));
    w.clock.advance(1_000);
    await publish(w, caseOf(three));
    w.clock.advance(1_000);
    await publish(w, revised(w, one, { title: "The harbor lease, corrected" }));

    const list = (project: Id<string> | null, most: number) =>
      every({ of: "publishedCases", project }, most, (after, limit) =>
        publishedCases(w.publication, project, after, limit),
      );
    for (const most of [1, 2, 200])
      assert.deepEqual(
        list(null, most).map((its) => its.case),
        [one, three, two],
        String(most),
      );
    assert.deepEqual(
      list(PROJECT, 1).map((its) => its.case),
      [one, three],
    );
    const [newest] = list(null, 1);
    assert.deepEqual(newest, {
      case: one,
      project: PROJECT,
      newest: 2,
      title: "The harbor lease, corrected",
      firstPublishedAt: first,
      publishedAt: now(w),
      standing: { newest: null, withdrawn: false, deletedBy: null, stamps: [], withheld: [] },
    });
    // A project that published nothing reads as an id that names none.
    const nothing = { items: [], next: null };
    assert.deepEqual(publishedCases(w.publication, NEITHER, null, 10), nothing);
    assert.deepEqual([hasPublished(w.publication, PROJECT), hasPublished(w.publication, NEITHER)], [true, false]);
    assert.deepEqual(editionsOf(w.publication, newCase(w)), []);
    const published = (of: Id<"CASE">, edition: number) => isPublished(w.publication, { case: of, edition });
    assert.deepEqual([published(one, 1), published(one, 2), published(one, 3)], [true, true, false]);
    assert.equal(published(newCase(w), 1), false);
  },

  "a page holds what is asked and no more, and a position is only good in its own list": async (state, env) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    await publish(w, caseOf(one));
    await publish(w, caseOf(two));
    for (const limit of [0, -1, 1.5, Number.NaN])
      assert.deepEqual(publishedCases(w.publication, null, null, limit).items, [], String(limit));
    const { next } = publishedCases(w.publication, null, null, 1);
    assert.ok(next !== null);
    assert.throws(() => publishedCases(w.publication, PROJECT, next, 1), TypeError);
    assert.throws(() => movesAfter(w.publication, next, 1), TypeError);
    refused(readPosition({ of: "movesAfter" }, next), "position_unknown");
    for (const text of ["", "x", `${next}1.`, next.replace(/\.\d+$/, ".01"), next.replace(/\.\d+$/, ".-1")])
      refused(readPosition({ of: "publishedCases", project: null }, text), "position_unknown", {}, text);
    // It judges the form alone, so a place nothing stands at is taken, and the list goes on from there.
    const far = value(readPosition({ of: "publishedCases", project: null }, next.replace(/\.\d+$/, ".999")));
    assert.equal(publishedCases(w.publication, null, far, 10).items.length, 2);
  },

  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  // canon:5ph26k — A case has no strength of its own
  // canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
  "a finding is read as each edition published it, and a question an edition only rests on is none of its findings":
    async (state, env) => {
      const w = await world(state, env);
      const [one, two] = [newCase(w), newCase(w)];
      const doc = caseOf(one, overDredging(one));
      const receipt = await publish(w, doc);
      const second = caseOf(two, { project: OTHER_PROJECT }, [{ key: "lease", role: "relied_on", edition: 2 }]);
      await publish(w, second);
      const standing = { newest: null, withdrawn: false, deletedBy: null, stamps: [], withheld: [] };
      assert.deepEqual(value(findingAt(w.publication, at(one), LEASE_Q)), {
        at: at(one),
        project: PROJECT,
        finding: LEASE_Q,
        findingEdition: 1,
        sha256: doc.findings[0]?.sha256,
        key: "lease",
        role: "relied_on",
        strength: doc.findings[0]?.strength,
        claim: CLAIM,
        manifest: receipt.manifest,
        standing,
      });
      refused(findingAt(w.publication, at(one), DREDGING_Q), "finding_unknown");
      refused(findingAt(w.publication, at(one, 2), LEASE_Q), "edition_unknown");
      const editions = (sha256: (typeof doc.findings)[number]["sha256"] | null, most: number) =>
        every({ of: "editionsOfFinding", finding: LEASE_Q, sha256 }, most, (after, limit) =>
          editionsOfFinding(w.publication, LEASE_Q, sha256, after, limit),
        ).map((its) => [its.at.case, its.findingEdition]);
      assert.deepEqual(editions(null, 1), [
        [one, 1],
        [two, 2],
      ]);
      assert.deepEqual(editions(second.findings[0]?.sha256 ?? null, 5), [[two, 2]]);
      assert.deepEqual(editionsOfFinding(w.publication, DREDGING_Q, null, null, 5), { items: [], next: null });
      const signed = value(editionAsSigned(w.publication, at(one)));
      assert.deepEqual([signed.sha256, signed.document.case], [receipt.document, one]);
      refused(editionAsSigned(w.publication, at(one, 9)), "edition_unknown");
    },

  // canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
  "whatever a signed text names is found, by id or by capture, and as what it is there": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    const base = overDredging(of);
    const [lease, below] = base.chain ?? [];
    assert.ok(lease !== undefined && below !== undefined);
    const strength = caseOf(of).findings[0]?.strength;
    const facts = lease.legs[0]?.facts;
    const leg = { role: "supports", ground: null, facts };
    const legs = [
      ...lease.legs,
      {
        ...leg,
        target: target({
          kind: "published_case",
          case: "CASE-2025-0001-old-lease",
          edition: 2,
          finding: "INQ-2025-0001-old-lease",
        }),
        published: { manifest: MINUTES, address: "https://example.org/case", strength },
      },
      {
        ...leg,
        target: target({ kind: "imported_finding", imported: "IMP-2026-0001-pier-watch", edition: 1, finding: "f1" }),
        accepted: {
          manifest: MINUTES,
          address: "https://example.org/pier",
          strength,
          team: "Pier Watch",
          case: "CASE-9",
          edition: 1,
          shownTheirs: true,
          recreated: "recreated",
          missing: [],
          unconfirmed: [],
          accepted: { by: { level: "team" }, at: "2026-12-20T10:00:00Z", reason: "It recreated" },
          openIssues: [],
        },
      },
      {
        ...leg,
        target: target({ kind: "standard", norm: "STD-2026-0001-port-rules", portion: null }),
        standard: {
          title: "Port rules",
          madeBy: "The city",
          citedAs: "Port rules, section 4",
          access: "free",
          binding: { answer: "binds", body: "The Port Board", because: "the council adopted it" },
          text: "Leases go to a vote.",
          heldIn: [MINUTES],
        },
      },
      {
        ...leg,
        target: target({ kind: "occurrence", obligation: "DUT-2026-0001-post-agenda", occurrence: "2024-03-01" }),
        occurrence: { duty: "Post the agenda", owedBy: "The clerk", owedTo: null, due: null, heldIn: [MINUTES] },
      },
      {
        ...leg,
        target: target({
          kind: "derived_connection",
          id: "a".repeat(64),
          relationship: "owns",
          from: "ENT-2026-0001-bo-chen",
          to: "ENT-2026-0002-pier-one",
          method: "m1",
          asOf: "2024-03-01",
        }),
        connection: {
          from: "Bo Chen",
          to: "Pier One",
          relationship: "owns",
          asserted: { by: "the registry", says: "sole owner" },
          heldIn: [LEASE],
        },
      },
    ] as unknown as typeof lease.legs;
    const divided = {
      parent: "not_published",
      siblings: [id<"INQ">("INQ-2026-0007-other-half")],
      othersNotPublished: false,
    } as const;
    await publish(w, caseOf(of, { ...base, chain: [{ ...lease, legs, dividedFrom: divided }, below] }));

    const as = (name: string) =>
      editionsNaming(w.publication, { id: name as Id<string> }, null, 5).items.map((one) => one.as);
    for (const [name, what] of Object.entries({
      [of]: "case",
      [PROJECT]: "project",
      [LEASE_Q]: "finding",
      [DREDGING_Q]: "question",
      [MINUTES_ID]: "document",
      "CASE-2025-0001-old-lease": "case",
      "INQ-2025-0001-old-lease": "question",
      "INQ-2026-0007-other-half": "question",
      "IMP-2026-0001-pier-watch": "imported",
      "STD-2026-0001-port-rules": "standard",
      "DUT-2026-0001-post-agenda": "obligation",
      "ENT-2026-0001-bo-chen": "entity",
      "ENT-2026-0002-pier-one": "entity",
    }))
      assert.deepEqual(as(name), [what], name);
    assert.deepEqual(editionsNaming(w.publication, { capture: LEASE }, null, 5), {
      items: [
        {
          at: at(of),
          project: PROJECT,
          as: "document",
          withheld: null,
          standing: { newest: null, withdrawn: false, deletedBy: null, stamps: [], withheld: [] },
        },
      ],
      next: null,
    });
    assert.deepEqual(as("INQ-2026-0009-never-named"), []);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a case rests on a document its text names by id or by bytes, or whose bytes its docket carries, until what did is deleted":
    async (state, env) => {
      const w = await world(state, env);
      const [one, two] = [newCase(w), newCase(w)].sort() as [Id<"CASE">, Id<"CASE">];
      await publish(w, caseOf(one));
      await publish(w, caseOf(two));
      const [other, reply] = ["INFO-2026-0011-again", "INFO-2026-0012-reply"] as Id<string>[];
      assert.ok(other !== undefined && reply !== undefined);
      const bytes = new Map([
        [other, LEASE],
        [reply, file(REPLY)],
      ]);
      for (const [its, digest] of bytes) w.now.bytes.set(its, digest);
      const reader = casesResting(w.publication, (documents) => documents.map((its) => bytes.get(its) ?? null));
      const resting = (...documents: readonly Id<string>[]) => reader(documents, [PROJECT], [PROJECT, OTHER_PROJECT]);
      assert.deepEqual(resting(id(MINUTES_ID)), [one, two]);
      assert.deepEqual(resting(other), [one, two]);
      assert.deepEqual(resting(reply, id("INFO-2026-0013-unused")), []);
      const entry = await place(w, two, response());
      assert.deepEqual(resting(reply), [two]);
      // One that states a sealed fingerprint and carries nothing is known by its document's id alone.
      const unshown = id<string>("INFO-2026-0014-unshown");
      const sealed = { ...captured("unused"), sha256: sha256("a sealed line"), sealed: true, carried: false };
      const stating = { kind: "disclosure", shelf: "listed", says: "We learned more.", captured: sealed } as const;
      w.now.bytes.set(unshown, sha256("a letter"));
      await place(w, one, stating as EntryBody, {}, { brings: unshown });
      assert.deepEqual(resting(unshown), [one]);
      const reason = "It showed something nobody may hold.";
      const ground = { is: "unlawful_to_hold" } as const;
      await place(w, two, { kind: "copy_deletion", shelf: "listed", entry, ground, reason });
      assert.deepEqual(resting(reply), []);
      await deleteEdition(w, one);
      assert.deepEqual(resting(id(MINUTES_ID), other), [two]);
    },

  // canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
  "the documents published findings rest on are those of each case's newest edition, through the whole chain, unless withdrawn":
    async (state, env) => {
      const w = await world(state, env);
      const [one, two] = [newCase(w), newCase(w)];
      await publish(w, caseOf(one, overDredging(one)));
      const resting = (most: number) =>
        every({ of: "restingDocuments" }, most, (after, limit) => restingDocuments(w.publication, after, limit)).map(
          ({ document: its, capture, findings }) => [
            its,
            capture,
            findings.map((its) => [its.at.case, its.at.edition, its.finding, its.project]),
          ],
        );
      const inOne = [one, 1, LEASE_Q, PROJECT];
      const sorted = (...rows: unknown[][]) => rows.sort((a, b) => (String(a[1]) < String(b[1]) ? -1 : 1));
      assert.deepEqual(resting(1), sorted([MINUTES_ID, MINUTES, [inOne]], [LEASE_ID, LEASE, [inOne]]));
      const memo = file("the memo of the second case");
      await publish(
        w,
        caseOf(
          two,
          {
            chain: [finding({ legs: [...finding().legs, contentLeg(memo, "INFO-2026-0004-memo", "Skip it.")] })],
            materials: [...caseOf(two).materials, document(memo, "INFO-2026-0004-memo", { text: LEASE_TEXT })],
          },
          [{ key: "lease", edition: 2 }],
        ),
      );
      const inTwo = [two, 1, LEASE_Q, PROJECT];
      assert.deepEqual(
        resting(2),
        sorted(
          [MINUTES_ID, MINUTES, [inOne, inTwo]],
          [LEASE_ID, LEASE, [inOne, inTwo]],
          ["INFO-2026-0004-memo", memo, [inTwo]],
        ),
      );
      w.clock.advance(1_000);
      await publish(w, revised(w, one, {}, [{ key: "lease", edition: 3 }]));
      await place(w, two, { kind: "withdrawal", shelf: "listed", reason: "We misread the memo" });
      const revisedOne = [one, 2, LEASE_Q, PROJECT];
      assert.deepEqual(resting(9), sorted([MINUTES_ID, MINUTES, [revisedOne]], [LEASE_ID, LEASE, [revisedOne]]));
    },

  // canon:zmshqf — A finding signed before its evidence is linked to it once that evidence is published
  // canon:7xjzw9 — A published child names its parent and its siblings
  "a parent or a sibling left unnamed is linked once it is published, and nothing else is": async (state, env) => {
    const w = await world(state, env);
    const [child, parent, plain] = [newCase(w), newCase(w), newCase(w)];
    const divided = { parent: "not_published", siblings: [], othersNotPublished: true } as const;
    await publish(w, caseOf(child, { chain: [finding({ dividedFrom: divided })] }));
    const link = { at: at(child), finding: LEASE_Q, as: "parent", to: { ...at(parent), finding: DREDGING_Q } } as const;
    refused(linkPublished(w.publication, link), "link_unpublished");
    const third = newCase(w);
    const whole = { ...dredging(), inquiry: id<"INQ">("INQ-2026-0008-whole-harbor") };
    await publish(w, caseOf(third, { chain: [whole], ...alone(third) }, [{ key: "dredging" }]));
    // The case names the question; the other question is of its chain.
    await publish(w, caseOf(parent, { chain: [dredging()], ...alone(parent) }, [{ key: "dredging" }]));
    await publish(w, caseOf(plain));
    const before = value(publishedEdition(w.publication, at(child)));
    w.clock.advance(1_000);
    const linked = value(linkPublished(w.publication, link));
    assert.deepEqual(linked, { ...link, linkedAt: now(w) });
    w.clock.advance(1_000);
    assert.deepEqual(value(linkPublished(w.publication, link)), linked);
    // The parent is not also one made with it, and a finding has one parent.
    refused(linkPublished(w.publication, { ...link, as: "sibling" }), "link_unstated");
    const half = id<"INQ">("INQ-2026-0008-whole-harbor");
    const other = { ...at(third), finding: half };
    refused(linkPublished(w.publication, { ...link, to: other }), "link_unstated");
    const sibling = value(linkPublished(w.publication, { ...link, as: "sibling", to: other }));
    assert.deepEqual(value(publishedEdition(w.publication, at(child))), { ...before, links: [linked, sibling] });
    assert.deepEqual(
      movesAfter(w.publication, null, 20).items.flatMap((move) => (move.happened === "linked" ? [move.as] : [])),
      ["parent", "sibling"],
    );

    refused(linkPublished(w.publication, { ...link, at: at(child, 2) }), "edition_unknown");
    refused(linkPublished(w.publication, { ...link, finding: DREDGING_Q }), "finding_unknown");
    refused(linkPublished(w.publication, { ...link, at: at(plain) }), "link_unstated");
    refused(linkPublished(w.publication, { ...link, to: { ...link.to, finding: LEASE_Q } }), "link_unstated");
    // Nor is one made with it its parent.
    const second = newCase(w);
    await publish(w, caseOf(second, { chain: [finding({ dividedFrom: divided })] }));
    value(linkPublished(w.publication, { ...link, at: at(second), as: "sibling" }));
    refused(linkPublished(w.publication, { ...link, at: at(second) }), "link_unstated");
    // Naming a question is not publishing it.
    const namer = newCase(w);
    const names = { parent: half, siblings: [], othersNotPublished: true } as const;
    await publish(w, caseOf(namer, { chain: [finding({ dividedFrom: names })] }, [{ key: "lease" }]));
    refused(
      linkPublished(w.publication, { ...link, as: "sibling", to: { ...at(namer), finding: half } }),
      "link_unpublished",
    );
  },

  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "the feed gives each move once, in order, and gives back a position nothing follows": async (state, env) => {
    const w = await world(state, env);
    assert.deepEqual(movesAfter(w.publication, null, 5), { items: [], next: null });
    const of = newCase(w);
    await publish(w, caseOf(of));
    const first = movesAfter(w.publication, null, 5);
    assert.deepEqual(first.items, [
      { case: of, project: PROJECT, at: now(w), happened: "published", edition: 1, supersedes: null },
    ]);
    assert.ok(first.next !== null);
    assert.deepEqual(movesAfter(w.publication, first.next, 5), { items: [], next: first.next });
    await place(w, of, { kind: "withdrawal", shelf: "listed", reason: "We were wrong" });
    const kept = value(readPosition({ of: "movesAfter" }, first.next));
    const [placed, withdrawn] = movesAfter(w.publication, kept, 5).items;
    assert.deepEqual(placed, {
      case: of,
      project: PROJECT,
      at: now(w),
      happened: "entry_placed",
      entry: 1,
      kind: "withdrawal",
    });
    assert.deepEqual(withdrawn, {
      case: of,
      project: PROJECT,
      at: now(w),
      happened: "withdrawn",
      edition: 1,
      entry: 1,
    });
  },

  // canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
  "every key that signed an edition or an entry is listed once, in the order of the keys": async (state, env) => {
    const w = await world(state, env);
    assert.deepEqual(signingKeys(w.publication), []);
    const of = newCase(w);
    await publish(w, caseOf(of), BO_M);
    assert.deepEqual(signingKeys(w.publication), [keyOf(w, BO_M).key]);
    await place(w, of, { kind: "withdrawal", shelf: "listed", reason: "We were wrong" });
    await publish(w, caseOf(newCase(w)));
    assert.deepEqual(signingKeys(w.publication), [keyOf(w, ANA_M).key, keyOf(w, BO_M).key].sort());
  },

  // canon:t5sg25 — A citation names an edition, and is never silently redirected
  "a case's id resolves in the record once the case has an edition, for any caller": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    refused(heldAndVisible(w.record, w.ctx, of), "id_unknown");
    await publish(w, caseOf(of));
    for (const ctx of [w.ctx, w.stranger]) assert.equal(value(heldAndVisible(w.record, ctx, of)).held, "row");
  },

  "a second start is refused with the kernel's own code, and a store of captured files is a defect": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    refused(startPublication(w.given), "registration_refused", {
      kernel: "slice-public-docket",
      kernelCode: "editions_registered",
    });
    refused(startPublication({ ...w.given, docket: startPublicDocket(w.docketGiven) }), "registration_refused", {
      kernel: "kernel-record",
      kernelCode: "row_kind_taken",
    });
    const captured = value(openCaptured(env, w.name));
    assert.throws(() => startPublication({ ...w.given, files: captured }), TypeError);
  },
});

const openCaptured = (env: { readonly FILES: unknown }, name: string) =>
  openFiles(env.FILES, value(parseStoreName(name)), "captured");

/** What a case about the dredging alone says, and the one document it rests on. */
const alone = (of: Id<"CASE">): Partial<CaseDocument> => ({
  account: [],
  materials: caseOf(of).materials.filter((one) => one.sha256 === LEASE),
  statements: {
    says: [own("We looked at what the dredging cost.")],
    why_this_subject: [own("Nobody else was looking at it.")],
    scope: [own("It covers one contract.")],
    left_out: [own("We left out what we could not check.")],
    acknowledgment: [own("We went in expecting carelessness.")],
    what_changed: [],
  },
});

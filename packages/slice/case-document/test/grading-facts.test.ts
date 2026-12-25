// What the grading method is given of a case: what each leg is, taken from the one place a reader sees it.
import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  AttestationByDay,
  CaseLeg,
  ChainFinding,
  Material,
  MemberAttestation,
} from "@civicsmith/slice-case-facts";
import { type CaseDocument, chainFacts } from "../contract.ts";
import {
  ANA,
  calculation,
  caseOf,
  contentLeg,
  DREDGING,
  digest,
  document,
  everyForm,
  facts,
  finding,
  graded,
  input,
  instant,
  LEASE,
  MINUTES,
  member,
  target,
} from "./support.ts";

const legs = (...all: CaseLeg[]): Partial<CaseDocument> => ({ chain: [finding({ legs: all })] });
const [minutesLeg] = finding().legs as [CaseLeg, CaseLeg];
const MEMO = digest("a memo");
const MEMO_ID = "INFO-2026-0009-memo";
const memoLeg = (over: Parameters<typeof contentLeg>[3] = {}) => contentLeg(MEMO, MEMO_ID, "Skip the vote.", over);
const base = caseOf().materials;
const withMemo = (over: Parameters<typeof document>[2] = {}): Material[] => [...base, document(MEMO, MEMO_ID, over)];
const dredging = (over: Partial<ChainFinding> = {}): ChainFinding =>
  finding({
    key: "dredging",
    inquiry: DREDGING,
    question: "What did it cost?",
    claim: "It cost nine million",
    ...over,
  });
const onDredging: CaseLeg = {
  target: target({ kind: "inquiry", inquiry: DREDGING }),
  role: "supports",
  ground: null,
  facts: facts({ own: { capture: [], connection: [{ kind: "edge", letter: "B" }] } }),
};
const onCalculation: CaseLeg = {
  target: target({ kind: "calculation", calculation: calculation().calculation }),
  role: "supports",
  ground: null,
  facts: facts(),
};
const attested = (credit: MemberAttestation["credit"]): MemberAttestation =>
  ({ by: "member", at: instant(), credit, signed: null }) as MemberAttestation;
/** A member's attestation of a withheld source's document, which states its day alone. */
const attestedByDay = (credit: MemberAttestation["credit"]) =>
  ({ by: "member", day: "2024-04-10", knowsSource: true, credit, signed: null }) as Extract<
    AttestationByDay,
    { by: "member" }
  >;
const withheld = { withheld: true, reason: "They fear for their job" } as const;
const unnamedSource = { ...withheld, knows: { words: "They wrote it" }, genuine: null, receipts: [] } as const;
const fromWithheld = {
  source: unnamedSource,
  author: withheld,
  origin: null,
  archivedCopy: null,
  custody: [{ who: withheld, did: "handed it over", day: null }],
};

const factsOf = (over: Partial<CaseDocument>, place = 1) => {
  const read = chainFacts(caseOf({ findings: [], ...over })).get("lease")?.[place];
  assert.ok(read);
  return read;
};

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
test("what the method reads of a leg on a document is what the document's own entry states", () => {
  const on = (over: Parameters<typeof document>[2]) =>
    factsOf({ ...legs(minutesLeg, memoLeg()), materials: withMemo(over) });
  const plain = on({});
  assert.deepEqual(
    [plain.kind, plain.testimony, plain.credit, plain.sourceWithheld, plain.inherits],
    ["content", false, null, null, null],
  );
  assert.deepEqual(plain.own, facts().own);
  assert.deepEqual([on(fromWithheld).sourceWithheld, on(fromWithheld).credit], ["document", "team"]);
  // Of those who vouch for a withheld source's document, only one who knows the source vouches for them.
  const opened = { ...attestedByDay(ANA), knowsSource: false };
  assert.equal(on({ ...fromWithheld, attestations: [opened] }).credit, "team");
  assert.equal(on({ ...fromWithheld, attestations: [opened, attestedByDay({ level: "project" })] }).credit, "project");
  const genuine = { by: "issuer", who: "The Port", how: "It confirmed it" } as const;
  assert.equal(on({ ...fromWithheld, source: { ...unnamedSource, genuine } }).sourceWithheld, "shown_genuine");
  assert.equal(on({ attestations: [attested({ level: "team" })] }).credit, "team");
  assert.equal(
    on({
      attestations: [
        attested({ level: "project" }),
        attested({ level: "cover", name: "Heron" }),
        attested({ level: "team" }),
      ],
    }).credit,
    "cover",
  );

  const every = chainFacts(everyForm()).get("lease") ?? [];
  assert.equal(every[4]?.testimony, true);
  assert.equal(every[4]?.credit, "name");
  assert.equal(every[4]?.role, "cuts_against");
  assert.equal(every[2]?.ground, "the memo");
  assert.equal(every[5]?.hunch, true);
  assert.equal(every[3]?.applied.length, 3);

  // A document the case does not list earns nothing.
  const unlisted = factsOf(legs(minutesLeg, memoLeg()));
  assert.deepEqual([unlisted.own, unlisted.testimony], [{ capture: [], connection: [] }, false]);
  const [, , , , , , , , , standard, occurrence, connection] = everyForm().chain[0]?.legs ?? [];
  assert.ok(standard && "standard" in standard && occurrence && "occurrence" in occurrence);
  assert.ok(connection && "connection" in connection);
  for (const heldIn of [[MEMO], [MINUTES, MEMO], []]) {
    const held: CaseLeg[] = [
      { ...standard, standard: { ...standard.standard, heldIn } },
      { ...occurrence, occurrence: { ...occurrence.occurrence, heldIn } },
      { ...connection, connection: { ...connection.connection, heldIn } },
    ];
    for (const leg of held) {
      assert.deepEqual(factsOf(legs(minutesLeg, leg)).own, { capture: [], connection: [] }, leg.target.kind);
      if (heldIn.length > 0)
        assert.deepEqual(factsOf({ ...legs(minutesLeg, leg), materials: withMemo() }).own, leg.facts.own);
    }
  }
  // Where the version is undetermined the passages say which document it is.
  assert.equal(
    factsOf({ ...legs(minutesLeg, memoLeg({ version: "undetermined" })), materials: withMemo(fromWithheld) })
      .sourceWithheld,
    "document",
  );
});

// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
test("a leg on a finding inherits the chain's own, or the strength its edition states, or is unread", () => {
  assert.deepEqual(factsOf({ chain: [finding({ legs: [minutesLeg, onDredging] }), dredging()] }).inherits, {
    from: "finding",
    finding: "dredging",
  });
  assert.deepEqual(factsOf(legs(minutesLeg, onDredging)).inherits, { from: "unread" });
  const every = chainFacts(everyForm()).get("lease") ?? [];
  for (const place of [7, 8]) assert.deepEqual(every[place]?.inherits, { from: "edition", strength: graded("B", "C") });
});

// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
test("a standard, a connection or a calculation taken from a withheld source's document is no better placed than that document", () => {
  const every = everyForm().chain[0]?.legs ?? [];
  const connection = every[11] as Extract<CaseLeg, { connection: unknown }>;
  const heldIn = (sha: typeof MEMO) => ({
    ...connection,
    connection: { ...connection.connection, heldIn: [LEASE, sha] },
  });
  const materials = withMemo({
    ...fromWithheld,
    text: digest("memo text"),
    attestations: [attestedByDay({ level: "team" })],
  });
  const read = factsOf({ ...legs(minutesLeg, heldIn(MEMO)), materials });
  assert.deepEqual([read.sourceWithheld, read.credit], ["document", "team"]);
  assert.equal(factsOf({ ...legs(minutesLeg, heldIn(MINUTES)), materials }).sourceWithheld, null);
  const computed = (readFrom: (typeof MEMO)[], carried: Parameters<typeof input>[0] = {}) =>
    factsOf({
      ...legs(minutesLeg, onCalculation),
      materials,
      calculations: [calculation({ inputs: [input({ readFrom, ...carried })] })],
    });
  assert.equal(computed([MEMO]).sourceWithheld, "document");
  assert.equal(computed([LEASE, MEMO], { carried: { notCarried: MEMO } }).sourceWithheld, "document");
  assert.equal(computed([LEASE]).sourceWithheld, null);
  // One read from no document keeps its letters, and one read from a document not listed has none.
  assert.equal(computed([]).own.capture.length, 1);
  assert.equal(computed([digest("gone")]).own.capture.length, 0);
  // The leg on the finding above it is weaker for it.
  assert.equal(member(caseOf({ ...legs(heldIn(MINUTES)), materials }), "lease").strength.connection.letter, "B");
  const corroborated = { ...heldIn(MEMO), facts: facts({ independentOf: [0] }) };
  assert.equal(
    member(caseOf({ ...legs(minutesLeg, corroborated), materials }), "lease").strength.connection.letter,
    "C",
  );
});

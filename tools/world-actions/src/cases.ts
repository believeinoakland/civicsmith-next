// What a test above does again and again: a project with one of each thing that an action may rest on.
import type { Id } from "@civicsmith/kernel-grammar";
import { type DeterminationId, determine } from "@civicsmith/slice-determinations";
import { recordSuccess, type SuccessId } from "@civicsmith/slice-success-records";
import { recordImposition } from "@civicsmith/substrate-norm-binding";
import { declareNorm, recordKnownThrough } from "@civicsmith/substrate-norms";
import { holdEvent } from "@civicsmith/substrate-time";
import { at, id, START, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { preparedOf } from "./beneath.ts";

const wrote = (words: string) => ({ words, drafted: null });

/** One of each, in a project: an office; a document, whose first paragraph can be cited; a question the team answered
 *  from it; a finding on that question, of a prepared case that is checked and held; and a determination that rests on
 *  it, by which an act of the office broke an ordinance. */
export type OneOfEach = {
  readonly project: Id<string>;
  readonly office: string;
  readonly document: Id<string>;
  readonly question: string;
  readonly norm: string;
  readonly event: string;
  readonly determination: DeterminationId;
  /** When the held finding was checked. */
  readonly checkedAt: string;
};
export async function oneOfEach(
  w: World,
  { project = TIPS, who = "ann", outcome = "noncompliant" }: OneAsked = {},
): Promise<OneOfEach> {
  const office = await entity(w, "office", "Harbour Master", who);
  const { document } = await bring(w, "The office publishes each lease.\n\nNo lease was published in May.", {}, who);
  const says = await passage(w, document, 0, who);
  const did = await passage(w, document, 1, who);
  const cites = { document, extent: paragraph(0) };
  const { question } = await concluded(w, "Was the lease published?", "It was not.", document, {}, who);
  const checkedAt = at(START);
  const preparation = id("PREP-2026-aaaaaaaaaaaaaaaa");
  const finding = {
    ...{ preparation, as: { case: id("CASE-2026-aaaaaaaaaaaaaaaa"), edition: 1 }, finding: id(question) },
    ...{ version: "first", role: "finding", checkedAt },
  };
  // Each question is answered with its own finding, those of whatever was made before among them.
  const before = preparedOf(w).held.findings;
  preparedOf(w).held = {
    findings: (ctx, of, asked) =>
      asked === question ? { held: [finding as never], untold: false } : before(ctx, of, asked),
    stands: () => ({ is: "held" }),
    movedAfter: (_project, after) => ({ moved: [], next: after }),
  };
  const day = (text: string) => ({ value: text, precision: "day", zone: "America/Halifax" });
  const bound = (text: string) => ({ stated: true, date: day(text), cites });
  const norm = await w.done(who, declareNorm, {
    ...{ citation: "Harbour Ordinance 4", kind: "ordinance", issuer: { entity: office } },
    ...{
      held: { state: "text", text: [cites] },
      copy: { declared: "official", saysOfItself: [], currentThrough: null },
    },
    ...{ period: { start: bound("2020-01-01"), end: { stated: false } }, basis: { enactment: cites } },
    ...{ supersedes: null, reason: "It binds the office.", inquiry: null, restrictedTo: null, detail: null },
  });
  await w.done(who, recordKnownThrough, {
    ...{ norm: norm.id, through: at(START).slice(0, 10), source: cites, reason: "It was read that day." },
  });
  await w.done(who, recordImposition, {
    ...{ norm: norm.id, body: office, by: { norm: norm.id, path: null }, cites, reason: "It names the office." },
  });
  const event = await w.done(who, holdEvent, {
    ...{ kind: "discretion", status: "scheduled", where: null, concerns: [office], within: null },
    attestation: { testimony: { basis: "I was there.", date: day("2026-05-01") } },
  });
  const { determination } = await w.done(who, determine, {
    ...{ project, act: { event: event.id, office, shownBy: [did] }, cause: null, comparison: null },
    findings: [{ from: "held", preparation, finding: question }],
    norms: [
      {
        ...{ norm: norm.id, portion: null, outcome, questions: [] },
        rows: [
          { requires: says, did: { piece: did }, reading: outcome === "compliant" ? "aligns" : "diverges", note: null },
        ],
      },
    ],
  });
  await w.settle();
  return { project, office, document, question, norm: norm.id, event: event.id, determination, checkedAt };
}
type OneAsked = {
  readonly project?: Id<string>;
  readonly who?: Who;
  readonly outcome?: "compliant" | "noncompliant";
};

/** A success record on a question the team answered, shown by it. */
export async function succeeded(
  w: World,
  { project, question }: Pick<OneOfEach, "project" | "question">,
  who: Who = "ann",
): Promise<SuccessId> {
  const { success } = await w.done(who, recordSuccess, {
    ...{ project, matter: { question }, says: wrote("Leases are published again."), on: "2026-05-30" },
    ...{ shownBy: [{ question }], figures: [], sequence: null, cause: null, replaces: null },
  });
  return success.success;
}

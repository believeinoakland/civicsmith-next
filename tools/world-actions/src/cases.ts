// What a test above does again and again: a project with one of each thing that an action may rest on.
import type { Id } from "@civicsmith/kernel-grammar";
import { linkCure } from "@civicsmith/slice-breach-effects";
import type { DeterminationId } from "@civicsmith/slice-determinations";
import { recordSuccess, type SuccessId } from "@civicsmith/slice-success-records";
import { holdEvent } from "@civicsmith/substrate-time";
import { at, id, START, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { canceled, judged, officeOf, type Rule, ruleOf } from "@civicsmith/world-determinations/cases";
import { preparedOf } from "./beneath.ts";

const wrote = (words: string) => ({ words, drafted: null });

/** One of each, in a project: an office; a document, whose first paragraph can be cited; a question the team answered
 *  from it; a finding on that question, of a prepared case that is checked and held; and a determination that rests on
 *  it, by which an act of the office broke a bylaw. */
export type OneOfEach = {
  readonly project: Id<string>;
  readonly office: string;
  readonly document: Id<string>;
  readonly question: string;
  /** The rule that the office is bound by, and its norm alone. */
  readonly rule: Rule;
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
  const office = await officeOf(w, who);
  const { document } = await bring(w, "The office publishes each lease.\n\nNo lease was published in May.", {}, who);
  const did = await passage(w, document, 1, who);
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
  const rule = await ruleOf(w, "contracts", office);
  const event = await w.done(who, holdEvent, {
    ...{ kind: "discretion", status: "scheduled", where: null, concerns: [office], within: null },
    attestation: { testimony: { basis: "I was there.", date: day("2026-05-01") } },
  });
  const on = { project, event: event.id, office, rule, shownBy: [did] };
  const findings = [{ from: "held", preparation, finding: question }] as const;
  const determination = await judged(w, { ...on, findings }, outcome, who);
  await w.settle();
  return { project, office, document, question, rule, norm: rule.norm, event: event.id, determination, checkedAt };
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

/** Has the office undo the act by which its rule was broken, by a paper of its own, and a member link that as the cure. */
export async function undone(w: World, one: Pick<OneOfEach, "office" | "determination" | "norm">): Promise<void> {
  const { piece } = await canceled(w, { on: "2026-08-04", by: one.office });
  const breach = { breach: one.determination, norm: one.norm, portion: null };
  await w.done("ann", linkCure, { ...breach, cure: { undone: piece }, why: null });
}

/** Has a later act of the office follow the rule it had broken, and a member link the determination of that as the cure;
 *  `beside`, what the same act shows of other rules. */
export async function followedLater(
  w: World,
  one: OneOfEach,
  beside: Parameters<typeof judged>[1]["beside"] = [],
): Promise<DeterminationId> {
  const event = await w.done("ann", holdEvent, {
    ...{ kind: "discretion", status: "scheduled", where: null, concerns: [id(one.office)], within: null },
    attestation: {
      testimony: {
        basis: "I was there too.",
        date: { value: "2026-09-10", precision: "day", zone: "America/Halifax" },
      },
    },
  });
  const findings = [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: one.question }] as const;
  const later = await judged(w, { event: event.id, office: one.office, rule: one.rule, findings, beside }, "compliant");
  const breach = { breach: one.determination, norm: one.norm, portion: null };
  await w.done("ann", linkCure, { ...breach, cure: { by: later }, why: null });
  return later;
}

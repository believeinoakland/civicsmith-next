// What a case already published would have to disclose were it signed today and does not: of each calculation it rests
// on, of each finding of another team's, of each act it states, and of each outcome; and of the last two also that the
// record bears them out, by which an entry that says otherwise is known to be untrue. Conflicts in the record the docket
// asks for itself.
import { canonicalJson, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { LateDisclosure, LateDisclosures } from "@civicsmith/slice-docket-signing";
import { type AcceptedWorkFacts, acceptedWork, type ImportedFindingRef, workNamed } from "@civicsmith/slice-import";
import { editionAsSigned, publishedEdition } from "@civicsmith/slice-publication";
import { staleSince } from "@civicsmith/substrate-analysis";
import type * as C from "../contract.ts";
import { type EntryOf, readOn } from "./feeds.ts";
import { calculationIn } from "./once.ts";
import type { State } from "./state.ts";
import { asJson } from "./values.ts";

type Ctx = Parameters<LateDisclosures>[0];
/** What is told of one thing, or that it can't be. */
type Late = LateDisclosure | "acceptance_ended" | null;
const late = (
  code: C.LateDisclosureCode,
  values: LateDisclosure["values"],
  since: Instant,
  ids: LateDisclosure["values"][string][] = Object.values(values),
): LateDisclosure => ({
  // The code with the ids alone: the same each time, whatever the words or the instant come to be.
  key: [code, ...ids].join(" "),
  code: code as string as ForeignCode,
  values,
  since,
});

/** How each reason reads in the To-do, where it isn't that the team stands by the outcome no longer. That a document isn't told
 *  to be the office's own, or to be later than the act, doesn't say that the office undid nothing. */
const LEFT_OPEN: Partial<Record<C.OutcomeOver["why"], "undetermined" | "removed">> = {
  undetermined: "undetermined",
  document_removed: "removed",
  not_the_office: "undetermined",
  order_untold: "undetermined",
};
/** What names an outcome, or an act, whose ways the docket may tell one after another. An act is named with the edition too:
 *  another edition states the same one anew, and an entry on an earlier one answers nothing of that. */
const thingOf = (is: C.OutcomeOver["is"], carried: string, edition: number) =>
  is === "act"
    ? { code: "act_withdrawn" as const, ids: [carried, edition] }
    : { code: "outcome_over" as const, ids: [carried] };
/** An outcome that is over, with what it is a state of (`of`), so that the docket's last word on it alone answers: left open,
 *  shown otherwise, of a rule in more ways than one, or over in any other way. Of one left open the key is the same for each
 *  owner, and says nothing of a document that one of them couldn't see. An act has one way alone, its event withdrawn. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function outcomeLate({ carried, is, says, why, determination, since }: C.OutcomeOver, edition: number): LateDisclosure {
  const values = { is, says, why, determination };
  const { code, ids } = thingOf(is, carried, edition);
  const of = [code, ...ids].join(" ");
  if (is === "act") return { ...late(code, values, since, ids), of };
  const isOpen = LEFT_OPEN[why] !== undefined;
  const isRule = is === "breach" || is === "followed" || is === "asked_nothing";
  const way = isOpen ? ["undetermined"] : isRule ? [why] : [];
  const told = { ...late(code, values, since, [...ids, ...way]), of };
  return says === null ? told : { ...told, stated: { says, reads: LEFT_OPEN[why] ?? "over" } };
}

/** One that the record bears out, which the docket tells only where its last entry on the same thing says otherwise
 *  (`LateDisclosure`). It is given for each, whatever the docket says, since this package doesn't read that. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
function outcomeBorneOut({ carried, is, says, determination }: C.OutcomeStands, edition: number, since: Instant) {
  const { code, ids } = thingOf(is, carried, edition);
  const of = [code, ...ids].join(" ");
  const told = late("outcome_borne_out", { is, says, determination }, since);
  return { ...told, key: `${of} borne_out`, of, stated: { says, reads: "borne_out" } } as const;
}

type Gap = Pick<AcceptedWorkFacts["missing"][number] | AcceptedWorkFacts["caveats"][number], "is">;
/** A gap found since, by a digest of what it is. How many files of a part didn't come may change, and it is one gap. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export function gapLate(at: { readonly finding: string; readonly leg: number }, { is }: Gap, since: Instant) {
  const { files: _, first: _first, ...same } = is as typeof is & { readonly files?: number; readonly first?: unknown };
  const thing = sha256(canonicalJson(asJson(same)));
  return late("gap_found", { ...at, missing: is.code }, since, [at.finding, at.leg, thing]);
}

/** Everything, with `null` in the place of each thing that can't be told, and never nothing: that an owner can't be told of
 *  one, as where they don't see what an outcome rests on, keeps nothing else from them. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const lateDisclosuresOf =
  (state: State): LateDisclosures =>
  async (ctx, at) => {
    const signed = editionAsSigned(state.given.publication, at);
    const published = publishedEdition(state.given.publication, at);
    if (!signed.ok || !published.ok) return null;
    const { document } = signed.value;
    // What the case says of a workbook that nobody recomputed doesn't say that it differs, as is known since.
    const stated = document.calculations;
    const found: Late[] = [];
    if (stated.length > 0) {
      const marked = markedStale(state, ctx);
      for (const { calculation } of stated) {
        const read = calculationIn(state, { of: ctx }, calculation);
        if (!read.ok) {
          found.push(null);
          continue;
        }
        const { status } = read.value.calculation;
        if (status !== "stale" && status !== "differs") continue;
        // One recomputed since without an answer reads as before, so that it differed is told as of the last of them.
        const since = status === "stale" ? marked?.get(calculation) : read.value.workbook?.recompute?.at;
        // Until the pass that marks one stale, nothing says since when.
        found.push(since === undefined ? null : late("calculation_differs", { calculation }, since));
      }
    }
    for (const { key, legs } of document.chain)
      for (const [leg, one] of legs.entries()) {
        if (!("accepted" in one)) continue;
        found.push(
          ...(await ofAnother(state, ctx, { finding: key, leg }, one.target as ImportedFindingRef, one.accepted)),
        );
      }
    if (document.outcomes.length > 0 || (document.determinations ?? []).length > 0) {
      // Who determined what, and what came of it, is the second slot's to tell. Until it is filled nobody can.
      const over = (await state.determinations?.over(ctx, document.project, at)) ?? null;
      if (over === null) found.push(null);
      for (const one of over ?? []) {
        if (one === null) found.push(null);
        else if ("stands" in one) found.push(outcomeBorneOut(one, at.edition, published.value.publishedAt));
        else found.push(outcomeLate(one, at.edition));
      }
    }
    return found;
  };

/** Since when each calculation reads as stale, by the marks the call may see; `null` where that can't be read. */
function markedStale({ given }: State, ctx: Ctx): ReadonlyMap<string, Instant> | null {
  const marked = new Map<string, Instant>();
  for (let after: Parameters<typeof staleSince>[2] = null; ; ) {
    const page = staleSince(given.analysis, ctx, after, 500);
    if (!page.ok) return null;
    for (const { calculation, at } of page.value.items) marked.set(calculation, at);
    if (page.value.items.length === 0 || page.value.next === after) return marked;
    after = page.value.next;
  }
}

type Leg = CaseDocument["chain"][number]["legs"][number];
type Stated = Extract<Leg, { readonly accepted: unknown }>["accepted"];
/** What was flagged on another team's finding, or found missing from it, since the case stated it. Where nobody accepts it
 *  any more, or the words of one of these were expunged, that can't be held against what was said. */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
async function ofAnother(
  state: State,
  ctx: Ctx,
  at: { readonly finding: string; readonly leg: number },
  ref: ImportedFindingRef,
  stated: Stated,
): Promise<readonly Late[]> {
  const work = await acceptedWork(state.given.importing, ctx, ref);
  // Of an edition that was expunged nothing is left to accept, and nobody could end a To-do on it.
  if (!work.ok) return [workNamed(state.given.importing, ref) === null ? null : "acceptance_ended"];
  const { openIssues, missing, caveats } = work.value;
  const issues = openIssues.filter(({ issue }) => !stated.openIssues.includes(issue as string));
  const said = new Set([...stated.missing, ...stated.unconfirmed]);
  const gaps = [...missing, ...caveats].filter(({ says }) => !said.has(says as string));
  const isExpunged = (words: unknown) => typeof words === "object" && words !== null;
  const { flagged, result_moved: moved } = lastOf(state, ref);
  return [
    ...issues.map(({ issue, flag }) =>
      isExpunged(issue) || flagged === undefined ? null : late("issue_flagged", { ...at, issue: flag }, flagged),
    ),
    ...gaps.map((gap) => (isExpunged(gap.says) || moved === undefined ? null : gapLate(at, gap, moved))),
  ];
}
/** When a flag was last raised on a finding or its edition, and when what it came to last moved. */
function lastOf(state: State, { imported, finding }: ImportedFindingRef) {
  const last: { flagged?: Instant; result_moved?: Instant } = {};
  readOn(state, "imports", "" as never, null, (entry: EntryOf<"imports">) => {
    const isOf = entry.edition === imported;
    if (!isOf || !(entry.findings?.includes(finding) ?? true)) return;
    if (entry.happened === "flagged" || entry.happened === "result_moved") last[entry.happened] = entry.when;
  });
  return last;
}

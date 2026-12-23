// What a case's first shelf still owes, worked out at each reading in the owner's own call: filings to place, editions no
// entry quotes, conflicts found since signing, and what else a signing today would have to disclose.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { DisclosedContradiction } from "@civicsmith/slice-case-document";
import { conflictsToDisclose, type ToDisclose } from "@civicsmith/slice-contradiction";
import { editionsOf } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { type Case, caseOf, casesOwned, entryAt, newestStanding, signedFacts } from "./cases.ts";
import { findingsOf, type Marked, markedNow } from "./conflicts.ts";
import { barsOf, filingRead, isOwed, seesFiling, standsOf } from "./filing.ts";
import { DOCKET_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import type { RunOf } from "./runs.ts";
import { DocketState, isSession, ownerRefused } from "./state.ts";
import { FILING, PLACED } from "./tables.ts";
import { json, limitOf } from "./values.ts";

export type Untold = "contradictions" | "other_disclosures";
/** One thing owed, with what tells it from every other: its case, its kind and its own name. */
export type OwedOne = { readonly key: readonly [string, string, string]; readonly owed: C.Owed };
export type OwedAll = { readonly items: readonly OwedOne[]; readonly untold: readonly Untold[] };

/** What a public entry answers of what is owed. */
export type Answers =
  | { readonly newer: number }
  | { readonly edition: number; readonly finding: string; readonly candidate: string | null }
  | { readonly edition: number; readonly late: string };

/** What the entries of a case answer, leaving out each since taken back, which answers nothing. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const answeredOn = (state: DocketState, of: string): readonly Answers[] =>
  state
    .rows(sql`SELECT entry, answers FROM ${PLACED} WHERE case_id = ${of} AND answers IS NOT NULL ORDER BY n`)
    .filter(({ entry }) => entryAt(state, of, Number(entry))?.takenBack === null)
    .map(({ answers }) => json<Answers>(answers));

// ---- filings ----

function filingsOwed(state: DocketState, ctx: CallContext, one: Case): readonly OwedOne[] {
  return state
    .rows(sql`SELECT * FROM ${FILING} WHERE case_id = ${one.id} AND owes = 1 AND ended IS NULL ORDER BY n`)
    .map((row) => filingRead(state, row))
    .filter((filing) => seesFiling(state, ctx, filing) && isOwed(filing, standsOf(state, filing)))
    .map((filing) => ({
      key: [one.id, "filing", filing.id],
      owed: {
        case: one.id,
        since: filing.at,
        owes: "filing",
        filing: filing.id,
        kind: filing.kind,
        bars: barsOf(state, ctx, filing),
      },
    }));
}

// ---- newer editions ----

// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export function editionsOwed(state: DocketState, one: Case, answered: readonly Answers[]): readonly OwedOne[] {
  const quoted = new Set(answered.flatMap((each) => ("newer" in each ? [each.newer] : [])));
  return editionsOf(state.given.publication, one.id)
    .filter(({ edition, standing }) => edition > 1 && standing.deletedBy === null && !quoted.has(edition))
    .map(({ edition, publishedAt }) => ({
      key: [one.id, "new_edition", String(edition).padStart(6, "0")],
      owed: { case: one.id, since: publishedAt, owes: "new_edition", newer: edition },
    }));
}

// ---- conflicts ----

const sameWords = (one: string, other: string | null): boolean =>
  other !== null && one.replace(/\s+/g, " ").trim() === other.replace(/\s+/g, " ").trim();
/** Whether an edition disclosed a conflict of one of its findings: by the words of the side the case carries, and of the
 *  other, or that the other is not shown or not carried, which says no more. */
function isDisclosed(key: string, found: ToDisclose, disclosed: readonly DisclosedContradiction[]): boolean {
  return disclosed.some((one) => {
    if (!one.findings.includes(key)) return false;
    const says = one.sides.flatMap((side) => ("says" in side ? [side.says] : []));
    if (!says.some((text) => sameWords(text, found.held.side.words))) return false;
    if (found.standing === "unseen" || one.standing === "not_shown") return true;
    return says.length === 1 || says.some((text) => sameWords(text, found.other.words));
  });
}

type Conflicts = { readonly items: readonly OwedOne[]; readonly whole: boolean };
/** The conflicts found on a case's newest standing edition since it was signed that nothing discloses yet. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
async function conflictsOwed(
  state: DocketState,
  ctx: CallContext,
  one: Case,
  answered: readonly Answers[],
  marks: readonly Marked[],
): Promise<Conflicts> {
  const edition = newestStanding(state, one);
  const document = edition === null ? null : signedFacts(state, edition);
  if (edition === null || document === null) return { items: [], whole: true };
  const items: OwedOne[] = [];
  let whole = true;
  for (const finding of findingsOf(document)) {
    const marked = new Map(
      marks
        .filter((mark) => mark.case === one.id && mark.edition === edition.edition && mark.finding === finding.inquiry)
        .map(({ candidate, at }) => [candidate, at]),
    );
    if (marked.size === 0) continue;
    const found: ToDisclose[] = [];
    for (let after: string | null = null; ; ) {
      const asked = { project: one.project, question: finding.inquiry, version: finding.version };
      const page = await conflictsToDisclose(state.given.contradictions, ctx, asked, after);
      if (!page.ok || !page.value.whole) whole = false;
      if (!page.ok) break;
      found.push(...page.value.items);
      after = page.value.next;
      if (after === null) break;
    }
    const isAnswered = (candidate: string | null): boolean =>
      answered.some((each) => "finding" in each && each.finding === finding.inquiry && each.candidate === candidate);
    const told = new Set<string | null>();
    for (const conflict of found) {
      const at = marked.get(conflict.candidate);
      if (at === undefined || isDisclosed(finding.key, conflict, document.contradictions)) continue;
      // A side the owner may not see is told by nothing that names it, so one entry answers every such conflict.
      const candidate = conflict.standing === "unseen" ? null : conflict.candidate;
      if (told.has(candidate) || isAnswered(candidate)) continue;
      told.add(candidate);
      items.push({
        key: [one.id, "contradiction", `${finding.inquiry} ${candidate ?? ""}`],
        owed: {
          case: one.id,
          since: at,
          owes: "contradiction",
          edition: edition.edition,
          finding: finding.inquiry,
          candidate,
          standing: conflict.standing,
          otherLimited: conflict.standing !== "unseen" && conflict.otherLimited,
        },
      });
    }
  }
  return { items, whole };
}

// ---- what else would have to be disclosed ----

// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export const registerLateDisclosures = (docket: C.Docket, reader: C.LateDisclosures) => {
  const state = DocketState.of(docket);
  if (state.late !== null) return refuse("late_disclosures_registered");
  state.late = reader;
  return accept(true as const);
};

async function lateOwed(
  state: DocketState,
  ctx: CallContext,
  one: Case,
  answered: readonly Answers[],
): Promise<readonly OwedOne[] | null> {
  const edition = newestStanding(state, one);
  if (edition === null) return [];
  let found: readonly C.LateDisclosure[] | null = null;
  try {
    found = (await state.late?.(ctx, { case: one.id, edition: edition.edition })) ?? null;
  } catch {
    // A reader that fails has told nothing, which is said and never read as nothing owed.
    return null;
  }
  const done = new Set(answered.flatMap((each) => ("late" in each ? [each.late] : [])));
  return (
    found
      ?.filter(({ key }) => !done.has(key))
      .map((late) => ({
        key: [one.id, "late", late.key],
        owed: { case: one.id, since: late.since, owes: "late", edition: edition.edition, late },
      })) ?? null
  );
}

// ---- all of it ----

/** Everything owed on some cases, each owned by the member calling, and what could not be looked for. */
// canon:8ghvb1 — Undetermined is a first-class answer
export async function owedOn(state: DocketState, ctx: CallContext, cases: readonly Case[]): Promise<OwedAll> {
  const items: OwedOne[] = [];
  const untold = new Set<Untold>();
  const marks = cases.length === 0 ? [] : markedNow(state);
  for (const one of cases) {
    const answered = answeredOn(state, one.id);
    items.push(...filingsOwed(state, ctx, one), ...editionsOwed(state, one, answered));
    const conflicts = await conflictsOwed(state, ctx, one, answered, marks);
    items.push(...conflicts.items);
    if (!conflicts.whole) untold.add("contradictions");
    const late = await lateOwed(state, ctx, one, answered);
    items.push(...(late ?? []));
    if (late === null) untold.add("other_disclosures");
  }
  return { items, untold: [...untold].sort() };
}

const compared = (one: readonly string[], other: readonly string[]): number => {
  const at = one.findIndex((part, i) => part !== other[i]);
  return at === -1 ? 0 : (one[at] ?? "") < (other[at] ?? "") ? -1 : 1;
};
/** The page of things after a position, which is the key of the last one answered, in the order of their keys. */
export function pageByKey<T extends { readonly key: readonly string[] }>(
  all: readonly T[],
  after: string | null,
  most: number,
): { readonly items: readonly T[]; readonly next: string | null } | null {
  let from: readonly string[] | null = null;
  if (after !== null) {
    try {
      const read: unknown = JSON.parse(after);
      if (!Array.isArray(read) || !read.every((part) => typeof part === "string")) return null;
      from = read;
    } catch {
      return null;
    }
  }
  const rest = all
    .filter(({ key }) => from === null || compared(key, from) > 0)
    .sort((one, other) => compared(one.key, other.key));
  const items = rest.slice(0, most);
  return { items, next: rest.length > most ? JSON.stringify(items.at(-1)?.key) : null };
}

export const owesRun: RunOf<typeof C.docketOwes> = async (state, ctx, args) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  let cases = casesOwned(state, ctx);
  if (args.case !== null) {
    const one = caseOf(state, args.case);
    if (one === null) return refuse("case_unknown");
    const refused = ownerRefused(state, ctx, one.project);
    if (refused !== null) return refuse(refused);
    cases = [one];
  }
  const { items, untold } = await owedOn(state, ctx, cases);
  const page = pageByKey(items, args.after, limitOf(args.limit, DOCKET_PAGE_MAX));
  if (page === null) return refuse("position_malformed");
  return accept({ items: page.items.map(({ owed }) => owed), next: page.next, untold });
};

/** Whether something an entry is to answer is owed on a case now, and how: `null` where it is not. */
export async function owedNow(
  state: DocketState,
  ctx: CallContext,
  one: Case,
  answers: Exclude<Answers, { readonly newer: number }>,
): Promise<C.Owed | null> {
  const { items } = await owedOn(state, ctx, [one]);
  const found = items.find(({ owed }) => {
    if (owed.owes === "contradiction" && "finding" in answers)
      return (
        owed.edition === answers.edition && owed.finding === answers.finding && owed.candidate === answers.candidate
      );
    return (
      owed.owes === "late" && "late" in answers && owed.edition === answers.edition && owed.late.key === answers.late
    );
  });
  return found?.owed ?? null;
}

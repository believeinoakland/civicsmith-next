// What the public docket still owes, worked out at each reading in the owner's own call.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { CaseDocument, ChainFinding } from "@civicsmith/slice-case-document";
import {
  type CandidateId,
  type ContradictionChanged,
  type ContradictionPosition,
  conflictsToDisclose,
  contradictionsChangedAfter,
  type ToDisclose,
} from "@civicsmith/slice-contradiction";
import {
  DOCKET_PAGE_MAX,
  type DocketPosition,
  type FilingDue,
  filingsOwed,
  type PositionMalformed,
} from "@civicsmith/slice-docket";
import { editionAsSigned, type PublishedCase } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import {
  type CaseHeld,
  caseOf,
  casesOf,
  type Edition,
  editionsOwed,
  entryAt,
  findingsOf,
  newestStanding,
} from "./record.ts";
import { addTo, isSession, keep, orderAfter, owns, positionAt, type Run, State } from "./state.ts";
import { CONFLICT, PLACED } from "./tables.ts";
import { accept, digestOf, limitOf, must, plain, refuse } from "./values.ts";

type Untold = "contradictions" | "other_disclosures";
/** What is an owner's to do on a public docket: what it owes; a filing that a member chose to have there, with what keeps
 *  it from being placed; and, once for a case, what could not be looked for. */
export type Due =
  | C.Owed
  | {
      readonly case: Id<"CASE">;
      readonly since: Instant;
      readonly owes: "listing";
      readonly filing: FilingDue["filing"];
      readonly kind: FilingDue["kind"];
      readonly bars: FilingDue["bars"];
    }
  | {
      readonly case: Id<"CASE">;
      readonly since: Instant;
      readonly owes: "untold";
      readonly edition: number;
      readonly untold: ReadonlySet<Untold>;
    };

const later = (a: Instant, b: Instant): Instant => (Date.parse(a) >= Date.parse(b) ? a : b);
/** A number of so many bits that stands for a thing in an order of its own, and tells nothing of it. */
const markOf = (value: unknown, bits: number): number => Number.parseInt(digestOf(value).slice(0, 12), 16) % 2 ** bits;

// ---- conflicts heard of ----

const FEED = "conflicts";
const BATCH = 200;
const changesAfter = (state: State, after: string | null, limit: number) =>
  contradictionsChangedAfter(
    state.given.contradictions,
    after === null ? null : (Number(after) as ContradictionPosition),
    limit,
  );
type Heard = (candidate: string) => Instant | null;
const heldAt: (state: State) => Heard = (state) => (candidate) =>
  (state.rows(sql`SELECT at FROM ${CONFLICT} WHERE candidate = ${candidate}`)[0]?.at as Instant | undefined) ?? null;

/** Whether contradiction's feed has something not read yet. */
export function conflictsWait(state: State): boolean {
  const after = state.kept(FEED);
  const { next } = changesAfter(state, after, 1);
  return next !== null && String(next) !== after;
}
/** Whether a change may be of a conflict that has to be disclosed. A lead obliges nobody until a member holds it
 *  irreconcilable, of which the feed says only that it is resolved; `conflictsToDisclose` says of each whether it is owed. */
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
const mayOblige = ({ weight, state }: ContradictionChanged): boolean => weight === "duty" || state === "resolved";
/** Reads on in contradiction's feed, of which `CONFLICT` keeps when each conflict was first heard of, and answers whether
 *  there was anything. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
export function hearConflicts(state: State): boolean {
  const { changes, next } = changesAfter(state, state.kept(FEED), BATCH);
  state.transact(null, (tx) => {
    const heard = heldAt(state);
    for (const { candidate, at } of changes.filter(mayOblige))
      if (heard(candidate) === null) addTo(tx, CONFLICT, { candidate, at });
    if (next !== null) keep(tx, FEED, next);
    return accept(true);
  });
  return changes.length > 0;
}
/** When conflicts were first heard of, with what the consumer has yet to read, which is read once, if it is needed. */
function hearing(state: State): Heard {
  const heard = heldAt(state);
  let waiting: Map<string, Instant> | null = null;
  const unread = () => {
    const found = new Map<string, Instant>();
    for (let after = state.kept(FEED); ; ) {
      const { changes, next } = changesAfter(state, after, BATCH);
      for (const { candidate, at } of changes.filter(mayOblige)) if (!found.has(candidate)) found.set(candidate, at);
      if (next === null || String(next) === after) return found;
      after = String(next);
    }
  };
  return (candidate) => {
    const at = heard(candidate);
    if (at !== null) return at;
    waiting ??= unread();
    return waiting.get(candidate) ?? null;
  };
}

// ---- what is disclosed ----

/** What an entry placed here answers. */
type Answers = { readonly edition: number } & NonNullable<DisclosureAsked["answers"]>;
type Closing = { readonly answers: Answers; readonly signedAt: Instant };
/** What the case's disclosures answer, but for those taken back. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
const closingsOf = (state: State, of: Id<"CASE">): readonly Closing[] =>
  state
    .rows(
      sql`SELECT entry, answers, signed_at FROM ${PLACED} WHERE case_id = ${of} AND place = 'disclosure' AND answers IS NOT NULL`,
    )
    .filter(({ entry }) => entryAt(state, of, Number(entry))?.takenBack === null)
    .map(({ answers, signed_at }) => ({ answers: JSON.parse(String(answers)), signedAt: signed_at as Instant }));

const same = (a: string | null, b: string | null): boolean => a !== null && b !== null && plain(a) === plain(b);
const notShownToAll = (one: ToDisclose): boolean => one.standing === "unseen" || one.otherLimited;

/** Of a finding's conflicts, those that neither the edition nor an entry discloses. An edition names no conflict by its
 *  id, so each disclosure of it is matched by the sides' words, and by the side the case carries where it states no
 *  other; that one can be only of a conflict heard of before it was signed. Where the two can't be told to be one, it is
 *  owed. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export function undisclosed(
  { edition, document }: Judged,
  finding: ChainFinding,
  found: readonly ToDisclose[],
  closings: readonly Closing[],
  heard: Heard,
): readonly ToDisclose[] {
  const wasHeard = (one: ToDisclose, by: Instant): boolean => {
    const at = heard(one.candidate);
    return at !== null && Date.parse(at) <= Date.parse(by);
  };
  const disclosed = document.contradictions.filter(({ findings }) => findings.includes(finding.key));
  /** Takes out the first disclosure that fits, since each is of one conflict. */
  const take = (fits: (sides: readonly (string | null)[]) => boolean): boolean => {
    const at = disclosed.findIndex(({ sides }) => fits(sides.map((side) => ("says" in side ? side.says : null))));
    return at >= 0 && disclosed.splice(at, 1).length > 0;
  };
  const unmatched = found.filter((one) => {
    if (one.standing === "unseen") return true;
    const [held, other] = [one.held.side.words, one.other.words];
    return !take(([a = null, b = null]) => (same(a, held) && same(b, other)) || (same(a, other) && same(b, held)));
  });
  return unmatched
    .filter(
      (one) =>
        !wasHeard(one, edition.publishedAt) ||
        !take(([a = null, b = null]) => b === null && same(a, one.held.side.words)),
    )
    .filter(
      (one) =>
        !closings.some(({ answers, signedAt }) => {
          if (!("finding" in answers) || answers.finding !== finding.inquiry) return false;
          if (answers.candidate !== null) return answers.candidate === one.candidate;
          return notShownToAll(one) && wasHeard(one, signedAt);
        }),
    );
}

// ---- what an edition owes ----

type Judged = { readonly edition: Edition; readonly document: CaseDocument };
/** A case's newest standing edition as it was signed, by which it is judged and which nobody is shown. */
function judged(state: State, of: CaseHeld): Judged | null {
  const edition = newestStanding(state, of);
  if (edition === null) return null;
  const ref = { case: of.case, edition: edition.edition };
  return { edition, document: must(editionAsSigned(state.given.publication, ref), "a standing edition").document };
}

/** Every conflict a signing today would have to disclose of a finding, as the call may be told of it, and whether all of
 *  them could be read. */
async function conflictsOf(state: State, ctx: CallContext, project: Id<string>, { inquiry, version }: ChainFinding) {
  const found: ToDisclose[] = [];
  let whole = true;
  for (let after: string | null = null; ; ) {
    const about = { project, question: inquiry, version };
    const page = await conflictsToDisclose(state.given.contradictions, ctx, about, after);
    if (!page.ok) return { found, whole: false };
    found.push(...page.value.items);
    whole &&= page.value.whole;
    if (page.value.next === null) return { found, whole };
    after = page.value.next;
  }
}
/** What was found otherwise, as the package that knows it says; `null` where it could not be looked for. */
const lateOf = async (state: State, ctx: CallContext, of: CaseHeld, { edition }: Judged) =>
  state.late === null ? null : await state.late(ctx, { case: of.case, edition: edition.edition });
const isLateAnswered = (closings: readonly Closing[], key: string): boolean =>
  closings.some(({ answers }) => "late" in answers && answers.late === key);

type DisclosureAsked = Extract<C.ListingAsked, { place: "disclosure" }>;
/** Whether what a disclosure is to answer is owed of that edition, for `prepare`: in the owner's own call, as it is
 *  prepared and once more as it comes back signed. What can't be told now refuses nothing; an unseen conflict's own id
 *  answers as an id that names nothing. `otherLimited` is `EntryTold`'s. The placed row keeps, in `answers`, the edition
 *  and what was asked: `{ edition, finding, candidate }` or `{ edition, late }`; that of a newer edition `{ newer }`. */
export async function answerable(
  state: State,
  ctx: CallContext,
  of: { readonly case: Id<"CASE">; readonly edition: number },
  answers: NonNullable<DisclosureAsked["answers"]>,
): Promise<Outcome<{ readonly otherLimited: boolean }, C.NothingOwed>> {
  const held = caseOf(state, of.case);
  const now = held === null ? null : judged(state, held);
  if (held === null || now?.edition.edition !== of.edition) return refuse("nothing_owed");
  const closings = closingsOf(state, of.case);
  if ("late" in answers) {
    const given = await lateOf(state, ctx, held, now);
    const isOwed =
      !isLateAnswered(closings, answers.late) && (given === null || given.some(({ key }) => key === answers.late));
    return isOwed ? accept({ otherLimited: false }) : refuse("nothing_owed");
  }
  const { candidate } = answers;
  const finding = findingsOf(now.document).find(({ inquiry }) => inquiry === answers.finding);
  if (finding === undefined) return refuse("nothing_owed");
  const { found, whole } = await conflictsOf(state, ctx, held.project, finding);
  const names = (one: ToDisclose) => (one.standing === "unseen" ? null : one.candidate) === candidate;
  const owed = undisclosed(now, finding, found, closings, hearing(state)).find(names);
  if (owed !== undefined) return accept({ otherLimited: notShownToAll(owed) });
  // What was not read may be the one meant, and may be one that not everybody may see.
  return whole || (candidate !== null && found.some(names)) ? refuse("nothing_owed") : accept({ otherLimited: true });
}

// ---- all of it, in an order that stays ----

// Within a case: its filings, its editions, its findings' conflicts, the rest, and what could not be looked for. Each has
// a number in that order.
const RANK = 2 ** 44;
const OF_FINDING = 2 ** 30;
/** Of how many filings what keeps each back is worked out at once. */
const FILINGS = 50;
type Numbered = readonly [n: number, due: Due];

/** What is due on a case's docket, from after the number given; what could not be looked for is added to `untold`. */
async function* dueOf(
  state: State,
  ctx: CallContext,
  of: CaseHeld,
  from: number,
  untold: Set<Untold>,
): AsyncGenerator<Numbered> {
  const base = { case: of.case } as const;
  // Asked anew from its last one, a page of the docket's own gives the next.
  for (let at = from < 0 ? null : (from as DocketPosition); from < RANK; ) {
    const page = await filingsOwed(state.given.docket, ctx, of.case, at, FILINGS);
    for (const { position, filing, kind, since, owed, bars } of page.items) {
      const its = { ...base, since, filing, kind, bars };
      yield [position, owed ? { ...its, owes: "filing" } : { ...its, owes: "listing" }];
    }
    if (page.next === null) break;
    at = page.next;
  }
  for (const { edition: newer, publishedAt: since } of editionsOwed(state, of))
    if (RANK + newer > from) yield [RANK + newer, { ...base, since, owes: "new_edition", newer }];

  const now = judged(state, of);
  if (now === null) return;
  const { edition, publishedAt } = now.edition;
  const closings = closingsOf(state, of.case);
  const heard = hearing(state);
  const untoldHere = new Set<Untold>();
  const passed: ChainFinding[] = [];
  for (const [i, finding] of findingsOf(now.document).entries()) {
    const first = 2 * RANK + i * OF_FINDING;
    if (first + OF_FINDING <= from) {
      passed.push(finding);
      continue;
    }
    const { found, whole } = await conflictsOf(state, ctx, of.project, finding);
    if (!whole) {
      untold.add("contradictions");
      untoldHere.add("contradictions");
    }
    const since = (one: ToDisclose) => later(publishedAt, heard(one.candidate) ?? publishedAt);
    const told = new Map<CandidateId | null, Due>();
    for (const one of undisclosed(now, finding, found, closings, heard)) {
      const isSeen = one.standing !== "unseen";
      // However many are unseen, one is told of, with nothing that says how many.
      const candidate = isSeen ? one.candidate : null;
      const before = told.get(candidate)?.since;
      const at = since(one);
      told.set(candidate, {
        ...base,
        since: before === undefined || later(before, at) === before ? at : before,
        owes: "contradiction",
        edition,
        finding: finding.inquiry,
        candidate,
        standing: one.standing,
        otherLimited: isSeen && one.otherLimited,
      });
    }
    yield* inOrder([...told].map(([candidate, due]) => [first + markOf(candidate, 30), due]));
  }
  const given = await lateOf(state, ctx, of, now);
  if (given === null) {
    untold.add("other_disclosures");
    // canon:yj3j5p — The member is respected
    if (state.late !== null) untoldHere.add("other_disclosures");
  }
  const late = (given ?? []).filter(({ key }) => !isLateAnswered(closings, key));
  yield* inOrder(
    late.map((one) => [
      3 * RANK + markOf(one.key, 44),
      { ...base, since: one.since, owes: "late", edition, late: one },
    ]),
  );
  if (from >= 4 * RANK) return;
  // Those an earlier page went through are asked again, so that it is the same wherever a page began.
  for (const finding of passed) {
    if (untoldHere.has("contradictions")) break;
    if (!(await conflictsOf(state, ctx, of.project, finding)).whole) untoldHere.add("contradictions");
  }
  if (untoldHere.size > 0)
    yield [4 * RANK, { ...base, since: publishedAt, owes: "untold", edition, untold: untoldHere }];
  function* inOrder(all: readonly Numbered[]) {
    yield* [...all].sort(([a], [b]) => a - b).filter(([n]) => n > from);
  }
}

/** The published cases of which the caller owns the project. */
const casesOwned = (state: State, ctx: CallContext): readonly PublishedCase[] =>
  [...casesOf(state)].filter(({ project }) => owns(state, ctx.caller, project));

/** A page of what is due on the dockets of the caller's own cases. A position is two: the case's, and that within it. */
export async function duePaged(
  state: State,
  ctx: CallContext,
  asked: { readonly case: string | null; readonly after: string | null; readonly limit: number },
  isAsked: (due: Due) => boolean,
): Promise<Outcome<{ items: readonly Due[]; next: string | null; untold: readonly Untold[] }, PositionMalformed>> {
  const list = `owed\n${asked.case ?? ""}`;
  const within = (n: number) => `${list}\n${n}`;
  const inCases = orderAfter(state, list, asked.after?.slice(0, 28) ?? null, -1);
  if (!inCases.ok) return inCases;
  const inCase = orderAfter(state, within(inCases.value), asked.after?.slice(28) ?? null, -1);
  if (!inCase.ok) return inCase;
  const cases = casesOwned(state, ctx)
    .filter((one) => asked.case === null || one.case === asked.case)
    .map((one) => ({ n: Date.parse(one.firstPublishedAt) * 128 + markOf(one.case, 7), case: one.case }))
    .filter(({ n }) => n >= inCases.value)
    .sort((a, b) => a.n - b.n);
  const items: Due[] = [];
  const untold = new Set<Untold>();
  let next = "";
  for (const { n, case: id } of cases) {
    const of = caseOf(state, id);
    if (of === null) continue;
    for await (const [at, due] of dueOf(state, ctx, of, n === inCases.value ? inCase.value : -1, untold)) {
      if (!isAsked(due)) continue;
      if (items.length === asked.limit) return accept({ items, next, untold: [...untold] });
      items.push(due);
      next = `${positionAt(state, list, n)}${positionAt(state, within(n), at)}`;
    }
  }
  return accept({ items, next: null, untold: [...untold] });
}

// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:8ghvb1 — Undetermined is a first-class answer
export const docketOwesRun: Run<typeof C.docketOwes> = async (state, ctx, { case: asked, after, limit }) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (asked !== null) {
    const of = caseOf(state, asked);
    if (of === null) return refuse("case_unknown");
    if (!owns(state, ctx.caller, of.project)) return refuse("not_an_owner");
  }
  const page = { case: asked, after, limit: limitOf(limit, DOCKET_PAGE_MAX) };
  const read = await duePaged(state, ctx, page, ({ owes: what }) => what !== "listing" && what !== "untold");
  return read as Outcome<
    { items: readonly C.Owed[]; next: string | null; untold: readonly Untold[] },
    PositionMalformed
  >;
};

export const registerLateDisclosures: typeof C.registerLateDisclosures = (handle, reader) => {
  const state = State.of(handle);
  if (state.late !== null) return refuse("late_disclosures_registered");
  state.late = reader;
  return accept(true);
};

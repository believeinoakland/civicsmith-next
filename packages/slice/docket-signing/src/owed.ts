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
import { editionAsSigned, type PublishedCase, type PublishedEdition } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import {
  type CaseHeld,
  caseOf,
  casesOf,
  type Edition,
  editionAt,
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
/** A change of a conflict, as `CONFLICT` keeps it. */
type Change = {
  readonly at: Instant;
  readonly readAt: Instant;
  readonly obliges: boolean;
  readonly stands: boolean;
};
const changesHeld = (state: State, candidate: string): readonly Change[] =>
  state
    .rows(sql`SELECT at, read_at, obliges, stands FROM ${CONFLICT} WHERE candidate = ${candidate} ORDER BY position`)
    .map((row) => ({
      at: row.at as Instant,
      readAt: row.read_at as Instant,
      obliges: row.obliges === 1,
      stands: row.stands === 1,
    }));

/** Whether contradiction's feed has something not read yet. */
export function conflictsWait(state: State): boolean {
  const after = state.kept(FEED);
  const { next } = changesAfter(state, after, 1);
  return next !== null && String(next) !== after;
}
/** What a change says of whether the conflict has to be disclosed: whether it may, and whether it surely does. A lead
 *  obliges nobody until a member holds it irreconcilable, of which the feed says only that it is resolved;
 *  `conflictsToDisclose` says of each whether it is owed now. */
// canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
const changed = ({ weight, state, at }: ContradictionChanged, readAt: Instant): Change => ({
  at,
  readAt,
  obliges: weight === "duty" || state === "resolved",
  stands: weight === "duty" && state !== "resolved",
});
/** Reads on in contradiction's feed, of which `CONFLICT` keeps what it says of each conflict, a lead's changes only from
 *  the first that may oblige, and answers whether there was anything. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
export function hearConflicts(state: State): boolean {
  const { changes, next } = changesAfter(state, state.kept(FEED), BATCH);
  const readAt = state.instant();
  state.transact(null, (tx) => {
    for (const one of changes) {
      const { candidate, position } = one;
      const { at, obliges, stands } = changed(one, readAt);
      if (!obliges && changesHeld(state, candidate).length === 0) continue;
      const how = { obliges: obliges ? 1 : 0, stands: stands ? 1 : 0 };
      addTo(tx, CONFLICT, { candidate, position, at, read_at: readAt, ...how });
    }
    if (next !== null) keep(tx, FEED, next);
    return accept(true);
  });
  return changes.length > 0;
}
/** What was heard of conflicts: since when one may have had to be disclosed; and whether it surely had to all through a
 *  time, its first and last millisecond given, of one that has to now. */
export type Heard = {
  readonly since: (candidate: CandidateId) => Instant | null;
  readonly stood: (candidate: CandidateId, time: Time) => boolean;
};
type Time = { readonly from: number; readonly to: number };
/** When an edition was signed, as closely as it is stated: its instant, or, of one stated by its day alone, that day by
 *  UTC, until the edition was published. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
function signingOf({ signedAt, publishedAt }: Pick<PublishedEdition, "signedAt" | "publishedAt">): Time {
  const from = Date.parse(signedAt);
  if (signedAt.includes("T")) return { from, to: from };
  return { from, to: Math.max(from, Math.min(from + DAY - 1, Date.parse(publishedAt))) };
}
const DAY = 86_400_000;
/** That, by the changes of each. The feed gives a change with how the conflict stands as it is read, not as it stood
 *  then; so a change says how it stood until the next only where it was read before that one came. */
export const heardBy = (changesOf: (candidate: CandidateId) => readonly Change[]): Heard => ({
  since: (candidate) => changesOf(candidate).find(({ obliges }) => obliges)?.at ?? null,
  stood: (candidate, { from, to }) => {
    const changes = changesOf(candidate);
    const [first] = changes;
    if (first === undefined || Date.parse(first.at) > from) return false;
    return changes.every(({ at, readAt, stands }, i) => {
      const next = changes[i + 1];
      if (next === undefined || Date.parse(at) > to || Date.parse(next.at) <= from) return true;
      return stands && Date.parse(readAt) < Date.parse(next.at);
    });
  },
});
/** What was heard until now, with what the consumer has yet to read, which is read once, if it is needed. It holds for
 *  the turn it is made in. */
function hearing(state: State): Heard {
  let waiting: Map<string, Change[]> | null = null;
  const unread = () => {
    const found = new Map<string, Change[]>();
    const readAt = state.instant();
    for (let after = state.kept(FEED); ; ) {
      const { changes, next } = changesAfter(state, after, BATCH);
      for (const one of changes) found.set(one.candidate, [...(found.get(one.candidate) ?? []), changed(one, readAt)]);
      if (next === null || String(next) === after) return found;
      after = String(next);
    }
  };
  return heardBy((candidate) => {
    waiting ??= unread();
    return [...changesHeld(state, candidate), ...(waiting.get(candidate) ?? [])];
  });
}

// ---- what is disclosed ----

/** What an entry placed here answers. One that names no conflict answers those of `unseen` alone: every one of its finding
 *  whose other side its signer could not see, as they signed, which is known at no later time. */
type Answers = { readonly edition: number; readonly unseen?: readonly CandidateId[] } & NonNullable<
  DisclosureAsked["answers"]
>;
/** What the case's disclosures answer, but for those taken back. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
const answersOf = (state: State, of: Id<"CASE">): readonly Answers[] =>
  state
    .rows(
      sql`SELECT entry, answers FROM ${PLACED} WHERE case_id = ${of} AND place = 'disclosure' AND answers IS NOT NULL`,
    )
    .filter(({ entry }) => entryAt(state, of, Number(entry))?.takenBack === null)
    .map(({ answers }) => JSON.parse(String(answers)));

const pairOf = (a: string, b: string): string => JSON.stringify([plain(a), plain(b)].sort());
const sideOf = (says: string, isNotShown: boolean): string => JSON.stringify([plain(says), isNotShown]);
const notShownToAll = (one: ToDisclose): boolean => one.standing === "unseen" || one.otherLimited;

/** Of a finding's conflicts, those that neither the edition nor an entry discloses. An edition names no conflict by its
 *  id, so what it discloses is matched by the words of both sides, or, where it states only the side the case carries, by
 *  that one's, by what it says of the other, a record not shown or one it doesn't carry, and only with a conflict that
 *  stood as it was signed. Each disclosure is of one conflict: where more fit than it states, none can be told to be the
 *  one, and all are owed. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export function undisclosed(
  { signed, document }: Pick<Judged, "signed" | "document">,
  finding: ChainFinding,
  found: readonly ToDisclose[],
  answered: readonly Answers[],
  heard: Heard,
): readonly ToDisclose[] {
  const isKnown = new Set<CandidateId>();
  const signing = signingOf(signed);
  const stood = (candidate: CandidateId) => heard.stood(candidate, signing);
  const stated = document.contradictions.filter(({ findings }) => findings.includes(finding.key));
  /** Takes the conflicts that so many disclosures of the same are of: those that stood then, before any other. */
  const know = (fits: readonly ToDisclose[], most: number) => {
    const all = [...new Set(fits.map(({ candidate }) => candidate))].filter((candidate) => !isKnown.has(candidate));
    const then = all.filter(stood);
    const some = all.length <= most ? all : then.length <= most ? then : [];
    for (const candidate of some) isKnown.add(candidate);
  };
  const [whole, oneSided] = [new Map<string, number>(), new Map<string, number>()];
  const count = (of: Map<string, number>, key: string) => of.set(key, (of.get(key) ?? 0) + 1);
  for (const { sides, standing } of stated) {
    const [a, b] = sides;
    if (b !== undefined && "says" in b) count(whole, pairOf(a.says, b.says));
    else count(oneSided, sideOf(a.says, standing === "not_shown"));
  }
  const words = ({ held }: ToDisclose) => held.side.words;
  for (const [key, most] of whole)
    know(
      found.filter((one) => {
        const [held, other] = [words(one), one.standing === "unseen" ? null : one.other.words];
        return held !== null && other !== null && pairOf(held, other) === key;
      }),
      most,
    );
  for (const [key, most] of oneSided)
    know(
      found.filter((one) => {
        const held = words(one);
        return held !== null && sideOf(held, notShownToAll(one)) === key && stood(one.candidate);
      }),
      most,
    );
  return found.filter(
    (one) =>
      !isKnown.has(one.candidate) &&
      !answered.some((its) => {
        if (!("finding" in its) || its.finding !== finding.inquiry) return false;
        return its.candidate === null ? its.unseen?.includes(one.candidate) : its.candidate === one.candidate;
      }),
  );
}

// ---- what an edition owes ----

type Judged = {
  readonly edition: Edition;
  readonly document: CaseDocument;
  readonly signed: Pick<PublishedEdition, "signedAt" | "publishedAt">;
};
/** A case's newest standing edition as it was signed, by which it is judged and which nobody is shown. */
function judged(state: State, of: CaseHeld): Judged | null {
  const edition = newestStanding(state, of);
  if (edition === null) return null;
  const ref = { case: of.case, edition: edition.edition };
  const { document } = must(editionAsSigned(state.given.publication, ref), "a standing edition");
  return { edition, document, signed: editionAt(state, ref) };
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
const isLateAnswered = (answered: readonly Answers[], key: string): boolean =>
  answered.some((its) => "late" in its && its.late === key);

type DisclosureAsked = Extract<C.ListingAsked, { place: "disclosure" }>;
export type Answerable = { readonly otherLimited: boolean; readonly unseen: readonly CandidateId[] | null };
/** Whether what a disclosure is to answer is owed of that edition, for `prepare`: in the owner's own call, as it is
 *  prepared and once more as it comes back signed. What can't be told now refuses nothing; an unseen conflict's own id
 *  answers as an id that names nothing. `otherLimited` is `EntryTold`'s, and `unseen` is of what names no conflict, `null`
 *  for any other: with the edition and what was asked it is what the placed row keeps, in `answers`. What could not be
 *  read is not in it, and stays owed. */
export async function answerable(
  state: State,
  ctx: CallContext,
  of: { readonly case: Id<"CASE">; readonly edition: number },
  answers: NonNullable<DisclosureAsked["answers"]>,
): Promise<Outcome<Answerable, C.NothingOwed>> {
  const held = caseOf(state, of.case);
  const now = held === null ? null : judged(state, held);
  if (held === null || now?.edition.edition !== of.edition) return refuse("nothing_owed");
  const answered = answersOf(state, of.case);
  if ("late" in answers) {
    const given = await lateOf(state, ctx, held, now);
    const isOwed =
      !isLateAnswered(answered, answers.late) && (given === null || given.some(({ key }) => key === answers.late));
    return isOwed ? accept({ otherLimited: false, unseen: null }) : refuse("nothing_owed");
  }
  const { candidate } = answers;
  const finding = findingsOf(now.document).find(({ inquiry }) => inquiry === answers.finding);
  if (finding === undefined) return refuse("nothing_owed");
  const { found, whole } = await conflictsOf(state, ctx, held.project, finding);
  const names = (one: ToDisclose) => (one.standing === "unseen" ? null : one.candidate) === candidate;
  const unseen =
    candidate === null ? found.filter(({ standing }) => standing === "unseen").map((one) => one.candidate) : null;
  const owed = undisclosed(now, finding, found, answered, hearing(state)).find(names);
  if (owed !== undefined) return accept({ otherLimited: notShownToAll(owed), unseen });
  // What was not read may be the one meant, and may be one that not everybody may see.
  return whole || (candidate !== null && found.some(names))
    ? refuse("nothing_owed")
    : accept({ otherLimited: true, unseen });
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
  const answered = answersOf(state, of.case);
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
    const heard = hearing(state);
    const since = (one: ToDisclose) => later(publishedAt, heard.since(one.candidate) ?? publishedAt);
    const told = new Map<CandidateId | null, Due>();
    for (const one of undisclosed(now, finding, found, answered, heard)) {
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
  const late = (given ?? []).filter(({ key }) => !isLateAnswered(answered, key));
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

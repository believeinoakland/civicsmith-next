// What a case's public docket still owes, and what a disclosure is to answer of it: both ask one
// function for the conflicts, `undisclosedPage`, as `undisclosedOf` does.
import type { NotAnOwner, NotASession } from "@civicsmith/kernel-authority";
import { type Id, type Instant, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CandidateId } from "@civicsmith/slice-contradiction";
import {
  DOCKET_PAGE_MAX,
  type DocketPageOf,
  type DocketPosition,
  type FilingDue,
  filingsOwed,
} from "@civicsmith/slice-docket";
import { docketEntryAt, type EditionRef, numbersOf } from "@civicsmith/slice-public-docket";
import {
  CASE_KIND,
  editionAsSigned,
  editionsOf,
  type PublishedCase,
  publishedEdition,
} from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { answeredOn, later, type Undisclosed, undisclosedPage } from "./conflicts.ts";
import { casesOf, entriesOf } from "./entries.ts";
import { isSession, owns, State } from "./state.ts";
import { type MayBe, NONE, Unsure } from "./unsure.ts";
import { accept, must, refuse, type Told } from "./values.ts";

/** What a disclosure is said to answer: a conflict of a finding, or a late disclosure. */
export type Answers = NonNullable<Extract<C.ListingAsked, { readonly place: "disclosure" }>["answers"]>;
/** What an entry answers of what is owed: each conflict, by its candidate, all of that finding whose other side the
 *  signer can't see now where none was named; or the late disclosure, by its key. `otherLimited`: the signer sees the
 *  other side and not every member may, or sees none of it, so that nothing of it belongs in the entry. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export type Answered = {
  readonly edition: number;
  readonly otherLimited: boolean;
} & (
  | { readonly finding: string; readonly candidates: readonly [CandidateId, ...CandidateId[]] }
  | { readonly late: string }
);

export type Untold = "contradictions" | "other_disclosures" | "taken_back";

export const registerLateDisclosures: typeof C.registerLateDisclosures = (signing, reader) => {
  const state = State.of(signing);
  if (state.lateDisclosures !== null) return refuse("late_disclosures_registered");
  state.lateDisclosures = reader;
  return accept(true);
};

export const undisclosedOf: typeof C.undisclosedOf = async (signing, edition, finding, after) => {
  const state = State.of(signing);
  const { conflicts, next, whole } = await undisclosedPage(state, null, edition, finding, after);
  const told = conflicts.map(({ told: { candidate }, since, mayBeDisclosed }) => ({
    candidate,
    since,
    mayBeDisclosed,
  }));
  return { conflicts: told, next, whole };
};

// ---- of an edition ----

/** The newest edition held of a case, or `null` where that is withdrawn. */
export function newestHeld(state: State, of: Id<"CASE">): EditionRef | null {
  const newest = editionsOf(state.given.publication, of).at(-1);
  return newest === undefined || newest.standing.withdrawn ? null : { case: of, edition: newest.edition };
}

/** Whether a later edition was published than the newest held, which a team's copy put back lacks. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function isLaterLost(state: State, { case: of, edition }: EditionRef): boolean {
  const stand = numbersOf(state.given.publicDocket, of);
  return stand.numbers === "later_lost" && stand.edition > edition;
}
/** A case's newest standing edition, or `null` where its newest is withdrawn, or isn't held here (rule: newest standing
 *  edition). */
export function newestStanding(state: State, of: Id<"CASE">): EditionRef | null {
  const held = newestHeld(state, of);
  return held === null || isLaterLost(state, held) ? null : held;
}

/** The conflicts of a finding that nothing public discloses, as a call may be told of each; `isWhole` is `false` where any
 *  could not be read. */
async function conflictsOf(state: State, ctx: CallContext, ref: EditionRef, finding: Id<"INQ">) {
  const conflicts: Undisclosed[] = [];
  let isWhole = true;
  for (let after: string | null = null; ; ) {
    const page = await undisclosedPage(state, ctx, ref, finding, after);
    conflicts.push(...page.conflicts);
    isWhole &&= page.whole;
    if (page.next === null) return { conflicts, isWhole };
    after = page.next;
  }
}

/** One of these: what is known of the entries that answered it and were taken back, and the entry that says otherwise of
 *  one that is borne out again, `null` for any other. */
type Other = {
  readonly late: C.LateDisclosure;
  readonly answered: Exclude<ReturnType<typeof answeredOn>, "answered">;
  readonly entry: number | null;
};
/** What a signing of an edition today would have to disclose, conflicts left out, and no entry does, `isWhole` being
 *  `false` where not all of that can be told, as while nobody registered who tells it. `answered` is what is known of those
 *  that did and were taken back. Of what the record bears out, only where the docket's last word on it, of that edition,
 *  says otherwise: `entry` is that one. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
async function othersOf(state: State, ctx: CallContext, ref: EditionRef) {
  const told = (await state.lateDisclosures?.(ctx, ref)) ?? null;
  const others = (told ?? []).flatMap((one): readonly Other[] => {
    if (one === null || one === "acceptance_ended") return [];
    const answered = answeredOn(state, ref.case, { late: one.key, of: one.of });
    if (answered === "answered") return [];
    const late = { ...one, since: later(answered.until, one.since) };
    if (one.stated?.reads !== "borne_out") return [{ late, answered, entry: null }];
    const { otherwise } = answered;
    if (otherwise === null || otherwise.edition !== ref.edition) return [];
    const { entry } = otherwise;
    // A copy put back may lack the entry itself, and then nothing tells when it was public.
    const placed = docketEntryAt(state.given.publicDocket, ref.case, entry);
    const since = later(placed.ok ? placed.value.publishedAt : null, late.since);
    return [{ late: { ...late, since }, answered, entry }];
  });
  const hasEnded = told?.includes("acceptance_ended") === true;
  const isUnread = (told === null || hasEnded) && state.lateDisclosures !== null;
  return { others, isWhole: told !== null && !told.includes(null) && !hasEnded, isUnread };
}

type OwedOf<Owes extends C.Owed["owes"]> = Extract<C.Owed, { readonly owes: Owes }>;
/** The conflicts of a finding as the docket owes them to an owner. Those whose other side they may not see are one thing,
 *  which one entry answers, so that nothing tells how many there are. */
// canon:m3nb22 — A count is a disclosure
function owedOn(ref: EditionRef, finding: Id<"INQ">, conflicts: readonly Undisclosed[]): readonly C.Owed[] {
  const base = { owes: "contradiction", case: ref.case, edition: ref.edition, finding } as const;
  const seen = conflicts.flatMap(({ told, since, mayBeDisclosed }): readonly OwedOf<"contradiction">[] => {
    if (told.standing === "unseen") return [];
    const { candidate, standing, otherLimited, held, other } = told;
    const readInPart = held.side.readInPart || other.readInPart;
    return [{ ...base, candidate, standing, otherLimited, readInPart, mayBeDisclosed, since }];
  });
  const [first, ...more] = conflicts.filter(({ told }) => told.standing === "unseen");
  if (first === undefined) return seen;
  const unseen = [first, ...more];
  const since = unseen.reduce((least, one) => (later(least, one.since) === least ? one.since : least), first.since);
  const readInPart = unseen.some(({ told }) => told.held.side.readInPart);
  const mayBeDisclosed = unseen.every((one) => one.mayBeDisclosed);
  const one = { candidate: null, standing: "unseen", otherLimited: false, readInPart, mayBeDisclosed, since } as const;
  return [...seen, { ...base, ...one }];
}

/** All that a signing today would have to disclose of an edition and that nothing public discloses, as an owner is told of
 *  it, with what could not be looked for. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
async function lateOf(state: State, ctx: CallContext, ref: EditionRef) {
  const { document } = must(editionAsSigned(state.given.publication, ref), "a published edition");
  const owed: C.Owed[] = [];
  const untold = new Set<Untold>();
  for (const { key } of document.findings) {
    const finding = document.chain.find((one) => one.key === key)?.inquiry;
    if (finding === undefined) throw new TypeError("docket-signing: a finding of a case is in no chain");
    const { conflicts, isWhole } = await conflictsOf(state, ctx, ref, finding);
    owed.push(...owedOn(ref, finding, conflicts));
    if (!isWhole) untold.add("contradictions");
  }
  const { others, isWhole, isUnread } = await othersOf(state, ctx, ref);
  if (!isWhole) untold.add("other_disclosures");
  // Its giver may give a key a later `since` than it first had, and nothing keeps that one: whichever it is, any
  // disclosure of which it isn't known what it answered may be of it, but for one before the last that did.
  const unsure = await Unsure.seenBy(state, ctx, ref.case);
  for (const { late, answered, entry } of others) {
    const { since } = late;
    const mayBeDisclosed = unsure?.disclosing(null, answered.after) ?? false;
    const base = { owes: "late", case: ref.case, edition: ref.edition, late, mayBeDisclosed, since } as const;
    owed.push(entry === null ? base : { ...base, entry });
  }
  return { owed, untold, isUnread };
}

/** Takes the call of whoever is to sign, an edition and what an entry on it is said to answer, and returns what it
 *  answers of what is owed now, or `null` where nothing of that is owed, an edition not published among it. */
export async function answersOwed(
  state: State,
  ctx: CallContext,
  edition: EditionRef,
  answers: Answers,
): Promise<Answered | null> {
  const ref = newestStanding(state, edition.case);
  if (ref === null || ref.edition !== edition.edition) return null;
  const base = { edition: ref.edition };
  if ("late" in answers) {
    const { others } = await othersOf(state, ctx, ref);
    if (!others.some(({ late }) => late.key === answers.late)) return null;
    return { ...base, otherLimited: false, late: answers.late };
  }
  const { document } = must(editionAsSigned(state.given.publication, ref), "a published edition");
  const pinned = document.chain.find((one) => one.inquiry === answers.finding);
  if (pinned === undefined || !document.findings.some((one) => one.key === pinned.key)) return null;
  const { conflicts } = await conflictsOf(state, ctx, ref, pinned.inquiry);
  const { candidate } = answers;
  // One named that the signer can't see the other side of is answered as one that isn't owed.
  const met = conflicts.filter(({ told }) =>
    candidate === null ? told.standing === "unseen" : told.standing !== "unseen" && told.candidate === candidate,
  );
  const [first, ...more] = met.map(({ told }) => told.candidate);
  if (first === undefined) return null;
  const otherLimited = met.some(({ told }) => told.standing === "unseen" || told.otherLimited);
  return { ...base, otherLimited, finding: answers.finding, candidates: [first, ...more] };
}

// ---- of a case ----

/** A filing that waits for an owner, with the entries that may list it already. */
export type Due = FilingDue & MayBe;
/** Every filing on a case that waits for an owner, whether the docket owes it or not. One that an entry is known to list
 *  which a copy put back lacks is none, though the docket has it wait. */
export async function filingsDue(state: State, ctx: CallContext, of: Id<"CASE">): Promise<readonly Due[]> {
  const due: FilingDue[] = [];
  let after: DocketPosition | null = null;
  do {
    const page: Awaited<ReturnType<typeof filingsOwed>> = await filingsOwed(
      state.given.docket,
      ctx,
      of,
      after,
      DOCKET_PAGE_MAX,
    );
    due.push(...page.items);
    after = page.next;
  } while (after !== null);
  const unsure = due.length === 0 ? null : await Unsure.seenBy(state, ctx, of);
  if (unsure === null) return due.map((one) => ({ ...one, ...NONE }));
  const waiting: Due[] = [];
  for (const one of due) {
    const { isListed, ...mayBe } = await unsure.listing(ctx, one.filing);
    if (!isListed) waiting.push({ ...one, ...mayBe });
  }
  return waiting;
}

/** Each later edition that no standing entry is known to quote, since it was published or the entry that quoted it was
 *  taken back, with the entries that may quote it already. */
// canon:krb8v7 — A published case is revised only as a new edition
export function editionsUnquoted(
  state: State,
  of: Id<"CASE">,
  unsure: Unsure | null,
): readonly OwedOf<"new_edition">[] {
  // `by` is the last entry that quoted it.
  const quoted = new Map<number, { readonly since: Instant; readonly by: number } | "quoted">();
  const takenBack = new Map<number, { readonly newer: number; readonly by: number }>();
  for (const { entry, says, takenBack: taken, publishedAt } of entriesOf(state, of)) {
    const { body } = says.entry;
    if (body.kind === "new_edition") {
      if (taken === null) quoted.set(body.newer, "quoted");
      else takenBack.set(taken.by, { newer: body.newer, by: entry });
    }
    const again = takenBack.get(entry);
    if (again === undefined) continue;
    const before = quoted.get(again.newer);
    if (before !== "quoted") quoted.set(again.newer, { since: publishedAt, by: Math.max(again.by, before?.by ?? 0) });
  }
  return editionsOf(state.given.publication, of).flatMap(({ edition, publishedAt }) => {
    const last = quoted.get(edition) ?? { since: publishedAt, by: 0 };
    if (edition === 1 || last === "quoted") return [];
    const mayBe = unsure?.quoting(publishedAt, last.by) ?? NONE;
    return [{ owes: "new_edition", case: of, newer: edition, ...mayBe, since: last.since } as const];
  });
}

/** What a case's docket owes, as an owner of its project is told of it, but for its filings. `isUnread` says that none of
 *  its other late disclosures could be told, though some may be known, or that one couldn't since an acceptance ended. */
export async function owedBeside(state: State, ctx: CallContext, of: Id<"CASE">) {
  const owed: C.Owed[] = [];
  const stand = numbersOf(state.given.publicDocket, of);
  if (stand.numbers === "to_compare") {
    const edition = editionsOf(state.given.publication, of).at(-1)?.edition ?? null;
    let entry: number | null = null;
    for (const one of entriesOf(state, of)) entry = one.entry;
    owed.push({ owes: "numbers", case: of, edition, entry, since: stand.since });
  }
  const unsure = await Unsure.seenBy(state, ctx, of);
  owed.push(...editionsUnquoted(state, of, unsure));
  const untold: readonly Untold[] = unsure?.takingBack() ? ["taken_back"] : [];
  const ref = newestHeld(state, of);
  if (ref === null) return { owed, untold: new Set(untold), isUnread: false };
  // What an edition that isn't here would have to disclose, or discloses, nobody can look for.
  if (isLaterLost(state, ref))
    return { owed, untold: new Set<Untold>([...untold, "contradictions", "other_disclosures"]), isUnread: true };
  const late = await lateOf(state, ctx, ref);
  const { isUnread } = late;
  return { owed: [...owed, ...late.owed], untold: new Set([...untold, ...late.untold]), isUnread };
}
/** A filing as the docket owes it. */
export const filingOwed = (
  of: Id<"CASE">,
  { filing, kind, bars, withdrawn, mayBeListedAs, notAllNamed, since }: Due,
): OwedOf<"filing"> => ({
  owes: "filing",
  case: of,
  filing,
  kind,
  bars,
  withdrawn,
  mayBeListedAs,
  notAllNamed,
  since,
});

/** What names a thing owed among its case's, the same each time, and tells no more than it does: first its kind, in the
 *  order an owner is shown them. */
export function nameOf(owed: C.Owed): string {
  switch (owed.owes) {
    case "numbers":
      return "1";
    case "filing":
      return `2-${owed.filing}`;
    case "new_edition":
      return `3-${String(owed.newer).padStart(6, "0")}`;
    case "contradiction":
      return `4-${owed.finding}-${owed.candidate ?? "unseen"}`;
    case "late":
      return `5-${sha256(owed.late.key)}`;
  }
}
export const byName = <T>(named: (one: T) => string): ((a: T, b: T) => number) => {
  return (a, b) => (named(a) < named(b) ? -1 : 1);
};

/** Every published case of a project that the caller owns, in the order of their ids. */
export const casesOwned = (state: State, ctx: CallContext): readonly PublishedCase[] =>
  [...casesOf(state, null)].filter((one) => owns(state, ctx.caller, one.project)).sort(byName((one) => one.case));

export const pageSize = (limit: number): number =>
  Number.isSafeInteger(limit) ? Math.min(Math.max(limit, 1), DOCKET_PAGE_MAX) : 1;
/** A position in a list by cases: the case, and what the last item shown was there. */
export function placeAfter(
  after: string | null,
): { readonly case: string; readonly name: string } | null | "malformed" {
  if (after === null) return null;
  const cut = after.indexOf("~");
  const of = parseId(CASE_KIND, after.slice(0, Math.max(cut, 0)));
  return of.ok && cut + 1 < after.length ? { case: of.value, name: after.slice(cut + 1) } : "malformed";
}
/** The published case a text names, where the caller owns its project. */
export function caseOwned(state: State, ctx: CallContext, named: string) {
  const of = parseId(CASE_KIND, named);
  const newest = of.ok ? editionsOf(state.given.publication, of.value).at(-1) : undefined;
  if (!of.ok || newest === undefined) return refuse("case_unknown");
  const ref = { case: of.value, edition: newest.edition };
  const { project } = must(publishedEdition(state.given.publication, ref), "an edition listed");
  if (!owns(state, ctx.caller, project)) return refuse("not_an_owner" satisfies NotAnOwner, { items: [project] });
  return accept(of.value);
}

type OwedPage = DocketPageOf<C.Owed> & { readonly untold: readonly Untold[] };
export async function docketOwesRun(
  state: State,
  ctx: CallContext,
  args: { readonly case: string | null; readonly after: string | null; readonly limit: number },
): Promise<
  | { readonly ok: true; readonly value: OwedPage }
  | Told<NotASession | NotAnOwner | "case_unknown" | "position_malformed">
> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const named = args.case === null ? null : caseOwned(state, ctx, args.case);
  if (named !== null && !named.ok) return named;
  const after = placeAfter(args.after);
  if (after === "malformed" || (after !== null && named !== null && after.case !== named.value))
    return refuse("position_malformed");
  const limit = pageSize(args.limit);
  const cases = named === null ? casesOwned(state, ctx).map((one) => one.case) : [named.value];
  const items: C.Owed[] = [];
  const untold = new Set<Untold>();
  for (const of of cases) {
    if (after !== null && of < after.case) continue;
    const beside = await owedBeside(state, ctx, of);
    const filings = (await filingsDue(state, ctx, of)).filter((one) => one.owed);
    for (const one of beside.untold) untold.add(one);
    const all = [...beside.owed, ...filings.map((one) => filingOwed(of, one))].sort(byName(nameOf));
    items.push(...all.filter((one) => after === null || of !== after.case || nameOf(one) > after.name));
    if (items.length > limit) break;
  }
  const page = items.slice(0, limit);
  const last = page.at(-1);
  const next = items.length > limit && last !== undefined ? `${last.case}~${nameOf(last)}` : null;
  return accept({ items: page, next, untold: [...untold].sort() });
}

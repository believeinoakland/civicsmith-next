// A finding a determination rests on: whether it is one to rest on, what is pinned of it at a look, and what became of
// it since. What a pin becomes is the table of the contract's head, and stands here as data once (`FALLS`).
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { HeldFinding } from "@civicsmith/slice-case-preparation";
import {
  acceptedFindings,
  acceptedWork,
  type ImportedFindingRef,
  movesOf,
  type PublisherMove,
} from "@civicsmith/slice-import";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { editionsOf, findingAt } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { eyesOn } from "./eyes.ts";
import type { FindingJudged, FindingNow, JudgeFinding, PinAnew } from "./forms.ts";
import { editionNamed, type FindingNamed } from "./spelling.ts";
import { idOf, type State } from "./state.ts";
import { accept, because, refuse } from "./values.ts";

// ---- what is pinned ----

/** What a pin keeps. Of a published finding, the newest edition known at the look, so that a later one stirs once; of an
 *  accepted one, since when its acceptance held and every move of its publisher's until then. */
export type Pin =
  | { readonly arm: "held"; readonly project: string; readonly finding: HeldFinding }
  | {
      readonly arm: "published";
      readonly at: EditionRef;
      readonly finding: QuestionId;
      readonly checkedAt: HeldFinding["checkedAt"] | null;
      readonly newest: number;
    }
  | {
      readonly arm: "accepted";
      readonly finding: ImportedFindingRef;
      readonly since: string;
      readonly moves: readonly Moved[];
    };
/** A move of a publisher's by which an edition is withdrawn or another takes its place: what, of which edition, and by
 *  which entry of its docket. That one was taken back is another entry's, and undoes nothing here. */
type Moved = readonly [did: "withdrawn" | "new_edition", edition: JsonValue, entry: number | null];

const pinned = (pin: Pin): C.FindingPin => canonicalJson(pin as unknown as JsonValue) as C.FindingPin;
/** A pin is made here alone and kept as it was given, so one that doesn't read is a defect and throws. */
const readPin = (pin: C.FindingPin): Pin => JSON.parse(pin) as Pin;

const movedIn = (moves: readonly PublisherMove[]): readonly Moved[] =>
  moves.flatMap((move): readonly Moved[] =>
    move.happened === "withdrawn"
      ? [["withdrawn", move.editions, move.entry]]
      : move.happened === "new_edition"
        ? [["new_edition", move.edition, move.entry]]
        : [],
  );
/** Whether a move is one that was known: the same of the same edition by the same entry, or by none yet, since what an
 *  edition's signed text told first its docket tells later. */
const isKnown = ([did, edition, entry]: Moved, known: readonly Moved[]): boolean =>
  known.some(
    ([was, of, by]) =>
      was === did && canonicalJson(of) === canonicalJson(edition) && (by === entry || by === null || entry === null),
  );

// ---- what became of it ----

/** What is read of each arm now. `null` is what can't be told. */
export type NowOf = {
  readonly held: "held" | "void" | null;
  readonly published: { readonly isWithdrawn: boolean } | null;
  readonly accepted: {
    readonly inForce: boolean;
    readonly since: string | null;
    readonly moves: readonly Moved[];
  } | null;
};
/** The table of the contract's head, "a finding pinned": of each arm, every row by which it falls. Where none holds it
 *  stands. A published finding of which nothing can be read can't be told either. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:8ghvb1 — Undetermined is a first-class answer
export const FALLS: {
  readonly [Arm in Pin["arm"]]: Readonly<
    Partial<Record<C.Unsettled, (pin: Extract<Pin, { readonly arm: Arm }>, now: NowOf[Arm]) => boolean>>
  >;
} = Object.freeze({
  held: {
    check_void: (_pin, now) => now === "void",
    check_unread: (_pin, now) => now === null,
  },
  published: {
    edition_withdrawn: (_pin, now) => now?.isWithdrawn === true,
    check_unread: (_pin, now) => now === null,
  },
  accepted: {
    acceptance_unread: (_pin, now) => now === null || (now.inForce && now.since === null),
    acceptance_ended: (pin, now) => now !== null && (!now.inForce || (now.since !== null && now.since !== pin.since)),
    source_moved: (pin, now) => now?.moves.some((move) => !isKnown(move, pin.moves)) ?? false,
  },
});
/** Every cause by which a pin fell, by what is read now. */
export function fellBy<Arm extends Pin["arm"]>(
  arm: Arm,
  pin: Extract<Pin, { readonly arm: Arm }>,
  now: NowOf[Arm],
): readonly C.Unsettled[] {
  const rows = Object.entries(FALLS[arm]) as readonly (readonly [
    C.Unsettled,
    (pin: Extract<Pin, { readonly arm: Arm }>, now: NowOf[Arm]) => boolean,
  ])[];
  return rows.filter(([, falls]) => falls(pin, now)).map(([cause]) => cause);
}

/** A finding at an edition as it stands: whether it was withdrawn, the newest edition there is, and what it claims. */
function atEdition(state: State, at: EditionRef, finding: QuestionId) {
  const read = findingAt(state.given.publication, at, finding);
  if (!read.ok) return read;
  const { withdrawn, newest } = read.value.standing;
  return accept({ isWithdrawn: withdrawn, newest: newest ?? at.edition, claim: read.value.claim });
}
type PublishedPin = Extract<Pin, { readonly arm: "published" }>;
/** The pin at the newest edition of its case that has the finding and isn't withdrawn, or `null` where there is none; given a
 *  `claim`, the newest in which the finding says just that, since a question may be concluded otherwise between two. */
function newestWith(state: State, pin: PublishedPin, claim: string | null): PublishedPin | null {
  const { publication } = state.given;
  for (const { edition, standing } of [...editionsOf(publication, pin.at.case)].reverse()) {
    if (edition === pin.at.edition && !standing.withdrawn) return pin;
    const at = { case: pin.at.case, edition };
    // When a held case was checked is said of the edition it became alone.
    const its = standing.withdrawn ? null : findingAt(publication, at, pin.finding);
    if (its?.ok && (claim === null || its.value.claim === claim)) return { ...pin, at, checkedAt: null };
  }
  return null;
}
/** A published finding as an outcome rests on it now: at the edition it was pinned at, until that is withdrawn; then, while another
 *  edition of the case stands in which the finding says the same, at the newest such. One that says something else takes its
 *  place at a member's look alone. */
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
function standingIn(state: State, pin: PublishedPin): PublishedPin {
  const own = atEdition(state, pin.at, pin.finding);
  return own.ok && own.value.isWithdrawn ? (newestWith(state, pin, own.value.claim) ?? pin) : pin;
}
/** How the newest edition of its case that stands has a finding, beside what it claims where it is pinned: the same, otherwise,
 *  or not at all. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
function newerThan(
  state: State,
  { at, finding }: PublishedPin,
  { newest, claim }: { readonly newest: number; readonly claim: string },
): NonNullable<ReturnType<FindingNow>["newer"]> {
  const there = findingAt(state.given.publication, { case: at.case, edition: newest }, finding);
  if (!there.ok) return "newer_edition_without";
  return there.value.claim === claim ? "newer_edition_same" : "newer_edition_otherwise";
}
/** What an acceptance reads now, and what its publisher did. */
const acceptance = (state: State, ref: ImportedFindingRef): NowOf["accepted"] => {
  const read = acceptedFindings(state.given.importing)(ref);
  if (read === null) return null;
  return { inForce: read.inForce, since: read.since, moves: movedIn(movesOf(state.given.importing, ref.imported)) };
};

/** A pin as it is taken now: a held one whose case was prepared again is pinned in the newer one, and one that was
 *  published is from then on published, at that edition. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
function current(state: State, pin: Pin): { readonly pin: Pin; readonly now: "held" | "void" | null } {
  if (pin.arm !== "held") return { pin, now: null };
  const its = state.given.held.now(idOf(pin.project), pin.finding);
  if (its === null) return { pin, now: null };
  const { stands } = its;
  if (stands.is === "undetermined") return { pin: { ...pin, finding: its.finding }, now: null };
  if (stands.is !== "published") return { pin: { ...pin, finding: its.finding }, now: stands.is };
  const at = { case: stands.as.case, edition: stands.as.edition };
  const { finding, checkedAt } = its.finding;
  return { pin: { arm: "published", at, finding, checkedAt, newest: at.edition }, now: null };
}
const namedBy = (pin: Pin): FindingNamed => {
  switch (pin.arm) {
    case "held":
      return { arm: "held", work: pin.finding.preparation, finding: pin.finding.finding };
    case "published":
      return { arm: "published", work: editionNamed(pin.at.case, pin.at.edition), finding: pin.finding };
    case "accepted":
      return { arm: "accepted", work: pin.finding.imported, finding: pin.finding.finding };
  }
};

export const findingNow: FindingNow = (state, given, as = "rested_on") => {
  const { pin: pinnedAt, now } = current(state, readPin(given));
  const pin = pinnedAt.arm === "published" && as === "rested_on" ? standingIn(state, pinnedAt) : pinnedAt;
  const named = namedBy(pin);
  if (pin.arm === "held")
    return { named, rests: { from: "held", ...pin.finding }, because: fellBy("held", pin, now), newer: null };
  if (pin.arm === "accepted") {
    const because = fellBy("accepted", pin, acceptance(state, pin.finding));
    return { named, rests: { from: "accepted", finding: pin.finding }, because, newer: null };
  }
  const { at, finding, checkedAt } = pin;
  const edition = atEdition(state, at, finding);
  return {
    named,
    rests: { from: "published", at, finding, checkedAt },
    because: fellBy("published", pin, edition.ok ? edition.value : null),
    // One that moved by itself, since its own was withdrawn, may be at the newest already.
    newer:
      edition.ok && edition.value.newest > Math.max(pin.newest, at.edition)
        ? newerThan(state, pin, edition.value)
        : null,
  };
};
/** Whether a pin is, as it is taken now, of a held finding not yet published: what `rests` of `findingNow` says of it. */
export const isUnpublished = (state: State, given: C.FindingPin): boolean =>
  current(state, readPin(given)).pin.arm === "held";
/** The pin of a held finding whose case is published, as it is kept from then on, with the name it has now; or `null`
 *  for any other. It keeps what stood at the look, so that an edition newer than the one it became stirs still. */
// canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
export function pinPublished(
  state: State,
  given: C.FindingPin,
): { readonly named: FindingNamed; readonly pin: C.FindingPin } | null {
  const was = readPin(given);
  const { pin } = current(state, was);
  return was.arm === "held" && pin.arm === "published" ? { named: namedBy(pin), pin: pinned(pin) } : null;
}
/** A published finding is from the look on at the newest edition that has it and stands. What can't be told now keeps what stood of it, so that it is judged by that once it can be read again. Of a finding
 *  that whoever looked doesn't see, a newer edition stirs still. */
export const pinAnew: PinAnew = (state, given, isSeen) => {
  const { pin } = current(state, readPin(given));
  if (pin.arm === "held") return pinned(pin);
  if (pin.arm === "published") {
    if (!isSeen) return pinned(pin);
    const its = newestWith(state, pin, null) ?? pin;
    const edition = atEdition(state, its.at, its.finding);
    return pinned(edition.ok ? { ...its, newest: edition.value.newest } : its);
  }
  const now = acceptance(state, pin.finding);
  return pinned(now === null || now.since === null ? pin : { ...pin, since: now.since, moves: now.moves });
};

// ---- whether it is one to rest on ----

/** A held finding is judged by the caller's sight; and one of a project whose thinking they may not read is not there
 *  for them. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
function judgeHeld(
  state: State,
  ctx: Parameters<JudgeFinding>[1],
  project: unknown,
  asked: Extract<C.FindingAsked, { readonly from: "held" }>,
) {
  if (project === null || eyesOn(state, ctx, project) === null) return refuse("not_held");
  const of = idOf(project);
  const { held, untold } = state.given.held.findings(ctx, project, asked.finding);
  const found = held.find(({ preparation }) => preparation === asked.preparation);
  if (found !== undefined) {
    const { preparation, as, finding, version, role, checkedAt } = found;
    return accept({
      arm: "held",
      project: of,
      finding: { preparation, as, finding, version, role, checkedAt },
    } as const);
  }
  const stands = untold ? state.given.held.stands(of, idOf(asked.preparation)) : null;
  return refuse(stands?.is === "undetermined" ? "held_untold" : "not_held");
}

/** The ids by which the caller named the finding, so that a refusal says which of several it is of. They are told of
 *  one that is hidden as of one that is not there. */
const askedOf = (asked: C.FindingAsked): readonly string[] => {
  if (asked.from === "accepted") return [asked.imported];
  return [asked.from === "held" ? asked.preparation : asked.case, asked.finding];
};
// canon:zx7qjw — A determination rests on published, held or accepted findings
export const judgeFinding: JudgeFinding = async (state, ctx, project, asked) => {
  const judged = await judge(state, ctx, project, asked);
  return judged.ok ? judged : { ...judged, items: askedOf(asked).map(idOf) };
};
const judge: JudgeFinding = async (state, ctx, project, asked) => {
  const judged = (pin: Pin, rests: C.RestsOn) =>
    accept<FindingJudged>({ named: namedBy(pin), rests, pin: pinned(pin) });
  if (asked.from === "held") {
    const found = judgeHeld(state, ctx, project, asked);
    return found.ok ? judged(found.value, { from: "held", ...found.value.finding }) : found;
  }
  if (asked.from === "published") {
    const at: EditionRef = { case: asked.case as EditionRef["case"], edition: asked.edition };
    const finding = asked.finding as QuestionId;
    const read = atEdition(state, at, finding);
    if (!read.ok) return refuse(read.code);
    const { isWithdrawn, newest } = read.value;
    if (isWithdrawn || newest > at.edition)
      return refuse("edition_not_standing", because(isWithdrawn ? "withdrawn" : "newer_edition"));
    return judged(
      { arm: "published", at, finding, checkedAt: null, newest },
      { from: "published", at, finding, checkedAt: null },
    );
  }
  const { imported, edition, finding: of } = asked;
  const finding = { kind: "imported_finding", imported, edition, finding: of } as ImportedFindingRef;
  const work = await acceptedWork(state.given.importing, ctx, finding);
  if (!work.ok) return refuse(work.code);
  // Read after the wait, and together: what is pinned is what holds now.
  const now = acceptance(state, finding);
  if (now === null || !now.inForce || now.since === null) return refuse("not_accepted");
  return judged(
    { arm: "accepted", finding, since: now.since, moves: now.moves },
    { from: "accepted", finding, work: work.value as Extract<C.RestsOn, { readonly from: "accepted" }>["work"] },
  );
};

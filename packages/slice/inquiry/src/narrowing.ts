// A leg on a passage: the parts of the passage that may be the ones that matter, narrowing the leg to one, moving it to
// a newer copy of its document, and keeping it where it is.
import { type Extent, extentRelation, readExtent } from "@civicsmith/found-passages";
import { newerDocuments } from "@civicsmith/intake-review";
import { citedFacts } from "@civicsmith/intake-text";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { BasisVersion, Leg, VersionNameRefused } from "@civicsmith/slice-basis";
import {
  type Content,
  contentNamed,
  contentOfDocument,
  type NotCitableNow,
  type PlaceRefused,
  type Survival,
  survivesIn,
} from "@civicsmith/slice-content";
import { mentionsOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type ActRefused, type Answer, act, actedOn, type Judged } from "./acting.ts";
import { isReadable, legNow, oweCited, standingNow } from "./citing.ts";
import { into, judgeTarget, uncitableAgain } from "./judge.ts";
import { NARROWER_MAX, TEXT_MAX } from "./limits.ts";
import { accept, recode, refuse } from "./outcome.ts";
import {
  basisOf,
  byMember,
  HELD,
  heldOf,
  type LegMarks,
  legKey,
  legOf,
  marksOf,
  type Question,
  questionOf,
} from "./question.ts";
import { Eyes, startedBy } from "./sight.ts";
import { type InquiryState, isSession, runIn } from "./state.ts";
import type { Stood } from "./stood.ts";
import { PAIRING } from "./tables.ts";
import { idOf, lineOf, lineOrNull, plain } from "./values.ts";
import { addVersion, isNameFree, stoodFor, versionActed } from "./versions.ts";
import { keepAct, stoodKey, tell, writeQuestion } from "./write.ts";

type OnPassage = Leg & { readonly target: Extract<Leg["target"], { readonly kind: "content" }> };
type LegCodes = C.LegUnknown | C.NoPassage;
type PlaceCodes = NotCitableNow | PlaceRefused;

/** A leg of a basis that rests on a passage and that the call may see, with the passage. */
function passageLeg(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  version: string | null,
  key: string,
): Judged<{ readonly leg: OnPassage; readonly piece: Content | null }, LegCodes> {
  const basis = basisOf(question, version);
  const leg = basis === null ? null : legOf(basis, key);
  if (leg === null || !new Eyes(state, ctx).seesTarget(leg.target, startedBy(state, question.id)(version, key)))
    return refuse("leg_unknown");
  if (leg.target.kind !== "content") return refuse("no_passage");
  const [piece = null] = contentNamed(state.given.contents, ctx, [leg.target]);
  return accept({ leg: leg as OnPassage, piece });
}

// ---- the parts that may matter ----

// canon:fjkdhm — The machine may propose candidate passages for narrowing, and never narrows
// canon:ywz4qr — Specificity is worked for, not merely allowed
export async function partsRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly version: string | null; readonly leg: string },
): Answer<
  { readonly parts: readonly C.NarrowerPart[]; readonly truncated: boolean; readonly textRead: boolean },
  C.QuestionUnknown | C.VersionUnknown | LegCodes
> {
  const question = questionOf(state, ctx, args.question);
  if (question === null) return refuse("question_unknown");
  if (!isReadable(question, args.version)) return refuse("version_unknown");
  const found = passageLeg(state, ctx, question, args.version, args.leg);
  if (!found.ok) return found;
  const { piece } = found.value;
  const read = piece === null ? null : citedFacts(state.given.text, piece.document);
  const textRead = read?.ok === true && read.value.chain !== null;
  const eyes = new Eyes(state, ctx);
  if (piece === null || !eyes.held(piece.document)) return accept({ parts: [], truncated: false, textRead });
  const parts = new Map<string, C.NarrowerPart>();
  let isCut = false;
  const take = (place: Extent, part: Omit<C.NarrowerPart, "place">): void => {
    if (extentRelation(piece.place, place) !== "narrower") return;
    const key = JSON.stringify(place);
    if (!parts.has(key)) parts.set(key, { place: plain(place), ...part });
  };
  for (const { subject } of question.extras.about) {
    if (!("entity" in subject)) continue;
    const mentions = mentionsOf(state.given.entities, ctx, piece.document as never, subject.entity, 500, "now");
    if (!mentions.ok) continue;
    if (mentions.value.more) isCut = true;
    for (const { reference } of mentions.value.mentions) {
      const place = readExtent(reference.passage.extent);
      const { useLimit } = piece;
      if (place.ok) take(place.extent, { words: reference.text, because: "mention", wordsWider: false, useLimit });
    }
  }
  let after: string | null = null;
  do {
    const asked: { readonly document: string; readonly after: string | null; readonly limit: number } = {
      document: piece.document,
      after,
      limit: 200,
    };
    const page = await call(state.given.ops, ctx, contentOfDocument, asked);
    if (!page.ok) break;
    const inside = page.value.items.filter(
      (one) => extentRelation(piece.place, one.place as unknown as Extent) === "narrower",
    );
    const held = contentNamed(state.given.contents, ctx, inside);
    inside.forEach(({ place, madeBy }, i) => {
      const one = held[i] ?? null;
      if (one === null || madeBy === "system") return;
      const words = one.text.words === null ? null : one.text.words.slice(0, WORDS_SHOWN);
      const because = madeBy === "assistant" ? "marked_by_assistant" : "marked_by_member";
      take(place as unknown as Extent, { words, because, wordsWider: one.wordsWider, useLimit: one.useLimit });
    });
    after = page.value.next;
  } while (after !== null && parts.size <= NARROWER_MAX);
  const all = [...parts.values()];
  return accept({ parts: all.slice(0, NARROWER_MAX), truncated: isCut || all.length > NARROWER_MAX, textRead });
}
/** The most words of a part shown beside it, in characters: enough to know it by. */
const WORDS_SHOWN = 2000;

// ---- moving a leg to another place ----

type Where = { readonly question: string; readonly leg: string; readonly where: C.LegIn };
type InCodes = C.VersionUnknown | C.VersionUndecided | VersionNameRefused | C.VersionsOver | C.LegUncitable;
type Placed = C.QuestionWritten & { readonly leg: C.LegShown; readonly version: string | null };
type MoveCodes = ActRefused | C.QuestionDivided | LegCodes | InCodes | C.LegHeld | C.TextMalformed;

/** The question and leg an act on one passage is of, judged alike before its transaction and in it. */
function placedIn(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  { leg: key, where }: Where,
): Judged<
  { readonly leg: OnPassage; readonly piece: Content | null; readonly version: string | null },
  C.QuestionDivided | LegCodes | InCodes
> {
  if (question.state === "divided") return refuse("question_divided");
  const version = where.in === "live" ? null : where.version;
  if (version !== null) {
    const found = versionActed(state, ctx, question, version);
    if (!found.ok) return refuse(found.code === "suggestion_set_aside" ? "version_unknown" : found.code);
  }
  const leg = passageLeg(state, ctx, question, version, key);
  return leg.ok ? accept({ ...leg.value, version }) : leg;
}

/** Puts a leg on another place in its question: in the live basis in its own place, or in a version written beside the
 *  one that holds it, alike in all but that leg. The leg keeps its role, its set of reasons and its mark as a hunch, and
 *  states no letter. */
// canon:rc826r — Narrowing is a member's act that writes a new version of the basis, one leg narrower
// canon:1kn3nb — A leg that is not yet in a basis version can be narrowed too
async function moveLeg(
  state: InquiryState,
  ctx: CallContext,
  args: Where,
  target: OnPassage["target"],
  did: "leg_narrowed" | "newer_copy_adopted",
  close: string | null,
): Answer<Placed, MoveCodes> {
  const first = actedOn(state, ctx, args.question);
  if (!first.ok) return first;
  const found = placedIn(state, ctx, first.value, args);
  if (!found.ok) return found;
  const { version } = found.value;
  const { where } = args;
  const at = state.instant();
  const movedFrom = (leg: Leg): Leg => ({ ...leg, target, stated: {}, applied: [], by: byMember(ctx), at });
  const key = legKey(movedFrom(found.value.leg));
  const name = where.in === "version" ? where.name : null;
  const stood: ReadonlyMap<string, Stood> =
    where.in === "version" && version !== null
      ? await stoodFor(state, first.value, where.name, others(first.value, version, args.leg, movedFrom), version)
      : new Map([[stoodKey(null, key), await standingNow(state, first.value, movedFrom(found.value.leg))]]);
  const done = await act(state, ctx, args.question, (tx, question): Judged<string, MoveCodes> => {
    const now = placedIn(state, ctx, question, args);
    if (!now.ok) return now;
    const basis = basisOf(question, version);
    if (basis === null) return refuse("version_unknown");
    if (legOf(basis, key) !== null) return refuse("leg_held");
    // A set of reasons, a note or a mark given the leg meanwhile goes with it.
    // canon:343836 — A write over a stale base is never silently applied
    const moved = movedFrom(now.value.leg);
    const { drafted } = marksOf(question, version, args.leg);
    const marksMoved = <T extends Readonly<Record<string, LegMarks>>>({ [args.leg]: _gone, ...marks }: T) =>
      drafted === null ? marks : { ...marks, [key]: { drafted, applied: [] } };
    if (where.in === "version" && version !== null) {
      if (!isNameFree(question, where.name)) return refuse("version_name_refused");
      const description = lineOf(where.description, TEXT_MAX.description);
      if (description === null) return refuse("text_malformed");
      const origin = question.versions.find((one) => one.name === version) as BasisVersion;
      const legs = others(question, version, args.leg, movedFrom);
      const again = uncitableAgain(state, ctx, question, version, legs);
      if (!again.ok) return again;
      const held = heldOf(question, version) ?? HELD;
      const made = addVersion(state, tx, ctx, question, {
        version: {
          ...origin,
          name: where.name,
          description,
          derivedFrom: version,
          legs: legs.map((leg): Leg => (leg.by.by === "machine" ? { ...leg, by: byMember(ctx), at } : leg)),
          by: byMember(ctx),
          at,
          regrouped: null,
        },
        held: {
          ...HELD,
          // Its claim is the origin's word for word, and what a machine wrote of it stays marked.
          // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
          drafted: origin.claim === null ? null : held.drafted,
          legLeftBehind: held.legLeftBehind,
          legs: marksMoved(held.legs),
          grounds: held.grounds,
        },
        stood,
      });
      if (!made.ok) return made;
    } else {
      const { extras, live } = question;
      const made = writeQuestion(
        state,
        tx,
        ctx,
        question,
        {
          ...question,
          live: { ...live, legs: live.legs.map((leg) => (legKey(leg) === args.leg ? moved : leg)) },
          extras: { ...extras, legs: marksMoved(extras.legs) },
        },
        { stood },
      );
      if (!made.ok) return refuse("text_malformed");
      oweCited(state, tx, question.id, [moved]);
      tell(state, tx, question.id, "basis");
    }
    if (close !== null) closePairing(tx, question.id, args.leg, close, "adopted");
    keepAct(state, tx, ctx, question.id, { did, leg: moved, version: name });
    return accept(question.id);
  });
  if (!done.ok) return done;
  const { id } = first.value;
  return accept({ question: id, leg: await legNow(state, ctx, id, name, key), version: name });
}

/** The legs of a version with one of them replaced. */
const others = (question: Question, version: string, key: string, moved: (leg: Leg) => Leg): readonly Leg[] =>
  (basisOf(question, version)?.legs ?? []).map((leg) => (legKey(leg) === key ? moved(leg) : leg));

// canon:k73qpv — Narrow
export async function narrowRun(
  state: InquiryState,
  ctx: CallContext,
  args: Where & { readonly place: JsonValue },
): Answer<Placed, MoveCodes | C.NotNarrower | PlaceCodes> {
  const first = actedOn(state, ctx, args.question);
  if (!first.ok) return first;
  const found = placedIn(state, ctx, first.value, args);
  if (!found.ok) return found;
  const { piece } = found.value;
  // Of no place at all `cite` reads the whole document, which narrows nothing.
  if (args.place === null) return refuse("place_malformed");
  const place = readExtent(args.place);
  if (piece === null || (place.ok && extentRelation(piece.place, place.extent) !== "narrower"))
    return refuse("not_narrower");
  // One that cannot be read goes on to `cite`, which says what is wrong with it.
  const target = await placeOf(state, ctx, first.value, piece.document, args.place, true);
  if (target.ok) return moveLeg(state, ctx, args, target.value, "leg_narrowed", null);
  // The document is the leg's own, cited knowingly already.
  if (target.code === "target_limited") throw new TypeError("inquiry: a place in a document cited is limited anew");
  return recode(target, target.code);
}

/** A place of a document as something this question's leg may rest on. */
async function placeOf(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  document: Id<string>,
  place: JsonValue | null,
  isKnown: boolean,
): Answer<OnPassage["target"], PlaceCodes | C.TargetLimited | C.LegUnknown | C.LegUncitable> {
  const judged = await judgeTarget(state, ctx, into(state, question), { document, place }, isKnown);
  // A place in a document held is refused as a place, or as limited, and as nothing else a leg may be.
  if (!judged.ok) return judged as never;
  return accept(judged.value.target as OnPassage["target"]);
}

// ---- a newer copy ----

// canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
// canon:ge2m5x — The record never moves an authored edge's target without a member's act, even when the passage is byte-identical
export async function adoptRun(
  state: InquiryState,
  ctx: CallContext,
  args: Where & { readonly document: string; readonly place: JsonValue | null; readonly limited: boolean },
): Answer<Placed, MoveCodes | C.NotANewerCopy | C.TargetLimited | PlaceCodes> {
  const first = actedOn(state, ctx, args.question);
  if (!first.ok) return first;
  const found = placedIn(state, ctx, first.value, args);
  if (!found.ok) return found;
  const { leg, piece } = found.value;
  const document = args.document as Id<string>;
  const isOwn = document === leg.target.document;
  const isNewer = isOwn
    ? piece !== null && piece.stale && !piece.current
    : (newerDocuments(state.given.reviewing)(leg.target.document) ?? []).includes(document) &&
      new Eyes(state, ctx).held(document);
  if (!isNewer) return refuse("not_a_newer_copy");
  const target = await placeOf(state, ctx, first.value, document, args.place, args.limited);
  return target.ok ? moveLeg(state, ctx, args, target.value, "newer_copy_adopted", document) : target;
}

/** Closes every notice still open of a leg and one newer copy, wherever the question holds the leg. */
function closePairing(tx: Transaction, question: string, leg: string, document: string, how: "adopted" | "kept") {
  runIn(
    tx,
    sql`UPDATE ${PAIRING} SET closed = ${how} WHERE question = ${question} AND leg = ${leg} AND document = ${document} AND closed IS NULL`,
  );
}

// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export const keepRun = (
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly leg: string;
    readonly document: string;
    readonly reason: string | null;
  },
): Answer<C.QuestionWritten, ActRefused | LegCodes | C.NothingToKeep | C.TextMalformed> =>
  act(state, ctx, args.question, (tx, question) => {
    const held = [null, ...question.versions.map((one) => one.name)]
      .map((version) => passageLeg(state, ctx, question, version, args.leg))
      .find((one) => one.ok || one.code === "no_passage");
    if (held === undefined) return refuse("leg_unknown");
    if (!held.ok) return held;
    const reason = lineOrNull(args.reason, TEXT_MAX.reason);
    if (reason === undefined) return refuse("text_malformed");
    const open = pairingsOpen(state, question.id, args.leg, null).filter(
      (one) => one.document === args.document && isWatched(question, one.version),
    );
    if (open.length === 0 || !new Eyes(state, ctx).held(args.document)) return refuse("nothing_to_keep");
    closePairing(tx, question.id, args.leg, args.document, "kept");
    keepAct(state, tx, ctx, question.id, { did: "cited_copy_kept", leg: held.value.leg, reason });
    return accept({ question: question.id });
  });

/** How a cited passage stands in another document, `null` where the comparison is refused, as while the document cited is
 *  held out of use: it is undetermined then, and told of so. */
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export async function standsIn(
  state: InquiryState,
  ctx: CallContext,
  cited: OnPassage["target"],
  document: Id<string>,
): Promise<Survival | null> {
  const survives = await survivesIn(state.given.contents, ctx, cited, document);
  return survives.ok ? survives.value : null;
}

/** Whether a leg is one whose holder is told of newer copies: of the live basis, or of a version neither rejected nor
 *  hidden. */
export function isWatched(question: Question, version: string | null): boolean {
  if (question.state === "divided") return false;
  if (version === null) return true;
  const held = heldOf(question, version);
  return held !== null && !held.expunged && !held.hidden && held.state !== "rejected";
}

export type Pairing = {
  readonly n: number;
  readonly question: string;
  readonly version: string | null;
  readonly leg: string;
  readonly document: Id<string>;
  readonly reading: string;
  readonly at: string;
};
export const pairingOf = (row: Readonly<Record<string, unknown>>): Pairing => ({
  n: Number(row.n),
  question: String(row.question),
  version: row.version === "" ? null : String(row.version),
  leg: String(row.leg),
  document: idOf(row.document),
  reading: String(row.reading),
  at: String(row.at),
});

/** The notices still open of a leg, in one basis where `version` names one (`""` for the live one), or in all. */
const pairingsOpen = (state: InquiryState, question: string, leg: string, version: string | null) =>
  state
    .rows(
      sql`SELECT * FROM ${PAIRING} WHERE question = ${question} AND leg = ${leg} AND (${version} IS NULL OR version = ${version}) AND told = 1 AND closed IS NULL ORDER BY n`,
    )
    .map(pairingOf);

// canon:6qe22n — The answer is asked for on demand by a member at the citation, never when a page is drawn
export async function noticedRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly version: string | null; readonly leg: string },
): Answer<
  readonly { readonly document: Id<string>; readonly survives: Survival | null }[],
  "not_a_session" | C.QuestionUnknown | C.VersionUnknown | LegCodes
> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const question = questionOf(state, ctx, args.question);
  if (question === null) return refuse("question_unknown");
  if (!isReadable(question, args.version)) return refuse("version_unknown");
  const found = passageLeg(state, ctx, question, args.version, args.leg);
  if (!found.ok) return found;
  const noticed = [];
  const open = isWatched(question, args.version) ? pairingsOpen(state, question.id, args.leg, args.version ?? "") : [];
  const eyes = new Eyes(state, ctx);
  for (const document of new Set(open.map((one) => one.document)))
    if (eyes.held(document))
      noticed.push({ document, survives: await standsIn(state, ctx, found.value.leg.target, document) });
  return accept(noticed);
}

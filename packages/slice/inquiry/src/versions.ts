// The versions of a question's support: written, moved, hidden, listed, read and compared. A version is frozen once
// written; only what stands beside it moves.

import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark, WorkProposalId } from "@civicsmith/kernel-work";
import {
  type Author,
  type BasisVersion,
  compareVersions,
  compositionDigest,
  type Ground,
  type Leg,
  type VersionNameRefused,
} from "@civicsmith/slice-basis";
import type * as C from "../contract.ts";
import { type ActRefused, type Answer, act, actedOn, hasMoved, isHeldByCase, type Judged } from "./acting.ts";
import { resolveChain } from "./chain.ts";
import { grouped, hiddenIn, isHunchHere, isReadable, oweCited, standingNow } from "./citing.ts";
import { uncitableAgain } from "./judge.ts";
import { INQUIRY_PAGE_MAX, TEXT_MAX, VERSIONS_MAX } from "./limits.ts";
import { accept, recode, refuse } from "./outcome.ts";
import { orderAt, pageOf } from "./positions.ts";
import {
  basisOf,
  byMember,
  HELD,
  heldOf,
  type LegMarks,
  legKey,
  legOf,
  type Question,
  questionOf,
  seenAs,
  type VersionHeld,
  versionOf,
} from "./question.ts";
import { basisShown, Look, strengthShown } from "./shown.ts";
import { Eyes, stoodOf } from "./sight.ts";
import { type InquiryState, mayLearnOf } from "./state.ts";
import type { Stood } from "./stood.ts";
import { SUGGESTED_IN, SUGGESTION } from "./tables.ts";
import { json, limitOf, lineOf, lineOrNull, textOrNull } from "./values.ts";
import { keepAct, type StoodNow, stoodKey, tell, writeQuestion } from "./write.ts";

// ---- as listed ----

/** The run that suggested a version, for a caller who may learn of the project it was over. `fenced` says that the
 *  project was hidden, so that one no longer held here is told to nobody. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export function runTold(state: InquiryState, ctx: CallContext, row: Row, project: string | null): RunId | null {
  const run = textOrNull<RunId>(row.run);
  if (run === null) return null;
  if (project === null) return Number(row.fenced) === 1 ? null : run;
  return mayLearnOf(state, ctx, project) ? run : null;
}

export const suggestedIn = (state: InquiryState, proposal: string): string | null =>
  textOrNull(state.row(sql`SELECT project FROM ${SUGGESTED_IN} WHERE proposal = ${proposal}`)?.project);

const suggestionRow = (state: InquiryState, proposal: string): Row | null =>
  state.row(sql`SELECT * FROM ${SUGGESTION} WHERE proposal = ${proposal}`);

/** A version in a question's document as it is listed. */
export function listed(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  version: BasisVersion,
): C.VersionListed {
  const held = heldOf(question, version.name) as VersionHeld;
  const { regrouped, derivedFrom } = version;
  const { suggested } = held;
  const row = suggested === null ? null : suggestionRow(state, suggested.proposal);
  return {
    name: version.name,
    description: version.description,
    claim: version.claim,
    derivedFrom: derivedFrom !== null && heldOf(question, derivedFrom)?.expunged === false ? derivedFrom : null,
    by: version.by,
    at: version.at,
    state: held.state,
    moved: held.moved,
    hidden: held.hidden,
    regrouped: regrouped === null ? null : { by: regrouped.by as Actor, at: regrouped.at, why: regrouped.why },
    drafted: held.drafted,
    suggested:
      suggested === null
        ? null
        : {
            proposal: suggested.proposal,
            run: row === null ? null : runTold(state, ctx, row, suggestedIn(state, suggested.proposal)),
            uptake: suggested.uptake,
          },
    legLeftBehind: held.legLeftBehind,
    digest: compositionDigest(version),
  };
}

/** What a suggestion proposes, as a version would hold it: the machine's whole, no leg in any set of reasons. */
export type Suggested = {
  readonly row: Row;
  readonly version: BasisVersion;
  readonly legs: readonly { readonly leg: Leg; readonly limited: boolean; readonly stood: Stood }[];
};
export function suggestedOf(row: Row): Suggested {
  const proposed = json<C.VersionProposal>(row.proposed);
  const legs = json<Suggested["legs"]>(row.legs);
  const by: Author = Number(row.machine) === 1 ? { by: "machine" } : { by: "member", member: String(row.by_actor) };
  const version: BasisVersion = {
    name: proposed.name,
    description: proposed.description,
    claim: proposed.claim,
    derivedFrom: proposed.derivedFrom,
    legs: legs.map((one) => one.leg),
    grounds: [],
    by,
    at: String(row.at) as BasisVersion["at"],
    regrouped: null,
  };
  return { row, version, legs };
}

/** Whether the call may see a suggestion: all it names, and while no member decided on it the hidden project its run was
 *  over. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export function seesSuggestion(state: InquiryState, ctx: CallContext, { row, legs }: Suggested): boolean {
  if (Number(row.fenced) === 1) {
    const project = suggestedIn(state, String(row.proposal));
    const { projects } = ctx.sight;
    if (projects !== "all" && (project === null || !(projects as readonly string[]).includes(project))) return false;
  }
  const eyes = new Eyes(state, ctx);
  return legs.every(({ leg, stood }) => eyes.seesTarget(leg.target, stood.event));
}

/** A suggestion no member has taken up, as it is listed: undecided, or set aside. */
function suggestionListed(state: InquiryState, ctx: CallContext, suggested: Suggested): C.VersionListed {
  const { row, version } = suggested;
  const proposal = String(row.proposal) as WorkProposalId;
  const aside = row.decided_at !== null;
  const { name, description, claim, derivedFrom, by, at } = version;
  return {
    name,
    description,
    claim,
    derivedFrom,
    by,
    at,
    state: aside ? "rejected" : "suggested",
    moved: aside
      ? { by: String(row.decided_by) as Actor, at: String(row.decided_at) as Instant, reason: textOrNull(row.reason) }
      : null,
    hidden: false,
    regrouped: null,
    drafted: null,
    suggested: { proposal, run: runTold(state, ctx, row, suggestedIn(state, proposal)), uptake: null },
    legLeftBehind: false,
    digest: compositionDigest(version),
  };
}

/** The suggestions of a question that no member took up and the call may see, those set aside among them. */
export const suggestionsOf = (state: InquiryState, ctx: CallContext, question: string): readonly Suggested[] =>
  state
    .rows(sql`SELECT * FROM ${SUGGESTION} WHERE question = ${question} AND uptake IS NULL ORDER BY n DESC`)
    .map(suggestedOf)
    .filter((one) => seesSuggestion(state, ctx, one));

// canon:0rkcjg — A basis may hold several versions, each a complete alternative account
export async function listRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly after: string | null; readonly limit: number },
): Answer<C.InquiryPage<C.VersionListed>, C.QuestionUnknown | C.PositionMalformed> {
  const question = questionOf(state, ctx, args.question);
  if (question === null) return refuse("question_unknown");
  const list = ["versions", question.id];
  const after = orderAt(state, list, args.after);
  if (!after.ok) return after;
  const suggested = suggestionsOf(state, ctx, question.id).map((one) => suggestionListed(state, ctx, one));
  const own = question.versions
    .filter((version) => heldOf(question, version.name)?.expunged === false)
    .map((version) => listed(state, ctx, question, version));
  // A version is placed by when it was written, which never moves, and those of one instant by their digests.
  const all = [...own, ...suggested]
    .map((item) => ({ item, order: Date.parse(item.at) * 2048 + (Number.parseInt(item.digest.slice(0, 3), 16) >> 1) }))
    .sort((one, other) => other.order - one.order || (one.item.digest < other.item.digest ? -1 : 1));
  const from = after.value === null ? all : all.filter((one) => one.order < (after.value ?? 0));
  return accept(pageOf(state, list, from, limitOf(args.limit, INQUIRY_PAGE_MAX), (one) => one));
}

// ---- reading and comparing ----

/** A question and which of its bases is asked for: the live one, a version, or a suggestion by its proposal's id. */
type Asked = { readonly question: Question; readonly version: string | null };

/** A suggestion as if it were already a version, so that it is read as one: under its proposal's id, by which alone it is
 *  named. */
export function asQuestion(state: InquiryState, ctx: CallContext, question: Question, version: string): Asked | null {
  if (isReadable(question, version)) return { question, version };
  const row = suggestionRow(state, version);
  if (row === null || row.question !== question.id || row.uptake !== null) return null;
  const suggested = suggestedOf(row);
  if (!seesSuggestion(state, ctx, suggested)) return null;
  const held: VersionHeld = { ...HELD, state: "suggested" };
  return {
    version,
    question: {
      ...question,
      versions: [...question.versions, { ...suggested.version, name: version }],
      extras: { ...question.extras, versions: { ...question.extras.versions, [version]: held } },
    },
  };
}

function askedOf(
  state: InquiryState,
  ctx: CallContext,
  given: string,
  version: string | null,
): Judged<Asked, C.QuestionUnknown | C.VersionUnknown> {
  const question = questionOf(state, ctx, given);
  if (question === null) return refuse("question_unknown");
  const asked = version === null ? { question, version } : asQuestion(state, ctx, question, version);
  return asked === null ? refuse("version_unknown") : accept(asked);
}

export async function readVersionRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly version: string },
): Answer<C.VersionListed & { readonly basis: C.BasisShown }, C.QuestionUnknown | C.VersionUnknown> {
  const asked = askedOf(state, ctx, args.question, args.version);
  if (!asked.ok) return asked;
  const { question } = asked.value;
  const look = new Look(await resolveChain(state, question, args.version), ctx);
  const basis = basisShown(look, question.id);
  const row = suggestionRow(state, args.version);
  const held = versionOf(question, args.version);
  if (held === null) return refuse("version_unknown");
  const isSuggestion = held.held.state === "suggested" && row !== null;
  return accept({
    ...(isSuggestion ? suggestionListed(state, ctx, suggestedOf(row)) : listed(state, ctx, question, held.version)),
    basis,
  });
}

export async function strengthRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly version: string | null; readonly asPublished: boolean },
): Answer<C.StrengthShown, C.QuestionUnknown | C.VersionUnknown> {
  const asked = askedOf(state, ctx, args.question, args.version);
  if (!asked.ok) return asked;
  const { question, version } = asked.value;
  const audience = args.asPublished ? "public" : "team";
  const chain = await resolveChain(state, question, version, { stands: new Map(), audience, credits: [] });
  return accept(strengthShown(new Look(chain, ctx), question.id));
}

// canon:nkb9cw — A "what if" over a basis is exploration, never a record value
export async function whatIfRun(
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly version: string | null;
    readonly without: readonly string[];
    readonly grounds: readonly Pick<C.GroundAsked, "label" | "legs">[] | null;
  },
): Answer<C.StrengthShown, C.QuestionUnknown | C.VersionUnknown | C.StructureUnstated | C.GroupingRefused> {
  const asked = askedOf(state, ctx, args.question, args.version);
  if (!asked.ok) return asked;
  const { question, version } = asked.value;
  const basis = basisOf(question, version);
  if (basis === null) return refuse("version_unknown");
  const hidden = hiddenIn(state, ctx, question, version);
  if (args.without.some((key) => hidden.has(key) || legOf(basis, key) === null)) return refuse("leg_unknown");
  const isStated = version === null ? question.extras.structure !== null : isMembers(question, version);
  if (args.grounds !== null && !isStated) return refuse("structure_unstated");
  const legs = basis.legs.filter((leg) => !args.without.includes(legKey(leg)));
  let tried: { readonly legs: readonly Leg[]; readonly grounds: readonly Ground[] } = { legs, grounds: basis.grounds };
  if (args.grounds !== null) {
    const given = args.grounds.map((one) => ({ ...one, statement: null, drafted: null }));
    const next = grouped(state, ctx, { legs, grounds: basis.grounds, drafts: {} }, given, hidden);
    if (!next.ok) return next.code === "text_malformed" ? refuse("ground_label_refused") : recode(next, next.code);
    tried = next.value;
  }
  // A set left with no leg says nothing, and is none.
  const grounds = tried.grounds.filter((one) => tried.legs.some((leg) => leg.ground === one.label));
  const chain = await resolveChain(state, question, version, undefined, { legs: tried.legs, grounds });
  return accept(strengthShown(new Look(chain, ctx), question.id, true));
}
const isMembers = (question: Question, version: string): boolean =>
  question.versions.find((one) => one.name === version)?.by.by === "member";

export async function compareRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly first: string | null; readonly second: string | null },
): Answer<Awaited<ReturnType<typeof compared>>, C.QuestionUnknown | C.VersionUnknown> {
  const first = askedOf(state, ctx, args.question, args.first);
  if (!first.ok) return first;
  const second = askedOf(state, ctx, args.question, args.second);
  if (!second.ok) return second;
  return accept(await compared(state, ctx, first.value, second.value));
}

async function compared(state: InquiryState, ctx: CallContext, first: Asked, second: Asked) {
  const asVersion = ({ question, version }: Asked): BasisVersion => {
    const held = version === null ? null : question.versions.find((one) => one.name === version);
    return held ?? { ...LIVE, ...question.live, at: question.extras.at };
  };
  const [one, other] = [asVersion(first), asVersion(second)];
  const differ = compareVersions(one, other);
  const hidden = new Set(
    [first, second].flatMap(({ question, version }) => [...hiddenIn(state, ctx, question, version)]),
  );
  const keys = (version: BasisVersion, places: readonly number[]): readonly C.LegKey[] =>
    places.map((place) => legKey(version.legs[place] as Leg)).filter((key) => !hidden.has(key));
  const strength = async ({ question, version }: Asked) =>
    strengthShown(new Look(await resolveChain(state, question, version), ctx), question.id);
  return {
    fields: differ.fields,
    onlyFirst: keys(one, differ.onlyFirst),
    onlySecond: keys(other, differ.onlySecond),
    moved: keys(
      one,
      differ.moved.map((place) => place.first),
    ),
    strength: [await strength(first), await strength(second)] as readonly [C.StrengthShown, C.StrengthShown],
    withheld: hidden.size > 0,
  };
}
const LIVE = {
  name: "live",
  description: "",
  claim: null,
  derivedFrom: null,
  by: { by: "machine" } as Author,
  regrouped: null,
};

// ---- writing ----

const NAME = /^[\p{L}\p{M}\p{Nd} ._-]{1,64}$/u;
/** A name as it is compared, two spellings of one accented letter being one. */
const nameKey = (name: string): string => name.normalize("NFC");
/** The digest a name given once and expunged is known again by. */
export const goneKey = (question: string, name: string) => sha256(`${question}\u0000${nameKey(name)}`);

/** Whether a question may give a version that name. */
export function isNameFree(question: Question, name: string): boolean {
  if (!NAME.test(name) || name !== name.trim()) return false;
  if (question.extras.namesGone.includes(goneKey(question.id, name))) return false;
  return !question.versions.some((one) => nameKey(one.name) === nameKey(name));
}

export type NewVersion = {
  readonly version: BasisVersion;
  readonly held: VersionHeld;
  readonly stood: StoodNow;
};

/** Writes a version into a question's document. */
export function addVersion(
  state: InquiryState,
  tx: Transaction,
  ctx: CallContext,
  question: Question,
  { version, held, stood }: NewVersion,
): Judged<Question, C.VersionsOver> {
  if (question.versions.length >= VERSIONS_MAX) return refuse("versions_over");
  const { extras } = question;
  const made = writeQuestion(
    state,
    tx,
    ctx,
    question,
    {
      ...question,
      versions: [...question.versions, version],
      extras: { ...extras, versions: { ...extras.versions, [version.name]: held } },
    },
    { stood },
  );
  if (!made.ok) return refuse("versions_over");
  oweCited(state, tx, question.id, version.legs);
  tell(state, tx, question.id, "version", version.name);
  return made;
}

/** How what the legs of a new version name stands, read before its transaction; what cannot be read by then is kept as
 *  it stood where the leg came from, the live basis where `from` is `null`. */
export async function stoodFor(
  state: InquiryState,
  question: Question,
  version: string,
  legs: readonly Leg[],
  from: string | null,
): Promise<StoodNow> {
  const before = stoodOf(state, question.id);
  const stood = new Map<string, Stood>();
  for (const leg of legs) {
    const key = legKey(leg);
    stood.set(stoodKey(version, key), await standingNow(state, question, leg, before(from, key)));
  }
  return stood;
}

type Write = {
  readonly question: string;
  readonly seen: string;
  readonly derivedFrom: string | null;
  readonly name: string;
  readonly description: string;
  readonly claim: string | null;
  readonly legs: readonly string[];
  readonly grounds: readonly C.GroundAsked[];
  readonly regroupedWhy: string | null;
  readonly drafted: DraftMark | null;
};
type WriteCodes =
  | C.QuestionDivided
  | C.QuestionMoved
  | C.InPublishedCase
  | C.VersionUnknown
  | C.VersionUndecided
  | VersionNameRefused
  | C.VersionLegless
  | C.LegUncitable
  | C.VersionsOver
  | C.GroupingRefused
  | C.RegroupingUnexplained
  | C.TextMalformed;

/** Composes the version a member writes, judging all but what a leg rests on. */
function composed(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  args: Write,
): Judged<Omit<NewVersion, "stood">, WriteCodes> {
  if (question.state === "divided") return refuse("question_divided");
  if (hasMoved(state, question, args.seen)) return refuse("question_moved");
  const origin = args.derivedFrom === null ? null : versionOf(question, args.derivedFrom);
  if (args.derivedFrom !== null && origin === null)
    return refuse(
      asQuestion(state, ctx, question, args.derivedFrom) === null ? "version_unknown" : "version_undecided",
    );
  if (!isNameFree(question, args.name)) return refuse("version_name_refused");
  const description = lineOf(args.description, TEXT_MAX.description);
  const claim = lineOrNull(args.claim, TEXT_MAX.claim);
  const why = lineOrNull(args.regroupedWhy, TEXT_MAX.reason);
  if (description === null || claim === undefined || why === undefined) return refuse("text_malformed");
  const from = basisOf(question, args.derivedFrom) ?? question.live;
  const hidden = hiddenIn(state, ctx, question, args.derivedFrom);
  const keys = new Set(args.legs);
  if (keys.size === 0) return refuse("version_legless");
  for (const key of keys) if (hidden.has(key) || legOf(from, key) === null) return refuse("leg_unknown");
  const taken = from.legs.filter((leg) => keys.has(legKey(leg)));
  const drafts = (origin === null ? question.extras.grounds : origin.held.grounds) ?? {};
  const sets = grouped(state, ctx, { legs: taken, grounds: from.grounds, drafts }, args.grounds, new Set());
  if (!sets.ok) return sets;
  const at = state.instant();
  const isRegrouped = isOtherwise(from.legs, sets.value.legs);
  if (isRegrouped && why === null) return refuse("regrouping_unexplained");
  if (isRegrouped && isHeldByCase(state, question)) return refuse("in_published_case");
  // A leg the machine proposed becomes this member's as they take it, its role with it.
  // One on what the question holds as a hunch, or withdrew as one never cleared, is written as a hunch.
  // canon:crekvg — Clearing a hunch means the case still holds without it
  const legs = sets.value.legs.map((given): Leg => {
    const leg = given.by.by === "machine" ? { ...given, by: byMember(ctx), at } : given;
    return !leg.hunch && isHunchHere(question, leg.target) ? { ...leg, hunch: true, stated: {} } : leg;
  });
  const marks = origin === null ? question.extras.legs : origin.held.legs;
  const version: BasisVersion = {
    name: args.name,
    description,
    claim,
    derivedFrom: args.derivedFrom,
    legs,
    grounds: sets.value.grounds,
    by: byMember(ctx),
    at,
    regrouped: isRegrouped && why !== null ? { by: ctx.caller, at, why } : null,
  };
  return accept({
    version,
    held: {
      ...HELD,
      drafted: args.drafted,
      legLeftBehind: hidden.size > 0 || (origin?.held.legLeftBehind ?? false),
      legs: Object.fromEntries(
        legs.flatMap((leg): [string, LegMarks][] => {
          const mark = marks[legKey(leg)];
          return mark === undefined ? [] : [[legKey(leg), mark]];
        }),
      ),
      grounds: sets.value.drafts,
    },
  });
}

/** Whether two bases put the legs they share in other sets of reasons, whatever each set is named: leaving a leg out, or
 *  naming a set anew, groups nothing otherwise. */
// canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
function isOtherwise(from: readonly Leg[], legs: readonly Leg[]): boolean {
  const before = new Map(from.map((leg) => [legKey(leg), leg.ground]));
  const [now, then] = [new Map<string | null, string | null>(), new Map<string | null, string | null>()];
  for (const leg of legs) {
    const was = before.get(legKey(leg)) ?? null;
    if (!now.has(was)) now.set(was, leg.ground);
    if (!then.has(leg.ground)) then.set(leg.ground, was);
    if (now.get(was) !== leg.ground || then.get(leg.ground) !== was || (was === null) !== (leg.ground === null))
      return true;
  }
  return false;
}

// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
// canon:tkrc1g — A version is frozen once written, and editing makes a new version
export async function writeRun(
  state: InquiryState,
  ctx: CallContext,
  args: Write,
): Answer<C.QuestionJudged & { readonly version: C.VersionListed }, ActRefused | WriteCodes> {
  const first = actedOn(state, ctx, args.question);
  if (!first.ok) return first;
  const draft = composed(state, ctx, first.value, args);
  if (!draft.ok) return draft;
  const stood = await stoodFor(state, first.value, args.name, draft.value.version.legs, args.derivedFrom);
  return act(state, ctx, args.question, (tx, question) => {
    const next = composed(state, ctx, question, args);
    if (!next.ok) return next;
    const again = uncitableAgain(state, ctx, question, args.derivedFrom, next.value.version.legs);
    if (!again.ok) return again;
    const made = addVersion(state, tx, ctx, question, { ...next.value, stood });
    if (!made.ok) return made;
    keepAct(state, tx, ctx, question.id, { did: "version_written", version: args.name });
    const version = versionOf(made.value, args.name)?.version as BasisVersion;
    return accept({
      question: question.id,
      seen: seenAs(state, made.value),
      version: listed(state, ctx, made.value, version),
    });
  });
}

// ---- moving and hiding ----

/** A version of a question that a member may act on, or why not: a suggestion is decided on by acts of its own. */
export function versionActed(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  name: string,
): Judged<
  { readonly version: BasisVersion; readonly held: VersionHeld },
  C.VersionUnknown | C.VersionUndecided | C.SuggestionSetAside
> {
  const found = versionOf(question, name);
  if (found !== null) return accept(found);
  const suggestion = asQuestion(state, ctx, question, name);
  if (suggestion === null) return refuse("version_unknown");
  return refuse(suggestionRow(state, name)?.decided_at === null ? "version_undecided" : "suggestion_set_aside");
}

/** Moves a version in its question's document. */
export function moveTo(
  state: InquiryState,
  tx: Transaction,
  ctx: CallContext,
  question: Question,
  name: string,
  to: C.VersionState,
  reason: string | null,
): Question {
  const held = heldOf(question, name) as VersionHeld;
  const moved = { by: ctx.caller, at: state.instant(), reason };
  const { extras } = question;
  const versions = { ...extras.versions, [name]: { ...held, state: to, moved } };
  const made = writeQuestion(state, tx, ctx, question, { ...question, extras: { ...extras, versions } });
  if (!made.ok) throw new RangeError(`inquiry: a version could not be moved (${made.code})`);
  keepAct(state, tx, ctx, question.id, { did: "version_moved", version: name, reason });
  tell(state, tx, question.id, "version", name);
  return made.value;
}

// canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
export const moveRun = (
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly version: string;
    readonly to: Exclude<C.VersionState, "suggested">;
    readonly reason: string | null;
  },
): Answer<
  C.QuestionWritten & { readonly version: C.VersionListed },
  | ActRefused
  | C.QuestionDivided
  | C.VersionUnknown
  | C.VersionUnmoved
  | C.VersionUndecided
  | C.SuggestionSetAside
  | C.VersionConcludedOn
  | C.LegUncitable
  | C.TextMalformed
> =>
  act(state, ctx, args.question, (tx, question) => {
    if (question.state === "divided") return refuse("question_divided");
    const found = versionActed(state, ctx, question, args.version);
    if (!found.ok) return found;
    const { version, held } = found.value;
    if (held.state === args.to) return refuse("version_unmoved");
    if (question.state === "concluded" && question.extras.conclusion?.version === args.version)
      return refuse("version_concluded_on");
    const reason = lineOrNull(args.reason, TEXT_MAX.reason);
    if (reason === undefined || (args.to === "rejected" && reason === null)) return refuse("text_malformed");
    if (held.state === "rejected" || args.to === "accepted") {
      const again = uncitableAgain(state, ctx, question, args.version, version.legs);
      if (!again.ok) return again;
    }
    const made = moveTo(state, tx, ctx, question, args.version, args.to, reason);
    return accept({ question: question.id, version: listed(state, ctx, made, version) });
  });

// canon:bce683 — A machine may only add a suggested version
export const hideRun = (
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly version: string; readonly hidden: boolean },
): Answer<C.QuestionWritten, ActRefused | C.QuestionDivided | C.VersionUnknown | C.VersionUnmoved> =>
  act(state, ctx, args.question, (tx, question) => {
    if (question.state === "divided") return refuse("question_divided");
    // A suggestion is in no list a member could hide it from: it is taken up, or set aside.
    const found = versionOf(question, args.version);
    if (found === null) return refuse("version_unknown");
    if (found.held.hidden === args.hidden) return refuse("version_unmoved");
    const { extras } = question;
    const versions = { ...extras.versions, [args.version]: { ...found.held, hidden: args.hidden } };
    const made = writeQuestion(state, tx, ctx, question, { ...question, extras: { ...extras, versions } });
    if (!made.ok) return refuse("version_unknown");
    keepAct(state, tx, ctx, question.id, { did: "version_hidden", version: args.version });
    return accept({ question: question.id });
  });

// A question as its bundle holds it. The document's front matter holds the words, as its title, its state, and its legs
// and versions in the form `slice/basis` owns; a file beside it holds what that form has no place for. Both are read
// here, for a call that may see the bundle.
import { canonicalJson, type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, RunId } from "@civicsmith/kernel-ops";
import { type BundleView, readBundle, readOwnFile } from "@civicsmith/kernel-record";
import type { Actor, PackageName } from "@civicsmith/kernel-store";
import type { DraftMark, WorkProposalId } from "@civicsmith/kernel-work";
import {
  type Author,
  type Basis,
  type BasisVersion,
  type Falsifier,
  type Leg,
  type LegRole,
  type LegTarget,
  readQuestionBasis,
} from "@civicsmith/slice-basis";
import type { LensStamp } from "@civicsmith/slice-bias";
import type {
  AppliedHere,
  HunchCleared,
  LegKey,
  QuestionId,
  QuestionState,
  Seen,
  Subject,
  VersionState,
} from "../contract.ts";
import { questionId, stateRead } from "./ids.ts";
import { seenOf } from "./positions.ts";
import type { InquiryState } from "./state.ts";
import { ownOf, plain } from "./values.ts";

/** What a leg carries that `slice/basis`' form has no place for. `off` names the statements of a project's lens that
 *  came off a version's leg as the question was opened to the team: the version is frozen and still holds them. */
export type LegMarks = {
  readonly drafted: DraftMark | null;
  readonly applied: readonly AppliedHere[];
  readonly off?: readonly string[];
};
type Marked = Readonly<Record<string, LegMarks>>;
type Drafts = Readonly<Record<string, DraftMark>>;

/** An act: whose, when and why. */
export type Done = { readonly by: Actor; readonly at: Instant; readonly reason: string | null };

/** What is held of a version beside the version itself, by its name. `taker` is who took a suggestion up. */
export type VersionHeld = {
  readonly state: VersionState;
  readonly moved: Done | null;
  readonly hidden: boolean;
  readonly drafted: DraftMark | null;
  readonly suggested: {
    readonly proposal: WorkProposalId;
    readonly run: RunId | null;
    readonly uptake: "as_proposed" | "edited" | "own_words";
    readonly taker: Actor;
  } | null;
  readonly legLeftBehind: boolean;
  readonly expunged: boolean;
  readonly legs: Marked;
  readonly grounds: Drafts;
};

export type OriginHeld =
  | { readonly from: "member" }
  | { readonly from: "machine" }
  | { readonly from: "division"; readonly parent: QuestionId }
  | {
      readonly from: "package";
      readonly package: PackageName;
      readonly of: string;
      readonly surfaced: boolean;
      readonly concludesItself: boolean;
    };

/** A leg taken out of the live basis, as it stood; whether it was a hunch cleared, which is no longer held as one. */
export type Withdrawn = { readonly leg: Leg; readonly marks: LegMarks; readonly cleared: boolean };

export type ConclusionHeld = {
  readonly version: string;
  readonly digest: Sha256Hex;
  readonly claim: string;
  readonly falsifier: Falsifier;
  readonly drafted: DraftMark | null;
  readonly applied: readonly AppliedHere[];
  readonly lens: LensStamp;
  readonly by: Actor;
  readonly at: Instant;
};

export type Extras = {
  readonly at: Instant;
  readonly askedBy: Actor | null;
  readonly origin: OriginHeld;
  readonly takenUp: { readonly by: Actor; readonly at: Instant; readonly reworded: boolean } | null;
  readonly drafted: DraftMark | null;
  readonly about: readonly { readonly subject: Subject; readonly by: Actor | null; readonly at: Instant }[];
  readonly requirement: { readonly norm: Id<"STD">; readonly portion: string | null } | null;
  readonly legs: Marked;
  readonly grounds: Drafts;
  readonly structure: { readonly by: Actor; readonly at: Instant } | null;
  readonly versions: Readonly<Record<string, VersionHeld>>;
  readonly conclusion: ConclusionHeld | null;
  readonly dividedInto: readonly QuestionId[];
  /** Where each leg went in the division, by the leg. */
  readonly placed?: Readonly<Record<string, readonly QuestionId[]>>;
  /** When it was last reopened, which a published finding is before it is reworded, regrouped or divided. */
  readonly reopenedAt: Instant | null;
  readonly cleared: readonly {
    readonly leg: LegKey;
    readonly target: LegTarget;
    readonly how: HunchCleared;
    readonly by: Actor;
    readonly at: Instant;
    readonly reason: string;
    /** The event that started the occurrence it named, `null` for any other: by it a caller's sight is judged. */
    readonly event: Id<string> | null;
  }[];
  readonly withdrawn: readonly Withdrawn[];
  /** Digests of the names of versions expunged, which are not given again. */
  readonly namesGone: readonly Sha256Hex[];
};

/** What an act writes anew of a question. */
export type Draft = {
  readonly words: string;
  readonly state: QuestionState;
  readonly live: Basis;
  readonly versions: readonly BasisVersion[];
  readonly extras: Extras;
};
export type Question = Draft & { readonly id: QuestionId; readonly view: BundleView };

/** The file beside the document. */
export const EXTRAS_FILE = "question.json";

export const NO_MARKS: LegMarks = Object.freeze({ drafted: null, applied: [] });
export const EMPTY_BASIS: Basis = Object.freeze({ legs: [], grounds: [] });
export const BLANK: Omit<Extras, "at" | "askedBy" | "origin"> = Object.freeze({
  takenUp: null,
  drafted: null,
  about: [],
  requirement: null,
  legs: {},
  grounds: {},
  structure: null,
  versions: {},
  conclusion: null,
  dividedInto: [],
  reopenedAt: null,
  cleared: [],
  withdrawn: [],
  namesGone: [],
});

/** What is held of a version as it is first written. */
export const HELD: VersionHeld = {
  state: "considering",
  moved: null,
  hidden: false,
  drafted: null,
  suggested: null,
  legLeftBehind: false,
  expunged: false,
  legs: {},
  grounds: {},
};

/** The question of an id, `null` where none is held that the call may see, or where what is held cannot be read whole:
 *  one with a leg left out could read stronger than it is. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:5w4jtp — A legacy `focus` document's states
export function questionOf(state: InquiryState, ctx: CallContext, given: unknown): Question | null {
  const id = questionId(given);
  if (id === null) return null;
  const { record } = state.given;
  const read = readBundle(record, ctx, id);
  if (!read.ok) return null;
  const view = read.value;
  const basis = readQuestionBasis(id, view.fields, "held");
  if (!basis.ok) return null;
  const file = readOwnFile(record, ctx, id, EXTRAS_FILE);
  const extras = file.ok ? (JSON.parse(file.value.text) as Extras) : earlier(view, basis.value.versions);
  return { id, view, words: String(view.fields.title), state: stateRead(view.state), ...basis.value, extras };
}

/** What a document written before there was a file beside it says of itself. */
const earlier = (view: BundleView, versions: readonly BasisVersion[]): Extras => ({
  ...BLANK,
  versions: Object.fromEntries(versions.map(({ name }) => [name, HELD])),
  at: String(view.fields.created) as Instant,
  askedBy: String(view.fields.produced_by) as Actor,
  origin: { from: "member" },
});

export const isLimited = (question: Question): boolean => question.view.restrictedTo !== null;

/** How a question stands, for the member who judges it: the whole of it but the record's flag, which moves nothing a
 *  member judged. */
// canon:343836 — A write over a stale base is never silently applied
export function seenAs(state: InquiryState, question: Question): Seen {
  const { id, words, state: stands, live, versions, extras } = question;
  return seenOf(state, plain([id, words, stands, live, versions, extras, isLimited(question)]));
}

/** A leg's key: the digest of what it rests on and its role. */
export const legKey = (leg: { readonly target: LegTarget; readonly role: LegRole }): LegKey =>
  sha256(canonicalJson(plain([leg.role, leg.target]))) as string as LegKey;

export const legOf = (basis: Basis, key: string): Leg | null => basis.legs.find((leg) => legKey(leg) === key) ?? null;

/** What is held of a version, whose row may stand empty once it was expunged. */
export const heldOf = (question: Draft, name: string): VersionHeld | null =>
  ownOf(question.extras.versions, name) ?? null;

/** A version by its name, `null` for one not held or expunged. */
export function versionOf(
  question: Draft,
  name: string,
): { readonly version: BasisVersion; readonly held: VersionHeld } | null {
  const version = question.versions.find((one) => one.name === name);
  const held = heldOf(question, name);
  return version === undefined || held === null || held.expunged ? null : { version, held };
}

/** The basis asked for: the live one, or a version's; `null` for a version that is not there. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
export function basisOf(question: Draft, version: string | null): Basis | null {
  if (version === null) return question.live;
  const found = versionOf(question, version);
  if (found === null) return null;
  const { legs, grounds } = found.version;
  const standing = (leg: Leg): Leg => {
    const { off = [] } = ownOf(found.held.legs, legKey(leg)) ?? NO_MARKS;
    return off.length === 0 ? leg : { ...leg, applied: leg.applied.filter((one) => !off.includes(one.statement)) };
  };
  return { legs: legs.map(standing), grounds };
}

/** A bias statement as `slice/basis`' form names one. */
export const statementName = ({ set, statement }: AppliedHere["statement"]): string => `${set}:${statement}`;

export const marksOf = (question: Draft, version: string | null, key: string): LegMarks =>
  ownOf((version === null ? question.extras.legs : heldOf(question, version)?.legs) ?? {}, key) ?? NO_MARKS;

/** The version a question's own conclusion stands on, `null` for its live basis, which a leg on the question reads. */
export const standsOn = (question: Question): string | null =>
  question.state === "concluded" && question.extras.conclusion !== null ? question.extras.conclusion.version : null;

/** The questions a question was divided from with, read through the one they come of. */
export const siblingsOf = (parent: Question | null, self: QuestionId): readonly QuestionId[] =>
  parent === null ? [] : parent.extras.dividedInto.filter((one) => one !== self);

export const byMember = (ctx: CallContext): Author => ({ by: "member", member: ctx.caller });

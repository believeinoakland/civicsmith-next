// A cause as it is worked out: from everything a question rests on, whoever asks, with what says whether the call may be
// told of it. Pure.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { LegRole, LegTarget } from "@civicsmith/slice-basis";
import type { LegKey } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { causeId } from "./causes.ts";

/** One leg of one basis: `version` is `null` for the live basis, and `seen` whether the call may see what it names. */
export type LegHeld = {
  readonly leg: LegKey;
  readonly version: string | null;
  readonly role: LegRole;
  readonly target: LegTarget;
  readonly seen: boolean;
};
/** What a cause says beside its code, its legs and when: the fields its member of `Cause` has. */
type OwnFields<K extends C.CauseCode> = Omit<
  Extract<C.Cause, { readonly why: K }>,
  "why" | "cause" | "through" | "target" | "since"
>;
export type Says = Readonly<Record<string, unknown>>;

export type HeldCause = {
  readonly cause: C.CauseId;
  readonly code: C.CauseCode;
  /** What moved, by the word its id is made of. */
  readonly thing: string;
  readonly since: Instant | null;
  readonly says: Says;
  /** The legs it is reached through; none where it is about the finding itself. */
  readonly legs: readonly LegHeld[];
  /** Whether the call may be told of it by whatever it needs to see beside a leg. */
  readonly told: boolean;
  /** For a cause about the finding itself: the version it is about, `null` where of the question alone. */
  readonly about: string | null;
  /** Of a closed cause that a calculation went stale: whether, as it was closed, it was so from the same day to whoever is
   *  in no project. */
  readonly openly?: boolean;
};

export const held = <K extends C.CauseCode>(
  question: string,
  code: K,
  given: Omit<HeldCause, "cause" | "code" | "says" | "legs" | "told" | "about"> & {
    readonly move: string | number;
    readonly says: OwnFields<K>;
  } & Partial<Pick<HeldCause, "legs" | "told" | "about">>,
): HeldCause => {
  const { move, says, ...rest } = given;
  return {
    legs: [],
    told: true,
    about: null,
    ...rest,
    code,
    says: says as Says,
    cause: causeId(question, code, rest.thing, move),
  };
};

/** Whether the call may be told of a cause: one reached only through legs it may not see is not there for it. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export const isTold = ({ told, legs }: HeldCause): boolean =>
  told && (legs.length === 0 || legs.some((one) => one.seen));

/** A cause as the call reads it, which `isTold` has said it may: the legs it may not see are left out. */
export function shown({ cause, code, since, says, legs }: HeldCause): C.Cause {
  const seen = legs.filter((one) => one.seen);
  return {
    cause,
    through: seen.map(({ leg, version, role }) => ({ leg, version, role })),
    target: seen[0]?.target ?? null,
    since,
    why: code,
    ...says,
  } as unknown as C.Cause;
}

/** The newest move first; one with no date comes before all that have one, in an order that is always the same. */
export const newestFirst = (one: Pick<HeldCause, "since" | "cause">, other: Pick<HeldCause, "since" | "cause">) => {
  const [a, b] = [one, other].map(({ since }) => (since === null ? Number.POSITIVE_INFINITY : Date.parse(since)));
  if (a !== b) return (b as number) > (a as number) ? 1 : -1;
  return one.cause < other.cause ? -1 : 1;
};

/** The ids a target names: what the feeds beneath tell of it by, and what something purged or expunged is found by. */
export function idsOf(target: LegTarget): readonly string[] {
  switch (target.kind) {
    case "content":
      return [target.document];
    case "inquiry":
      return [target.inquiry];
    case "published_case":
      return [target.case];
    case "imported_finding":
      return [target.imported];
    case "standard":
      return [target.norm];
    case "calculation":
      return [target.calculation];
    case "occurrence":
      return [target.obligation];
    case "derived_connection":
      return [target.id, target.from, target.to];
  }
}

/** The word for the thing a target names, as far as a cause is about it: two passages of one document are one thing, and
 *  two editions of one case are two. */
export function thingOf(target: LegTarget, code: C.CauseCode): string {
  switch (target.kind) {
    case "published_case":
      return `${target.case}/${target.edition}`;
    case "imported_finding":
      return code === "acceptance_ended" ? `${target.imported}/${target.finding}` : target.imported;
    case "occurrence":
      return code === "occurrence_moved" ? `${target.obligation}/${target.occurrence}` : target.obligation;
    case "derived_connection":
      return target.id;
    default:
      return idsOf(target)[0] as string;
  }
}

/** Causes gathered as they are found: one move that several legs reach is one cause, with every leg in it. */
export class Gathered {
  readonly #all = new Map<C.CauseId, HeldCause>();
  add(one: HeldCause): void {
    const before = this.#all.get(one.cause);
    this.#all.set(one.cause, before === undefined ? one : { ...before, legs: [...before.legs, ...one.legs] });
  }
  all(): readonly HeldCause[] {
    return [...this.#all.values()];
  }
}

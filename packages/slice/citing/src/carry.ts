// The one place where a leg that an act writes is made, by the table in `states.ts`. Pure.
import type { GradeLetter, Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { Author, LegRole } from "@civicsmith/slice-basis";
import { type AppliedHere, type HeldLeg, type LegStood, legKeyOf } from "@civicsmith/slice-question-keeping";
import type { LettersStated } from "@civicsmith/slice-question-reading";
import { CARRY, type Carried } from "./states.ts";

/** What a leg rests on, judged as it may rest there now: what `citableStill` answers. */
export type Placed = Pick<HeldLeg, "leg" | "target" | "role"> & { readonly stood: LegStood };

/** What an act gives beside the leg as it stood. `role` is for a leg that stays on what it names, and `placed` for any
 *  other. `owed` is whether the question owes a hunch there. The others are read where the act's row asks for them:
 *  one it asks for and is not given is a defect and throws. */
export type Given = {
  readonly by: Actor;
  readonly at: Instant;
  readonly owed: boolean;
  readonly placed?: Placed;
  readonly role?: LegRole;
  readonly ground?: string | null;
  readonly stated?: LettersStated;
  readonly hunch?: boolean;
  readonly note?: string | null;
  readonly drafted?: DraftMark | null;
  readonly author?: Author;
  readonly inForce?: (applied: AppliedHere) => boolean;
};

const asked = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) throw new TypeError(`citing: a leg is written with no ${what}`);
  return value;
};
/** The letters as a document holds them: an axis with none is left out. */
const lettersOf = ({ capture, connection }: LettersStated): HeldLeg["stated"] => ({
  ...(capture === null ? {} : { capture }),
  ...(connection === null ? {} : { connection }),
});
/** The letters a held leg states, as they are judged. */
export const statedOf = (leg: Pick<HeldLeg, "stated">): LettersStated => ({
  capture: (leg.stated.capture ?? null) as GradeLetter | null,
  connection: (leg.stated.connection ?? null) as GradeLetter | null,
});

/** Takes the act, the leg as it stood, or `null` for one cited now, and what the act gives, and returns the leg it
 *  writes. */
export function carry(act: Carried, from: HeldLeg | null, given: Given): HeldLeg {
  const row = CARRY[act];
  const was = <K extends keyof HeldLeg>(field: K): HeldLeg[K] =>
    asked(from ?? undefined, `leg to take ${field} from`)[field];

  const role = given.placed?.role ?? given.role ?? was("role");
  const target = given.placed?.target ?? was("target");
  const hunch = {
    owed: () => given.owed,
    or_owed: () => given.owed || was("hunch"),
    kept: () => was("hunch"),
    given: () => asked(given.hunch, "mark"),
    off: () => false,
  }[row.hunch]();
  const letters = {
    kept: () => was("stated"),
    none: () => ({}),
    given: () => lettersOf(asked(given.stated, "letters")),
  }[row.letters]();
  const ground = {
    kept: () => was("ground"),
    none: () => null,
    unless_cutting: () => (role === "supports" ? was("ground") : null),
    asked: () => asked(given.ground, "set of reasons"),
  }[row.set]();
  const noted = {
    kept: () => ({ note: was("note"), drafted: was("drafted") }),
    given: () => ({ note: asked(given.note, "note"), drafted: asked(given.drafted, "draft's mark") }),
    drafted: () => ({ note: was("note"), drafted: asked(given.drafted, "draft's mark") }),
  }[row.note]();
  const mine: { readonly by: Author; readonly at: Instant } = {
    by: { by: "member", member: given.by },
    at: given.at,
  };
  const whose = {
    member: () => mine,
    author: () => (was("by").by === "machine" ? mine : { by: was("by"), at: was("at") }),
    proposer: () => ({ by: asked(given.author, "proposer"), at: given.at }),
  }[row.whose]();
  const applied = {
    kept: () => was("applied"),
    none: () => [],
    in_force: () => was("applied").filter(asked(given.inForce, "word on its statements")),
  }[row.applied]();

  return {
    leg: legKeyOf(target, role),
    target,
    role,
    ground,
    stated: hunch ? {} : letters,
    hunch,
    applied,
    ...noted,
    // A mark with no text under it would say that a machine drafted nothing.
    ...(noted.note === null ? { drafted: null } : {}),
    ...whose,
    stood: row.stood === "now" ? asked(given.placed, "place judged").stood : was("stood"),
  };
}

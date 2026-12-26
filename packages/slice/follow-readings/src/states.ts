// What goes through states here, each table once, as data, for all the parts of this package. Whoever moves a row asks
// the table; nothing else says what may follow what.
import type * as C from "../contract.ts";

/** What each move of something followed does here (`FollowMove`). `turn`: its next one is due `now`, is `counted` from
 *  the last reading, is `kept` as it was, or there is `none`. `reading`: one under way is `cut`, is cut where it is a
 *  body's and else goes on by what the follow now names (`cut_body`), or `goes_on`. */
export const MOVES: Readonly<
  Record<
    C.FollowMove,
    { readonly turn: "now" | "counted" | "kept" | "none"; readonly reading: "cut" | "cut_body" | "goes_on" }
  >
> = Object.freeze({
  made: { turn: "now", reading: "goes_on" },
  set_going: { turn: "now", reading: "cut_body" },
  changed: { turn: "counted", reading: "cut_body" },
  end_set: { turn: "kept", reading: "goes_on" },
  taken_over: { turn: "kept", reading: "goes_on" },
  stopped: { turn: "none", reading: "cut" },
  ended: { turn: "none", reading: "cut" },
  over: { turn: "none", reading: "cut" },
} as const);

/** A reading (`FollowReading`): asked for, then waiting for what is not judged, if only for a moment, then settled; or
 *  cut from either. Settled and cut lead nowhere. */
export const READING_STATES = Object.freeze({
  under_way: ["waiting", "cut"],
  waiting: ["settled", "cut"],
  settled: [],
  cut: [],
} as const);
export type ReadingState = keyof typeof READING_STATES;

/** A look (`FollowLook`): `asked`, while its capture goes on; `waiting`, for the safety check of what came, or its text;
 *  `judged`. One not judged is gone with its reading, once that is cut. A judged one is judged again only where it was
 *  `held_from_use` and its file is released, or where a version from before it was judged after it (`stale`). */
export const LOOK_STATES = Object.freeze({
  asked: ["waiting", "judged"],
  waiting: ["judged"],
  judged: ["judged"],
} as const);
export type LookState = keyof typeof LOOK_STATES;

/** What handing on what a look's document states goes through: nothing (`null`) while there is nothing to hand on; then
 *  `due`, from its judgement on; then what it came to (`HandedOn`). A row left out has it done again at the next whole
 *  reading, by the look that reading made. */
export const DUE = "due";

/** What a judged look says of whether its address was read, for the count of readings that read nothing
 *  (`ReadingsTold.failing`), in the order in which one of several is told: those of the source or the file first, then
 *  the team's own. */
export const NOTHING_READ = Object.freeze([
  "unreachable",
  "refused",
  "leads_elsewhere",
  "shell_only",
  "held_from_use",
  "not_taken",
  "held_by_our_pacing",
  "stopped_here",
] as const satisfies readonly C.WhyNothingRead[]);
export const OUR_OWN: ReadonlySet<C.WhyNothingRead> = new Set(["held_by_our_pacing", "stopped_here"]);

/** What stands as the request of a look whose capture was under way as a team's copy was taken, and is lost with it. The
 *  look says that nothing was sent, and a reading still under way asks its address again. */
export const LOST = "lost";

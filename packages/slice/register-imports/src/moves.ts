// What moves a reading of a register, and a plan's count: the table at `ImportReading`, standing here once as data. Every
// write of a run's state goes through `moveOf`; what fits nowhere in it is a defect or a write of an earlier turn. And
// what moves an alert: the table at `Alert`.

export type RunState = "to_do" | "arriving" | "aside" | "comparing" | "keeping" | "verdict" | "taking" | "done" | "cut";

export type RunEvent =
  /** The source or the document gave the file in hand. */
  | "given"
  /** The source said that it is unchanged. */
  | "unchanged"
  /** Nobody asked for the reading, and neither the file nor a member says what it covers: no row of it comes in. */
  | "unsaid"
  /** The rows it covers were listed, or a stretch was set aside, with more to come. */
  | "stretch"
  | "last_stretch"
  /** Our own pace, the source or the team's browser holds it off: asked again at a set time. */
  | "held_off"
  | "failed"
  /** The fifth failure in a row. */
  | "failed_out"
  /** Another try would end so: it can't be read, is served only whole and too large, says that it covers something else
   *  than was shown, or is another file than it was. */
  | "file_refused"
  | "part_free"
  /** A member settled this very file to cover something else. */
  | "settled_otherwise"
  | "compared"
  | "all_compared"
  /** What was compared is no longer what is held. */
  | "stale"
  | "kept"
  | "all_kept"
  | "released"
  | "held_from_use"
  | "all_taken"
  /** A row or a kept file of the part was removed, or a copy was put back. */
  | "begun_anew"
  /** A member stopped it; the headings or the register changed; its document went, was limited or put out of use; or a
   *  count's maker left. */
  | "ended_early";

/** Where a move leads: a state; or, of a file that is done with, the next file to do, else what follows the last. */
type To = RunState | "next_file";
const EARLY = { ended_early: "cut" } as const;
const ANEW = { begun_anew: "to_do", ...EARLY } as const;
export const MOVES: Readonly<Record<RunState, Partial<Readonly<Record<RunEvent, To>>>>> = {
  to_do: {
    given: "arriving",
    unchanged: "next_file",
    unsaid: "next_file",
    held_off: "to_do",
    failed: "to_do",
    failed_out: "cut",
    ...ANEW,
    file_refused: "cut",
  },
  arriving: {
    stretch: "arriving",
    last_stretch: "aside",
    held_off: "arriving",
    failed: "arriving",
    failed_out: "cut",
    file_refused: "cut",
    ...ANEW,
  },
  aside: { part_free: "comparing", settled_otherwise: "to_do", ...ANEW },
  comparing: { compared: "comparing", all_compared: "keeping", stale: "aside", ...ANEW },
  // From here on what is being kept comes in, whatever becomes of the reading.
  keeping: { kept: "keeping", all_kept: "next_file", stale: "aside", ...EARLY },
  verdict: { released: "taking", held_from_use: "cut", ...EARLY },
  taking: { all_taken: "done", held_from_use: "cut", ...EARLY },
  done: {},
  cut: {},
};

/** How a run stands as an event meets it: which kind it is, whether files are left after the one in hand, and whether it
 *  kept any. */
export type RunStanding = {
  readonly kind: "reading" | "count";
  readonly state: RunState;
  readonly isLast: boolean;
  readonly hasKept: boolean;
};
export type RunMove = {
  readonly to: RunState;
  /** The next file is taken in hand. */
  readonly nextFile: boolean;
  /** The file in hand begins anew: its figures are counted from nothing, and what it set aside goes. */
  readonly anew: boolean;
  /** It ends, and what the whole run set aside goes. */
  readonly ends: boolean;
  /** Failures in a row, `add` one or `clear` them; `null` leaves them. */
  readonly failures: "add" | "clear" | null;
};

/** Answers where an event leads a run, or `null` where it doesn't fit there. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function moveOf(run: RunStanding, event: RunEvent): RunMove | null {
  let to = MOVES[run.state][event];
  if (to === undefined) return null;
  // A count keeps no row: it is done with a file once all of it is compared.
  if (run.kind === "count" && event === "all_compared") to = "next_file";
  const nextFile = to === "next_file" && !run.isLast;
  const next: RunState =
    to !== "next_file" ? to : nextFile ? "to_do" : run.kind === "reading" && run.hasKept ? "verdict" : "done";
  return {
    to: next,
    nextFile,
    anew: event === "begun_anew" || event === "settled_otherwise",
    ends: next === "done" || next === "cut",
    failures: event === "failed" ? "add" : event === "held_off" ? null : "clear",
  };
}

/** What a reading is told to be doing. */
export const DOING = {
  to_do: "waiting",
  arriving: "reading",
  aside: "waiting",
  comparing: "reading",
  keeping: "reading",
  verdict: "awaiting_verdict",
  taking: "taking_rows",
  done: "done",
  cut: "cut",
} as const satisfies Readonly<Record<RunState, string>>;

/** The states a run is under way in, and those in which it holds the part it reads against every other. */
export const UNDER_WAY = ["to_do", "arriving", "aside", "comparing", "keeping", "verdict", "taking"] as const;
export const HOLDS_PART: readonly RunState[] = ["comparing", "keeping"];
/** Where the file in hand can begin anew, since nothing of it is being kept yet. */
export const CAN_BEGIN_ANEW: readonly RunState[] = ["to_do", "arriving", "aside", "comparing"];
/** After how many failures in a row a reading is cut, and how long it waits after each before, in minutes. */
export const FAILURES_MOST = 5;
export const WAITS_AFTER_FAILURE = [1, 5, 15, 60] as const;

export type AlertState = "standing" | "stopped" | "ended";
/** Where an act or its last day leads an alert; what is left out doesn't fit there. One asked for while it stands is the
 *  one that stands. That it is paused, its service off or its key refused is no state of it, and is asked each time. */
export const ALERT_MOVES: Readonly<
  Record<AlertState, Partial<Readonly<Record<"asked" | "stopped" | "day_passed", AlertState>>>>
> = {
  standing: { stopped: "stopped", day_passed: "ended" },
  stopped: { asked: "standing" },
  ended: { asked: "standing" },
};

// A project's life, as data and as one pure reading: from the closings and reopenings kept here and what
// `kernel/authority` holds, where the project stands, and what each act then does. The table before `ClosedAs` in the
// contract is this one.
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { ActId } from "@civicsmith/slice-project-stances";
import type { ClosedAs } from "../contract.ts";

/** One closing or reopening kept here. `lifecycle` is the instant of authority's own act that it goes with: of a
 *  closing as abandoned, the deactivation it landed as, `null` while that is not known; of a reopening, the
 *  deactivation it ends, `null` where the project was active. */
export type LifeAct = {
  readonly n: number;
  readonly act: ActId;
  readonly did: "closed" | "reopened";
  readonly as: ClosedAs | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly lifecycle: Instant | null;
};
/** What authority holds of it (`ProjectLifecycle`). */
export type Lifecycle = {
  readonly active: boolean;
  readonly by: Actor | null;
  readonly at: Instant | null;
};

/** Where a life stands, and with which act of here.
 *  - `open`: nothing closes it. - `closing`: a closing as abandoned was written and authority wasn't reached.
 *  - `closed`: closed here, as resolved or superseded. - `abandoned`: authority's deactivation, which a closing here
 *  asked for or was kept beside. - `deactivated`: authority's own act, of which nothing is kept here. */
export type LifeStands = {
  readonly stands: "open" | "closing" | "closed" | "abandoned" | "deactivated";
  /** The closing whose words and gaps are this closing's; for `closing`, the one that is to land. */
  readonly closing: LifeAct | null;
  /** The reopening that was written for the deactivation that still stands. */
  readonly reopening: LifeAct | null;
};

/** What each act does to a life that stands so.
 *  - `write`: it is written here. - `land`: authority is reached, for a closing that is written already, or for another
 *  that takes its place. - `keep`: the words and the gaps are kept beside authority's own act. - `unchanged`: refused,
 *  unless the project's watches still stand. - `undo`: a reopening is written, and authority reached where it holds the
 *  project deactivated. */
// canon:tg3dnr — A project's states
// canon:c8ww8a — Only owners deactivate and reactivate a project
export const LIFE: Readonly<
  Record<
    LifeStands["stands"],
    {
      readonly abandon: "write" | "land" | "keep" | "unchanged";
      readonly close: "write" | "unchanged";
      readonly reopen: "undo" | "unchanged";
    }
  >
> = Object.freeze({
  open: { abandon: "write", close: "write", reopen: "unchanged" },
  closing: { abandon: "land", close: "write", reopen: "unchanged" },
  closed: { abandon: "unchanged", close: "unchanged", reopen: "undo" },
  deactivated: { abandon: "keep", close: "unchanged", reopen: "undo" },
  abandoned: { abandon: "unchanged", close: "unchanged", reopen: "undo" },
});

const upTo = (a: Instant, b: Instant): boolean => compareInstants(a, b) <= 0;

/** Takes the acts on a life, oldest first, and what authority holds, and answers where it stands. Whether a deactivation
 *  is the one a closing asked for is told by who made it and when, where the closing was cut off before it could note
 *  so: a closing that never landed lends its words and its gaps to nobody else's. */
export function lifeStands(acts: readonly LifeAct[], authority: Lifecycle): LifeStands {
  const last = acts.at(-1) ?? null;
  const { active, by, at } = authority;
  if (active || at === null) {
    const reopened = acts.findLast(({ did }) => did === "reopened");
    const here = acts.findLast((one) => one.did === "closed" && one.as !== "abandoned");
    if (here !== undefined && here.n > (reopened?.n ?? -1)) return { stands: "closed", closing: here, reopening: null };
    // Once authority has opened the project again, whatever was closed as abandoned before that is over.
    const waits = last?.as === "abandoned" && last.lifecycle === null && (at === null || upTo(at, last.at));
    return waits
      ? { stands: "closing", closing: last, reopening: null }
      : { stands: "open", closing: null, reopening: null };
  }
  const kept =
    acts.findLast((one) => one.as === "abandoned" && one.lifecycle === at) ??
    (last?.as === "abandoned" && last.lifecycle === null && last.by === by && upTo(last.at, at) ? last : null);
  const reopening = last?.did === "reopened" && last.lifecycle === at ? last : null;
  return { stands: kept === null ? "deactivated" : "abandoned", closing: kept, reopening };
}

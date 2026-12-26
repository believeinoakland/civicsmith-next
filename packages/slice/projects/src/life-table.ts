// A project's life, as data and as one pure reading: from the closings and reopenings kept here and what
// `kernel/authority` holds, where the project stands, and what each act then does. The table before `ClosedAs` in the
// contract is this one.
import { compareInstants, type Instant } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { ActId } from "@civicsmith/slice-project-stances";
import type { ClosedAs } from "../contract.ts";

/** One closing or reopening kept here. `ends` is, of a reopening, the instant of the deactivation it is to end, `null`
 *  where the project was active. `landed` is, of a closing as abandoned and of a reopening that ends a deactivation, the
 *  instant of authority's own act that it landed as, `null` while that is not noted. */
export type LifeAct = {
  readonly n: number;
  readonly act: ActId;
  readonly did: "closed" | "reopened";
  readonly as: ClosedAs | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly ends: Instant | null;
  readonly landed: Instant | null;
};
/** Whether an act is still to land with authority, or did and nothing here notes it. */
export const isWaiting = ({ did, as, ends, landed }: LifeAct): boolean =>
  landed === null && (did === "closed" ? as === "abandoned" : ends !== null);
/** One of authority's own acts on a life: a deactivation, or a reactivation (`active`), by whom and when. */
export type LifecycleAct = { readonly active: boolean; readonly by: Actor; readonly at: Instant };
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

/** Of the last acts, all of which wait, the last that authority's act could be: by whoever made that, and not after it. */
function lastWaiting(acts: readonly LifeAct[], did: LifeAct["did"], { by, at }: Lifecycle): LifeAct | null {
  const run = acts.slice(acts.findLastIndex((one) => one.did !== did || !isWaiting(one)) + 1);
  return run.findLast((one) => one.by === by && at !== null && upTo(one.at, at)) ?? null;
}

/** Takes the acts on a life, oldest first, and what authority holds, and answers where it stands. Whether a deactivation
 *  is the one a closing asked for is told by who made it and when, where the closing was cut off before it could note
 *  so: a closing that never landed lends its words and its gaps to nobody else's. */
export function lifeStands(acts: readonly LifeAct[], authority: Lifecycle): LifeStands {
  const last = acts.at(-1) ?? null;
  const { active, at } = authority;
  if (active || at === null) {
    const reopened = acts.findLast(({ did }) => did === "reopened");
    const here = acts.findLast((one) => one.did === "closed" && one.as !== "abandoned");
    if (here !== undefined && here.n > (reopened?.n ?? -1)) return { stands: "closed", closing: here, reopening: null };
    // Once authority has opened the project again, whatever was closed as abandoned before that is over.
    const waits = last?.as === "abandoned" && last.landed === null && (at === null || upTo(at, last.at));
    return waits
      ? { stands: "closing", closing: last, reopening: null }
      : { stands: "open", closing: null, reopening: null };
  }
  const kept =
    acts.findLast((one) => one.as === "abandoned" && one.landed === at) ?? lastWaiting(acts, "closed", authority);
  const reopening = last?.did === "reopened" && last.ends === at ? last : null;
  return { stands: kept === null ? "deactivated" : "abandoned", closing: kept, reopening };
}

/** Takes the acts on a life and authority's own history of it, both oldest first, and answers, by its place, each act
 *  that waits here and landed all the same, with authority's act that it landed as: that is the first since the act
 *  that is of its kind, by the same member. */
export function landings(
  acts: readonly LifeAct[],
  history: readonly LifecycleAct[],
): ReadonlyMap<number, LifecycleAct> {
  const found = new Map<number, LifecycleAct>();
  history.forEach((one, i) => {
    const did = one.active ? "reopened" : "closed";
    if (acts.some((act) => act.did === did && act.landed === one.at)) return;
    const before = history[i - 1]?.at ?? null;
    const landed = acts.findLast(
      (act) =>
        act.did === did &&
        isWaiting(act) &&
        !found.has(act.n) &&
        act.by === one.by &&
        upTo(act.at, one.at) &&
        (one.active ? act.ends === before : before === null || upTo(before, act.at)),
    );
    if (landed !== undefined) found.set(landed.n, one);
  });
  return found;
}

/** Whether a reopening that authority never took up opened what was closed here all the same, beside a deactivation that
 *  authority has ended since: the last of those written for it. */
function openedHere(acts: readonly LifeAct[], { n, ends }: LifeAct, authority: Lifecycle): boolean {
  if (!authority.active && authority.at === ends) return false;
  const forIt = acts.filter((one) => one.did === "reopened" && one.ends === ends);
  if (forIt.at(-1)?.n !== n || forIt.some((one) => one.landed !== null)) return false;
  const before = acts.filter((one) => one.n < (forIt[0]?.n ?? n));
  return before.findLast((one) => one.did === "reopened" || one.as !== "abandoned")?.did === "closed";
}
/** Takes the acts on a life, what authority holds, and authority's own history of it where that could be read, and
 *  answers, by its place, each act that closed or opened the project, with authority's act that it landed as, `null`
 *  where that is noted on it or it goes with none. One that never reached authority closed and opened nothing. */
// canon:5mwm51 — Recovery from interruption, and overlapping runs
export function lifeTold(
  acts: readonly LifeAct[],
  authority: Lifecycle,
  history: readonly LifecycleAct[] | null,
): ReadonlyMap<number, LifecycleAct | null> {
  const landed = new Map(landings(acts, history ?? []));
  const { active, by, at } = authority;
  const now = active ? lastWaiting(acts, "reopened", authority) : lifeStands(acts, authority).closing;
  if (history === null && now !== null && isWaiting(now) && by !== null && at !== null)
    landed.set(now.n, { active, by, at });
  const noted = acts.map((one) => ({ ...one, landed: landed.get(one.n)?.at ?? one.landed }));
  return new Map(
    noted
      .filter((one) => !isWaiting(one) || (one.did === "reopened" && openedHere(noted, one, authority)))
      .map(({ n }) => [n, landed.get(n) ?? null]),
  );
}

/** Takes the acts on a life and what authority holds, and answers, by its place, each act whose words still stand: the
 *  closing that closes the project, one kept here beneath authority's deactivation among them, since it closes the
 *  project again once that ends; and while the project is open the opening that was the last to be told. A closing that
 *  authority has undone says no more why anything is as it is. */
export function lifeSaid(acts: readonly LifeAct[], authority: Lifecycle): ReadonlySet<number> {
  const { stands, closing } = lifeStands(acts, authority);
  const beneath = lifeStands(acts, { ...authority, active: true });
  const said = new Set<number>();
  if ((stands === "closed" || stands === "abandoned") && closing !== null) said.add(closing.n);
  if (beneath.stands === "closed" && beneath.closing !== null) said.add(beneath.closing.n);
  if (stands !== "open" && stands !== "closing") return said;
  const told = lifeTold(acts, authority, null);
  const last = acts.findLast(({ n }) => told.has(n));
  if (last?.did === "reopened") said.add(last.n);
  return said;
}

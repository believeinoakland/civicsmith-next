// The judge of locks: what becomes of a thing that is to go while a hold stands. It is refused where a hold covers it
// openly; it goes for good where its owner alone ever saw it, unless they were told of a dispute and say that it bears on
// it; and else it goes out of sight, and the store keeps a locked copy (rule: what is covered, and what is locked).
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, type IdKind, parseId } from "@civicsmith/kernel-grammar";
import { bundleHistory, wholeRestriction } from "@civicsmith/kernel-record";
import { type Actor, type LockAsked, type LockJudged, type Row, sql } from "@civicsmith/kernel-store";
import { ACTION_ID, ENTRY_ID } from "@civicsmith/slice-action";
import { FILING_ID } from "@civicsmith/slice-docket";
import { CASE_KIND } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { HOLD_ID, PRESSURE_ID } from "./declare.ts";
import { type HeldHold, holdsHeld } from "./held.ts";
import { type Place, placeIn, tiedTo } from "./reach.ts";
import { State } from "./state.ts";
import { BEARS } from "./tables.ts";
import { toldOf } from "./told.ts";

const is = (kind: IdKind<string>, id: string): boolean => parseId(kind, id).ok;

/** What the record says of a bundle that every project's scope reaches, or `null` for what is none: a project, a row that a
 *  package registered, or what a project's own scope holds, which whoever sees the project sees. */
function madeForAll({ given: { record, whole } }: State, thing: string) {
  const history = bundleHistory(record, whole(), thing as Id<string>, 0, 1);
  return history.ok ? history.value : null;
}

/** Whether everybody who sees a thing may see what a hold is on, so that a refusal tells nobody of a hold they can't
 *  open. What can't be told is no. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function isOpenTo(state: State, thing: string, { projects, every }: Place, { on, project }: HeldHold): boolean {
  if (every === "untold") return is(CASE_KIND, thing) && "case" in on && on.case === thing;
  // What is of no project the whole team sees, and so such a hold.
  if (project === null) return true;
  if (projects.size !== 1 || !projects.has(project)) return false;
  const limited = wholeRestriction(state.given.record, thing as Id<string>);
  // One that nothing limits is the whole team's to see, though it belongs to a project, as a question opened to the team.
  if (limited === null) return !is(INFORMATION_ID, thing) && madeForAll(state, thing) === null;
  return limited.every((one) => one === project);
}

/** Whether a thing was made in a project, and was never to be seen outside it. */
function isMadeIn(state: State, thing: string, { projects, every }: Place, project: Id<string>): boolean {
  if (thing === project) return true;
  if (every !== null || projects.size !== 1 || !projects.has(project)) return false;
  // Neither ever changes its project.
  if ([ACTION_ID, ENTRY_ID, PRESSURE_ID].some((kind) => is(kind, thing))) return true;
  // Others read these: whoever was told of a hold, and whoever sees the published case of a filing.
  if ([HOLD_ID, FILING_ID].some((kind) => is(kind, thing))) return false;
  const made = madeForAll(state, thing);
  // Its project is known, and it is in no scope of the whole team: so it is in the project's own.
  if (made === null) return true;
  const { releases, restrictions } = made;
  const limited = wholeRestriction(state.given.record, thing as Id<string>);
  return (
    releases.length === 0 &&
    restrictions.length === 0 &&
    limited !== null &&
    limited.length > 0 &&
    limited.every((one) => one === project)
  );
}

/** Whose alone something is, and the ids by which they may have said whether it bears on a dispute. `isNamed` is that
 *  one of these surely stands in the act by which they remove it; `project`, the one of these that holds much else. */
type Own = {
  readonly member: Actor;
  readonly things: readonly string[];
  readonly isNamed: boolean;
  readonly project: string | null;
};
/** Whose alone things are by the place where they were made: a matter that was its creator's alone ever since. */
// canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
function ownByPlace(state: State, things: readonly string[], places: readonly Place[]): Own | null {
  const [project, ...more] = new Set(places.flatMap(({ projects }) => [...projects]));
  if (project === undefined || more.length > 0) return null;
  const member = state.given.aloneIn(project as Id<string>, things as readonly Id<string>[]);
  const isOwn =
    member !== null && things.every((thing, n) => isMadeIn(state, thing, places[n] as Place, project as Id<string>));
  return isOwn ? { member, things: [...things, project], isNamed: false, project } : null;
}

/** For how long what a member said is heard; and for how long where it names nothing of the thing, when it is of the act
 *  that is sent again right after it, and no longer of the next. */
const HEARD = 10 * 60_000;
const HEARD_UNNAMED = 60_000;
/** What becomes of a member's own thing, by what they were told and what they said of it. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
function heard(state: State, { member, things, isNamed, project }: Own, isScheduled: boolean): LockJudged {
  const told = toldOf(state, member);
  if (told.length === 0) return "free";
  // Of one whose sentence is gone they can't be asked.
  if (told.some(({ dispute }) => dispute === null)) return "locked";
  const now = state.given.clock.now();
  const within = (most: number) => (one: Row) => now - Date.parse(String(one.at)) <= most;
  const said = state
    .rows(sql`SELECT thing, hold, bears, at FROM ${BEARS} WHERE member = ${member}`)
    .filter(within(HEARD))
    .filter(({ hold }) => told.some((one) => one.hold === hold));
  // A project holds much else, so what was answered of it is of the act sent again right after, and of no later one.
  const isSoon = within(HEARD_UNNAMED);
  const ofIt = said.filter(
    (one) => things.includes(String(one.thing)) && (String(one.thing) !== project || isSoon(one)),
  );
  if (ofIt.some(({ bears }) => Number(bears) === 1)) return "locked";
  const isWhole = (some: typeof said) => told.every((one) => some.some(({ hold }) => hold === one.hold));
  if (isWhole(ofIt)) return "free";
  // Nobody is there to be asked; or they were, and what they answered can't be told to be of this.
  if (!isNamed && (isScheduled || isWhole(said.filter(within(HEARD_UNNAMED))))) return "locked";
  return "unknown";
}

/** Judges one asking, at once. */
export function judged(state: State, { over, about, own, ground }: LockAsked): LockJudged {
  const holds = holdsHeld(state, { standing: true });
  if (holds.length === 0) return "no_hold";
  const things = [...(over.form === "bundle" ? [over.bundle] : []), ...about];
  const places = things.map((thing) => placeIn(state, thing));
  const isCovered = things.some((thing, n) => {
    const place = places[n] as Place;
    return tiedTo(state, holds, place).some(({ hold }) => isOpenTo(state, thing, place, hold));
  });
  if (isCovered) return "covered";
  const whose =
    own === null ? ownByPlace(state, things, places) : { ...own, things: [own.thing], isNamed: true, project: null };
  return whose === null ? "locked" : heard(state, whose, ground === null);
}

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export const lockJudge: typeof C.lockJudge = (handle) => {
  const state = State.of(handle);
  // One that fails is taken as unknown by the store.
  return async (asked) => judged(state, asked);
};

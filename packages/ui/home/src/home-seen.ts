// What the home reads and remembers, and how what waits is told apart there.

import {
  type Address,
  type Ask,
  each,
  look,
  type Reading,
  refreshed,
  type Screen,
  type ScreenView,
} from "@civicsmith/ui-shell";
import { type ActsMemory, type ActsReads, asksForActs, leadsTo } from "./acting.ts";
import { type Item, isTold, waits } from "./item.ts";
import { type Answer, OPS } from "./ops.ts";

type Own = Answer<"ownProjects">;
type OfOwn<T> = { readonly given: Own; readonly each: readonly Reading<T>[] };
export type Reads = ActsReads & {
  readonly feed: Answer<"readFeed">;
  readonly identity: Answer<"identitySettings">;
  readonly description: Answer<"teamDescription">;
  /** The member's own projects, with how far each one listed has come. */
  readonly own: OfOwn<Answer<"readProject">>;
  readonly takingPart: OfOwn<Answer<"participants">>;
  /** The projects they are not in that every member may find. */
  readonly listed: Answer<"directory">;
  /** The documents the member may see: how many there are, and how many nobody has looked at. */
  readonly documents: Answer<"browse">;
  /** The captures the member brought in that nobody has vouched for, asked for whoever may vouch. */
  readonly held?: Answer<"heldCaptures">;
  readonly cases: Answer<"listCases">;
  readonly actions: Answer<"actionsAtAGlance">;
  /** Whose the team's AI is, by which its administrators are named to a member; and how much of it is used, told to
   *  administrators alone. */
  readonly ai: Answer<"ownersAi">;
  /** Asked for an administrator alone, as the program answers nobody else. */
  readonly roster?: Answer<"roster">;
  readonly invitations?: Answer<"invitations">;
  readonly level?: Answer<"securityPeriod">;
  readonly parts?: Answer<"instanceReport">;
};
export type Memory = ActsMemory & {
  /** What the member said happened, `null` while they said nothing. */
  readonly happened: Happened | null;
  /** Which of the team's foci they chose to begin from instead, in the team's own words. */
  readonly focused: string | null;
};
/** What a first message may be about. */
export type Happened = "problem" | "person" | "payment" | "read" | "tip";
export type HomeView = ScreenView<Reads, Memory>;

/** The most of the member's own projects, and of those they may ask to join, that the home lists. */
export const [OWN_MOST, LISTED_MOST] = [8, 5];

/** The most items the feed answers at once, so that what is counted of them is nearly always all there is. */
const ITEMS = 200;
/** The most captures looked through for photos. */
const HELD = 200;
const HOUR = 3_600_000;
const at = (instant: number): string => new Date(instant).toISOString();

export const isIn = ({ position }: Own[number]): boolean => position === "joined" || position === "owner";
/** The projects the member works in, of those that are not closed. */
export const working = (own: Own): Own => own.filter((one) => isIn(one) && one.active !== false);
/** The projects the member was invited to and has not joined. */
export const invitedTo = (own: Own): Own =>
  own.filter(({ position, active }) => position === "invited" && active !== false);
export const listedOwn = (own: Own): Own => working(own).slice(0, OWN_MOST);

export const asks = (
  _: Address,
  memory: Memory,
  me: HomeView["me"],
  _beside: string | null,
  now: () => number,
): { readonly [K in keyof Reads]?: Ask<Reads[K]> } => {
  // The last day, to the end of this hour: so it is asked again once an hour, and not at each drawing.
  const to = (Math.floor(now() / HOUR) + 1) * HOUR;
  const own = look(OPS.ownProjects, {});
  return {
    feed: refreshed(look(OPS.readFeed, { order: "due", class: null, after: null, limit: ITEMS })),
    identity: look(OPS.identitySettings, {}),
    description: look(OPS.teamDescription, {}),
    own: each(own, (all) => listedOwn(all).map(({ project }) => look(OPS.readProject, { project }))),
    takingPart: each(own, (all) => listedOwn(all).map(({ project }) => look(OPS.participants, { project }))),
    listed: look(OPS.directory, { after: null, limit: LISTED_MOST }),
    documents: look(OPS.browse, {
      kinds: ["document"],
      within: { in: "whole", from: null },
      only: null,
      order: null,
      after: null,
      limit: 1,
    }),
    ...(me?.capabilities.includes("contribute") === true && {
      held: look(OPS.heldCaptures, { of: { member: me.member }, which: "held", after: null, limit: HELD }),
    }),
    cases: look(OPS.listCases, { project: null, after: null, limit: 1 }),
    actions: look(OPS.actionsAtAGlance, { project: null }),
    ai: look(OPS.ownersAi, { of: { kind: "team" } }),
    ...(me?.administrator === true && {
      roster: look(OPS.roster, {}),
      invitations: look(OPS.invitations, {}),
      level: look(OPS.securityPeriod, { from: at(to - 24 * HOUR), to: at(to) }),
      parts: look(OPS.instanceReport, {}),
    }),
    ...asksForActs(memory, now),
  };
};
export type HomeScreen = Screen<Reads, Memory>;

// ---- what waits, told apart ----

/** Whether something waits for this member: a to-do of theirs, alone or among others; or what was noticed and told to them
 *  by name, and leads to an act, such as a passage they cited that now reads otherwise. */
export const isYours = (item: Item, me: HomeView["me"]): boolean =>
  item.class === "to_do"
    ? item.whose !== "nobody_yet"
    : item.class === "noticed" && isTold(item, me) && leadsTo(item).length > 0;

export type Waiting = {
  /** What waits for this member. */
  readonly you: readonly Item[];
  /** What nobody has taken or judged, and what waits for somebody, on the team or outside it, though a member be told of
   *  it by name. */
  readonly team: readonly Item[];
  /** What else came that the member has not yet marked as seen. */
  readonly news: readonly Item[];
};
/** The item that tells of an invitation, which the home draws from the projects (`invitedTo`). */
const INVITED = "project_invited";
/** The items of the feed as the home lists them, each in one place alone, less what the member put off and each invitation
 *  that is drawn from the projects. One to a closed project, or while the projects aren't read, is told by its item. */
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
export function waiting({ items }: Answer<"readFeed">, { me, readings: { own } }: HomeView): Waiting {
  const drawn = own.is === "read" ? invitedTo(own.value.given).map(({ project }) => String(project)) : [];
  const isMine = (item: Item) => isYours(item, me);
  const shown = items.filter(
    ({ kind, subject, snoozed }) => snoozed === null && !(kind === INVITED && drawn.includes(subject.id)),
  );
  const isTeams = (item: Item) => !isMine(item) && (waits(item) || (!isTold(item, me) && item.class !== "status"));
  return {
    you: shown.filter(isMine),
    team: shown.filter(isTeams),
    news: shown.filter((item) => item.new && !isMine(item) && !isTeams(item)),
  };
}
/** Whether the feed gave everything it holds, so that what is counted of it is all there is. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
export const isWhole = ({ next, classes }: Answer<"readFeed">): boolean =>
  next === null && Object.values(classes).every((how) => how === "read");

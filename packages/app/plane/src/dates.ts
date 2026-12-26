// What the packages beneath are given of `slice/action-dates`, once it and they have started; and what members did on
// actions and their dates, as whoever counts the weeks of work reads it.
import { type ActionPosition, type Actions, actionsChangedAfter } from "@civicsmith/slice-action";
import {
  type ActionDates,
  actionDeadlines,
  actionReader,
  type DatesPosition,
  datesChangedAfter,
  markableActions,
  openRequestsFor,
  outwardActs,
} from "@civicsmith/slice-action-dates";
import { type Checking, registerOutwardActs } from "@civicsmith/slice-case-checks";
import { type CaseSigning, registerOpenRequests } from "@civicsmith/slice-case-signing";
import type { RowsWorked } from "@civicsmith/slice-network";
import { registerActionReader, type Steps } from "@civicsmith/slice-steps";
import { registerMarkable, type Watches } from "@civicsmith/slice-watches";
import { type Calendar, registerLiveDeadlines } from "@civicsmith/substrate-calendar";

export type DatesGiven = {
  readonly steps: Steps;
  readonly calendar: Calendar;
  readonly checks: Checking;
  readonly watches: Watches;
  readonly signing: CaseSigning;
};
/** Each reader with the slot it fills, as registrations the root makes one after another. What rests on a document is
 *  registered with every other package's, by `RESTING`. */
export const datesReaders = (dates: ActionDates, { steps, calendar, checks, watches, signing }: DatesGiven) =>
  [
    // canon:xenz0n — One date gives one reminder
    () => registerActionReader(steps, actionReader(dates)),
    // canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
    () => registerLiveDeadlines(calendar, "action_clocks", actionDeadlines(dates)),
    // canon:mdzrps — A published case's record of actions holds the team's outward acts only
    () => registerOutwardActs(checks, outwardActs(dates)),
    // canon:yjtmcf — Watch mark
    () => registerMarkable(watches, "action", markableActions(dates)),
    // canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
    () => registerOpenRequests(signing, (ctx, findings) => openRequestsFor(dates, ctx, findings)),
  ] as const;

/** What members did on actions, their letters among it: each entry of that feed is a member's own act. A line outlives
 *  the action, so it is named by its place in the feed and says nothing of which action it was. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const actionsWorked =
  (actions: Actions): RowsWorked =>
  (after, limit) =>
    actionsChangedAfter(actions, after as ActionPosition | null, limit).changes.map(({ at, position, project }) => ({
      position,
      row: `action/${position}`,
      project,
      at,
      byMember: true,
    }));

/** What was done to the dates of actions, named as what is done on the actions is. That one passed is nobody's act. */
// canon:mdtadz — The activity level is one of five worded steps, computed from members' real work in the last 13 weeks
export const datesWorked =
  (dates: ActionDates): RowsWorked =>
  (after, limit) =>
    datesChangedAfter(dates, after as DatesPosition | null, limit).changes.map(
      ({ at, byMember, position, project }) => ({ position, row: `date/${position}`, project, at, byMember }),
    );

// What the packages beneath are given of `slice/action-dates`, once it and they have started.
import {
  type ActionDates,
  actionDeadlines,
  actionReader,
  markableActions,
  outwardActs,
} from "@civicsmith/slice-action-dates";
import { type Checking, registerOutwardActs } from "@civicsmith/slice-case-checks";
import { registerActionReader, type Steps } from "@civicsmith/slice-steps";
import { registerMarkable, type Watches } from "@civicsmith/slice-watches";
import { type Calendar, registerLiveDeadlines } from "@civicsmith/substrate-calendar";

export type DatesGiven = {
  readonly steps: Steps;
  readonly calendar: Calendar;
  readonly checks: Checking;
  readonly watches: Watches;
};
/** Each reader with the slot it fills, as registrations the root makes one after another. What rests on a document is
 *  registered with every other package's, by `RESTING`, and what a case's signer is shown once `slice/case-signing`
 *  has its slot. */
export const datesReaders = (dates: ActionDates, { steps, calendar, checks, watches }: DatesGiven) =>
  [
    // canon:xenz0n — One date gives one reminder
    () => registerActionReader(steps, actionReader(dates)),
    // canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
    () => registerLiveDeadlines(calendar, "action_clocks", actionDeadlines(dates)),
    // canon:mdzrps — A published case's record of actions holds the team's outward acts only
    () => registerOutwardActs(checks, outwardActs(dates)),
    // canon:yjtmcf — Watch mark
    () => registerMarkable(watches, "action", markableActions(dates)),
  ] as const;

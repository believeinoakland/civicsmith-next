// What the packages beneath are given of `slice/escalation`, once it and they have started.
import { type ActionDates, registerOutwardActSource } from "@civicsmith/slice-action-dates";
import { type Escalations, escalationActs, escalationTimeline } from "@civicsmith/slice-escalation";
import { registerTimelineSource, type Time } from "@civicsmith/substrate-time";

export type EscalatingGiven = { readonly dates: ActionDates; readonly time: Time };
/** Each reader with the slot it fills, as registrations the root makes one after another. What was removed under a hold
 *  is among every package's (`holdFeeds`). */
export const escalationReaders = (escalations: Escalations, { dates, time }: EscalatingGiven) =>
  [
    // canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
    () => registerOutwardActSource(dates, "escalation", escalationActs(escalations)),
    // canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
    () => registerTimelineSource(time, "escalations", escalationTimeline(escalations)),
  ] as const;

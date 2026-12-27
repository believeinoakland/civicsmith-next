// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as feed from "@civicsmith/ui-feed";
import { type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<
  typeof feed,
  | "endMute"
  | "endSnooze"
  | "lookedAtCase"
  | "muteItem"
  | "muteKinds"
  | "openItems"
  | "readFeed"
  | "recentlyResolved"
  | "snoozeCase"
  | "whatIAnswered"
  | "whatIQuieted"
>;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  endMute: opRef("end_mute"),
  endSnooze: opRef("end_snooze"),
  lookedAtCase: opRef("looked_at_case"),
  muteItem: opRef("mute_item"),
  muteKinds: opRef("mute_kinds"),
  openItems: opRef("open_items"),
  readFeed: opRef("read_feed"),
  recentlyResolved: opRef("recently_resolved"),
  snoozeCase: opRef("snooze_case"),
  whatIAnswered: opRef("what_i_answered"),
  whatIQuieted: opRef("what_i_quieted"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;

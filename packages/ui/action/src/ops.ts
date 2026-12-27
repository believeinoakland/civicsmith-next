// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as action from "@civicsmith/slice-action";
import type * as dates from "@civicsmith/slice-action-dates";
import type * as determinationsOf from "@civicsmith/slice-determinations";
import type * as find from "@civicsmith/slice-find";
import type * as stancesOf from "@civicsmith/slice-project-stances";
import type * as successes from "@civicsmith/slice-success-records";
import type * as entities from "@civicsmith/substrate-entities";
import type * as organisations from "@civicsmith/substrate-organisations";
import type * as feed from "@civicsmith/ui-feed";
import { type Arguments, type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof authority, "ownProjects"> &
  Pick<typeof instance, "courtNotice" | "toldOfCourt"> &
  Pick<typeof action, "actionKinds" | "changeWithReason" | "createAction" | "suggestOffices"> &
  Pick<
    typeof dates,
    | "actions"
    | "actionsAtAGlance"
    | "beforeStarting"
    | "clocks"
    | "clocksProposed"
    | "readAction"
    | "remindMe"
    | "stateClock"
  > &
  Pick<typeof determinationsOf, "determinations"> &
  Pick<typeof find, "search"> &
  Pick<typeof stancesOf, "whereEvidenceStands"> &
  Pick<typeof successes, "successRecords"> &
  Pick<typeof entities, "createEntity" | "labelsOf" | "subjectsNamed"> &
  Pick<typeof organisations, "holderAt" | "officesAsHeld"> &
  Pick<typeof feed, "readFeed">;

/** Every op these screens name, each under the name its owner exports it by. */
export const OPS: { readonly [K in keyof Owned]: RefOf<Owned[K]> } = {
  actionKinds: opRef("action_kinds"),
  actions: opRef("actions"),
  actionsAtAGlance: opRef("actions_at_a_glance"),
  beforeStarting: opRef("before_starting"),
  changeWithReason: opRef("change_with_reason"),
  clocks: opRef("clocks"),
  clocksProposed: opRef("clocks_proposed"),
  courtNotice: opRef("court_notice"),
  createAction: opRef("create_action"),
  createEntity: opRef("create_entity"),
  determinations: opRef("determinations"),
  holderAt: opRef("holder_at"),
  labelsOf: opRef("labels_of"),
  officesAsHeld: opRef("offices_as_held"),
  ownProjects: opRef("own_projects"),
  readAction: opRef("read_action"),
  readFeed: opRef("read_feed"),
  remindMe: opRef("remind_me"),
  search: opRef("search"),
  stateClock: opRef("state_clock"),
  subjectsNamed: opRef("subjects_named"),
  successRecords: opRef("success_records"),
  suggestOffices: opRef("suggest_offices"),
  toldOfCourt: opRef("told_of_court"),
  whereEvidenceStands: opRef("where_evidence_stands"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
/** What the act of a name takes, as a screen gives it. */
export type Taken<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;

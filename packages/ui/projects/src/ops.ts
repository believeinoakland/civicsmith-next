// The ops these screens ask and press, each named once, with its types from its owner's contract.

import type * as review from "@civicsmith/intake-review";
import type * as authority from "@civicsmith/kernel-authority";
import type * as instance from "@civicsmith/kernel-instance";
import type * as projects from "@civicsmith/slice-projects";
import type * as ties from "@civicsmith/substrate-ties";
import { type OpRef, opRef, type RefOf } from "@civicsmith/ui-shell";

type Owned = Pick<typeof review, "heldDocument"> &
  Pick<
    typeof authority,
    | "answerRequest"
    | "createProject"
    | "directory"
    | "joinProject"
    | "joinRequests"
    | "ownProjects"
    | "participants"
    | "requestToJoin"
    | "withdrawRequest"
  > &
  Pick<typeof instance, "courtNotice" | "toldOfCourt"> &
  Pick<typeof projects, "readProject"> &
  Pick<
    typeof ties,
    "acceptThemeProposal" | "declareTheme" | "placeInTheme" | "readTheme" | "themes" | "withdrawFromTheme"
  >;

/** Every op of these screens, by the name its contract exports it under. */
export const OPS: { readonly [Name in keyof Owned]: RefOf<Owned[Name]> } = {
  acceptThemeProposal: opRef("accept_theme_proposal"),
  answerRequest: opRef("answer_request"),
  courtNotice: opRef("court_notice"),
  createProject: opRef("create_project"),
  declareTheme: opRef("declare_theme"),
  directory: opRef("directory"),
  heldDocument: opRef("held_document"),
  joinProject: opRef("join_project"),
  joinRequests: opRef("join_requests"),
  ownProjects: opRef("own_projects"),
  participants: opRef("participants"),
  placeInTheme: opRef("place_in_theme"),
  readProject: opRef("read_project"),
  readTheme: opRef("read_theme"),
  requestToJoin: opRef("request_to_join"),
  themes: opRef("themes"),
  toldOfCourt: opRef("told_of_court"),
  withdrawFromTheme: opRef("withdraw_from_theme"),
  withdrawRequest: opRef("withdraw_request"),
};

/** What the op of a name answers; of an act, what it wrote. */
export type Answer<Name extends keyof typeof OPS> =
  (typeof OPS)[Name] extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;

// The words of `kernel/instance`'s codes.

import type * as Instance from "@civicsmith/kernel-instance";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Instance.StatedFiscalYear, "namedBy">
  | Instance.TeamKind
  | Instance.SeenByMembers
  | Instance.SeenByPublic
  | At<Instance.Part, "part">
  | Instance.BindingHealthy
  | Instance.BindingUnhealthy
  | Instance.BindingUnknown
>;

export const instance = vocabulary<Met>()({
  start: "the year it begins in",
  end: "the year it ends in",
  professional: "Professional",
  issue_specific: "For one issue",
  community: "Neighborhood or community",
  catch_all: "For anything public",
  members: "Your team's members",
  public: "Everyone",
  main: "The main program",
  store: "The record",
  captured_files: "Captured files",
  published_files: "Published files",
  fleet_member: "A helper program",
  interface: "The pages you see",
  front_page: "The public front page",
  healthy: "Working",
  unhealthy: "Not working",
  unknown: "Can't be told",
});

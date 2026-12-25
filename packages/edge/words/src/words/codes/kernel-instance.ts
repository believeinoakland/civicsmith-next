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
  | Instance.TurnToKind
  | At<Instance.TurnToContact, "how">
  | At<Instance.OpenSpan, "day">
  | At<Instance.RuleAppliesTo, "what">
  | At<Instance.RuleDifference, "fact">
  | At<Instance.DeadlineRule, "binds">
  | At<Instance.DeadlineRule, "time.units">
  | At<Instance.DeadlineRule, "time.count">
  | At<Instance.DeadlineRule, "direction">
  | At<Instance.DeadlineRule, "countedFrom.start">
  | At<Instance.ProceedingKind, "forum">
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
  legalaid: "Legal help you can afford",
  selfhelp: "The courts' own self-help",
  service: "A service line",
  agency: "A public agency",
  representative: "An elected representative",
  tipline: "A line for tips",
  web: "On the web",
  email: "By e-mail",
  phone: "By phone",
  mail: "By mail",
  address: "In person",
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
  claim: "A claim at law",
  action_kind: "A kind of action",
  label: "What the rule is called",
  time: "How much time it gives",
  direction: "Whether the time runs forward or back",
  counted_from: "What it is counted from",
  weekdays: "The weekdays it is for",
  change: "How the rule changes from a later day",
  binds: "Whom it binds",
  else: "Something else about how the rule works",
  body: "The public body",
  group: "Your team",
  days: "days",
  hours: "hours",
  business_hours: "business hours",
  months: "months",
  years: "years",
  calendar: "every day counts",
  business: "only business days count",
  forward: "after",
  backward: "before",
  received: "it is received",
  filed: "it is filed",
  act: "the act or the meeting",
  known: "it becomes known",
  entered: "it is entered",
  served: "it is served",
  hearing: "the hearing",
  third_party: "another office acts",
  court: "A court",
  commission: "A commission",
  grand_jury: "A grand jury",
  auditor: "An auditor",
  other: "Another kind of forum",
});

// The words of `slice/basis`'s codes.

import type * as Basis from "@civicsmith/slice-basis";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Basis.GradingVersion
  | At<Basis.FrozenStrength, "capture.state">
  | Basis.Axis
  | Basis.CreditLevel
  | At<Basis.LegTarget, "kind">
  | Basis.LegRole
  | Basis.NeverALeg
  | At<Basis.LegFacts, "inherits.from">
  | Basis.LegKind
  | Basis.BoundKind
  | At<Basis.AppliedStatement, "effect.did">
  | At<Basis.Independence, "state">
  | At<Basis.Author, "by">
  | Basis.InertWhy
  | Basis.UndeterminedWhy
  | At<Basis.VersionDifference, "fields">
  | At<Basis.AgainstBar, "stands">
  | At<Basis.AgainstBar, "on">
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-grading/1": "format",
} as const satisfies Unworded<Met>;

export const basis = vocabulary<Met, typeof UNMET>()({
  graded: "Graded",
  unrated: "Unrated",
  undetermined: "Undetermined",
  capture: "Capture",
  connection: "Connection",
  testimony: "Testimony",
  team: "As the team",
  project: "As the project",
  cover: "By their cover name",
  name: "By their name",
  content: "A passage or a picture",
  inquiry: "A finding",
  published_case: "A published case",
  imported_finding: "Another team's finding",
  standard: "A standard",
  calculation: "A calculation",
  occurrence: "A duty that fell due",
  derived_connection: "A connection",
  action: "An action",
  hypothesis: "A hypothesis",
  lead: "A lead",
  theme: "A theme",
  opinion: "An opinion",
  supports: "Supports",
  cuts_against: "Cuts against",
  finding: "from the finding it rests on",
  edition: "from the published edition it rests on",
  unread: "because it could not be read",
  document_capture: "how its document was captured",
  text_derivation: "how its text was read",
  attested_text: "its text, which a member vouched for",
  edge: "the connection itself",
  stated: "what a member stated",
  input: "the weakest figure it uses",
  held_text: "the text of the rule",
  trigger: "what sets the duty running",
  assertion: "who says so",
  weaker_end: "the weaker of its two ends",
  lowered: "Lowered by a bias statement",
  excluded: "Left out by a bias statement",
  inference_refused: "The conclusion is not drawn, because of a bias statement",
  not_asked: "Nobody has looked at whether they come from one place.",
  independent: "They come from different places.",
  shared: "They come from the same place.",
  member: "A member",
  machine: "Machine work",
  no_grade: "It has no grade.",
  not_established: "It has not been established.",
  hunch: "It is a hunch.",
  beneath_unrated: "It rests on something unrated.",
  uncorroborated: "It is one person's word, and nothing else supports it.",
  set_aside: "A bias statement sets it aside.",
  depth_reached: "because it rests on too many steps to follow them all",
  inherited: "because what it rests on is undetermined",
  bound_unknown: "because what limits its grade can't be told",
  claim: "What it says",
  description: "Its description",
  grounds: "Its sets of reasons",
  meets: "Meets the project's bar",
  short: "Falls short of the project's bar",
  no_bar: "The project has set no bar.",
});

export const basisOriginKind = vocabulary<Codes<Basis.OriginKind>>()({
  capture: "the same capture",
  document: "the same document",
  table: "the same table",
  address: "the same address",
  person: "the same person",
  issuer: "the same issuer",
  calculation: "the same calculation",
  standard: "the same standard",
  obligation: "the same duty",
  event: "the same event",
});

/** The parts of a finding against an office, as a refusal names one at fault. */
export const basisOfficeAnswerPart = vocabulary<Codes<Basis.OfficeAnswerPart>>()({
  office: "The office",
  duty: "What the office had to do",
  did: "What the office did",
  cause: "Cause",
  effect: "Effect",
  action: "Action recommended",
});

export const basisOfficeKept = vocabulary<Codes<Extract<Basis.OfficeKept, string>>>()({
  not_asked: "Nobody was asked whether this is a finding against an office.",
});

export const basisLoweredBy = vocabulary<Codes<Basis.LoweredBy>>()({
  account: "because it is a member's own account",
  source_withheld: "because its source is not named",
  bias_statement: "because of a bias statement",
});

export const basisWithheldAs = vocabulary<Codes<Basis.WithheldAs>>()({
  document: "A document from a source who is not named",
  account: "A person's own account, from a source who is not named",
  shown_genuine: "A document shown to be genuine, from a source who is not named",
});

export const basisUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;

// The kinds of connection there are, as members speak of them, and how one step of each kind is said and drawn.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { Treatment } from "@civicsmith/substrate-judgments";
import type { LineKind } from "@civicsmith/substrate-organisations";
import type { Role } from "@civicsmith/substrate-time";
import type { Connection, Phrase } from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";

type Answered = Answer<"explore">;
type Chain = Answered["paths"][number];
export type Hop = Chain["hops"][number];
export type StepStated = Answer<"stepSources">["steps"][number];
/** A step of a chain as it is drawn: as it was walked; or a declared one joined to the sources attached to it (`states`,
 *  with the step as it was declared). `untold` says why it isn't known whether a declared step has a source, and `alone`
 *  that a source is of a relation that no longer stands. */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
export type Step = Hop & {
  readonly states?: { readonly walked: Hop; readonly told: StepStated };
  readonly untold?: "waiting" | "unread";
  readonly alone?: true;
};
export type Path = Omit<Chain, "hops"> & { readonly hops: readonly Step[] };
export type Walked = Omit<Answered, "paths"> & { readonly paths: readonly Path[] };

/** The kinds a member chooses among. */
// canon:6g85g5 — The member chooses which kinds of connection to follow
export const GROUPS = [
  "positions",
  "ties",
  "took-part",
  "money",
  "events",
  "laws",
  "owes",
  "mentioned",
  "same",
  "overlaps",
] as const;
export type Group = (typeof GROUPS)[number];
export const groupNamed = (group: Group): Phrase => `screen.explore.kind-${group}`;

const CAPACITIES = [
  "employee",
  "elected",
  "appointed",
  "acting",
  "interim",
  "ex_officio",
  "board_member",
  "officer_or_director",
  "partner",
  "military_service",
  "volunteer",
  "contractor",
  "other",
];
/** Whether each line between two is of positions, a tie, or money. */
const LINES: Readonly<Record<Exclude<LineKind, "holds">, "positions" | "ties" | "money">> = {
  part_of: "positions",
  post_in: "positions",
  reports_to: "positions",
  oversees: "positions",
  appoints: "positions",
  seat_on: "positions",
  responsible_for: "positions",
  custodian_of: "positions",
  successor_of: "positions",
  belongs_to: "positions",
  educated_at: "positions",
  credentialed_by: "positions",
  acts_for: "ties",
  owns_interest_in: "ties",
  related_to: "ties",
  associate_of: "ties",
  party_to: "ties",
  appeal_of: "ties",
  consolidated_with: "ties",
  remanded_to: "ties",
  arises_from: "ties",
  funds: "money",
  contracts_with: "money",
};
const lines = (of: "positions" | "ties" | "money"): readonly string[] =>
  Object.entries(LINES).flatMap(([kind, group]) => (group === of ? [`line_${kind}`] : []));
const ROLES: Readonly<Record<Role, true>> = {
  actor: true,
  organizer: true,
  mover: true,
  seconder: true,
  voted: true,
  present: true,
  speaker: true,
  sender: true,
  recipient: true,
  copied: true,
  signatory: true,
  decider: true,
  author: true,
  implementer: true,
  party: true,
  subject: true,
};
const TREATMENTS: Readonly<Record<Treatment, true>> = {
  reversed: true,
  vacated: true,
  depublished: true,
  overruled: true,
  affirmed: true,
  rehearing_granted: true,
  modified: true,
  stayed: true,
  annulled: true,
  set_aside: true,
};
const named = (prefix: string, ...kinds: readonly string[]): readonly string[] => kinds.map((kind) => prefix + kind);

/** The kinds of each, by the names their owners registered them under. A source attached to a declared step is no kind of
 *  tie: each step's own are asked for beside the walk, whatever kinds are followed. */
const KINDS: Readonly<Record<Group, readonly string[]>> = {
  positions: [...lines("positions"), ...named("line_holds_", ...CAPACITIES), "member_of"],
  ties: [...lines("ties"), "proxy_for", "asserted_referential", "asserted_temporal", "shared_identifier"],
  "took-part": named("event_", ...Object.keys(ROLES)),
  money: [...lines("money"), "money_flow", "subcontract_of"],
  events: [
    "event_concerns",
    ...named("event_", "authorizes", "answers", "amends", "reverses", "stated_cause", "precedes", "within"),
    "placed_in_stage",
  ],
  laws: [
    ...named("law_", "amends", "repeals", "renumbers", "recodifies", "refers_to", "defines", "excepts"),
    ...named("law_", "implements", "incorporates"),
    ...named("court_", "interprets", "applies", "holds_invalid", "requires"),
    ...named("court_", ...Object.keys(TREATMENTS)),
  ],
  owes: ["owes", "owed_to", "holds_power", "met_by", "used_in"],
  mentioned: ["mentioned_together", "source_link", "file_member", "theme_member"],
  same: named("identity_", "same_as", "not_same_as", "unsure"),
  overlaps: ["overlaps"],
};
/** The kinds asked for, `null` for every one where the member chose none. */
export const kindsOf = (groups: readonly string[]): readonly string[] | null =>
  groups.length === 0 ? null : GROUPS.filter((group) => groups.includes(group)).flatMap((group) => KINDS[group]);
/** Which of them a kind is of. */
export const groupOf = (kind: string): Group | null => GROUPS.find((group) => KINDS[group].includes(kind)) ?? null;

/** Whether a step is a figure of money, by whose id it goes. */
export const isSum = ({ kind }: Pick<Hop, "kind">): boolean => kind === "money_flow";

const OWN: Readonly<Record<string, Phrase>> = {
  money_flow: "screen.explore.step-paid",
  subcontract_of: "screen.explore.step-subcontract",
  placed_in_stage: "screen.explore.step-stage",
  event_concerns: "screen.explore.step-concerns",
  owes: "screen.explore.step-owes",
  owed_to: "screen.explore.step-owed-to",
  holds_power: "screen.explore.step-power",
  met_by: "screen.explore.step-met-by",
  used_in: "screen.explore.step-used-in",
};
/** What a step says, by its kind: in its owner's words, or in this screen's where the owner has none. */
export function stepWord({ kind, owner }: Pick<Hop, "kind" | "owner">): Phrase {
  const own = OWN[kind];
  if (own !== undefined) return own;
  if (kind.startsWith("line_holds_")) return codeWord("organisations", "holds");
  const role = kind.startsWith("event_") ? kind.slice(6) : "";
  if (Object.hasOwn(ROLES, role)) return codeWord("time.role", role as Role);
  const treatment = kind.startsWith("court_") ? kind.slice(6) : "";
  if (Object.hasOwn(TREATMENTS, treatment)) return codeWord("judgments.treatment", treatment as Treatment);
  return (
    foreignCodeWord(owner as never, kind) ??
    foreignCodeWord(owner as never, kind.replace(/^(line|identity|event|law|court)_/, "")) ??
    "screen.explore.step-other"
  );
}

/** How a graph draws a step. */
export function drawnAs({ kind, presented, untold }: Pick<Step, "kind" | "presented" | "untold">): Connection["kind"] {
  if (untold !== undefined) return "other";
  if (presented.presented !== "graded") return "lead";
  if (kind === "step_source") return "source";
  switch (groupOf(kind)) {
    case "money":
      return "money";
    case "took-part":
    case "events":
      return "part";
    case "mentioned":
      return "mention";
    case "same":
      return "same";
    default:
      return "position";
  }
}

// An action as its row holds it. Its texts are named there by the act that wrote each, and stand in `WORDS` alone.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { RiskTier } from "@civicsmith/slice-case-document";
import type { StepId } from "@civicsmith/slice-steps";
import type { EntityId } from "@civicsmith/substrate-entities";
import type {
  ActionActId,
  ActionId,
  ActionKind,
  ActionShown,
  Addressee,
  EntryId,
  Resolution,
  ActionState as Stands,
} from "../contract.ts";
import type { ActionState } from "./state.ts";
import { ACTION } from "./tables.ts";
import { bit, json, textOrNull } from "./values.ts";

/** A text a member wrote: the act that wrote it, and which of the act's texts it is. */
export type Ref = readonly [act: ActionActId, part: string];

/** Whom an action speaks to, but for the entity, which the row holds apart. */
export type To =
  | { readonly is: "office" }
  | { readonly is: "press"; readonly role: Ref; readonly name: Ref | null }
  | { readonly is: "organization" | "civic_team"; readonly role: Ref }
  | { readonly is: "audience"; readonly described: Ref }
  | { readonly is: "undetermined"; readonly why: Ref };

/** The ground on which a breach is claimed with no determination of one. */
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
export type Override = {
  readonly ground:
    | { readonly ground: "legal_deadline"; readonly cites: Ref; readonly day: string }
    | { readonly ground: "irreversible_act"; readonly what: Ref; readonly when: Ref };
  readonly reason: Ref;
  readonly by: Actor;
  readonly at: Instant;
};

export type Said = {
  readonly name: Ref;
  readonly asks: Ref | null;
  readonly to: To;
  readonly copied: readonly EntityId[];
  readonly partners: readonly { readonly role: Ref; readonly of: EntityId }[];
  readonly press: ActionShown["press"];
  readonly stake: Ref | null;
  readonly outcome: Ref | null;
  readonly override: Override | null;
  readonly followsEntry: EntryId | null;
  readonly from: { readonly plan: Id<string>; readonly option: string } | null;
};

export type Action = {
  readonly n: number;
  readonly id: ActionId;
  readonly project: Id<string> | null;
  readonly kind: ActionKind;
  /** The office, outlet or organization it speaks to. */
  readonly entity: EntityId | null;
  readonly state: Stands;
  readonly resolution: Resolution | null;
  readonly claims: boolean;
  readonly confidential: boolean;
  readonly replyOwed: boolean | null;
  readonly tier: RiskTier;
  readonly contact: Actor | null;
  readonly follows: ActionId | null;
  readonly step: StepId | null;
  readonly by: Actor;
  readonly at: Instant;
  readonly rev: number;
  readonly version: string;
  readonly said: Said;
};

export const actionRead = (row: Row): Action => ({
  n: Number(row.n),
  id: String(row.action) as ActionId,
  project: textOrNull<Id<string>>(row.project),
  kind: String(row.kind) as ActionKind,
  entity: textOrNull<EntityId>(row.to_entity),
  state: String(row.state) as Stands,
  resolution: textOrNull<Resolution>(row.resolution),
  claims: bit(row.claims),
  confidential: bit(row.confidential),
  replyOwed: row.reply_owed === null ? null : bit(row.reply_owed),
  tier: String(row.tier) as RiskTier,
  contact: textOrNull<Actor>(row.contact),
  follows: textOrNull<ActionId>(row.follows),
  step: textOrNull<StepId>(row.step),
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  rev: Number(row.rev),
  version: String(row.version),
  said: json<Said>(row.said),
});

export const actionHeld = (state: ActionState, id: string): Action | null => {
  const row = state.row(sql`SELECT * FROM ${ACTION} WHERE action = ${id}`);
  return row === null ? null : actionRead(row);
};

export const isEnded = (state: Stands): boolean => state === "resolved" || state === "abandoned";

/** The entity an addressee names, `null` for one that names none. */
export const entityOfAddressee = (to: Addressee): EntityId | null =>
  to.is === "office" ? to.office : to.is === "press" ? to.outlet : "of" in to ? to.of : null;

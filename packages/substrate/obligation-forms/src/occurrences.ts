// An occurrence's key, and what its due date is counted from: both by the obligation's fields and the trigger alone.
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import type { DueAsk, OwnDaysAsk } from "@civicsmith/substrate-calendar";
import type { EventId } from "@civicsmith/substrate-time";
import type { ObligationFields, ObligationId, OccurrenceKey, OccurrenceTrigger, TriggerKind } from "../contract.ts";

/** The occurrence's key: derived from the obligation and the trigger instance alone, never from the version. */
// canon:q8wtsn — Occurrence
export function occurrenceKeyOf(obligation: ObligationId, kind: TriggerKind, ref: string): OccurrenceKey {
  return `OCC-${sha256(canonicalJson({ obligation, trigger: kind, ref })).slice(0, 32)}` as OccurrenceKey;
}

/** Whether a value has the form of an occurrence's key. */
export const isOccurrenceKey = (value: unknown): value is OccurrenceKey =>
  typeof value === "string" && /^OCC-[0-9a-f]{32}$/.test(value);

/** What an occurrence's due date is counted from: the obligation's basis applied to its trigger, as `dueDate` is
 *  asked; `null` where there is nothing to count from (no date stated and a trigger placed nowhere, or a dependency
 *  whose trigger is no event). How many days after its trigger it is due is counted on the obligor's calendar. */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export function dueAsked(fields: ObligationFields, trigger: OccurrenceTrigger): DueAsk | OwnDaysAsk | null {
  const basis = fields.due;
  if ("after" in basis) {
    if (trigger.when === null) return null;
    const { after, cites } = basis;
    const counted = { after, cites, from: trigger.when, office: fields.obligor };
    if (basis.basis === "rule") return { ...counted, basis: "rule", statedBy: basis.statedBy };
    return { ...counted, basis: "commitment", ...("statedBy" in basis ? { statedBy: basis.statedBy } : {}) };
  }
  const event = trigger.kind === "event" ? (trigger.ref as EventId) : null;
  switch (basis.basis) {
    case "rule": {
      if ("statedBy" in basis) {
        const at = basis.date ?? trigger.when;
        return at === null ? null : { basis: "rule", statedBy: basis.statedBy, anchor: { at }, cites: basis.cites };
      }
      const office = basis.office ?? (fields.trigger.kind === "event" ? fields.trigger.entity : null);
      if (event !== null) return { basis: "rule", rule: basis.rule, anchor: { event }, office };
      return trigger.when === null ? null : { basis: "rule", rule: basis.rule, anchor: { at: trigger.when }, office };
    }
    case "commitment": {
      const date = basis.date ?? trigger.when;
      return date === null ? null : { ...basis, date };
    }
    case "window": {
      const date = basis.date ?? trigger.when;
      return date === null ? null : { basis: "window", date };
    }
    case "dependency":
      return event === null
        ? null
        : { basis: "dependency", precedes: event, lead: basis.lead as never, why: basis.why };
  }
}

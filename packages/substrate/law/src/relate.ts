// Relating laws: one relation of a role law claims, written through the core as the caller's act.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import {
  type LayerHold,
  type NormId,
  type Relation,
  type RelationWrite,
  writeRelation,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { type CodesOf, isLawRole, isTemporal, parseRelateLaw } from "./declare.ts";
import { accept, refuse, whyOf } from "./outcome.ts";
import { calendarDate, isObject, passage, pathOrWhole } from "./shapes.ts";
import { isMember, type LawState } from "./state.ts";

type Codes = CodesOf<typeof C.relateLaw>;

/** An enactment event's id, as the core takes it. */
type EventId = Extract<RelationWrite["effective"], { readonly event: unknown }>["event"];

/** An effective date or enactment event from outside: `null`, `{ date }` or `{ event }` (an event's id as text, which
 *  the core judges, `event_unknown` where it names none the caller may see); `undefined` where it is none of them. */
function effectiveOf(value: unknown): RelationWrite["effective"] | undefined {
  if (value === null) return null;
  if (!isObject(value) || Object.keys(value).length !== 1) return undefined;
  if (Object.hasOwn(value, "date") && typeof value.date === "string") return { date: value.date };
  if (Object.hasOwn(value, "event") && typeof value.event === "string") {
    const event: EventId = value.event as EventId;
    return { event };
  }
  return undefined;
}

/** Relates two norms by a role law claims. Only a member in their own session relates; the core judges the ends, the
 *  citation, the effective date and the reason, and says with a refusal what the refusal concerns. */
// canon:61zmpc — Amendment, repeal, renumbering and recodification are relations from captured enactments, adopted by a member where they change an answer
// canon:ntvmxy — Whole-norm supersession is never the only model of a law's version
// canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
// canon:hn20wy — A temporal relation cites the amending passage with its effective date or enactment event; a referential one cites the referring passage
export async function relateLawRun(
  state: LawState,
  hold: LayerHold,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<Relation, Codes, OffendingItems>> {
  const args = parseRelateLaw(given);
  if (!args.ok) return args;
  const { role, from, to, reason } = args.value;
  if (!isMember(ctx)) return refuse("not_a_member");
  if (!isLawRole(role)) return refuse("role_not_laws");
  const fromPath = pathOrWhole(from.path);
  const toPath = pathOrWhole(to.path);
  const cites = passage(args.value.cites);
  const effective = effectiveOf(args.value.effective);
  if (fromPath === undefined || toPath === undefined || cites === null || effective === undefined)
    return refuse("arguments_malformed");
  // A referential relation takes no effective date: it bounds no version.
  if (!isTemporal(role) && effective !== null) return refuse("arguments_malformed");
  if (effective !== null && "date" in effective && !calendarDate(effective.date)) return refuse("date_malformed");
  const written = await writeRelation(hold, ctx, {
    kind: state.kinds()[role],
    from: { norm: from.norm as NormId, path: fromPath },
    to: { norm: to.norm as NormId, path: toPath },
    cites,
    effective,
    detail: null,
    reason,
    proposal: null,
  });
  if (!written.ok) {
    // Law writes no detail and gives the core no relation validator, so a detail refusal cannot arise.
    if (
      written.code === "relation_kind_unregistered" ||
      written.code === "detail_refused" ||
      written.code === "detail_not_taken"
    )
      throw new TypeError(`law: the core refused a relation law wrote as it claimed (${written.code})`);
    return refuse(written.code, whyOf(written));
  }
  return accept(written.value);
}

// The system's rules, held as data a member views and edits: each key's shipped version, and every version a member
// wrote after it. A connection the system asserts names the version it was asserted on.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, append, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import type {
  ArgumentsMalformed,
  BoundMalformed,
  NotAMember,
  RuleUnknown,
  RuleVersionStale,
  SystemRule,
  SystemRuleKey,
  TextMalformed,
} from "../contract.ts";
import { type EditRuleArgs, PAIRS_DEFAULT, PAIRS_MAX } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { memberText, PROSE_MAX } from "./shapes.ts";
import { isMember, runIn, type TiesState, text, textOrNull } from "./state.ts";
import { RULE } from "./tables.ts";
import { textTold } from "./told.ts";

/** The rules' keys, in the order every read answers them. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export const RULE_KEYS: readonly SystemRuleKey[] = Object.freeze(["pair", "shared_identifier", "file_containment"]);

/** A rule as shipped: version 1, asserting, set by no member; the pair rule bounded at the default. */
const shipped = (key: SystemRuleKey): SystemRule => ({
  key,
  enabled: true,
  pairBound: key === "pair" ? PAIRS_DEFAULT : null,
  version: 1,
  by: null,
  at: null,
  reason: null,
});

/** Whether a number is a pair bound one derivation may be given: a whole number from 1 to `PAIRS_MAX`. */
export const isPairBound = (value: number): boolean => Number.isInteger(value) && value >= 1 && value <= PAIRS_MAX;

/** The rule as held now, read through the transaction when one is open. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export function currentRule(state: TiesState, key: SystemRuleKey, tx: Transaction | null = null): SystemRule {
  const statement = sql`SELECT * FROM ${RULE} WHERE rule = ${key} ORDER BY version DESC LIMIT 1`;
  const [row] = tx === null ? state.rows(statement) : runIn(tx, statement);
  if (row === undefined) return shipped(key);
  return {
    key,
    enabled: Number(row.enabled) === 1,
    pairBound: row.pair_bound === null ? null : Number(row.pair_bound),
    version: Number(row.version),
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
    reason: textOrNull(row.reason),
  };
}

export const allRules = (state: TiesState): readonly SystemRule[] => RULE_KEYS.map((key) => currentRule(state, key));

/** Writes the next version of a rule as the member's act, over the version the member read. */
// canon:w669qr — A connection records who asserted it: the source, the system on a member-editable rule, or a member
export async function editRuleRun(
  state: TiesState,
  ctx: CallContext,
  args: EditRuleArgs,
): Promise<
  Outcome<
    SystemRule,
    ArgumentsMalformed | NotAMember | RuleUnknown | BoundMalformed | RuleVersionStale | TextMalformed,
    OffendingItems
  >
> {
  if (!isMember(ctx)) return refuse("not_a_member");
  if (!(RULE_KEYS as readonly string[]).includes(args.rule)) return refuse("rule_unknown");
  const key = args.rule as SystemRuleKey;
  const bound = args.pairBound;
  if (key === "pair" ? bound === null || !isPairBound(bound) : bound !== null) return refuse("bound_malformed");
  const reason = memberText(args.reason, PROSE_MAX);
  if (reason === null) return refuse("text_malformed", textTold("reason", args.reason));
  return transact(state.store, state.attribution(ctx), (tx) => {
    const current = currentRule(state, key, tx);
    if (args.revises !== current.version) return refuse("rule_version_stale");
    const at = state.now();
    must(
      append(tx, RULE, {
        rule: key,
        version: current.version + 1,
        enabled: args.enabled ? 1 : 0,
        pair_bound: bound,
        author: ctx.caller,
        made_at: at,
        reason,
      }),
      "a rule's version",
    );
    return accept({
      key,
      enabled: args.enabled,
      pairBound: bound,
      version: current.version + 1,
      by: ctx.caller,
      at,
      reason,
    });
  });
}

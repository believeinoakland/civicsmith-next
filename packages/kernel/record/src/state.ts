// State changes: a transition legal for the bundle's machine at its stamp, with its reason, written into the
// document's front matter through the one write path.
import { frontMatterCarries, type Id, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type {
  BaseStale,
  BundleUnknown,
  ChecksFailed,
  Finding,
  Promoted,
  ReasonMissing,
  RecordHold,
  RetirementCited,
  StateChange,
  TransitionIllegal,
  TransitionUnauthored,
  TypeNotOwned,
  VersionKey,
} from "../contract.ts";
import { flagUnseenCiters } from "./cascade.ts";
import { anyError } from "./checks.ts";
import { edgesTo } from "./edges.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { isOneSentence } from "./words.ts";
import { land, liveOf, prepareOwnWrite, writeReach } from "./write.ts";

// canon:c9dcdt — State and its transitions are legal for the type
// canon:mht3h3 — State history is append-only, each entry with its reason
// canon:wa7b0w — Lifecycle state lives in front matter only
// canon:97q32s — A member authors every transition that binds
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function changeState(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  change: StateChange,
): Outcome<
  Promoted,
  | BundleUnknown
  | TypeNotOwned
  | TransitionIllegal
  | TransitionUnauthored
  | ReasonMissing
  | RetirementCited
  | BaseStale
  | ChecksFailed,
  { readonly citedBy?: readonly Id<string>[]; readonly findings?: readonly Finding[]; readonly live?: VersionKey }
> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx, ctx);
  const live = liveOf(hold, reach, ctx, change.bundle);
  if (live === null) return refuse("bundle_unknown");
  const type = hold.pkg.types.get(live.row.type);
  if (type === undefined) return refuse("type_not_owned");
  if (change.base !== live.row.version) return refuse("base_stale", { live: live.row.version });
  if (!isOneSentence(change.reason) || !frontMatterCarries(change.reason)) return refuse("reason_missing");
  const machine = type.schema(live.row.stamp)?.machine;
  const from = live.view.state;
  const transition = machine?.transitions.find((edge) => edge.from === from && edge.to === change.to);
  if (machine === undefined || transition === undefined) return refuse("transition_illegal");
  if (transition.binds && ctx.class !== "interface") return refuse("transition_unauthored");
  // Only a citer the caller may see refuses the retirement; one it may not see is counted nowhere and is flagged once
  // the retirement lands.
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  const retiring = machine.retired.includes(change.to);
  if (retiring) {
    const citing = edgesTo(hold.kernel, reach, change.bundle, ctx.sight).filter(
      (held) => held.derived.edge.status !== "severed" && held.derived.from !== change.bundle,
    );
    if (citing.length > 0) {
      const citedBy = [...new Set(citing.map((held) => held.derived.from))].sort();
      return refuse("retirement_cited", { citedBy });
    }
  }
  const { landing, findings } = prepareOwnWrite(
    hold,
    reach,
    ctx,
    live,
    (fields, at) => {
      const history = Array.isArray(fields.state_history) ? fields.state_history : [];
      const entry = {
        at: instantAt(Date.parse(at), "second"),
        from,
        to: change.to,
        by: ctx.caller,
        reason: change.reason,
      };
      return {
        ...fields,
        current_state: change.to,
        prior_state: from,
        state_history: [...history, entry],
      };
    },
    "state_changed",
    null,
  );
  if (anyError(findings)) return refuse("checks_failed", { findings });
  const version = land(hold, reach, ctx, landing);
  if (retiring) flagUnseenCiters(hold.kernel, reach, ctx, change.bundle, landing.at);
  return accept(
    Object.freeze({
      landed: "promoted",
      bundle: change.bundle,
      version,
      at: landing.at,
      files: landing.files,
      warnings: findings.filter((finding) => finding.severity === "warning"),
    }),
  );
}

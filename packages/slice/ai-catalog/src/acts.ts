// The acts that say which AIs may be used and what is kept away from all of them, and the switch of re-tests. Each judges
// the caller first, then what it was given, and writes the setting and the record of the change together.
import type { NotAnAdministrator, NotASession } from "@civicsmith/kernel-authority";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { Catalog, judgeShipped } from "./catalog.ts";
import { allowedAt } from "./offers.ts";
import { accept, refuse } from "./outcome.ts";
import { maySet, notAdministrator, TEAM } from "./owners.ts";
import { keptAway, putChange, putSetting, setting } from "./settings.ts";
import { said } from "./shapes.ts";
import type { AiState } from "./state.ts";

const REASON_MAX = 2000;

type Answer<T, Code extends string> = Promise<Outcome<T, Code>>;
/** The team or a project, as an act on what either sets names it. */
type TeamOrProject = Exclude<C.OwnerGiven, { readonly kind: "own" }>;

// ---- which AIs may be used ----

// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export async function allowAis(
  state: AiState,
  ctx: CallContext,
  args: { readonly for: TeamOrProject; readonly ais: readonly C.AiId[] | null },
): Answer<{ readonly ais: readonly C.AiId[] | null }, C.OwnerCode | C.AiUnknown | C.NotAllowedAbove> {
  // Waited for first, so that nothing is between judging the caller and writing.
  await judgeShipped(state);
  const may = await maySet(state, ctx, args.for);
  if (!may.ok) return may;
  const catalog = new Catalog(state);
  const ais = args.ais === null ? null : [...new Set(args.ais)];
  const already = new Set(setting(state, may.value, "allowed")?.value ?? []);
  if (ais?.some((ai) => catalog.ai(ai) === null && !already.has(ai))) return refuse("ai_unknown");
  const above = allowedAt(state, null);
  if (may.value.kind === "project" && above !== null && ais?.some((ai) => !above.includes(ai)))
    return refuse("not_allowed_above");
  state.write(ctx.caller, (put) => {
    putSetting(state, put, may.value, "allowed", ais, ctx.caller);
    putChange(state, put, may.value, ctx.caller, "allowed", { ais });
  });
  return accept({ ais });
}

// ---- keeping material away ----

// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
// canon:1tn9ty — Keep-away
export async function keepFromAi(
  state: AiState,
  ctx: CallContext,
  args: { readonly what: TeamOrProject; readonly on: boolean; readonly reason: string | null },
): Answer<C.KeptAway, C.OwnerCode | C.ReasonMissing> {
  const may = await maySet(state, ctx, args.what);
  if (!may.ok) return may;
  const reason = args.reason === null || args.reason.trim() === "" ? null : args.reason.trim();
  if ((args.on && reason === null) || (reason !== null && said(REASON_MAX)(reason) === undefined))
    return refuse("reason_missing");
  state.write(ctx.caller, (put) => {
    putSetting(state, put, may.value, "kept_away", { on: args.on, reason }, ctx.caller);
    putChange(state, put, may.value, ctx.caller, "kept_away", { on: args.on, reason });
  });
  return accept(keptAway(state, may.value));
}

// ---- re-tests ----

// canon:7fj7wj — Regular re-tests cover only the AIs teams use, within a monthly cap, and an administrator may switch them off
export async function switchRetests(
  state: AiState,
  ctx: CallContext,
  { on }: { readonly on: boolean },
): Answer<{ readonly on: boolean }, NotASession | NotAnAdministrator> {
  const no = notAdministrator(ctx);
  if (no !== null) return refuse(no);
  state.write(ctx.caller, (put) => {
    putSetting(state, put, TEAM, "retests", on, ctx.caller);
    putChange(state, put, TEAM, ctx.caller, "retests_switched", { on });
  });
  return accept({ on });
}

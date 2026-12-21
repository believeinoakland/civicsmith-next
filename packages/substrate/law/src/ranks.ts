// Rank among kinds of law: each law's level as the active profiles state it, read afresh from the profiles by the
// source its citation matched, side by side and never compared.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Norm, type NormId, normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { type CodesOf, isLawKind, parseRanks } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject } from "./shapes.ts";
import type { LawState } from "./state.ts";

/** The most laws one call ranks. */
const RANKS_MAX = 200;

/** A basis as text: the profile's own words for a string, its canonical JSON otherwise. */
const basisText = (basis: unknown): string => (typeof basis === "string" ? basis : JSON.stringify(basis ?? null));

/** The law's rank: the level of the profiles' entry for the source its citation matched, with that entry's basis; or
 *  undetermined with why, never a default. */
// canon:edkds0 — Rank among kinds of law is profile data, and a proposal of which conflicting norm governs never picks a side
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
function rankOf(state: LawState, norm: Norm): C.Rank {
  const source = norm.source;
  if (!source.matched) return { norm: norm.id, undetermined: source.why };
  const jurisdiction = state.jurisdiction();
  const listed = jurisdiction.view.standard_sources;
  const entries = (Array.isArray(listed) ? listed : []).filter(
    (one): one is { readonly [key: string]: unknown } =>
      isObject(one) &&
      one.source === source.source &&
      one.kind !== "contract" &&
      (source.issuer === null || one.issuer === source.issuer),
  );
  if (entries.length === 0) return { norm: norm.id, undetermined: "no_source_matches" };
  const prefix = `standard_sources[${source.source}/`;
  if (jurisdiction.conflicts.some((one) => one.at.startsWith(prefix) && one.at.endsWith("].level")))
    return { norm: norm.id, undetermined: "profiles_withheld" };
  const levels = new Set(entries.map((one) => (typeof one.level === "string" ? one.level : null)));
  if (levels.size > 1) return { norm: norm.id, undetermined: "profiles_withheld" };
  const [first] = entries;
  const level = first?.level;
  if (first === undefined || typeof level !== "string") return { norm: norm.id, undetermined: "level_unstated" };
  return { norm: norm.id, level, basis: basisText(first.basis) };
}

export async function ranksRun(
  state: LawState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<readonly C.Rank[], CodesOf<typeof C.ranks>, OffendingItems>> {
  const args = parseRanks(given);
  if (!args.ok) return args;
  const ids = args.value.norms;
  if (ids.length < 2 || ids.length > RANKS_MAX) return refuse("arguments_malformed");
  const out: C.Rank[] = [];
  for (const id of ids) {
    const norm = normOf(state.norms, ctx, id as NormId);
    if (!norm.ok) return refuse(norm.code);
    if (!isLawKind(norm.value.kind)) return refuse("not_a_law");
    out.push(rankOf(state, norm.value));
  }
  return accept(out);
}

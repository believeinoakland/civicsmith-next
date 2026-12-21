// Rank among kinds of law: each law's level and rank as the active profiles state them, read afresh from the profiles
// by the source its citation matches now, side by side and never compared.
import { instrumentKey } from "@civicsmith/found-passages";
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

type Entry = { readonly [key: string]: unknown };

/** The entries of a section of the active profiles' view. */
function entriesOf(view: { readonly [section: string]: unknown }, section: string): Entry[] {
  const listed = view[section];
  return (Array.isArray(listed) ? listed : []).filter(isObject);
}

/** The law's rank, read afresh from the profiles active now: the source its citation matches (a contracts source is
 *  never one), that source's level, and the rank `law_ranks` gives the law's kind at that level, with that fact's
 *  basis; or undetermined with why, never a default. Nothing is taken from the match made when the law was declared,
 *  so a change of profiles shows at once. */
// canon:edkds0 — Rank among kinds of law is profile data, and a proposal of which conflicting norm governs never picks a side
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
// canon:jpe774 — No place is named in the product's behavior or wording; ranks, series, issuers and citation forms are profile data
// canon:9wvs0a — A norm's citation is matched against the sources of norms in the team's active profiles
function rankOf(state: LawState, norm: Norm): C.Rank {
  const undetermined = (why: Extract<C.Rank, { readonly undetermined: unknown }>["undetermined"]): C.Rank => ({
    norm: norm.id,
    undetermined: why,
  });
  const jurisdiction = state.jurisdiction();
  const view = jurisdiction.view;
  const conflictAt = (prefix: string, suffix = "") =>
    jurisdiction.conflicts.some((one) => one.at.startsWith(prefix) && one.at.endsWith(suffix));
  if (view.profiles.length === 0) return undetermined("no_profile_active");
  const source = instrumentKey(jurisdiction, norm.citation).source;
  const sources = entriesOf(view, "standard_sources").filter((one) => one.source === source && source !== null);
  if (sources.length === 0 || sources.some((one) => one.kind === "contract"))
    return undetermined(conflictAt("standard_sources") ? "profiles_withheld" : "no_source_matches");
  if (conflictAt(`standard_sources[${source}/`, "].level")) return undetermined("profiles_withheld");
  const levels = new Set(sources.map((one) => (typeof one.level === "string" ? one.level : null)));
  if (levels.size > 1) return undetermined("profiles_withheld");
  const [level] = levels;
  if (level === null || level === undefined) return undetermined("level_unstated");
  if (conflictAt(`law_ranks[${norm.kind}/${level}]`)) return undetermined("profiles_withheld");
  const fact = entriesOf(view, "law_ranks").find((one) => one.kind === norm.kind && one.level === level);
  const rank = fact?.rank;
  if (fact === undefined || typeof rank !== "number" || !Number.isSafeInteger(rank))
    return undetermined("rank_unstated");
  return { norm: norm.id, level, rank, basis: basisText(fact.basis) };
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

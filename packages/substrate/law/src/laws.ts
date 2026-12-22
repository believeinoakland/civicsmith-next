// Listing laws: a page of the laws the viewer may see, of one kind or all three, by issuer where asked, in the
// order they were declared.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { Page } from "@civicsmith/substrate-entities";
import { type Norm, type NormId, normsOfKinds } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { type CodesOf, isLawKind, LAW_KINDS, parseLaws } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import type { LawState } from "./state.ts";

/** The most laws one page holds. */
const LAWS_PAGE_MAX = 200;

/** The most norms read from the core at a time while a page is filled. */
const READ_MAX = 500;

type Listed = {
  readonly norm: NormId;
  readonly kind: Norm["kind"];
  readonly citation: string;
  readonly issuer: string;
};

const issuerOf = (norm: Norm): string => ("entity" in norm.issuer ? norm.issuer.entity : norm.issuer.name);

export async function lawsRun(
  state: LawState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<Page<Listed>, CodesOf<typeof C.laws>, OffendingItems>> {
  const args = parseLaws(given);
  if (!args.ok) return args;
  const { kind, issuer, limit } = args.value;
  if (limit < 1 || limit > LAWS_PAGE_MAX) return refuse("arguments_malformed");
  if (kind !== null && !isLawKind(kind)) return refuse("kind_not_law");
  const kinds = kind === null ? LAW_KINDS : [kind];
  const kept: Norm[] = [];
  let after = args.value.after as NormId | null;
  for (;;) {
    const page = normsOfKinds(state.norms, ctx, { kinds, after, limit: READ_MAX });
    if (!page.ok) {
      if (page.code === "position_malformed") return refuse("position_malformed");
      throw new TypeError(`law: the core refused law's own listing (${page.code})`);
    }
    for (const norm of page.value.items) {
      if (issuer !== null && issuerOf(norm) !== issuer) continue;
      kept.push(norm);
      if (kept.length > limit) break;
    }
    if (kept.length > limit || page.value.next === null) break;
    after = page.value.next as NormId;
  }
  const items = kept.slice(0, limit).map((norm) => ({
    norm: norm.id,
    kind: norm.kind,
    citation: norm.citation,
    issuer: issuerOf(norm),
  }));
  return accept({ items, next: kept.length > limit ? (items.at(-1)?.norm ?? null) : null });
}

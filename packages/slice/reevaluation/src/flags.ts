// The flags members raised on another team's edition, which import alone reads, in the call's own sight: it answers one
// to nobody who may not see it.
import { type CallContext, call } from "@civicsmith/kernel-ops";
import type { LegTarget } from "@civicsmith/slice-basis";
import { type Flag, importedEdition, importedFindings } from "@civicsmith/slice-import";
import { editionNamed } from "./heard.ts";
import type { State } from "./state.ts";

type Imported = Extract<LegTarget, { readonly kind: "imported_finding" }>;
const PAGE = 200;

/** The flags on the edition whole and on the finding a leg names, the open ones, or with `cleared` every one; or `null`
 *  where the edition couldn't be read. */
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
export async function openFlags(
  state: State,
  ctx: CallContext,
  target: Imported,
  { cleared = false } = {},
): Promise<readonly Flag[] | null> {
  const at = editionNamed(state, target.imported);
  if (at === null) return null;
  const edition = await call(state.given.ops, ctx, importedEdition, at);
  if (!edition.ok) return null;
  const from = async (after: string | null): Promise<readonly Flag[] | null> => {
    const page = await call(state.given.ops, ctx, importedFindings, { at, after, limit: PAGE });
    if (!page.ok) return null;
    const named = page.value.items.find(({ ref }) => ref.finding === (target.finding as string));
    if (named !== undefined) return named.flags;
    return page.value.next === null ? [] : from(page.value.next);
  };
  const itsOwn = await from(null);
  if (itsOwn === null) return null;
  const all = new Map([...edition.value.flags, ...itsOwn].map((one) => [one.flag, one]));
  return [...all.values()].filter((one) => cleared || one.cleared === null);
}

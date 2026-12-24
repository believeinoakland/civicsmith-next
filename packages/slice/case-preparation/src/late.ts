// What a case already published would have to disclose were it signed today and does not, for its docket: a calculation
// that comes to something else now, an issue flagged on another team's work, or something a later check found missing
// from it. Conflicts in the record are the docket's own to ask of.
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { LateDisclosure, LateDisclosures } from "@civicsmith/slice-docket";
import { acceptedWork, type ImportedFindingRef, importChangesAfter } from "@civicsmith/slice-import";
import { editionAsSigned, editionsOf } from "@civicsmith/slice-publication";
import { calculationForCase, type StalePosition, staleSince } from "@civicsmith/substrate-analysis";
import type { LateDisclosureCode } from "../contract.ts";
import type { PreparingState } from "./state.ts";
import { keyOf } from "./values.ts";
import { isShown } from "./wording.ts";

// canon:s6dgdk — Checks other parts assign to publication run with these
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:8ghvb1 — Undetermined is a first-class answer
export const lateDisclosures =
  (state: PreparingState): LateDisclosures =>
  async (ctx, at) => {
    const { given } = state;
    const signed = editionAsSigned(given.publication, at);
    const edition = editionsOf(given.publication, at.case).find((one) => one.edition === at.edition);
    if (!signed.ok || edition === undefined) return null;
    const { document } = signed.value;
    const found: LateDisclosure[] = [];
    const add = (code: LateDisclosureCode, of: readonly unknown[], values: LateDisclosure["values"], since: Instant) =>
      found.push({
        key: `${code}:${sha256(keyOf(of)).slice(0, 32)}`,
        code: code as string as ForeignCode,
        values,
        since,
      });

    const stale = staledIn(state, ctx);
    if (stale === null) return null;
    for (const { calculation, recomputed, disclosed } of document.calculations) {
      // One the case already says differs is disclosed.
      if (recomputed === "differs" && disclosed !== null) continue;
      const read = calculationForCase(given.analysis, ctx, calculation);
      if (!read.ok && read.code !== "calculation_stale") return null;
      const differs =
        !read.ok || read.value.calculation.status === "differs" || read.value.calculation.status === "stale";
      if (differs)
        add("calculation_differs", [calculation], { calculation }, stale.get(calculation) ?? edition.publishedAt);
    }
    for (const { legs } of document.chain)
      for (const leg of legs) {
        if (!("accepted" in leg)) continue;
        const target = leg.target as ImportedFindingRef;
        const now = await acceptedWork(given.importing, ctx, target);
        // An acceptance no longer in force is told to whoever holds the finding, and is no part of what the case lacks.
        if (!now.ok) continue;
        const { openIssues, missing, caveats, shown } = now.value;
        const since = movedSince(state, target.imported) ?? edition.publishedAt;
        const values = { team: leg.accepted.team, case: leg.accepted.case, edition: leg.accepted.edition };
        for (const { flag, issue } of openIssues)
          if (!leg.accepted.openIssues.includes(typeof issue === "string" ? issue : ""))
            add("issue_flagged", [target, flag], values, since);
        const lacks = missing.length + caveats.length > leg.accepted.missing.length + leg.accepted.unconfirmed.length;
        if (lacks || (leg.accepted.shownTheirs && !isShown(shown)))
          add("gap_found", [target, missing.length, caveats.length, shown], values, since);
      }
    return [...new Map(found.map((one) => [one.key, one])).values()];
  };

/** When each calculation the call may see was last marked stale; `null` where that can't be read. */
function staledIn({ given }: PreparingState, ctx: CallContext): ReadonlyMap<string, Instant> | null {
  const stale = new Map<string, Instant>();
  let after: StalePosition | null = null;
  for (;;) {
    const page: ReturnType<typeof staleSince> = staleSince(given.analysis, ctx, after, 500);
    if (!page.ok) return null;
    for (const { calculation, at } of page.value.items) stale.set(calculation, at);
    if (page.value.items.length === 0 || page.value.next === after) return stale;
    after = page.value.next;
  }
}
/** When something was last told of an imported edition. */
function movedSince({ given }: PreparingState, edition: Id<string>): Instant | null {
  let since: Instant | null = null;
  let after: Parameters<typeof importChangesAfter>[1] = null;
  for (;;) {
    const page = importChangesAfter(given.importing, after, 500);
    for (const one of page.items) if ((one.edition as string) === edition) since = one.when;
    if (page.items.length === 0 || page.next === null || page.next === after) return since;
    after = page.next;
  }
}

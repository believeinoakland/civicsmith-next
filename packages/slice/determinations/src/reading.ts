// Reading determinations: one whole, and those that meet what is asked, newest first.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Determination, determinationRead } from "./held.ts";
import { DETERMINATIONS_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, refuse } from "./outcome.ts";
import { batches, pageOf } from "./pages.ts";
import { orderAfter } from "./positions.ts";
import { determinationListed, determinationShown } from "./shown.ts";
import { Eyes } from "./sight.ts";
import type { DeterminationsState } from "./state.ts";
import { DETERMINATION, JUDGED, RESTED } from "./tables.ts";
import { limitOf } from "./values.ts";

export async function readRun(
  state: DeterminationsState,
  ctx: CallContext,
  { determination }: { readonly determination: string },
): Answer<{ readonly determination: C.DeterminationShown }, C.DeterminationUnknown> {
  const eyes = new Eyes(state, ctx);
  const held = eyes.determination(determination);
  return held === null
    ? refuse("determination_unknown")
    : accept({ determination: await determinationShown(eyes, held) });
}

type Asked = {
  readonly project: string | null;
  readonly event: string | null;
  readonly office: string | null;
  readonly norm: string | null;
  readonly finding: string | null;
  readonly outcome: C.NormOutcome | null;
  readonly superseded: boolean;
  readonly after: string | null;
  readonly limit: number;
};
type Named = Pick<Asked, "event" | "office" | "norm" | "finding">;

/** Whether a determination tells the call of everything the list was asked by: what is withheld from it there, though
 *  it may see the same thing elsewhere, finds nothing. A finding published is anybody's to read. */
// canon:m3nb22 — A count is a disclosure
function tellsOf(eyes: Eyes, held: Determination, { event, office, norm, finding }: Named): boolean {
  const view = eyes.view(held.project);
  if ([event, office, norm].some((one) => one !== null && view.covers(one))) return false;
  if (finding === null) return true;
  return held.says.rests.some((rest) =>
    rest.from === "accepted"
      ? rest.finding.finding === finding && view.thing(rest.finding.imported) !== null
      : rest.finding === finding && (rest.from === "published" || view.question(rest.finding) !== null),
  );
}

// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
export async function listRun(
  state: DeterminationsState,
  ctx: CallContext,
  { after, limit, ...asked }: Asked,
): Answer<C.DeterminationsPage<C.DeterminationListed>, C.PositionMalformed> {
  const list = ["determination", ...Object.values(asked)];
  const from = orderAfter(state, list, after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  const { project, office, norm, finding, outcome } = asked;
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  if (norm !== null && !eyes.thing(norm)) return accept({ items: [], next: null });
  const placed = asked.event === null ? null : eyes.event(asked.event);
  if (asked.event !== null && placed === null) return accept({ items: [], next: null });
  const event = placed?.id ?? null;
  const superseded = asked.superseded ? 1 : 0;
  // An outcome is looked for as the member found it, whatever it reads now, which each row says beside it.
  const rows = batches(from.value, (before) =>
    state.rows(
      sql`SELECT d.* FROM ${DETERMINATION} d WHERE d.n < ${before} AND (${project} IS NULL OR d.project = ${project}) AND (${event} IS NULL OR d.event = ${event}) AND (${office} IS NULL OR d.office = ${office}) AND (${superseded} = 1 OR d.superseded_by IS NULL) AND ((${norm} IS NULL AND ${outcome} IS NULL) OR EXISTS (SELECT 1 FROM ${JUDGED} j WHERE j.determination = d.determination AND (${norm} IS NULL OR j.norm = ${norm}) AND (${outcome} IS NULL OR j.outcome = ${outcome}))) AND (${finding} IS NULL OR EXISTS (SELECT 1 FROM ${RESTED} r WHERE r.determination = d.determination AND r.finding = ${finding})) ORDER BY d.n DESC LIMIT 100`,
    ),
  );
  const page = await pageOf(state, list, rows, limitOf(limit, DETERMINATIONS_PAGE_MAX), (row) => {
    const held = determinationRead(row);
    if (eyes.sees(held.project) === null) return null;
    if (!tellsOf(eyes, held, { event, office, norm, finding })) return null;
    const shown = determinationListed(eyes, held);
    // Found by the outcome of a norm the call may not see, it would tell that outcome.
    return outcome === null || shown.norms.some(({ determined }) => determined === outcome) ? shown : null;
  });
  return accept(page);
}

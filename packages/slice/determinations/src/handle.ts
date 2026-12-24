// What the packages above ask of determinations by the handle, and the slots others fill.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { OpenedReader } from "@civicsmith/slice-projects";
import type * as C from "../contract.ts";
import { sumOf } from "./consequences.ts";
import { curesWhere, determinationHeld } from "./held.ts";
import { determinationId } from "./ids.ts";
import { FEED_MOST } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import { cureStands, shownAtOnce } from "./shown.ts";
import { Eyes } from "./sight.ts";
import { unsettledBy } from "./standing.ts";
import { DeterminationsState } from "./state.ts";
import { CHANGED } from "./tables.ts";
import { idOf, limitOf } from "./values.ts";

export function determinationOf(
  determinations: C.Determinations,
  ctx: CallContext,
  given: unknown,
): Outcome<C.DeterminationShown, C.DeterminationUnknown> {
  const eyes = new Eyes(DeterminationsState.of(determinations), ctx);
  const id = determinationId(given);
  const held = id === null ? null : eyes.determination(id);
  return held === null ? refuse("determination_unknown") : accept(shownAtOnce(eyes, held));
}

// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
export function breachStands(determinations: C.Determinations, determination: Id<string>): C.BreachStands | null {
  const state = DeterminationsState.of(determinations);
  const held = determinationHeld(state, determination);
  if (held === null) return null;
  if (held.supersededBy !== null) return { is: "superseded" };
  if (unsettledBy(state, held).length > 0) return { is: "undetermined" };
  const norms = held.says.norms
    .filter(({ outcome }) => outcome === "noncompliant")
    .map(({ norm, portion }) => ({ norm, portion }));
  return norms.length === 0 ? { is: "no_breach" } : { is: "live", norms };
}

// canon:gvzb94 — An action uses five kinds of link, from a closed list
export function breachEnded(
  determinations: C.Determinations,
  determination: Id<string>,
): { readonly cured: boolean; readonly addressed: C.AllAddressed } | null {
  const state = DeterminationsState.of(determinations);
  const held = determinationHeld(state, determination);
  if (held === null) return null;
  const eyes = new Eyes(state, state.given.whole());
  const cures = curesWhere(state, { breach: held.id }).filter((cure) => cureStands(eyes, cure));
  const breaches = held.says.norms.filter(({ outcome }) => outcome === "noncompliant");
  const cured =
    breaches.length > 0 &&
    breaches.every((one) => cures.some(({ norm, portion }) => norm === one.norm && portion === one.portion));
  return { cured, addressed: sumOf(eyes, held).addressed };
}

// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export function determinationsChangedAfter(
  determinations: C.Determinations,
  after: C.DeterminationsPosition | null,
  limit: number,
) {
  const rows = DeterminationsState.of(determinations).rows(
    sql`SELECT * FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const changes = rows.map(
    (row): C.DeterminationsChanged => ({
      position: Number(row.position) as C.DeterminationsPosition,
      determination: String(row.determination) as C.DeterminationId,
      project: idOf(row.project),
      did: String(row.did) as C.DeterminationsChanged["did"],
      at: String(row.at) as Instant,
    }),
  );
  return { changes, next: changes.at(-1)?.position ?? after };
}

// ---- the slots ----

// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
export function registerOwnActs(
  determinations: C.Determinations,
  reader: C.OwnActsReader,
): Outcome<true, C.SlotFilled> {
  const state = DeterminationsState.of(determinations);
  if (state.ownActs !== null) return refuse("slot_filled");
  state.ownActs = reader;
  return accept(true);
}

// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export function registerOpened(determinations: C.Determinations, reader: OpenedReader): Outcome<true, C.SlotFilled> {
  const state = DeterminationsState.of(determinations);
  if (state.opened !== null) return refuse("slot_filled");
  state.opened = reader;
  return accept(true);
}

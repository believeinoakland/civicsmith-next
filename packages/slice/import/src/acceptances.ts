// The acceptances of imported findings as they stand: in force, suspended or withdrawn; what is raised on one; and what
// they are to the packages above and below, which rest questions, cases and actions on them.
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CreditLevel } from "@civicsmith/slice-basis";
import type { FindingInHand } from "@civicsmith/slice-import-keeping";
import type { AcceptedFindingReader } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { editionAddress } from "./addresses.ts";
import { Eyes, flagsNow } from "./flags.ts";
import { type Edition, editionOf, findingHeld, gapsHeld, isCaveat, raisedSince, saysOf } from "./held.ts";
import { accept, refuse } from "./outcome.ts";
import { batches, orderAfter, positionAt } from "./positions.ts";
import { ImportState, runIn, withinOf } from "./state.ts";
import { ACCEPTED, DONE, KEPT, STATED } from "./tables.ts";
import { ofEdition, tell } from "./telling.ts";
import { wordsOfAct } from "./texts.ts";
import { json, limitOf, textOrNull } from "./values.ts";

/** The last acceptance of a finding, whatever became of it. */
export const lastAccepted = (state: ImportState, edition: string, finding: string): Row | null =>
  state.row(sql`SELECT * FROM ${ACCEPTED} WHERE edition = ${edition} AND finding = ${finding} ORDER BY n DESC LIMIT 1`);
/** The acceptances of an edition that no member withdrew. */
export const standingAccepted = (state: ImportState, edition: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${ACCEPTED} WHERE edition = ${edition} AND withdrawn IS NULL ORDER BY n`);
/** Who gave some acceptances, each once, the first first. */
export const acceptedBy = (rows: readonly Row[]): readonly Actor[] => [
  ...new Set(rows.map((row) => String(row.by_actor) as Actor)),
];
export const isAccepted = (row: Row | null): boolean => row !== null && row.withdrawn === null;

/** What stands raised on the acceptances of an edition, `null` for nothing. */
// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
function raisedOn(state: ImportState, edition: Edition): C.AcceptancesRaised | null {
  const rows = standingAccepted(state, edition.id);
  const suspended = rows.filter((one) => one.suspended !== null);
  const moves = new Map(
    rows.flatMap((one) => raisedSince(state, edition, Number(one.settled))).map(({ number, move }) => [number, move]),
  );
  const unstated = rows.filter((one) => one.suspended === null && unstatedOf(state, one).length > 0);
  if (suspended.length === 0 && moves.size === 0 && unstated.length === 0) return null;
  const numbers = [...moves.keys()].sort((a, b) => a - b);
  const suspensions = suspended.map((one) => String(one.suspended)).sort();
  const sinces = [
    ...suspensions,
    ...[...moves.values()].map(({ seenAt }) => seenAt as string),
    ...unstated.map((one) => unstatedSince(state, one)),
  ].sort();
  const gapsSince = unstated.flatMap((one) => unstatedOf(state, one).map(({ since }) => since as string)).sort();
  // A suspension and a gap may be of one instant, so each is marked as what it is.
  const last =
    suspensions.length > 0
      ? `suspended ${suspensions.at(-1)}`
      : numbers.length > 0
        ? `move ${numbers.at(-1)}`
        : `gap ${gapsSince.at(-1)}`;
  return {
    edition,
    accepted: rows.length,
    suspended: suspended.length,
    moves: numbers.map((number) => moves.get(number) as C.PublisherMove),
    unstated: unstated.length > 0,
    acceptedBy: acceptedBy(rows),
    since: sinces[0] as Instant,
    mark: sha256(last).slice(0, 16),
  };
}
export const acceptancesRaised: typeof C.acceptancesRaised = (hold, after, limit) => {
  const state = withinOf(hold);
  const from = orderAfter(state, "raised", after, 0);
  if (!from.ok) return from;
  const most = limitOf(limit);
  const rows = batches(from.value, (last) =>
    state.rows(
      sql`SELECT n, edition FROM ${DONE} WHERE n > ${last} AND did = 'brought_in' AND edition IN (SELECT edition FROM ${ACCEPTED} WHERE withdrawn IS NULL) ORDER BY n LIMIT 100`,
    ),
  );
  const items: C.AcceptancesRaised[] = [];
  let last = 0;
  for (const row of rows) {
    const edition = editionOf(state, String(row.edition));
    const raised = edition === null ? null : raisedOn(state, edition);
    if (raised === null) continue;
    if (items.length === most) return accept({ items, next: positionAt(state, "raised", last) });
    items.push(raised);
    last = Number(row.n);
  }
  return accept({ items, next: null });
};

/** The gaps of what a row accepted that no act on it stated. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export function unstatedOf(state: ImportState, row: Row): ReturnType<typeof gapsHeld> {
  const stated = new Set(json<readonly string[]>(row.gaps));
  return gapsHeld(state, String(row.edition), String(row.finding)).filter(({ gap }) => !stated.has(gap));
}
/** Since when a row that lacks a statement of a gap has one: the first check that found it. */
export function unstatedSince(state: ImportState, row: Row): string {
  const [first] = unstatedOf(state, row)
    .map(({ since }) => since)
    .sort();
  return first ?? String(row.at);
}
/** What the acts on an acceptance stated, each statement with what of this finding's it answers for. */
type Statement = {
  readonly gaps: readonly { readonly gap: string; readonly is: C.Gap["is"] }[];
  readonly says: C.Words;
};
function statementsOf(state: ImportState, row: Row): readonly Statement[] {
  const edition = String(row.edition);
  const mine = new Set(json<readonly string[]>(row.gaps));
  const acts = [String(row.act), ...json<readonly string[]>(row.kept)];
  return acts.flatMap((act) => {
    const places = new Map<number, { gap: string; is: C.Gap["is"] }[]>();
    for (const stated of state.rows(
      sql`SELECT * FROM ${STATED} WHERE edition = ${edition} AND act = ${act} ORDER BY place, gap`,
    )) {
      const gap = String(stated.gap);
      if (!mine.has(gap)) continue;
      const place = Number(stated.place);
      places.set(place, [...(places.get(place) ?? []), { gap, is: json(stated.said) }]);
    }
    return [...places].map(([place, gaps]) => ({ gaps, says: wordsOfAct(state, edition, act, `says:${place}`) }));
  });
}

/** An acceptance as it is told. */
export function acceptanceRead(state: ImportState, edition: Edition, row: Row): C.Acceptance {
  const act = String(row.act);
  const kept = json<readonly string[]>(row.kept).flatMap((one) => {
    const held = state.row(sql`SELECT * FROM ${KEPT} WHERE act = ${one}`);
    if (held === null) return [];
    return [
      {
        by: String(held.by_actor) as Actor,
        at: String(held.at) as Instant,
        reason: wordsOfAct(state, edition.id, one, "reason"),
      },
    ];
  });
  const isStanding = isAccepted(row);
  return {
    acceptance: act as C.AcceptanceId,
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    reason: wordsOfAct(state, edition.id, act, "reason"),
    checked: wordsOfAct(state, edition.id, act, "checked"),
    gaps: statementsOf(state, row).map(({ gaps, says }) => ({ missing: gaps.map(({ is }) => is), says })),
    unstated: isStanding ? unstatedOf(state, row).map(({ gap, is }) => ({ gap, is })) : [],
    credit: String(row.credit) as CreditLevel,
    stands: !isStanding
      ? {
          is: "withdrawn",
          by: String(row.withdrawn_by) as Actor,
          at: String(row.withdrawn_at) as Instant,
          reason: wordsOfAct(state, edition.id, String(row.withdrawn), "reason"),
        }
      : row.suspended !== null
        ? { is: "suspended", since: String(row.suspended) as Instant }
        : { is: "in_force" },
    raised: isStanding ? raisedSince(state, edition, Number(row.settled)).map(({ move }) => move) : [],
    kept,
  };
}

/** Suspends the acceptances of findings that a check says did not recreate, and brings back those it suspended before
 *  that recreate again. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
export function settleAcceptances(
  state: ImportState,
  tx: Transaction,
  edition: Edition,
  findings: Iterable<FindingInHand>,
): void {
  const at = state.instant();
  const moved = { acceptance_suspended: [] as string[], acceptance_resumed: [] as string[] };
  const accepted = standingAccepted(state, edition.id);
  if (accepted.length === 0) return;
  const failed = new Set<string>();
  for (const { ref, mark } of findings) if (mark === "did_not_recreate") failed.add(ref.finding);
  for (const row of accepted) {
    const finding = String(row.finding);
    const isFailed = failed.has(finding);
    if (isFailed === (row.suspended !== null)) continue;
    runIn(
      tx,
      sql`UPDATE ${ACCEPTED} SET suspended = ${isFailed ? at : null}, stands_since = ${at} WHERE n = ${row.n ?? null}`,
    );
    moved[isFailed ? "acceptance_suspended" : "acceptance_resumed"].push(finding);
  }
  for (const [happened, which] of Object.entries(moved))
    if (which.length > 0)
      tell(state, tx, ofEdition(edition), happened as "acceptance_suspended" | "acceptance_resumed", which);
}

// ---- for the packages above and below ----

type Named = { readonly edition: Edition; readonly finding: FindingInHand; readonly row: Row };
/** The finding a leg names, with its last acceptance, `null` where there is none. */
function named(
  state: ImportState,
  {
    imported,
    edition: number,
    finding,
  }: Pick<C.ImportedFindingRef, "edition"> & Record<"imported" | "finding", string>,
): Named | null {
  const edition = editionOf(state, imported);
  if (edition === null || edition.edition !== number) return null;
  const held = findingHeld(state, edition, finding);
  const row = held === null ? null : lastAccepted(state, edition.id, finding);
  return held === null || row === null ? null : { edition, finding: held, row };
}

// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
export const acceptedFindings: typeof C.acceptedFindings = (importing): AcceptedFindingReader => {
  const state = ImportState.of(importing);
  return (target) => {
    const found = named(state, target);
    if (found === null || found.finding.published === null) return null;
    const { row, finding } = found;
    return {
      inForce: isAccepted(row) && row.suspended === null,
      since: textOrNull<Instant>(row.withdrawn_at ?? row.stands_since),
      strength: finding.published as NonNullable<typeof finding.published>,
      claim: finding.claim,
    };
  };
};

/** What everything resting on a finding names of it, its last acceptance in force or not. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
function namesOf(state: ImportState, { edition, finding, row }: Named): NonNullable<ReturnType<typeof C.workNamed>> {
  return {
    team: edition.team,
    case: edition.case,
    edition: edition.edition,
    shown: edition.shown,
    says: saysOf(state, edition),
    taken: finding.taken,
    acceptedAt: String(row.at) as Instant,
  };
}
export const workNamed: typeof C.workNamed = (importing, of) => {
  const state = ImportState.of(importing);
  const found = named(state, of);
  return found === null ? null : namesOf(state, found);
};

// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
// canon:fbgt6k — An accepted finding becomes read-only evidence marked as another team's, never stronger than the edition it came from
export const acceptedWork: typeof C.acceptedWork = async (importing, ctx: CallContext, of) => {
  const state = ImportState.of(importing);
  // Asked first, so that what follows is read as it stands at one moment.
  const isCiting = await new Eyes(state, ctx).citing(of.imported);
  const found = named(state, of);
  if (found === null || !isAccepted(found.row) || found.row.suspended !== null) return refuse("not_accepted");
  const { edition, finding, row } = found;
  const { mark } = finding;
  const { finding: id } = finding.ref;
  if (finding.published === null || (mark !== "recreated" && mark !== "recreated_in_part"))
    return refuse("not_accepted");
  const stated = statementsOf(state, row);
  const lacks = gapsHeld(state, edition.id, id).map(({ gap, is }) => ({
    is,
    says: stated.find(({ gaps }) => gaps.some((one) => one.gap === gap))?.says ?? null,
  }));
  const flags = flagsNow(state, ctx, edition.id, isCiting);
  type Facts = C.AcceptedWorkFacts;
  const { acceptedAt, ...names } = namesOf(state, found);
  return accept({
    ...names,
    manifest: edition.manifest,
    address: editionAddress(edition.from ?? edition.address, edition.case, edition.edition),
    strength: finding.published,
    recreated: mark,
    missing: lacks.filter(({ is }) => !isCaveat(is)) as Facts["missing"],
    caveats: lacks.filter(({ is }) => isCaveat(is)) as Facts["caveats"],
    accepted: {
      by: String(row.by_actor) as Actor,
      credit: String(row.credit) as CreditLevel,
      at: acceptedAt,
      reason: wordsOfAct(state, edition.id, String(row.act), "reason"),
    },
    openIssues: flags
      .filter((flag) => flag.cleared === null && (flag.finding === null || flag.finding === id))
      .map(({ flag, issue }) => ({ flag, issue })),
    raised: raisedSince(state, edition, Number(row.settled)).map(({ move }) => move),
  });
};

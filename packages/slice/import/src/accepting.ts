// The members' acts on what recreated: accepting it for the team, keeping an acceptance after something was raised on
// it, and ending one. Each judges the edition as the member read it, in the commit that writes it.
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { CreditLevel } from "@civicsmith/slice-basis";
import type * as C from "../contract.ts";
import { isAccepted, lastAccepted, standingAccepted, unstatedOf } from "./acceptances.ts";
import { checkedOf, type Edition, editionAsked, editionOf, findingRef, isChecking, refOf } from "./editions.ts";
import { type FindingHeld, findingHeld, findingsHeld, markOf } from "./findings.ts";
import { doneOn, Eyes, flagsNow } from "./flags.ts";
import { gapRead, gapsHeld } from "./gaps.ts";
import { drawn } from "./ids.ts";
import { IMPORT_PAGE_MAX } from "./limits.ts";
import { lastMove, raisedSince, tellingOf } from "./moves.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { actRefused, type ImportState, runIn } from "./state.ts";
import { ACCEPTED, GAP, KEPT, STATED } from "./tables.ts";
import { keepDone, moved, tell } from "./telling.ts";
import { keepWords } from "./texts.ts";
import { json, wordsOf, written } from "./values.ts";

/** An edition as it stands for the member who reads it: what was found and done on it, and the flags they may see. */
// canon:343836 — A write over a stale base is never silently applied
// canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
export function seenAs(state: ImportState, ctx: CallContext, edition: Edition, isCiting: boolean): C.EditionSeen {
  const flags = flagsNow(state, ctx, edition.id, isCiting).map(({ flag, cleared }) => [flag, cleared !== null]);
  const shown = [state.secret(), ctx.caller, edition.id, edition.rev, checkedOf(state, edition.id)?.run ?? 0, flags];
  return String(sha256(written(shown))) as C.EditionSeen;
}
/** The edition an act names, with whether its member sees work of the team's that cites it, asked before the act's
 *  transaction, which can't wait. */
export async function citedAt(state: ImportState, ctx: CallContext, at: C.ImportedAsked): Promise<boolean> {
  const edition = editionAsked(state, at);
  return edition.ok && (await new Eyes(state, ctx).citing(edition.value.id));
}

type Stated = { readonly names: readonly string[]; readonly says: string };
/** What a member states of gaps, each in words that can be kept, `null` where one is not. */
function statedOf(gaps: readonly C.GapStated[]): readonly Stated[] | null {
  const all = gaps.map(({ gaps: names, says }) => ({ names, says: wordsOf(says) }));
  return all.every((one): one is Stated => one.says !== null) ? all : null;
}
/** Keeps what an act states of an edition's gaps, and answers the names of those it states. */
function keepStated(
  state: ImportState,
  tx: Transaction,
  edition: string,
  act: string,
  stated: readonly Stated[],
): ReadonlySet<string> {
  const known = new Map(
    state.rows(sql`SELECT * FROM ${GAP} WHERE edition = ${edition}`).map((row) => [String(row.gap), gapRead(row)]),
  );
  const names = new Set<string>();
  for (const [place, { names: asked, says }] of stated.entries()) {
    const mine = [...new Set(asked)].filter((gap) => known.has(gap) && !names.has(gap));
    if (mine.length === 0) continue;
    keepWords(tx, edition, act, `says:${place}`, says);
    for (const gap of mine) {
      names.add(gap);
      runIn(
        tx,
        sql`INSERT INTO ${STATED} (edition, act, gap, place, said) VALUES (${edition}, ${act}, ${gap}, ${place}, ${written(known.get(gap)?.is)})`,
      );
    }
  }
  return names;
}

type Refused = "not_a_session" | "capability_missing" | C.EditionRefused;
/** The edition a member acts on. */
function actedOn(state: ImportState, ctx: CallContext, at: C.ImportedAsked): Judged<Edition, Refused> {
  const refused = actRefused(state, ctx);
  return refused === null ? editionAsked(state, at) : refuse(refused);
}
/** The findings an act names, or every one of the edition's. */
function findingsAsked(
  state: ImportState,
  edition: string,
  asked: "all" | readonly string[],
): Judged<readonly FindingHeld[], C.ImportedFindingUnknown> {
  if (asked === "all") return accept(findingsHeld(state, edition));
  const found = [...new Set(asked)].map((finding) => ({ finding, held: findingHeld(state, edition, finding) }));
  const unknown = found.filter(({ held }) => held === null).map(({ finding }) => finding);
  return unknown.length > 0
    ? refuseOf("imported_finding_unknown", unknown)
    : accept(found.flatMap(({ held }) => (held === null ? [] : [held])));
}

// ---- accepting ----

const LEFT: readonly C.LeftOut[] = [
  "did_not_recreate",
  "gaps_unstated",
  "only_beneath",
  "accepted_already",
  "not_asked",
];

/** Why a finding can't be accepted by an act that states these gaps, `null` where it can. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
// canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
function leftOut(
  state: ImportState,
  edition: string,
  { finding, role }: FindingHeld,
  names: ReadonlySet<string>,
): Exclude<C.LeftOut, "not_asked"> | null {
  if (role === "beneath") return "only_beneath";
  if (markOf(state, edition, finding) === "did_not_recreate") return "did_not_recreate";
  if (isAccepted(lastAccepted(state, edition, finding))) return "accepted_already";
  return gapsHeld(state, edition, finding).every(({ gap }) => names.has(gap)) ? null : "gaps_unstated";
}

// canon:av8x9c — Accept
// canon:a51ta6 — Each team keeps its own accepted body of work
// canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
export async function acceptRun(
  state: ImportState,
  ctx: CallContext,
  args: {
    readonly at: C.ImportedAsked;
    readonly seen: string;
    readonly findings: "all" | readonly string[];
    readonly gaps: readonly C.GapStated[];
    readonly checked: string;
    readonly reason: string;
    readonly credit: CreditLevel;
  },
): Answer<
  C.AcceptanceGiven,
  | Refused
  | C.NotYetChecked
  | C.EditionMoved
  | C.ImportedFindingUnknown
  | C.DidNotRecreate
  | C.GapsUnstated
  | C.OnlyBeneath
  | C.NothingAccepted
  | C.TextMalformed
> {
  const isCiting = await citedAt(state, ctx, args.at);
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof acceptRun>> => {
    const on = actedOn(state, ctx, args.at);
    if (!on.ok) return on;
    const edition = on.value;
    const [checked, reason, stated] = [wordsOf(args.checked), wordsOf(args.reason), statedOf(args.gaps)];
    if (checked === null || reason === null || stated === null) return refuse("text_malformed");
    if (isChecking(state, edition.id)) return refuse("not_yet_checked");
    if (seenAs(state, ctx, edition, isCiting) !== args.seen) return refuse("edition_moved");
    const asked = findingsAsked(state, edition.id, args.findings);
    if (!asked.ok) return asked;
    const names = new Set(stated.flatMap((one) => one.names));
    const judged = asked.value.map((finding) => ({ finding, why: leftOut(state, edition.id, finding, names) }));
    if (args.findings !== "all")
      for (const code of ["did_not_recreate", "only_beneath", "gaps_unstated"] as const) {
        const items = judged.filter(({ why }) => why === code).map(({ finding }) => finding.finding);
        if (items.length > 0) return refuseOf(code, items);
      }
    const taken = judged.filter(({ why }) => why === null).map(({ finding }) => finding);
    if (taken.length === 0) return refuse("nothing_accepted");

    const { id } = edition;
    const act = drawn(state.given.randomness);
    const at = state.instant();
    keepWords(tx, id, act, "reason", reason);
    keepWords(tx, id, act, "checked", checked);
    keepStated(state, tx, id, act, stated);
    const settled = lastMove(state, edition.imported);
    for (const { finding } of taken) {
      const gaps = gapsHeld(state, id, finding).map(({ gap }) => gap);
      runIn(
        tx,
        sql`INSERT INTO ${ACCEPTED} (edition, act, finding, by_actor, at, credit, gaps, kept, settled, stands_since) VALUES (${id}, ${act}, ${finding}, ${ctx.caller}, ${at}, ${args.credit}, ${written(gaps)}, '[]', ${settled}, ${at})`,
      );
    }
    const findings = taken.map(({ finding }) => finding);
    keepDone(tx, doneOn(edition), { did: "accepted", by: ctx.caller, at, said: findings, act });
    tell(state, tx, tellingOf(edition), "accepted", findings);
    moved(tx, id);

    const why = new Map(judged.map((one) => [one.finding.finding, one.why]));
    const left = findingsHeld(state, id).flatMap(({ finding }) => {
      const code = why.has(finding) ? why.get(finding) : ("not_asked" as const);
      return code == null ? [] : [{ finding: findingRef(edition, finding), why: code }];
    });
    const now = editionOf(state, id) ?? edition;
    return accept({
      counts: {
        accepted: findings.length,
        ...(Object.fromEntries(LEFT.map((code) => [code, left.filter((one) => one.why === code).length])) as Record<
          C.LeftOut,
          number
        >),
      },
      accepted: findings.slice(0, IMPORT_PAGE_MAX).map((finding) => findingRef(edition, finding)),
      left: LEFT.flatMap((code) => left.filter((one) => one.why === code).slice(0, IMPORT_PAGE_MAX)),
      seen: seenAs(state, ctx, now, isCiting),
    });
  });
}

// ---- withdrawing ----

// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export async function withdrawRun(
  state: ImportState,
  ctx: CallContext,
  args: { readonly at: C.ImportedAsked; readonly findings: "all" | readonly string[]; readonly reason: string },
): Answer<
  { readonly withdrawn: readonly C.ImportedFindingRef[] },
  Refused | C.ImportedFindingUnknown | C.NotAccepted | C.TextMalformed
> {
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof withdrawRun>> => {
    const on = actedOn(state, ctx, args.at);
    if (!on.ok) return on;
    const edition = on.value;
    const reason = wordsOf(args.reason);
    if (reason === null) return refuse("text_malformed");
    const asked = findingsAsked(state, edition.id, args.findings);
    if (!asked.ok) return asked;
    const rows = asked.value.map(({ finding }) => ({ finding, row: lastAccepted(state, edition.id, finding) }));
    const standing = rows.filter(({ row }) => isAccepted(row));
    const others = rows.filter(({ row }) => !isAccepted(row)).map(({ finding }) => finding);
    if (standing.length === 0 || (args.findings !== "all" && others.length > 0))
      return refuseOf("not_accepted", others);
    const act = drawn(state.given.randomness);
    const at = state.instant();
    keepWords(tx, edition.id, act, "reason", reason);
    for (const { row } of standing)
      runIn(
        tx,
        sql`UPDATE ${ACCEPTED} SET withdrawn = ${act}, withdrawn_by = ${ctx.caller}, withdrawn_at = ${at} WHERE n = ${row?.n ?? null}`,
      );
    const findings = standing.map(({ finding }) => finding);
    keepDone(tx, doneOn(edition), { did: "acceptance_withdrawn", by: ctx.caller, at, said: findings, act });
    tell(state, tx, tellingOf(edition), "acceptance_withdrawn", findings);
    moved(tx, edition.id);
    return accept({ withdrawn: findings.map((finding) => findingRef(edition, finding)) });
  });
}

// ---- keeping ----

// canon:4k6wt1 — If the source withdraws or revises, the acceptance is raised for re-evaluation
export async function keepRun(
  state: ImportState,
  ctx: CallContext,
  args: {
    readonly at: C.ImportedAsked;
    readonly seen: string;
    readonly gaps: readonly C.GapStated[];
    readonly reason: string;
  },
): Answer<
  { readonly at: C.ImportedRef; readonly seen: C.EditionSeen },
  Refused | C.EditionMoved | C.NothingRaised | C.GapsUnstated | C.TextMalformed
> {
  const isCiting = await citedAt(state, ctx, args.at);
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof keepRun>> => {
    const on = actedOn(state, ctx, args.at);
    if (!on.ok) return on;
    const edition = on.value;
    const [reason, stated] = [wordsOf(args.reason), statedOf(args.gaps)];
    if (reason === null || stated === null) return refuse("text_malformed");
    if (seenAs(state, ctx, edition, isCiting) !== args.seen) return refuse("edition_moved");
    const names = new Set(stated.flatMap((one) => one.names));
    // One suspended can't be kept: it leaves by being withdrawn, or once its finding recreates again.
    const raised = standingAccepted(state, edition.id)
      .filter((row) => row.suspended === null)
      .map((row) => ({
        row,
        finding: String(row.finding),
        isRaised: raisedSince(state, edition, Number(row.settled)).length > 0,
        unstated: unstatedOf(state, row).map(({ gap }) => gap),
      }))
      .filter(({ isRaised, unstated }) => isRaised || unstated.length > 0);
    if (raised.length === 0) return refuse("nothing_raised");
    const lacking = raised.filter(({ unstated }) => unstated.some((gap) => !names.has(gap)));
    if (lacking.length > 0)
      return refuseOf(
        "gaps_unstated",
        lacking.map(({ finding }) => finding),
      );
    const act = drawn(state.given.randomness);
    const at = state.instant();
    keepWords(tx, edition.id, act, "reason", reason);
    keepStated(state, tx, edition.id, act, stated);
    runIn(
      tx,
      sql`INSERT INTO ${KEPT} (act, edition, by_actor, at) VALUES (${act}, ${edition.id}, ${ctx.caller}, ${at})`,
    );
    const settled = lastMove(state, edition.imported);
    for (const { row, unstated } of raised) {
      const gaps = [...json<readonly string[]>(row.gaps), ...unstated];
      const kept = [...json<readonly string[]>(row.kept), act];
      runIn(
        tx,
        sql`UPDATE ${ACCEPTED} SET gaps = ${written(gaps)}, kept = ${written(kept)}, settled = ${settled} WHERE n = ${row.n ?? null}`,
      );
    }
    keepDone(tx, doneOn(edition), { did: "acceptance_kept", by: ctx.caller, at, act });
    tell(
      state,
      tx,
      tellingOf(edition),
      "acceptance_kept",
      raised.map(({ finding }) => finding),
    );
    moved(tx, edition.id);
    const now = editionOf(state, edition.id) ?? edition;
    return accept({ at: refOf(edition), seen: seenAs(state, ctx, now, isCiting) });
  });
}

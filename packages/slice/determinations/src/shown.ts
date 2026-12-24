// A determination as a call reads it: whole, or as a list has it.

import type { AsData } from "@civicsmith/intake-file-safety";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { acceptedWork } from "@civicsmith/slice-import";
import type { Participant } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { resultsOf } from "./evidence.ts";
import { type Cure, curesWhere, type Determination, determinationHeld, type HeldNorm, type HeldRow } from "./held.ts";
import type { Eyes, View } from "./sight.ts";
import { normAnswers, restNow, standingOf, unplaced, unsettledBy } from "./standing.ts";
import { LOOKED } from "./tables.ts";
import { json, plain } from "./values.ts";

const seen = <T>(values: readonly (T | null)[]): readonly T[] => values.filter((one): one is T => one !== null);

/** What a finding reads now, `null` for one the call may not see. What `slice/import` says of an accepted one is known
 *  only by waiting, so it is left `null` here. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
function restShown(view: View, held: Determination, rest: Determination["says"]["rests"][number]): C.RestsOn | null {
  const now = restNow(view.eyes.state, held.project, rest);
  // A published edition is anybody's to read, whoever may see the question behind its finding.
  if (now.from === "published")
    return { from: "published", at: now.at, finding: now.finding, checkedAt: now.checkedAt };
  if (now.from === "accepted")
    return view.thing(now.finding.imported) === null ? null : { from: "accepted", finding: now.finding, work: null };
  const { unsettled: _unsettled, ...checked } = now;
  return view.question(now.finding) === null ? null : checked;
}

/** A row, `null` where the call may not see a passage of it. A calculation it may not see is a figure withheld. */
// canon:rq3rct — Measuring conduct against a norm
export function rowShown(view: View, { requires, did, reading, note }: HeldRow, isBenchmark: boolean): C.Row | null {
  const required = view.piece(requires);
  const done = did !== null && "piece" in did ? view.piece(did.piece) : null;
  if (required === null || (did !== null && "piece" in did && done === null)) return null;
  const shown = (): C.Did | null => {
    if (did === null) return null;
    if ("piece" in did) return did;
    const results = view.thing(did.calculation) === null ? null : resultsOf(view.eyes, did.calculation);
    const outOf = results?.denominator ?? null;
    return {
      calculation: did.calculation,
      value: results?.value ?? null,
      outOf: outOf === null ? null : { figure: outOf },
    };
  };
  return {
    requires: required,
    did: shown(),
    reading: isBenchmark && reading === "diverges" ? "below_benchmark" : reading,
    note: view.writtenOrNull(note),
  };
}

/** Whether the rows point the other way from what the member found: one that diverges from a norm found kept, or none
 *  but rows that align with one found not kept. Where a row is withheld and those told don't decide it, `null`. */
// canon:m3nb22 — A count is a disclosure
function isAtOdds({ outcome, rows }: HeldNorm, told: readonly HeldRow[]): boolean | null {
  if (outcome === "unclear") return false;
  const isDecided =
    outcome === "compliant"
      ? told.some(({ reading }) => reading === "diverges")
      : told.some(({ reading }) => reading !== "aligns");
  if (isDecided) return outcome === "compliant";
  if (told.length < rows.length) return null;
  return outcome === "noncompliant" && rows.length > 0;
}

function normShown(view: View, held: Determination, one: HeldNorm, isUnsettled: boolean): C.NormShown | null {
  if (view.thing(one.norm) === null) return null;
  // What a norm answers tells of the act's date, so it is withheld with the act; that a row reads below a benchmark, and
  // not as a breach, never is.
  const act = view.event(held.event);
  const eyes = act === null ? view.eyes.whole : view.eyes;
  const answers = normAnswers(eyes, one, act ?? eyes.event(held.event) ?? unplaced(held.event), held.office);
  if (answers === null) return view.shown(null, false);
  const isBenchmark = answers.binds.answer === "benchmark";
  const rows = one.rows.map((row) => ({ row, shown: rowShown(view, row, isBenchmark) }));
  return {
    norm: one.norm,
    portion: one.portion,
    outcome: isUnsettled ? "undetermined" : one.outcome,
    determined: one.outcome,
    inForce: act === null ? null : answers.inForce,
    binds: act === null ? null : answers.binds,
    rows: seen(rows.map(({ shown }) => shown)),
    disagrees: isAtOdds(
      one,
      rows.flatMap(({ row, shown }) => (shown === null ? [] : [row])),
    ),
    questions: seen(one.questions.map((question) => view.question(question))),
  };
}

// ---- cures ----

/** Whether a cure stands: nobody ended it, and the determination given as the cure is live and finds the later act
 *  compliant with the same norm. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export function cureStands(eyes: Eyes, { norm, portion, curedBy, ended }: Cure): boolean {
  if (ended !== null) return false;
  const by = determinationHeld(eyes.state, curedBy);
  if (by === null || by.supersededBy !== null || unsettledBy(eyes.state, by).length > 0) return false;
  return by.says.norms.some((one) => one.norm === norm && one.portion === portion && one.outcome === "compliant");
}
/** A cure as a call reads it on one of its two determinations, `null` where it may not see the other. */
export function cureShown(view: View, cure: Cure): C.CureShown | null {
  const { eyes } = view;
  const both = [cure.breach, cure.curedBy].every((id) => view.determination(id) !== null);
  if (!both || view.thing(cure.norm) === null) return null;
  return {
    cure: cure.id,
    breach: cure.breach,
    norm: cure.norm,
    portion: cure.portion,
    by: cure.curedBy,
    linkedBy: cure.by as Actor,
    at: cure.at,
    why: view.writtenOrNull(cure.why),
    ended:
      cure.ended === null ? null : { by: cure.ended.by as Actor, at: cure.ended.at, why: view.written(cure.ended.why) },
    stands: cureStands(eyes, cure),
  };
}

// ---- the whole ----

/** A determination as its page reads it, but for what is known only by waiting: what `slice/import` says of an accepted
 *  finding. */
export function shownAtOnce(eyes: Eyes, held: Determination): C.DeterminationShown {
  const view = eyes.view(held.project);
  const { says } = held;
  const standing = standingOf(view, held);
  const isUnsettled = standing.is === "undetermined";
  const event = view.event(held.event);
  // canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
  const actors = (event?.participants ?? []).filter(
    ({ entity }) => entity !== held.office && view.entity(entity) !== null,
  );
  const looked = eyes.state.rows(sql`SELECT * FROM ${LOOKED} WHERE determination = ${held.id} ORDER BY n`);
  const shown: Omit<C.DeterminationShown, "seen" | "withheld"> = {
    determination: held.id,
    project: held.project as C.DeterminationShown["project"],
    act: {
      event: event === null ? null : held.event,
      office: view.entity(held.office),
      shownBy: view.pieces(says.shownBy),
      actors: actors as readonly AsData<Participant>[],
    },
    rests: seen(says.rests.map((rest) => restShown(view, held, rest))),
    norms: seen(says.norms.map((one) => normShown(view, held, one, isUnsettled))),
    cause:
      says.cause === null ? null : { says: view.written(says.cause.says), shownBy: view.evidence(says.cause.shownBy) },
    comparison: says.comparison,
    supersedes:
      held.supersedes === null || says.why === null
        ? null
        : { determination: held.supersedes, why: view.written(says.why) },
    lookedAgain: looked.map((row) => ({
      by: String(row.by_actor) as Actor,
      at: String(row.at) as C.DeterminationShown["at"],
      why: view.written(json(row.says)),
    })),
    curedBy: seen(curesWhere(eyes.state, { breach: held.id }).map((cure) => cureShown(view, cure))),
    cures: seen(curesWhere(eyes.state, { by: held.id }).map((cure) => cureShown(view, cure))),
    standing,
    by: held.by as Actor,
    at: held.at,
  };
  const whole = { ...shown, withheld: view.withheld };
  return { ...whole, seen: seenAs(eyes, held, whole) };
}
/** How a determination read, as a mark that is another once anything it says is. */
// canon:343836 — A write over a stale base is never silently applied
const seenAs = ({ state }: Eyes, { id }: Determination, shown: object): C.DeterminationSeen =>
  sha256(`${state.secret()}\n${id}\n${canonicalJson(plain<JsonValue>(shown))}`) as string as C.DeterminationSeen;

/** A determination as its page reads it. */
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export async function determinationShown(eyes: Eyes, held: Determination): Promise<C.DeterminationShown> {
  const shown = shownAtOnce(eyes, held);
  const rests: C.RestsOn[] = [];
  for (const rest of shown.rests) {
    if (rest.from !== "accepted") {
      rests.push(rest);
      continue;
    }
    const work = await acceptedWork(eyes.state.given.importing, eyes.ctx, rest.finding);
    rests.push({ ...rest, work: work.ok ? (work.value as AsData<typeof work.value>) : null });
  }
  return { ...shown, rests };
}

export function determinationListed(eyes: Eyes, held: Determination): C.DeterminationListed {
  const shown = shownAtOnce(eyes, held);
  return {
    determination: shown.determination,
    project: shown.project,
    act: { event: shown.act.event, office: shown.act.office },
    norms: shown.norms.map(({ norm, portion, outcome, determined }) => ({ norm, portion, outcome, determined })),
    standing: shown.standing,
    withheld: shown.withheld,
    by: shown.by,
    at: shown.at,
  };
}

// What the packages above are answered of a finding, a figure and a breach. Each names a record or a pin of theirs, and
// what applies no sight is shown to nobody by this package.
import { canonicalJson, type Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { ActAndNorm } from "@civicsmith/slice-norm-answers";
import type * as C from "../contract.ts";
import { determinationSeen, eyesOn, judgedEyes, wholeEyes } from "./eyes.ts";
import { figureNow as figureOf, figurePin } from "./figures.ts";
import { findingNow, judgeFinding as judge } from "./findings.ts";
import {
  type DeterminationKept,
  determinationKept,
  latestLook,
  lineOf,
  looksAt,
  restsAt,
  supersededBy,
} from "./kept.ts";
import { heldShown, markOf, toldMarkOf } from "./reading.ts";
import { eventNow, isOurs, normAsked, normKey, officeNow } from "./spelling.ts";
import { breachStandsOf, ownSight, standingShown, standingTold } from "./standing.ts";
import { State } from "./state.ts";
import { CAUSE, DETERMINATION, JUDGED, RESTS } from "./tables.ts";
import { accept, orNullText, readAs, refuse } from "./values.ts";

export const judgeFinding: typeof C.judgeFinding = async (handle, ctx, project, asked) => {
  const judged = await judge(State.of(handle), ctx, project, asked);
  return judged.ok ? accept({ rests: judged.value.rests, pin: judged.value.pin }) : judged;
};
export const findingStands: typeof C.findingStands = (handle, pin) => {
  const { rests, because } = findingNow(State.of(handle), pin, "cited");
  return { rests, because };
};
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export const everNamed: typeof C.everNamed = (handle, id) => {
  const state = State.of(handle);
  const kept = determinationKept(state, id);
  const line = kept === null ? [] : lineOf(state, kept.line).filter(({ n }) => n <= kept.n);
  return line.flatMap(({ determination, norms, causeShownBy }) => {
    const rows = norms.flatMap((one) => one.rows).map(({ did }) => did);
    const said = state
      .rows(sql`SELECT shown_by FROM ${CAUSE} WHERE determination = ${determination} AND shown_by IS NOT NULL`)
      .flatMap((row) => readAs<readonly C.Evidence[]>(row.shown_by));
    const pins = looksAt(state, determination).flatMap(({ act }) => restsAt(state, act));
    return [
      ...rows.flatMap((did) => (did !== null && "calculation" in did ? [did.calculation] : [])),
      ...[...(causeShownBy ?? []), ...said].flatMap((one) => ("question" in one ? [one.question] : [])),
      ...pins.flatMap(({ pin }) => {
        const { rests } = findingNow(state, pin);
        return rests.from === "held" ? [rests.finding] : [];
      }),
    ];
  });
};
/** To a call that may not read the project's work, a figure of it reads as one it may not see. */
export const figureNow: typeof C.figureNow = (handle, ctx, project, from, stood) => {
  const state = State.of(handle);
  const eyes = eyesOn(state, ctx, project);
  if (eyes !== null) return figureOf(eyes, from, stood);
  if (stood === null) return refuse("calculation" in from ? "calculation_unknown" : "fact_unknown");
  return accept({
    figure: { from: null, value: null, grade: null, removed: [] },
    moved: false,
    pin: figurePin(state, from),
  });
};
export const breachStands: typeof C.breachStands = (handle, determination: Id<string>, within) => {
  const state = State.of(handle);
  const kept = determinationKept(state, determination);
  return kept === null ? null : breachStandsOf(state, kept, within ?? null);
};
export const determinationsSeen: typeof C.determinationsSeen = (handle, ctx, ids) => {
  const state = State.of(handle);
  return ids.map((id) => determinationSeen(state, ctx, id) !== null);
};
export const determinationsHeld: typeof C.determinationsHeld = (handle, ctx, ids) => {
  const state = State.of(handle);
  return ids.map((id) => {
    const seen = determinationSeen(state, ctx, id);
    return seen === null ? null : heldShown(seen.eyes, seen.kept);
  });
};

// ---- for a case, which may ask in turn ----

/** Whether one rests on a held finding not yet known to be published: known from the consumer's round on, which has the
 *  finding rest on the edition from then on. The prepared case isn't asked, since it may be what is asking. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
export const isPending = (state: State, determination: string): boolean =>
  restsAt(state, latestLook(state, determination).act).some(({ arm }) => arm === "held");

/** How one stands to the whole record, or as `eyes` are told it; `null` for one that is pending, which is never worked out
 *  here. */
const standingNow = (state: State, kept: DeterminationKept, eyes = wholeEyes(state, kept.project)) =>
  isPending(state, kept.determination) ? null : standingShown(eyes.showing(), kept);

export const determinationsOnFindings: typeof C.determinationsOnFindings = (handle, project, findings, within) => {
  const state = State.of(handle).during(within);
  const found = new Set<string>();
  for (const finding of new Set(findings))
    for (const row of state.rows(
      sql`SELECT DISTINCT d.n, d.determination FROM ${RESTS} r JOIN ${DETERMINATION} d ON d.determination = r.determination WHERE d.project = ${project} AND r.finding = ${finding} AND r.arm <> 'accepted' ORDER BY d.n`,
    ))
      found.add(String(row.determination));
  const asked = new Set<string>(findings);
  return [...found].flatMap((id): ReturnType<typeof C.determinationsOnFindings> => {
    const kept = determinationKept(state, id);
    if (kept === null) return [];
    // One made since in its place, of an act that the project isn't told it is of, took none there.
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    const own = judgedEyes(state, ownSight(state, kept.project), kept);
    if (supersededBy(state, id) !== null && standingTold(own, kept).is === "superseded") return [];
    const rests = restsAt(state, latestLook(state, id).act);
    if (!rests.some((one) => isOurs(one) && asked.has(one.finding))) return [];
    const { determination } = kept;
    const [event, office] = [eventNow(state, kept.event), officeNow(state, kept.office)];
    const standing = standingNow(state, kept, own);
    if (standing === null) return [{ determination, event, office, standing, mark: null, told: null }];
    return [
      {
        ...{ determination, event, office, standing },
        // It takes all that its norms rest on, so it is made only for who asks it: a round of a case asks which these are.
        get mark() {
          return markOf(state, [kept]);
        },
        get told() {
          return toldMarkOf(state, kept);
        },
      },
    ];
  });
};

/** The determinations made in a project against a norm, whose place none took, by the act and the norm that each names as
 *  they read today; in the order they were made. */
function byAct(state: State, project: string, norm: string): ReadonlyMap<string, readonly string[]> {
  const found = new Map<string, string[]>();
  for (const row of state.rows(
    sql`SELECT d.determination, d.event, d.office, j.portion FROM ${JUDGED} j JOIN ${DETERMINATION} d ON d.determination = j.determination WHERE j.norm = ${norm} AND d.project = ${project} AND NOT EXISTS (SELECT 1 FROM ${DETERMINATION} s WHERE s.supersedes = d.determination) ORDER BY d.n`,
  )) {
    const its = actKey(state, String(row.event), String(row.office), normKey(norm, orNullText(row.portion)));
    found.set(its, [...(found.get(its) ?? []), String(row.determination)]);
  }
  return found;
}
const actKey = (state: State, event: string, office: string, norm: string): string =>
  canonicalJson([eventNow(state, event), officeNow(state, office), norm]);
// canon:xq8p37 — A finding may rest on the uneven use of a policy alone
export const determinationsOfActs: typeof C.determinationsOfActs = (handle, of, within) => {
  const state = State.of(handle).during(within);
  // Many acts are asked of one norm at once, so what names it is read once.
  const held = new Map<string, ReturnType<typeof byAct>>();
  return of.map(({ project, event, office, norm, portion }: ActAndNorm) => {
    const under = canonicalJson([project, norm]);
    const all = held.get(under) ?? byAct(state, project, norm);
    held.set(under, all);
    return (all.get(actKey(state, event, office, normAsked(norm, portion))) ?? []).flatMap((id) => {
      const kept = determinationKept(state, id);
      return kept === null ? [] : [{ determination: kept.determination, standing: standingNow(state, kept) }];
    });
  });
};

// What changed for the better: a record of one matter, with what shows it, and what brought it about only where
// something besides the team's own acts shows that.

import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import { type Chain, chainOf } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type Barred, barredFrom, successActed } from "./acting.ts";
import { createBundle, rewriteSuccess } from "./bundles.ts";
import { isPastDay } from "./days.ts";
import { kept } from "./determining.ts";
import {
  type Asked,
  answersOf,
  askedOf,
  calculationsIn,
  doesShow,
  figureRead,
  judgeEvidence,
  judgeFigure,
  piecesIn,
} from "./evidence.ts";
import { type SaysSuccess, type Success, successHeld, successRead } from "./held.ts";
import { successId } from "./ids.ts";
import { DETERMINATIONS_MAX, DETERMINATIONS_PAGE_MAX, DETERMINATIONS_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, each, type Judged, refuse, refuseOf } from "./outcome.ts";
import { batches, pageOf } from "./pages.ts";
import { Penned } from "./penned.ts";
import { orderAfter } from "./positions.ts";
import { Eyes, type View } from "./sight.ts";
import { type DeterminationsState, runIn } from "./state.ts";
import { SUCCESS } from "./tables.ts";
import { limitOf } from "./values.ts";
import { act, keepAct, newAct } from "./write.ts";

const { statement: STATEMENT, note: NOTE } = DETERMINATIONS_TEXT_MAX;

type SuccessRefused =
  | "arguments_malformed"
  | Barred
  | C.TextMalformed
  | C.DeterminationUnknown
  | "event_unknown"
  | C.EvidenceRefused
  | "calculation_unknown"
  | "fact_unknown"
  | C.DayMalformed
  | C.SuccessUnshown
  | C.CauseOwnActOnly
  | C.OwnActsUnreadable
  | C.SuccessUnknown
  | C.AlreadyRevised
  | C.TooMany;

// ---- whether something besides the team's own act shows a cause ----

/** What a leg names, by the ids an own act could have. */
function namedByLeg(target: LegTarget): readonly Id<string>[] {
  switch (target.kind) {
    case "content":
      return [target.document];
    case "published_case":
      return [target.case];
    case "imported_finding":
      return [target.imported];
    case "standard":
      return [target.norm];
    case "calculation":
      return [target.calculation];
    case "occurrence":
      return [target.obligation];
    case "derived_connection":
      return [target.from, target.to];
    // What a question under it rests on is asked of that question.
    case "inquiry":
      return [];
  }
}
/** Everything the findings of a chain rest on, through every question under them: what supports each, and no hunch. */
function restsOn({ facts, findings }: Chain): readonly Id<string>[] {
  const named = [...findings].flatMap(([key, { legs }]) =>
    legs.flatMap(({ target }, at) => {
      const fact = facts.get(key)?.[at];
      return fact === undefined || fact.hunch || fact.role !== "supports" ? [] : namedByLeg(target);
    }),
  );
  return [...new Set(named)];
}
/** What the evidence of a cause is: something besides the team's own act, nothing besides, or it can't be told. */
type Cause = "other" | "own_alone" | "untold";

/** Whether what is given to show a cause is something other than the team's own act. A question is judged by what each
 *  answer that stands on it rests on. */
// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
async function causeShown(
  state: DeterminationsState,
  ctx: CallContext,
  project: string,
  evidence: readonly C.EvidenceAsked[],
): Promise<Cause> {
  const { ownActs } = state;
  if (ownActs === null) return "untold";
  const eyes = new Eyes(state, ctx);
  let isUntold = false;
  const isOther = (ids: readonly Id<string>[]): boolean => {
    if (ids.length === 0) return false;
    const own = ownActs(ids);
    if (own === null) isUntold = true;
    return own?.some((one) => !one) === true;
  };
  for (const one of evidence) {
    if ("piece" in one) {
      if (isOther([one.piece.document as Id<string>])) return "other";
      continue;
    }
    const question = eyes.question(one.question);
    for (const { version } of question === null ? [] : answersOf(state, question, project)) {
      const chain = await chainOf(state.given.inquiries, ctx, {
        question: one.question as Id<string>,
        version,
        stands: new Map(),
        audience: "team",
        credits: [],
      });
      if (!chain.ok) {
        isUntold = true;
        continue;
      }
      if (isOther(restsOn(chain.value))) return "other";
      if (!chain.value.whole) isUntold = true;
    }
  }
  return isUntold ? "untold" : "own_alone";
}

// ---- recording ----

function judgeMatter(
  eyes: Eyes,
  matter: C.SuccessAsked["matter"],
): Judged<SaysSuccess["matter"], C.DeterminationUnknown | "event_unknown" | "question_unknown"> {
  if ("determination" in matter) {
    const held = eyes.determination(matter.determination);
    return held === null
      ? refuseOf("determination_unknown", [matter.determination])
      : accept({ determination: held.id });
  }
  if ("event" in matter) {
    const event = eyes.event(matter.event);
    return event === null ? refuseOf("event_unknown", [matter.event]) : accept({ event: event.id });
  }
  const question = eyes.question(matter.question);
  return question === null ? refuseOf("question_unknown", [matter.question]) : accept({ question: question.id });
}

/** The record one is to take the place of, of the same project. */
function judgeReplaced(
  eyes: Eyes,
  { project, replaces }: C.SuccessAsked,
): Judged<Success | null, Barred | C.SuccessUnknown | C.AlreadyRevised> {
  if (replaces === null) return accept(null);
  const acted = successActed(eyes, replaces.success);
  if (!acted.ok) return acted;
  if (acted.value.project !== project) return refuseOf("success_unknown", [replaces.success]);
  const { replacedBy } = acted.value;
  return replacedBy === null ? acted : refuseOf("already_revised", [replacedBy]);
}

function judgeSuccess(
  eyes: Eyes,
  stated: C.SuccessAsked,
  asked: Asked,
  cause: Cause | null,
  penned: Penned,
): Judged<{ readonly says: SaysSuccess; readonly replaced: Success | null }, SuccessRefused> {
  const { project } = stated;
  const matter = judgeMatter(eyes, stated.matter);
  if (!matter.ok) return matter;
  const says = penned.take("says", stated.says, STATEMENT);
  if (!says.ok) return says;
  if (!isPastDay(eyes.state, stated.on)) return refuse("day_malformed");
  const shownBy = judgeEvidence(eyes, asked, stated.shownBy);
  if (!shownBy.ok) return shownBy;
  if (!doesShow(eyes, project, shownBy.value)) return refuse("success_unshown");
  if (stated.figures.length > DETERMINATIONS_MAX.figures) return refuseOf("too_many", ["figures"]);
  // canon:m0pr7j — A success record may carry figures computed from cited sources
  const figures = each(
    stated.figures,
    ({ label, from }, place): Judged<SaysSuccess["figures"][number], SuccessRefused> => {
      const named = penned.take(`figure ${place}`, label, NOTE);
      if (!named.ok) return named;
      const figure = judgeFigure(eyes, asked, from);
      return figure.ok ? accept({ label: named.value, from: figure.value.from }) : figure;
    },
  );
  if (!figures.ok) return figures;
  const sequence = penned.takeOrNull("sequence", stated.sequence, STATEMENT);
  if (!sequence.ok) return sequence;
  let brought: SaysSuccess["cause"] = null;
  if (stated.cause !== null) {
    const said = penned.take("cause", stated.cause.says, STATEMENT);
    if (!said.ok) return said;
    const evidence = judgeEvidence(eyes, asked, stated.cause.shownBy);
    if (!evidence.ok) return evidence;
    if (cause !== "other") return refuse(cause === "untold" ? "own_acts_unreadable" : "cause_own_act_only");
    brought = { says: said.value, shownBy: evidence.value };
  }
  const replaced = judgeReplaced(eyes, stated);
  if (!replaced.ok) return replaced;
  const why = penned.takeOrNull("why", stated.replaces?.why ?? null, STATEMENT);
  if (!why.ok) return why;
  return accept({
    says: {
      matter: matter.value,
      says: says.value,
      on: stated.on,
      shownBy: shownBy.value,
      figures: figures.value,
      sequence: sequence.value,
      cause: brought,
      why: why.value,
    },
    replaced: replaced.value,
  });
}

// canon:fnwdmj — Success record
export async function recordRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: C.SuccessAsked,
): Answer<{ readonly success: C.SuccessShown }, SuccessRefused> {
  const { project, cause, shownBy } = args;
  const barred = barredFrom(new Eyes(state, ctx), project);
  if (barred !== null) return refuse(barred);
  const asked = await askedOf(state, ctx, {
    pieces: [...piecesIn(shownBy), ...piecesIn(cause?.shownBy ?? [])],
    calculations: calculationsIn(args.figures.slice(0, DETERMINATIONS_MAX.figures).map(({ from }) => from)),
  });
  const found =
    cause === null ? null : await causeShown(state, ctx, project, cause.shownBy.slice(0, DETERMINATIONS_MAX.evidence));
  const done = await act(state, ctx, (tx): Judged<C.SuccessId, SuccessRefused> => {
    const eyes = new Eyes(state, ctx);
    const again = barredFrom(eyes, project);
    if (again !== null) return refuse(again);
    const penned = new Penned(newAct(state));
    const judged = judgeSuccess(eyes, args, asked, found, penned);
    if (!judged.ok) return judged;
    const { says, replaced } = judged.value;
    const id = createBundle(state, tx, ctx, "success_record", project) as C.SuccessId;
    const matter = String(Object.values(says.matter)[0]);
    runIn(
      tx,
      sql`INSERT INTO ${SUCCESS} (success, project, matter, by_actor, at, act, says, replaces) VALUES (${id}, ${project}, ${matter}, ${ctx.caller}, ${state.instant()}, ${penned.act}, ${kept(says)}, ${replaced?.id ?? null})`,
    );
    if (replaced !== null) runIn(tx, sql`UPDATE ${SUCCESS} SET replaced_by = ${id} WHERE success = ${replaced.id}`);
    keepAct(state, tx, ctx, { bundle: id, project }, "success_recorded", penned);
    rewriteSuccess(state, tx, ctx, successNow(state, id));
    return accept(id);
  });
  return done.ok ? accept({ success: successShown(new Eyes(state, ctx), successNow(state, done.value)) }) : done;
}
function successNow(state: DeterminationsState, id: string): Success {
  const held = successHeld(state, id);
  if (held === null) throw new TypeError("determinations: a success record just written is not held");
  return held;
}

// ---- reading ----

function matterShown(view: View, { matter }: SaysSuccess): C.SuccessShown["matter"] {
  const { eyes } = view;
  const isSeen =
    "determination" in matter
      ? eyes.determination(matter.determination) !== null
      : "event" in matter
        ? eyes.event(matter.event) !== null
        : view.question(matter.question) !== null;
  return view.shown(matter, isSeen);
}

export function successShown(eyes: Eyes, held: Success): C.SuccessShown {
  const view = eyes.view(held.project);
  const { says } = held;
  const shown: Omit<C.SuccessShown, "withheld"> = {
    success: held.id,
    project: held.project as Id<string>,
    matter: matterShown(view, says),
    says: view.written(says.says),
    on: says.on,
    shownBy: view.evidence(says.shownBy),
    figures: says.figures.map(({ label, from }) => ({ label: view.written(label), ...figureRead(view, from) })),
    sequence: view.writtenOrNull(says.sequence),
    cause:
      says.cause === null ? null : { says: view.written(says.cause.says), shownBy: view.evidence(says.cause.shownBy) },
    replaces:
      held.replaces === null || says.why === null ? null : { success: held.replaces, why: view.written(says.why) },
    replacedBy: held.replacedBy,
    by: held.by as Actor,
    at: held.at,
  };
  return { ...shown, withheld: view.withheld };
}

export async function readRun(
  state: DeterminationsState,
  ctx: CallContext,
  { success }: { readonly success: string },
): Answer<{ readonly success: C.SuccessShown }, C.SuccessUnknown> {
  const eyes = new Eyes(state, ctx);
  const id = successId(success);
  const held = id === null ? null : successHeld(state, id);
  if (held === null || eyes.sees(held.project) === null) return refuse("success_unknown");
  return accept({ success: successShown(eyes, held) });
}

export async function listRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: {
    readonly project: string | null;
    readonly about: string | null;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<C.DeterminationsPage<C.SuccessShown>, C.PositionMalformed> {
  const { project, about } = args;
  const list = ["success", project, about];
  const from = orderAfter(state, list, args.after, Number.MAX_SAFE_INTEGER);
  if (!from.ok) return from;
  const eyes = new Eyes(state, ctx);
  const rows = batches(from.value, (after) =>
    state.rows(
      sql`SELECT * FROM ${SUCCESS} WHERE replaced_by IS NULL AND n < ${after} AND (${project} IS NULL OR project = ${project}) AND (${about} IS NULL OR matter = ${about}) ORDER BY n DESC LIMIT 100`,
    ),
  );
  const page = await pageOf(state, list, rows, limitOf(args.limit, DETERMINATIONS_PAGE_MAX), (row) => {
    const held = successRead(row);
    if (eyes.sees(held.project) === null) return null;
    const shown = successShown(eyes, held);
    // To list by a matter the call may not see answers none, as by an id that names nothing.
    // canon:yw3b6b — A hidden project answers as an id that names nothing
    return about !== null && shown.matter === null ? null : shown;
  });
  return accept(page);
}

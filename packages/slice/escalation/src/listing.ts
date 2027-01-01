// What is read of escalations: one whole, the lists, and what was done to one.
import type { Instant } from "@civicsmith/kernel-grammar";
import { shapes } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { ActionId } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { type ArgsOf, ESCALATION_PAGE_MAX, look, type RunOf } from "./declare.ts";
import { type Did, STAGES } from "./effects.ts";
import { endingTold } from "./exit.ts";
import { actionSeen, escalationSeen, readerOf, type Seen, seenIn, whyOf } from "./eyes.ts";
import { type FactKept, factsSeen } from "./facts.ts";
import { breachSeen } from "./opening.ts";
import { pageOf, State, textOrNull } from "./state.ts";
import { ACT, ANSWERED, ATTACHED, ENDED, ESCALATION } from "./tables.ts";
import { accept, limitOf, number, oneOf, orNull, parsed, parser, refuse, text } from "./values.ts";
import { listed, whole } from "./whole.ts";

const STATES = ["open", "suspended", "stopped", "ended"] as const satisfies readonly C.EscalationState[];
export const PARSE = {
  read: parser<ArgsOf<typeof C.readEscalation>>({ escalation: text }),
  list: parser<ArgsOf<typeof C.escalations>>({
    project: orNull(text),
    determination: orNull(text),
    stage: orNull(oneOf(STAGES)),
    state: orNull(oneOf(STATES)),
    after: orNull(text),
    limit: number,
  }),
  history: parser<ArgsOf<typeof C.escalationHistory>>({ escalation: text, after: orNull(text), limit: number }),
};
// canon:3vfby0 — The proposal is computed from the record at the time of reading
export const readEscalation: typeof C.readEscalation = look("read_escalation", PARSE.read, {
  purpose:
    "Reads one escalation whole: the stage it stands at and the stages it may go to next, the actions attached with their dates, how the office's responses were judged, and what ending it asks. `pursues` names the rules it is about, and `exit` says of each how it reads now and what settles it: a cure, whose `by` tells a later act that followed the rule from the act itself undone, so never tell the one as the other; or that the evidence now shows no breach, which is never something put right. An outcome speaks of the `part` of the rule that is named beside it, or of all of it where that is null: never tell one without its part and what wasn't looked at. `breach` as `none_shown` says that no rule reads as not followed now, and not that there was no breach. Say of nothing withheld what it may be. `removed` names a document from which something was removed that bore on the act's day, on whether such a rule was in force or binds the office, or on what was done, and the day: say so, and that the answer is what is left. An edge's own `removed` names one that was read of the event a date goes by: say so too.",
  args: shapes.record("Which escalation.", { escalation: shapes.text("The escalation's id.") }),
});
export const runRead: RunOf<typeof C.readEscalation> = async (state, ctx, { escalation }) => {
  const one = escalationSeen(state, ctx, escalation);
  return one === null ? refuse("escalation_unknown") : accept({ escalation: await whole(state, one) });
};

// ---- the lists ----

const place = {
  after: shapes.orNull(shapes.text("The position the page before answered as `next`, or null for the first page.")),
  limit: shapes.whole("How many to answer at most.", { least: 1, most: ESCALATION_PAGE_MAX }),
};

export const escalations: typeof C.escalations = look("escalations", PARSE.list, {
  purpose:
    "Lists the escalations, newest first: each presses an office, stage by stage, over a rule that the evidence showed it did not follow. `breach` as `none_shown` says that no rule reads as not followed now, and not that there was no breach. `ended` as `no_breach` names no part of a rule: read the escalation before you say what the evidence shows, and never tell that without the part it speaks of and what wasn't looked at.",
  args: shapes.record("What to list by, each null for any, and which page.", {
    project: shapes.orNull(shapes.text("A project's id.")),
    determination: shapes.orNull(shapes.text("A determination's id; every escalation of the same breach is listed.")),
    stage: shapes.orNull(shapes.word("The stage it stands at.", STAGES)),
    state: shapes.orNull(shapes.word("How it stands.", STATES)),
    ...place,
  }),
});
/** The escalations of a line, or of a project, or all, under a place in their order. */
export function escalationRows(
  state: State,
  { line, project }: { readonly line: string | null; readonly project: string | null },
  under: number,
  most: number,
): readonly Row[] {
  const where =
    line !== null
      ? sql`SELECT * FROM ${ESCALATION} WHERE line = ${line} AND (${project} IS NULL OR project = ${project}) AND n < ${under} ORDER BY n DESC LIMIT ${most}`
      : project !== null
        ? sql`SELECT * FROM ${ESCALATION} WHERE project = ${project} AND n < ${under} ORDER BY n DESC LIMIT ${most}`
        : sql`SELECT * FROM ${ESCALATION} WHERE n < ${under} ORDER BY n DESC LIMIT ${most}`;
  return state.rows(where);
}
// canon:m3nb22 — A count is a disclosure
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const runEscalations: RunOf<typeof C.escalations> = async (state, ctx, { after, limit, ...by }) => {
  const breach = by.determination === null ? null : breachSeen(state, ctx, by.determination);
  const none =
    (by.determination !== null && breach === null) ||
    (by.project !== null && readerOf(state, ctx, by.project) === null);
  return pageOf(
    state,
    JSON.stringify(["escalations", by.project, by.determination, by.stage, by.state]),
    { after, limit: limitOf(limit, ESCALATION_PAGE_MAX) },
    (under, most) =>
      none ? [] : escalationRows(state, { line: breach?.first ?? null, project: by.project }, under, most),
    (row) => {
      const one = breach?.told.has(String(row.opened_on)) === false ? null : seenIn(state, ctx, row);
      if (one === null) return null;
      const { stands } = one;
      const asked = (by.stage ?? stands.stage) === stands.stage && (by.state ?? stands.state) === stands.state;
      return asked ? listed(state, one) : null;
    },
  );
};

/** The escalations of a line, for the packages above. */
// canon:e7erc9 — The plan never moves an escalation
export const escalationsOf: typeof C.escalationsOf = (handle, ctx, determination) => {
  const state = State.of(handle).during(ctx);
  const breach = breachSeen(state, ctx, determination);
  const all = Number.MAX_SAFE_INTEGER;
  const rows = breach === null ? [] : escalationRows(state, { line: breach.first, project: null }, all, all);
  return rows.flatMap((row) => {
    const one = breach?.told.has(String(row.opened_on)) === false ? null : seenIn(state, ctx, row);
    return one === null ? [] : [listed(state, one)];
  });
};

// ---- what was done to one ----

/** What was done to an escalation, the oldest first, as it is kept: whoever shows it judges what the call may see. */
export type ActDone = {
  /** Its place among all acts. */
  readonly n: number;
  readonly did: Did;
  readonly at: Instant;
  readonly action: ActionId | null;
  readonly to: C.Stage | null;
  readonly ending: C.EscalationEnding | null;
};
export const actsDone = (state: State, escalation: string): readonly ActDone[] =>
  actRows(state, escalation, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER)
    .map((row) => ({
      n: Number(row.n),
      did: String(row.did) as Did,
      at: String(row.at) as Instant,
      action: textOrNull(row.action) as ActionId | null,
      to: textOrNull(row.to_stage) as C.Stage | null,
      ending: textOrNull(row.ending) as C.EscalationEnding | null,
    }))
    .toReversed();
/** Its acts under a place in their order, the newest first, each with what it set. */
const actRows = (state: State, escalation: string, under: number, most: number): readonly Row[] =>
  state.rows(
    sql`SELECT a.n, a.act, a.did, a.by_actor, a.at, t.action, m.from_stage, m.to_stage, m.facts, e.ending FROM ${ACT} a LEFT JOIN ${ATTACHED} t ON t.act = a.act LEFT JOIN ${ANSWERED} m ON m.act = a.act LEFT JOIN ${ENDED} e ON e.act = a.act WHERE a.over_bundle = ${escalation} AND a.n < ${under} ORDER BY a.n DESC LIMIT ${most}`,
  );

export const escalationHistory: typeof C.escalationHistory = look("escalation_history", PARSE.history, {
  purpose: "Reads what members did to an escalation, the newest first, with who did it, when and why.",
  args: shapes.record("Which escalation, and which page.", {
    escalation: shapes.text("The escalation's id."),
    ...place,
  }),
});
/** One act as the call may see it; `null` for the attaching of an action it may not see, which the page alone tells. */
// canon:maxbp9 — Nothing the machine writes moves an escalation, and every escalation act is kept with who, when and why, never edited
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
function actShown(state: State, one: Seen, row: Row): C.EscalationAct | null {
  const { reader } = one;
  const action = textOrNull(row.action) as C.EscalationAct["action"];
  if (action !== null && !actionSeen(state, reader, action)) return null;
  const act = String(row.act) as C.EscalationActId;
  const kept = row.facts === null ? [] : parsed<readonly FactKept[]>(row.facts);
  const metBy = factsSeen(state, reader, kept);
  const did = String(row.did) as Did as C.EscalationAct["did"];
  const ending = row.ending === null ? null : endingTold(state, one);
  return {
    act,
    did,
    stages:
      row.from_stage === null ? null : { from: String(row.from_stage) as C.Stage, to: String(row.to_stage) as C.Stage },
    action,
    metBy: did === "advanced" ? metBy : [],
    ending,
    by: String(row.by_actor) as Actor,
    at: String(row.at) as C.EscalationAct["at"],
    why: whyOf(state, reader, act),
    withheld: metBy.length < kept.length || (row.ending !== null && ending === null),
  };
}
export const runHistory: RunOf<typeof C.escalationHistory> = async (state, ctx, { escalation, after, limit }) => {
  const one = escalationSeen(state, ctx, escalation);
  if (one === null) return refuse("escalation_unknown");
  const page = pageOf(
    state,
    JSON.stringify(["history", one.escalation]),
    { after, limit: limitOf(limit, ESCALATION_PAGE_MAX) },
    (under, most) => actRows(state, one.escalation, under, most),
    (row) => actShown(state, one, row),
  );
  return page.ok ? accept(page.value) : page;
};

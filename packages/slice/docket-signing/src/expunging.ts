// Why an owner let a document in again, or said what they did of numbers, removed for good.
import { documentFacts } from "@civicsmith/intake-capture";
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, append, askHoldOf, type ExpungeGround, expunge, sql } from "@civicsmith/kernel-store";
import { CASE_KIND } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { reasonOf } from "./letting.ts";
import { isTold } from "./numbers.ts";
import { reasonGiven } from "./prepare.ts";
import { documentsOf, type Sought, takenBy } from "./removed.ts";
import { isSession, type ReasonAt, runIn, State, sees } from "./state.ts";
import { EXPUNGED, LET_IN, NUMBERS, REASONS, UNDER_HOLD } from "./tables.ts";
import { accept, fact, must, refuse, refuseWith } from "./values.ts";

/** The reason held at a place, where it is held and the call may see what it is about. */
function heldAt(state: State, ctx: CallContext, place: C.ReasonPlace): ReasonAt | null {
  if (place.at === "numbers") {
    const [row] = state.rows(sql`SELECT * FROM ${NUMBERS} WHERE said = ${place.said}`);
    if (row === undefined || !isTold(state, ctx, row)) return null;
    return reasonAt(state, { kind: "numbers", which: place.said });
  }
  const of = parseId(CASE_KIND, place.case);
  if (!of.ok) return null;
  const by = { case: of.value, entry: place.entry };
  const [row] = state.rows(sql`SELECT 1 FROM ${LET_IN} WHERE case_id = ${by.case} AND entry = ${by.entry}`);
  if (row === undefined) return null;
  return isHidden(state, ctx, takenBy(state, by)) ? null : reasonAt(state, { kind: "let_in", which: reasonOf(by) });
}
/** Whether what a deletion took is held and the call may not see it. Of an archive taken by its digest that is whoever
 *  sees none of the documents that have those bytes. Of what the record gave up nothing is left to see or not to see. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function isHidden(state: State, ctx: CallContext, { documents, files }: Sought): boolean {
  const isSeen = (one: Id<string>): boolean => heldAndVisible(state.given.record, ctx, one).ok;
  if (documents.length > 0)
    return documents.some((one) => documentFacts(state.given.capturing, [one])[0] != null && !isSeen(one));
  const own = documentsOf(state, files);
  return own.length > 0 && !own.some(isSeen);
}
function reasonAt(state: State, { kind, which }: Omit<ReasonAt, "project">): ReasonAt | null {
  const [row] = state.rows(sql`SELECT project FROM ${REASONS} WHERE kind = ${kind} AND which = ${which}`);
  return row === undefined ? null : { kind, which, project: String(row.project) };
}

/** What a reason is named by where the call sees others that go with it and not its project: the published case it is of,
 *  so that what goes is never taken for one member's own; or, said of a finding, the statement. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function publicNameOf(state: State, { kind, which }: ReasonAt): Id<string> {
  if (kind === "let_in") return which.slice(0, which.lastIndexOf("#")) as Id<string>;
  const [row] = state.rows(sql`SELECT case_id FROM ${NUMBERS} WHERE said = ${which}`);
  return String(row?.case_id ?? which) as Id<string>;
}

type Asked = {
  readonly places: readonly C.ReasonPlace[];
  readonly ground: ExpungeGround;
  readonly reason: string;
};
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export async function expungeRun(state: State, ctx: CallContext, { places, ground, reason }: Asked) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  const why = reasonGiven(reason);
  if (!why.ok) return why as { readonly ok: false; readonly code: "text_malformed" };
  if (ground.ground === "lawful_demand" && !state.given.demandKinds().includes(ground.demandKind))
    return refuse("demand_kind_unlisted");
  const found = (): readonly ReasonAt[] | ReturnType<typeof nothingAt> => {
    const reasons = new Map<string, ReasonAt>();
    for (const place of places) {
      const one = heldAt(state, ctx, place);
      if (one === null) return nothingAt(place);
      reasons.set(`${one.kind} ${one.which}`, one);
    }
    return [...reasons.values()];
  };
  const first = found();
  if ("ok" in first) return first;
  const projects = [...new Set(first.map((one) => one.project as Id<string>))];
  const [project, ...more] = projects;
  // One answer covers one act, so of several projects it is asked of the whole team, and a hold on any of them that the
  // call sees covers it too.
  const over = project === undefined || more.length > 0 ? null : project;
  const target = over === null ? ({ form: "whole" } as const) : ({ form: "bundle", bundle: over } as const);
  // Whoever sees the published case may not see its project, and then no hold on that is told them.
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const unseen = !projects.some((one) => sees(ctx, one));
  const about = first.map((one) => {
    const project = one.project as Id<string>;
    return unseen || sees(ctx, project) ? project : publicNameOf(state, one);
  });
  const asking = { over: target, ground: ground.ground, about: [...new Set(about)], unseen };
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  return askHoldOf(state.given.store, asking, (hold) => {
    const now = found();
    if ("ok" in now) return now;
    return state.transact(ctx, (tx) => {
      let at: Instant | null = null;
      for (const { kind, which, project } of now) {
        const gone = expunge(tx, REASONS, { kind, which, project }, ground, ctx.caller, hold);
        if (!gone.ok) {
          const { code } = gone;
          if (code === "ground_incomplete" || code === "hold_in_place" || code === "hold_unknown") return refuse(code);
          throw new TypeError(`docket-signing: a reason held was not expunged (${code})`);
        }
        at = gone.value.at;
        must(append(tx, EXPUNGED, { kind, which, at, why: why.value }), "why a reason was expunged");
        if (hold.stands === false) continue;
        const stood = hold.stands === null ? "unknown" : "in_place";
        runIn(
          tx,
          sql`INSERT INTO ${UNDER_HOLD} (position, kind, which, project, over, ground, by_actor, at, hold) VALUES ((SELECT coalesce(max(position), 0) + 1 FROM ${UNDER_HOLD}), ${kind}, ${which}, ${project}, ${over}, ${ground.ground}, ${ctx.caller}, ${at}, ${stood})`,
        );
      }
      return at === null ? refuse("nothing_there") : accept({ at });
    });
  });
}
const nothingAt = (place: C.ReasonPlace) =>
  refuseWith("nothing_there", place.at === "let_in" ? [fact("entry", place.entry)] : []);

/** The most a page of the feed holds. */
const FEED_MAX = 200;
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const signingExpungedUnderHold: typeof C.signingExpungedUnderHold = (signing, after, limit) => {
  const state = State.of(signing);
  const most = Number.isSafeInteger(limit) ? Math.min(Math.max(limit, 1), FEED_MAX) : 1;
  const rows = state.rows(
    sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${Number(after ?? 0)} ORDER BY position LIMIT ${most}`,
  );
  const expunged = rows.map((row) => {
    const [of = "", entry = ""] = String(row.which).split("#");
    return {
      position: Number(row.position) as C.SigningPosition,
      what:
        row.kind === "let_in"
          ? { letIn: { case: of as Id<"CASE">, entry: Number(entry) } }
          : { numbers: String(row.which) as C.NumbersSaid["said"] },
      project: String(row.project) as Id<string>,
      over: row.over === null ? null : (String(row.over) as Id<string>),
      ground: String(row.ground) as ExpungeGround["ground"],
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      hold: String(row.hold) as "in_place" | "unknown",
    };
  });
  return { expunged, next: expunged.at(-1)?.position ?? after };
};

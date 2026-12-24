// Litigation holds: placed and released by any member who may see what they are on, at once and alone.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, type Row, sql } from "@civicsmith/kernel-store";
import { draftHoldReleased } from "@civicsmith/slice-case-drafts";
import type * as C from "../contract.ts";
import type { ActionActId, HoldOn, LitigationHold, LitigationHoldId } from "../contract.ts";
import { act } from "./acting.ts";
import type { Action } from "./action.ts";
import { entrySeen, heldShown } from "./entry.ts";
import { HOLD_ID, holdId } from "./ids.ts";
import { ACTION_PAGE_MAX, ACTION_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, must, refuse, refuseOf } from "./outcome.ts";
import { pageOf } from "./positions.ts";
import { cameOf, cameShown, type From, fromSeen, holdSaid } from "./pressure.ts";
import { heldJudged, keepAccount } from "./recording.ts";
import { Eyes, Sight } from "./sight.ts";
import { type ActionState, isSession, runIn } from "./state.ts";
import { ACTION, ENTRY, HOLD, NOTICE, RECEIPT, UNNEEDED } from "./tables.ts";
import { bit, json, limitOf, plain, textOrNull } from "./values.ts";
import { isDayPast } from "./when.ts";
import { judged, keepText } from "./words.ts";
import { keepAct, newAct } from "./write.ts";

type Target = {
  readonly kind: "action" | "entry" | "case" | "project";
  readonly target: string;
  readonly action: Action | null;
  readonly project: Id<string> | null;
};
type TargetRefused = C.ActionUnknown | C.EntryUnknown | "case_unknown" | "project_absent";

/** What a hold is to be on, where the call may see it, in a project the member has not joined too. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
function targetOf(eyes: Eyes, on: C.HoldOnAsked): Judged<Target, TargetRefused> {
  if ("action" in on) {
    const action = eyes.action(on.action);
    if (action === null) return refuse("action_unknown");
    return accept({ kind: "action", target: action.id, action, project: action.project });
  }
  if ("entry" in on) {
    const seen = entrySeen(eyes, on.entry);
    if (seen === null) return refuseOf("entry_unknown", [on.entry]);
    return accept({ kind: "entry", target: seen.entry.id, action: seen.action, project: seen.action.project });
  }
  if ("case" in on) {
    const read = eyes.state.given.cases(eyes.ctx, on.project, on.case);
    if (read === null) return refuse("case_unknown");
    return accept({ kind: "case", target: read.case, action: null, project: read.project });
  }
  if (!eyes.project(on.project)) return refuse("project_absent");
  return accept({ kind: "project", target: on.project, action: null, project: on.project as Id<string> });
}

export type Hold = {
  readonly n: number;
  readonly id: LitigationHoldId;
  readonly bundle: string | null;
  readonly kind: Target["kind"];
  readonly target: string;
  readonly action: string | null;
  readonly project: Id<string> | null;
  readonly act: ActionActId;
  readonly by: Actor;
  readonly at: Instant;
  readonly from: From | null;
  readonly released: { readonly by: Actor; readonly at: Instant; readonly act: ActionActId } | null;
};
const holdRead = (row: Row): Hold => ({
  n: Number(row.n),
  id: String(row.hold) as LitigationHoldId,
  bundle: textOrNull(row.bundle),
  kind: String(row.kind) as Hold["kind"],
  target: String(row.target),
  action: textOrNull(row.action),
  project: textOrNull<Id<string>>(row.project),
  act: String(row.act) as ActionActId,
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  from: row.from_what === null ? null : json<{ readonly from: From }>(row.from_what).from,
  released:
    row.released_at === null
      ? null
      : {
          by: String(row.released_by) as Actor,
          at: String(row.released_at) as Instant,
          act: String(row.released_act) as ActionActId,
        },
});
export const holdsHeld = (state: ActionState): readonly Hold[] =>
  state.rows(sql`SELECT * FROM ${HOLD} ORDER BY n`).map(holdRead);

/** Whether the call may see what a hold is on. */
export function seesHold(eyes: Eyes, { action, project, target, kind }: Hold): boolean {
  if (action !== null) return eyes.action(action) !== null;
  if (project === null) return false;
  return eyes.project(project) || (kind === "case" && eyes.state.given.cases(eyes.ctx, project, target) !== null);
}
function holdSeen(eyes: Eyes, id: unknown): Hold | null {
  const read = holdId(id);
  const row = read === null ? null : eyes.state.row(sql`SELECT * FROM ${HOLD} WHERE hold = ${read}`);
  const hold = row === null ? null : holdRead(row);
  return hold !== null && seesHold(eyes, hold) ? hold : null;
}
const onOf = ({ kind, target, action, project }: Hold): HoldOn => {
  if (kind === "action") return { action: target as C.ActionId };
  if (kind === "entry") return { entry: target as C.EntryId, action: action as C.ActionId };
  if (kind === "case") return { case: target as Id<"CASE">, project: project as Id<string> };
  return { project: target as Id<string> };
};

// canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
export function holdShown(eyes: Eyes, hold: Hold): LitigationHold {
  const { state } = eyes;
  const sight = new Sight(eyes, hold.project);
  return {
    hold: hold.id,
    on: onOf(hold),
    why: sight.text([hold.act, "reason"]),
    by: hold.by,
    at: hold.at,
    from: hold.from === null ? null : cameShown(eyes, hold.from),
    noticesSent: state.rows(sql`SELECT * FROM ${NOTICE} WHERE hold = ${hold.id} ORDER BY n`).map((row) => ({
      by: String(row.by_actor) as Actor,
      on: String(row.on_day),
      held: heldShown(sight, String(row.act) as ActionActId, {
        document: textOrNull(row.document),
        account: bit(row.account),
      }),
    })),
    released:
      hold.released === null
        ? null
        : { by: hold.released.by, at: hold.released.at, why: sight.text([hold.released.act, "reason"]) },
  };
}
const answered = (state: ActionState, ctx: CallContext, id: string): { readonly hold: LitigationHold } => {
  const eyes = new Eyes(state, ctx);
  const hold = holdSeen(eyes, id);
  if (hold === null) throw new TypeError("action: a hold just written is not held");
  return { hold: holdShown(eyes, hold) };
};

// ---- placing and releasing ----

type PlaceRefused = "not_a_session" | TargetRefused | C.PressureUnknown | C.TextMalformed;

// canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
export async function placeRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly on: C.HoldOnAsked; readonly why: C.Wording; readonly from: C.HoldFromAsked | null },
): Answer<{ readonly hold: LitigationHold }, PlaceRefused> {
  if (!isSession(ctx)) return refuse("not_a_session");
  // A filing is the docket's to read, which a transaction can't wait for.
  const from = args.from === null ? null : await fromSeen(new Eyes(state, ctx), args.from);
  const done = await act(state, ctx, (tx, eyes): Judged<LitigationHoldId, PlaceRefused> => {
    const target = targetOf(eyes, args.on);
    if (!target.ok) return target;
    if (args.from !== null && from === null) return refuse("pressure_unknown");
    const why = judged(args.why, ACTION_TEXT_MAX.long);
    if (!why.ok) return why;
    const { kind, action, project, target: on } = target.value;
    const [kept, at] = [newAct(state), state.instant()];
    const id: LitigationHoldId = must(allocateId(tx, HOLD_ID, Number(at.slice(0, 4)), null), "a hold's id");
    const bundle = action?.id ?? project;
    const prompted = from === null ? null : canonicalJson(plain({ came: cameOf(from.from), from: from.from }));
    keepText(tx, bundle, kept, "reason", why.value);
    runIn(
      tx,
      sql`INSERT INTO ${HOLD} (hold, bundle, kind, target, action, project, act, by_actor, at, from_what, drafts) VALUES (${id}, ${bundle}, ${kind}, ${on}, ${action?.id ?? null}, ${project}, ${kept}, ${ctx.caller}, ${at}, ${prompted}, 0)`,
    );
    if (action !== null)
      keepAct(state, tx, action, { did: "held", act: kept, by: ctx.caller, at, part: "reason", on: id });
    return accept(id);
  });
  return done.ok ? accept(answered(state, ctx, done.value)) : done;
}

type ReleaseRefused = "not_a_session" | C.LitigationHoldUnknown | C.HoldReleased | C.TextMalformed;

export async function releaseRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly hold: string; readonly why: C.Wording },
): Answer<{ readonly hold: LitigationHold }, ReleaseRefused> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const done = await act(state, ctx, (tx, eyes): Judged<Hold, ReleaseRefused> => {
    const hold = holdSeen(eyes, args.hold);
    if (hold === null) return refuse("hold_not_found");
    if (hold.released !== null) return refuse("hold_released");
    const why = judged(args.why, ACTION_TEXT_MAX.long);
    if (!why.ok) return why;
    const [kept, at] = [newAct(state), state.instant()];
    const drafts = hold.kind === "project" || hold.kind === "case" ? 1 : 0;
    keepText(tx, hold.bundle, kept, "reason", why.value);
    runIn(
      tx,
      sql`UPDATE ${HOLD} SET released_by = ${ctx.caller}, released_at = ${at}, released_act = ${kept}, drafts = ${drafts} WHERE hold = ${hold.id}`,
    );
    const action = hold.action === null ? null : eyes.action(hold.action);
    if (action !== null)
      keepAct(state, tx, action, { did: "hold_released", act: kept, by: ctx.caller, at, part: "reason", on: hold.id });
    return accept(hold);
  });
  if (!done.ok) return done;
  letDraftsGo(state, ctx, done.value);
  return accept(answered(state, ctx, done.value.id));
}
/** Has the versions of drafts that a hold alone kept let go of, again until it is done. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function letDraftsGo(state: ActionState, ctx: CallContext, { id, kind, project }: Hold): void {
  if ((kind !== "project" && kind !== "case") || project === null) return;
  draftHoldReleased(state.given.caseDrafts, project);
  state.write(ctx, (tx) => runIn(tx, sql`UPDATE ${HOLD} SET drafts = 0 WHERE hold = ${id}`));
}
export const draftsWaiting = (state: ActionState): readonly Hold[] =>
  state.rows(sql`SELECT * FROM ${HOLD} WHERE drafts = 1 ORDER BY n LIMIT 50`).map(holdRead);

/** The kinds of thing a hold keeps. One on an action keeps it with the documents its correspondence names; one on a
 *  project or a case all that is the project's. */
function keptBy(state: ActionState, { action, project }: Hold): readonly C.KeptByHold[] {
  if (action !== null) {
    const named = state.row(
      sql`SELECT 1 AS held FROM ${ENTRY} WHERE action = ${action} AND document IS NOT NULL UNION SELECT 1 AS held FROM ${RECEIPT} WHERE action = ${action} AND document IS NOT NULL LIMIT 1`,
    );
    return named === null ? ["actions"] : ["actions", "documents"];
  }
  const acts = state.row(sql`SELECT 1 AS held FROM ${ACTION} WHERE project = ${project} LIMIT 1`);
  return [
    ...(acts === null ? [] : (["actions"] as const)),
    "documents",
    "determinations",
    "project_work",
    "policies",
    "other",
  ];
}
/** Whether another hold keeps all that this one does. */
const keepsAll = (other: Hold, hold: Hold): boolean =>
  (other.action !== null && other.action === hold.action) ||
  (other.action === null && other.project !== null && other.project === hold.project);

// canon:7vkb7r — Litigation hold
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function beforeReleaseRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly hold: string },
): Answer<
  { readonly hold: LitigationHold; readonly frees: readonly C.KeptByHold[]; readonly freesInbox: boolean },
  C.LitigationHoldUnknown | C.HoldReleased
> {
  const eyes = new Eyes(state, ctx);
  const hold = holdSeen(eyes, args.hold);
  if (hold === null) return refuse("hold_not_found");
  if (hold.released !== null) return refuse("hold_released");
  const others = holdsHeld(state).filter((one) => one.released === null && one.id !== hold.id && seesHold(eyes, one));
  return accept({
    hold: holdShown(eyes, hold),
    frees: others.some((other) => keepsAll(other, hold)) ? [] : keptBy(state, hold),
    freesInbox: others.length === 0,
  });
}

// canon:7vkb7r — Litigation hold
export async function noHoldRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly from: C.HoldFromAsked; readonly why: C.Wording },
): Answer<{ readonly said: true }, "not_a_session" | C.PressureUnknown | C.NoHoldToDecline | C.TextMalformed> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const read = await fromSeen(new Eyes(state, ctx), args.from);
  if (read === null) return refuse("pressure_unknown");
  const why = judged(args.why, ACTION_TEXT_MAX.long);
  return act(state, ctx, (tx) => {
    const came = cameOf(read.from);
    if (read.kind !== "legal" || holdSaid(state, came) === "stands") return refuse("no_hold_to_decline");
    if (!why.ok) return why;
    const [kept, at] = [newAct(state), state.instant()];
    keepText(tx, read.bundle, kept, "reason", why.value);
    runIn(
      tx,
      sql`INSERT INTO ${UNNEEDED} (came, bundle, act, by_actor, at) VALUES (${came}, ${read.bundle}, ${kept}, ${ctx.caller}, ${at}) ON CONFLICT (came) DO UPDATE SET act = excluded.act, by_actor = excluded.by_actor, at = excluded.at`,
    );
    return accept({ said: true });
  });
}

export async function holdsRun(
  state: ActionState,
  ctx: CallContext,
  args: {
    readonly on: C.HoldOnAsked | null;
    readonly released: boolean;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<C.ActionPage<LitigationHold> & { readonly unseen: readonly Actor[] }, TargetRefused | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const on = args.on === null ? null : targetOf(eyes, args.on);
  if (on !== null && !on.ok) return on;
  const holds = holdsHeld(state);
  const rows = holds
    .filter((hold) => (args.released || hold.released === null) && (on === null || hold.target === on.value.target))
    .map((hold) => ({ row: hold, order: [Date.parse(hold.at), hold.n] as const }));
  const asked = { after: args.after, most: limitOf(args.limit, ACTION_PAGE_MAX), newestFirst: true };
  const list = plain({ on: args.on, released: args.released });
  const page = await pageOf(state, ["holds", list], asked, rows, (hold) =>
    seesHold(eyes, hold) ? holdShown(eyes, hold) : null,
  );
  if (!page.ok) return page;
  // An administrator whose purge is refused is told whom to ask, and nothing of what or why.
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  const unseen =
    isSession(ctx) && ctx.sight.administers && on === null
      ? holds.filter((hold) => hold.released === null && !seesHold(eyes, hold)).map(({ by }) => by)
      : [];
  return accept({ ...page.value, unseen: [...new Set(unseen)].sort() });
}

// canon:c0p1qh — Hold notice
export async function noticeRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly hold: string; readonly on: string; readonly held: C.HeldAsAsked },
): Answer<
  { readonly hold: LitigationHold },
  "not_a_session" | C.LitigationHoldUnknown | C.HoldReleased | C.DocumentUnknown | C.DayMalformed | C.TextMalformed
> {
  if (!isSession(ctx)) return refuse("not_a_session");
  type Codes = C.LitigationHoldUnknown | C.HoldReleased | C.DocumentUnknown | C.DayMalformed | C.TextMalformed;
  const done = await act(state, ctx, (tx, eyes): Judged<LitigationHoldId, Codes> => {
    const hold = holdSeen(eyes, args.hold);
    if (hold === null) return refuse("hold_not_found");
    if (hold.released !== null) return refuse("hold_released");
    if (!isDayPast(state, args.on)) return refuse("day_malformed");
    const held = heldJudged(eyes, args.held);
    if (!held.ok) return held;
    const kept = newAct(state);
    const account = keepAccount(tx, hold.bundle, kept, held.value);
    runIn(
      tx,
      sql`INSERT INTO ${NOTICE} (hold, bundle, act, on_day, document, account, by_actor) VALUES (${hold.id}, ${hold.bundle}, ${kept}, ${args.on}, ${held.value.document}, ${account}, ${ctx.caller})`,
    );
    return accept(hold.id);
  });
  return done.ok ? accept(answered(state, ctx, done.value)) : done;
}

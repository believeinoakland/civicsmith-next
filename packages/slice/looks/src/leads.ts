// Members' leads: writing one, sharing it, recording a look on it, and reading them. A lead the call may not read is
// answered as one that is not held.
import { type Id, type Instant, type InstantMalformed, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext, WouldRefuse } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  Lead,
  LeadLook,
  LeadShare,
  LeadUnknown,
  Look,
  LookAhead,
  LookRefused,
  LookResult,
  LooksPage,
  NotTheAuthor,
  PositionMalformed,
  ProjectNotJoined,
  ResultUnknown,
  StateUnknown,
  TextMalformed,
} from "../contract.ts";
import { claimRefused } from "./check.ts";
import { LEAD_ID, LEAD_TEXT_MAX, LOOK_STATES, LOOKS_PAGE_MAX, oneOf, SHARE_REASON_MAX } from "./declare.ts";
import { answerOnLead, writeRow } from "./log.ts";
import { accept, must, refuse } from "./outcome.ts";
import { pageOf, positionUnder, under } from "./reads.ts";
import { leadLookRow, lookOf, looksAt } from "./rows.ts";
import { keyOf, msOf, pageLimit, resultOf, saidWithin, textOrNull } from "./shapes.ts";
import { Viewer } from "./sight.ts";
import { add, type LooksState } from "./state.ts";
import { LEAD, LEAD_LOOK, LEAD_LOOK_WORDS, LEAD_SHARE, LEAD_WORDS, SHARE_REASON } from "./tables.ts";

/** How many rows a page reads at a time. */
const BATCH = 100;

/** The key every look on a lead has as its subject's. */
export const leadKey = (lead: string): string => keyOf({ kind: "lead", lead } as { readonly kind: string });

/** The looks on a lead the call may see, latest first. */
export const looksOn = (viewer: Viewer, lead: string): Generator<Look> =>
  looksAt(viewer, "internet", { lead: leadKey(lead) });

/** A lead as the call may read it, from its row. */
// canon:na9nn6 — Lead, as somewhere to look
export function leadView(viewer: Viewer, row: Row): Lead {
  const id = String(row.id);
  const shares = viewer.state.rows(
    sql`SELECT s.project, s.at, r.reason FROM ${LEAD_SHARE} AS s LEFT JOIN ${SHARE_REASON} AS r ON r.lead = s.lead AND r.project = s.project WHERE s.lead = ${id} ORDER BY s.write_order`,
  );
  const latest = looksOn(viewer, id).next();
  return {
    lead: id as Id<"LEAD">,
    words: textOrNull(row.words ?? null),
    locator: textOrNull(row.locator ?? null),
    expunged: row.words === null,
    by: String(row.author) as Actor,
    at: String(row.at) as Instant,
    sharedWith: shares
      .filter((share) => viewer.project(String(share.project)))
      .map(
        (share): LeadShare => ({
          project: String(share.project) as Id<string>,
          reason: textOrNull(share.reason ?? null),
          at: String(share.at) as Instant,
        }),
      ),
    state: latest.done === true ? null : latest.value.state,
  };
}

/** The lead named, read again after a write to it. */
function leadNow(state: LooksState, ctx: CallContext, lead: string): Lead {
  const viewer = new Viewer(state, ctx);
  const row = viewer.lead(lead);
  if (row === null) throw new TypeError("looks: a lead its own act wrote was not read");
  return leadView(viewer, row);
}

/** The leads the call may read, newest first, each once. */
// canon:cntv9f — A lead is readable by its author and those it was shared with
export function* leadsRead(viewer: Viewer, after: Row | null): Generator<Row> {
  const { author, projects } = viewer.reach();
  let [ms, order] =
    after === null ? [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER] : [Number(after.ms), Number(after.write_order)];
  for (;;) {
    const rows = viewer.state.rows(
      sql`SELECT l.*, w.words, w.locator FROM ${LEAD} AS l LEFT JOIN ${LEAD_WORDS} AS w ON w.lead = l.id WHERE (l.author = ${author} OR EXISTS (SELECT 1 FROM ${LEAD_SHARE} AS s WHERE s.lead = l.id AND s.project IN (SELECT value FROM json_each(${JSON.stringify(projects)})))) AND (l.ms, l.write_order) < (${ms}, ${order}) ORDER BY l.ms DESC, l.write_order DESC LIMIT ${BATCH}`,
    );
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined || rows.length < BATCH) return;
    [ms, order] = [Number(last.ms), Number(last.write_order)];
  }
}

// ---- the acts ----

export async function recordLeadRun(
  state: LooksState,
  ctx: CallContext,
  { words, locator }: { readonly words: string; readonly locator: string | null },
): Promise<Outcome<Lead, TextMalformed>> {
  if (!saidWithin(words, LEAD_TEXT_MAX) || (locator !== null && !saidWithin(locator, LEAD_TEXT_MAX)))
    return refuse("text_malformed");
  const at = state.now();
  const lead = must(
    state.act(ctx.caller, (tx: Transaction) => {
      const id = must(allocateId(tx, LEAD_ID, Number(at.slice(0, 4)), null), "a lead's id");
      add(tx, LEAD, { id, author: ctx.caller, at, ms: msOf(at) });
      add(tx, LEAD_WORDS, { lead: id, words, locator });
      return accept(id);
    }),
    "recording a lead",
  );
  return accept(leadNow(state, ctx, lead));
}

/** What refuses sharing a lead whatever the project and the reason. */
export async function shareLeadStands(
  state: LooksState,
  ctx: CallContext,
  lead: string,
): Promise<readonly WouldRefuse<LeadUnknown | NotTheAuthor>[]> {
  const row = new Viewer(state, ctx).lead(lead);
  if (row === null) return [{ code: "lead_unknown" }];
  return row.author === ctx.caller ? [] : [{ code: "not_the_author" }];
}

/** What refuses a look on a lead whatever it found. */
export async function leadLookStands(
  state: LooksState,
  ctx: CallContext,
  lead: string,
): Promise<readonly WouldRefuse<LeadUnknown>[]> {
  return new Viewer(state, ctx).lead(lead) === null ? [{ code: "lead_unknown" }] : [];
}

// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function shareLeadRun(
  state: LooksState,
  ctx: CallContext,
  { lead, project, reason }: { readonly lead: string; readonly project: string; readonly reason: string },
): Promise<Outcome<Lead, LeadUnknown | NotTheAuthor | ProjectNotJoined | TextMalformed>> {
  const [refused] = await shareLeadStands(state, ctx, lead);
  if (refused !== undefined) return refuse(refused.code);
  if (state.joined(ctx, project as Id<string>) !== true) return refuse("project_not_joined");
  if (!saidWithin(reason, SHARE_REASON_MAX)) return refuse("text_malformed");
  state.act(ctx.caller, (tx) => {
    const [shared] = state.rows(sql`SELECT 1 AS held FROM ${LEAD_SHARE} WHERE lead = ${lead} AND project = ${project}`);
    if (shared === undefined) {
      add(tx, LEAD_SHARE, { lead, project, at: state.now() });
      add(tx, SHARE_REASON, { lead, project, reason });
    }
    return accept(true);
  });
  return accept(leadNow(state, ctx, lead));
}

/** Whether what a result names is held and the call may see it. An address names nothing the record holds. */
function resultSeen(viewer: Viewer, result: LookResult): boolean {
  switch (result.kind) {
    case "capture":
      return viewer.capture(result.capture, null) === "seen";
    case "passage":
      return viewer.thing(result.passage.document) === "seen";
    case "record":
      return viewer.thing(result.id) === "seen";
    case "address":
      return true;
  }
}

type LeadLookArgs = {
  readonly lead: string;
  readonly at: string | null;
  readonly state: string;
  readonly result: unknown;
  readonly words: string;
};

// canon:p206m9 — A member's lead is an authority
// canon:arfq6z — What each level's looks record
export async function recordLeadLookRun(
  state: LooksState,
  ctx: CallContext,
  given: LeadLookArgs,
): Promise<
  Outcome<
    LeadLook,
    | LeadUnknown
    | InstantMalformed
    | LookAhead
    | StateUnknown
    | ResultUnknown
    | TextMalformed
    | Extract<LookRefused, "present_unnamed" | "absent_named">
  >
> {
  const [unread] = await leadLookStands(state, ctx, given.lead);
  if (unread !== undefined) return refuse(unread.code);
  const at = given.at === null ? accept(state.now()) : parseInstant(given.at);
  if (!at.ok) return refuse("instant_malformed");
  if (msOf(at.value) > state.nowMs()) return refuse("look_ahead");
  if (!oneOf(LOOK_STATES, given.state)) return refuse("state_unknown");
  const viewer = new Viewer(state, ctx);
  const result = given.result === null ? null : resultOf(given.result);
  if (given.result !== null && (result === null || !resultSeen(viewer, result))) return refuse("result_unknown");
  if (!saidWithin(given.words, LEAD_TEXT_MAX)) return refuse("text_malformed");
  const claimed = { state: given.state, governed: false, condition: null, change: null, result };
  const refused = claimRefused(claimed, false);
  if (refused === "present_unnamed" || refused === "absent_named") return refuse(refused);
  const lead = given.lead as Id<"LEAD">;
  const look = {
    ...claimed,
    at: at.value,
    ms: msOf(at.value),
    level: "internet" as const,
    authority: { kind: "lead" as const, lead },
    subject: { kind: "lead" as const, lead },
    bound: null,
    detail: null,
  };
  const made = must(
    state.act(ctx.caller, (tx) => {
      const looker = { by: ctx.caller, class: ctx.class, run: null };
      const { id } = writeRow(viewer, tx, LEAD_LOOK, looker, look, leadKey(lead));
      add(tx, LEAD_LOOK_WORDS, { look: id, words: given.words });
      answerOnLead(tx, leadKey(lead), look.state, { id, at: look.at, ms: look.ms });
      return accept(id);
    }),
    "recording a look on a lead",
  );
  const row = leadLookRow(state, made);
  const recorded = row === null ? null : lookOf(viewer, row);
  if (recorded === null) throw new TypeError("looks: a look its own act recorded was not read");
  return accept(withWords(viewer, recorded));
}

/** A look on a lead with what the looker wrote and when they recorded it. */
function withWords(viewer: Viewer, look: Look): LeadLook {
  const row = leadLookRow(viewer.state, look.id);
  return { look, words: textOrNull(row?.wrote ?? null), recordedAt: String(row?.recorded_at) as Instant };
}

// ---- the reads ----

export async function readLeadRun(
  state: LooksState,
  ctx: CallContext,
  { lead, after, limit }: { readonly lead: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<{ readonly lead: Lead; readonly looks: LooksPage<LeadLook> }, LeadUnknown | PositionMalformed>> {
  const viewer = new Viewer(state, ctx);
  const row = viewer.lead(lead);
  if (row === null) return refuse("lead_unknown");
  const authority = { kind: "lead" as const, lead: lead as Id<"LEAD"> };
  const from = after === null ? null : positionUnder(viewer, authority, after);
  if (after !== null && from === null) return refuse("position_malformed");
  const page = pageOf(under(viewer, authority, from), pageLimit(limit, LOOKS_PAGE_MAX), (look) => look.id);
  return accept({
    lead: leadView(viewer, row),
    looks: { items: page.items.map((look) => withWords(viewer, look)), next: page.next },
  });
}

// canon:1ddnn4 — Counts of a member's leads and of indeterminate-marker reads are not published; the log's tallies are taken through the viewer's sight
export async function listLeadsRun(
  state: LooksState,
  ctx: CallContext,
  { after, limit }: { readonly after: string | null; readonly limit: number },
): Promise<Outcome<LooksPage<Lead>, PositionMalformed>> {
  const viewer = new Viewer(state, ctx);
  const from = after === null ? null : viewer.lead(after);
  if (after !== null && from === null) return refuse("position_malformed");
  const page = pageOf(leadsRead(viewer, from), pageLimit(limit, LOOKS_PAGE_MAX), (row) => String(row.id));
  return accept({ items: page.items.map((row) => leadView(viewer, row)), next: page.next });
}

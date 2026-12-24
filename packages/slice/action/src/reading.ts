// The lists members read of actions, each taken through the reader's own sight.
import { type Validity, validAt } from "@civicsmith/found-civil-time";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type EntityId, entityOf, type Page } from "@civicsmith/substrate-entities";
import { type Line, linesOf } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import type { ActionAct, ActionActId, ActionListed, ActionPage, ActionShown, EntryShown } from "../contract.ts";
import { type Action, actionRead, isEnded } from "./action.ts";
import { movedUnder } from "./basis.ts";
import { wasSent } from "./changing.ts";
import { clocksSeen, dueOf, standsOf } from "./clocks.ts";
import { arisenOf, decidedShown, type Entry, entriesOf, entryRead, entryShown, feeShown, quotedOf } from "./entry.ts";
import { ACTION_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, refuse, refuseOf } from "./outcome.ts";
import { type Placed, pageOf } from "./positions.ts";
import { kindsOf } from "./profile.ts";
import { actionListed, actionShown, moveOf } from "./shown.ts";
import { Eyes, Sight } from "./sight.ts";
import type { ActionState } from "./state.ts";
import { ACT, ACTION, BASIS, ENTRY } from "./tables.ts";
import { limitOf, plain, textOrNull } from "./values.ts";
import { asDay, dayNow } from "./when.ts";

type Paged = { readonly after: string | null; readonly limit: number };
const asked = ({ after, limit }: Paged, newestFirst: boolean) => ({
  after,
  most: limitOf(limit, ACTION_PAGE_MAX),
  newestFirst,
});

// ---- what a member may start, and to whom ----

/** Whether an office is the venue a kind is filed at, by the names the record holds of it. */
// canon:ws0537 — See what actions are available against an office
export async function kindsRun(
  state: ActionState,
  ctx: CallContext,
  { office }: { readonly office: string | null },
): Answer<{ readonly kinds: readonly C.KindShown[] }, "entity_unknown"> {
  const kinds = kindsOf(state);
  if (office === null) return accept({ kinds });
  const read = entityOf(state.given.entities, ctx, office);
  if (!read.ok) return refuseOf("entity_unknown", [office]);
  const names = [read.value.label, ...read.value.aliases].map((name) => name.trim().toLowerCase());
  const isThere = ({ venue }: C.KindShown): boolean =>
    venue !== null && names.some((name) => name !== "" && venue.toLowerCase().includes(name));
  return accept({ kinds: [...kinds.filter(isThere), ...kinds.filter((kind) => !isThere(kind))] });
}

/** The offices the record's lines say keep a thing or answer for it now. */
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
export async function officesRun(
  state: ActionState,
  ctx: CallContext,
  { about }: { readonly about: string },
): Answer<{ readonly offices: readonly C.OfficeSuggested[] }, "entity_unknown"> {
  const { entities, ops } = state.given;
  const eyes = new Eyes(state, ctx);
  const isOffice = (id: string): boolean => {
    const read = entityOf(entities, ctx, id);
    return read.ok && read.value.kind === "office";
  };
  const isEntity = entityOf(entities, ctx, about).ok;
  if (!isEntity && !eyes.thing(about)) return refuseOf("entity_unknown", [about]);
  if (isEntity && isOffice(about))
    return accept({ offices: [{ office: about as EntityId, because: "itself", line: null }] });
  const offices: C.OfficeSuggested[] = [];
  let after: string | null = null;
  do {
    const read: Outcome<Page<Line>, string> = await call(ops, ctx, linesOf, {
      entity: about,
      kinds: ["custodian_of", "responsible_for"],
      direction: "to" as const,
      withdrawn: false,
      after,
      limit: 500,
    });
    if (!read.ok) break;
    for (const { id, kind, from, valid } of read.value.items) {
      const office = "entity" in from ? from.entity : null;
      // A line that ended says who kept it then, and not now.
      if (office === null || !isOffice(office) || validAt(valid as Validity, asDay(state, dayNow(state))) === "out")
        continue;
      if (!offices.some((one) => one.office === office))
        offices.push({ office, because: kind as "custodian_of" | "responsible_for", line: id as Id<string> });
    }
    after = read.value.next;
  } while (after !== null);
  return accept({ offices });
}
// ---- actions ----

export async function readRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly action: string },
): Answer<{ readonly action: ActionShown }, C.ActionUnknown> {
  const eyes = new Eyes(state, ctx);
  const action = eyes.action(args.action);
  return action === null ? refuse("action_unknown") : accept({ action: await actionShown(eyes, action) });
}

// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function listRun(
  state: ActionState,
  ctx: CallContext,
  args: {
    readonly project: string | null;
    readonly kind: string | null;
    readonly state: C.ActionState | null;
    readonly move: C.WhoseMove | null;
    readonly to: string | null;
    readonly restsOn: string | null;
    readonly basisMoved: boolean;
  } & Paged,
): Answer<ActionPage<ActionListed>, C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const { after, limit, ...list } = args;
  // What the call may not see is looked for as an id that names nothing is.
  const isTold =
    (args.project === null || eyes.project(args.project)) && (args.restsOn === null || seesBasis(eyes, args.restsOn));
  const rows = !isTold
    ? []
    : state.rows(
        sql`SELECT a.* FROM ${ACTION} a WHERE (${args.project} IS NULL OR a.project = ${args.project}) AND (${args.kind} IS NULL OR a.kind = ${args.kind}) AND (${args.state} IS NULL OR a.state = ${args.state}) AND (${args.to} IS NULL OR a.to_entity = ${args.to}) AND (${args.restsOn} IS NULL OR EXISTS (SELECT 1 FROM ${BASIS} b WHERE b.action = a.action AND b.target = ${args.restsOn}))`,
      );
  const placed = rows.map(actionRead).map((row): Placed<Action> => ({ row, order: [0, row.n] }));
  return pageOf(state, ["actions", plain(list)], asked(args, true), placed, async (action) => {
    if (!eyes.within(action.project) || (args.move !== null && moveOf(action) !== args.move)) return null;
    if (args.basisMoved && movedUnder(eyes, action) === null) return null;
    return actionListed(eyes, action);
  });
}
const seesBasis = (eyes: Eyes, id: string): boolean =>
  eyes.determination(id) !== null || eyes.question(id) || eyes.thing(id);

// canon:9egx2d — The Action dashboard
// canon:m3nb22 — A count is a disclosure
export async function glanceRun(
  state: ActionState,
  ctx: CallContext,
  { project }: { readonly project: string | null },
): Answer<
  {
    readonly pending: { readonly them: number; readonly us: number; readonly undetermined: number };
    readonly ours: number;
    readonly theirs: number;
    readonly replied: number;
  },
  "project_absent"
> {
  const eyes = new Eyes(state, ctx);
  if (project !== null && !eyes.project(project)) return refuse("project_absent");
  const pending = { them: 0, us: 0, undetermined: 0 };
  for (const { clock } of clocksSeen(eyes, { project, action: null })) {
    const stands = standsOf(state, clock, dueOf(eyes, clock.basis));
    if (stands === "pending" || stands === "possibly_overdue") pending[clock.owedBy] += 1;
  }
  const open = state
    .rows(
      sql`SELECT * FROM ${ACTION} WHERE state NOT IN ('resolved', 'abandoned') AND (${project} IS NULL OR project = ${project})`,
    )
    .map(actionRead)
    .filter((action) => eyes.within(action.project));
  const isReplied = (action: Action): boolean =>
    entriesOf(state, action.id)
      .filter(({ taken }) => taken === null)
      .at(-1)?.is === "received";
  const theirs = open.filter((action) => moveOf(action) === "theirs").length;
  return accept({ pending, ours: open.length - theirs, theirs, replied: open.filter(isReplied).length });
}

/** The actions of a project in the short form an invited member sees: from the first thing sent on, and no word that a
 *  member wrote. */
// canon:9k444v — Skeleton
// canon:7cvd5p — The skeleton excludes the project's own content and participants
// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
export async function outlineRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly project: string } & Paged,
): Answer<ActionPage<C.ActionOutline>, "project_absent" | "not_a_participant" | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const project = args.project as Id<string>;
  if (!eyes.project(project)) return refuse("project_absent");
  const { position, counselMatter } = state.given;
  if (position(ctx, project) === "uninvited" && !eyes.within(project)) return refuse("not_a_participant");
  const rows = counselMatter(project)
    ? []
    : state
        .rows(
          sql`SELECT * FROM ${ACTION} WHERE project = ${project} AND confidential = 0 AND state <> 'planned' ORDER BY n`,
        )
        .map(actionRead)
        .map((row): Placed<Action> => ({ row, order: [0, row.n] }));
  return pageOf(state, ["outline", project], asked(args, true), rows, (action): C.ActionOutline | null => {
    if (!wasSent(state, action.id)) return null;
    const { is } = action.said.to;
    const { entity } = action;
    const to: C.ActionOutline["to"] =
      is === "audience" || is === "undetermined" || entity === null
        ? { is: is === "audience" ? is : "undetermined" }
        : is === "office"
          ? { is, office: entity, heldBy: null }
          : { is, of: entity };
    return { action: action.id, kind: action.kind, to, state: action.state as C.ActionOutline["state"] };
  });
}

// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export async function historyRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly action: string } & Paged,
): Answer<ActionPage<ActionAct>, C.ActionUnknown | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const action = eyes.action(args.action);
  if (action === null) return refuse("action_unknown");
  const rows = state
    .rows(sql`SELECT * FROM ${ACT} WHERE action = ${action.id}`)
    .map((row): Placed<Row> => ({ row, order: [0, Number(row.n)] }));
  const sight = new Sight(eyes, action.project);
  return pageOf(state, ["history", action.id], asked(args, true), rows, (row): ActionAct => {
    const act = String(row.act) as ActionActId;
    const part = textOrNull(row.part);
    return {
      act,
      did: String(row.did) as ActionAct["did"],
      what: textOrNull(row.what) as ActionAct["what"],
      by: textOrNull<Actor>(row.by_actor),
      at: String(row.at) as Instant,
      wrote: part === null ? null : sight.text([act, part]),
      on: textOrNull(row.on_what) as ActionAct["on"],
    };
  });
}

// ---- correspondence ----

const placedAt = (entry: Entry): Placed<Entry> => ({ row: entry, order: [entry.atMs, entry.n] });

// canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
export async function correspondenceRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly action: string } & Paged,
): Answer<ActionPage<EntryShown>, C.ActionUnknown | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const action = eyes.action(args.action);
  if (action === null) return refuse("action_unknown");
  const rows = entriesOf(state, action.id).map(placedAt);
  return pageOf(state, ["correspondence", action.id], asked(args, false), rows, (entry) =>
    entryShown(new Sight(eyes, action.project), entry),
  );
}

// canon:ypzfpq — Responses to one body are shown as facts, and a pattern is never a verdict
export async function responsesRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly office: string } & Paged,
): Answer<
  ActionPage<C.ResponseShown> & {
    readonly replies: number;
    readonly speakerUndetermined: number;
    readonly waiting: number;
    readonly unanswered: number;
  },
  "entity_unknown" | C.PositionMalformed
> {
  if (!entityOf(state.given.entities, ctx, args.office).ok) return refuseOf("entity_unknown", [args.office]);
  const eyes = new Eyes(state, ctx);
  const actions = new Map(
    state
      .rows(sql`SELECT * FROM ${ACTION} WHERE to_entity = ${args.office}`)
      .map(actionRead)
      .filter(({ project }) => eyes.within(project))
      .map((action) => [action.id, action] as const),
  );
  const entries = state
    .rows(
      sql`SELECT e.* FROM ${ENTRY} e JOIN ${ACTION} a ON a.action = e.action WHERE a.to_entity = ${args.office} AND e.taken_at IS NULL ORDER BY e.at_ms, e.n`,
    )
    .map(entryRead)
    .filter(({ action }) => actions.has(action));
  const received = entries.filter(({ is }) => is === "received");
  const replies = received.filter(({ saidBy }) => saidBy === "addressee");
  const answered = new Set(entries.filter(({ is }) => is !== "sent").map(({ answers }) => answers));
  const page = await pageOf(state, ["responses", args.office], asked(args, true), replies.map(placedAt), (entry) => {
    const action = actions.get(entry.action);
    const sight = new Sight(eyes, action?.project ?? null);
    const quoted = sight.tells(entry.act) ? quotedOf(state, entry.id) : {};
    const sent = entry.answers === null ? undefined : entries.find(({ id }) => id === entry.answers);
    return {
      entry: entry.id,
      action: entry.action,
      asked: sent?.at ?? null,
      came: entry.at,
      decided: decidedShown(entry, quoted),
      fee: feeShown(entry, quoted),
      arisen: arisenOf(eyes, entry.id),
    };
  });
  if (!page.ok) return page;
  return accept({
    ...page.value,
    replies: replies.length,
    speakerUndetermined: received.filter(({ saidBy }) => saidBy === "undetermined").length,
    waiting: entries.filter(
      ({ is, id, action }) => is === "sent" && !answered.has(id) && isAwaited(actions.get(action)),
    ).length,
    unanswered: entries.filter(({ is }) => is === "no_response").length,
  });
}
const isAwaited = (action: Action | undefined): boolean =>
  action !== undefined && !isEnded(action.state) && action.replyOwed === true;

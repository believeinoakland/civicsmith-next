// The tasks: what is read of one, who may handle it, to whom one goes, and the two consumers that make tasks and route
// them again.
//
// Whether an authority task is open is provenance's to say, each time it is asked, so nothing here is written in the act
// by which a member determines an authority. Provenance answers the latest alone, though, and the same document may come
// in again undetermined; so the consumer adds each determination to its task's history soon after, and a task so resolved
// is marked closed when the document comes in again. A task put aside, and a check recorded, is marked closed at once.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type AuthorityRaised,
  authoritiesDetermined,
  authoritiesHeld,
  authoritiesRecorded,
  type ContentAuthority,
  type DeterminedPosition,
  type RaisedPosition,
  receiptsOf,
  undeterminedRaised,
} from "@civicsmith/kernel-provenance";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, allocateId, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TASK_ID } from "./declare.ts";
import { addTo, keep, maySee, runIn, type State, seesBundle, seesProject } from "./state.ts";
import { LINE_PROJECT, RAISED, TASK, TASK_LINE, TASK_PROJECT, UNMADE } from "./tables.ts";
import { accept, byText, must, textOrNull } from "./values.ts";

// ---- a task as it stands ----

/** How a task came to an end: by whom and when, and whether nothing was decided. */
export type Ended = { readonly by: Actor; readonly at: Instant; readonly undecided: boolean };
export type Task = {
  readonly n: number;
  readonly task: C.TaskId;
  readonly kind: C.TaskKind;
  readonly subject: { readonly kind: "question" | "document"; readonly id: string };
  readonly capture: string | null;
  /** Whom it was last given to, whether or not they can still act on it. */
  readonly given: Actor | null;
  readonly made: Instant;
  readonly ended: Ended | null;
};

/** Whether an authority awaits a member: it is undetermined as a receipt recorded it, which provenance then raised at the
 *  same instant. One a member left undetermined was decided, and awaits nobody. */
// canon:svqks2 — Content authority is determined or undetermined, with a dated basis
function awaits(state: State, document: string, capture: string, { status, at }: ContentAuthority): boolean {
  if (status === "determined") return false;
  const [read] = state.rows(
    sql`SELECT 1 AS one FROM ${RAISED} WHERE document = ${document} AND capture = ${capture} AND at = ${at} UNION ALL SELECT 1 AS one FROM ${UNMADE} WHERE document = ${document} AND capture = ${capture} AND at = ${at} LIMIT 1`,
  );
  if (read !== undefined) return true;
  // What was raised and not read yet.
  for (let from = after(state); ; ) {
    const { raised, next } = undeterminedRaised(state.given.provenance, from, BATCH);
    if (raised.some((one) => one.document === document && one.capture === capture && one.at === at)) return true;
    if (raised.length < BATCH || next === null) return false;
    from = next;
  }
}

/** `decided` is the authority a task asked for, once it awaits no member. */
const taskOf = (row: Row, decided: ContentAuthority | null): Task => ({
  n: Number(row.n),
  task: String(row.task) as C.TaskId,
  kind: String(row.kind) as C.TaskKind,
  subject: { kind: String(row.subject_kind) as "question" | "document", id: String(row.subject) },
  capture: textOrNull(row.capture),
  given: textOrNull(row.assignee) as Actor | null,
  made: String(row.made_at) as Instant,
  ended:
    row.closed !== null
      ? {
          by: String(row.closed_by) as Actor,
          at: String(row.closed_at) as Instant,
          undecided: row.closed === "aside",
        }
      : decided !== null
        ? { by: decided.by, at: decided.at, undecided: false }
        : null,
});

/** The tasks a statement finds, each as provenance says it stands now. */
// canon:k1g0x1 — Deciding an authority task records the decision and resolves the task in one transaction
export function tasks(state: State, where: Statement): readonly Task[] {
  const rows = state.rows(where);
  const asked = rows.filter((row) => row.closed === null && row.capture !== null);
  const held = authoritiesHeld(
    state.given.provenance,
    asked.map((row) => ({ document: String(row.subject) as Id<string>, capture: String(row.capture) as Sha256Hex })),
  );
  const decided = new Map(
    asked.map((row, at) => {
      const authority = held[at] ?? null;
      const isOpen = authority === null || awaits(state, String(row.subject), String(row.capture), authority);
      return [row.task, isOpen ? null : authority] as const;
    }),
  );
  return rows.map((row) => taskOf(row, decided.get(row.task) ?? null));
}
/** The task of an id, where the call may see what it is about: any other answers as none. */
// canon:gh4jxr — No answer about tasks names a document the viewer may not see, and no count reveals one
export function taskSeen(state: State, ctx: CallContext, asked: string): Task | null {
  const [task] = tasks(state, sql`SELECT * FROM ${TASK} WHERE task = ${asked}`);
  return task !== undefined && seesBundle(state, ctx, task.subject.id) ? task : null;
}

/** Who has a task now: whoever it was last given to, while they can act on it. One given to a member who has left, or
 *  may no longer see what it is about, is nobody's, so that it is never out of everybody's sight. */
// canon:03rh50 — A task is never silently dropped
export const holderOf = (state: State, { given, subject }: Task): Actor | null =>
  given !== null && maySee(state, given, subject.id) ? given : null;

/** Whether the caller, who sees what a task is about, may handle it. */
// canon:xpv23x — Who may forward, decide or resolve a task
export function mayHandle(state: State, ctx: CallContext, task: Task): boolean {
  const holder = holderOf(state, task);
  return holder === null || holder === ctx.caller || ctx.sight.administers;
}

/** Whose the open task on a document's authority is, where the caller may not decide it. */
// canon:xpv23x — Who may forward, decide or resolve a task
export function anothers(state: State, ctx: CallContext, document: string): Actor | null {
  const held = authorityTasks(state, document).find((task) => task.ended === null && !mayHandle(state, ctx, task));
  return held === undefined ? null : holderOf(state, held);
}

// ---- its history ----

const BY_PROJECT: ReadonlySet<C.RoutedBy | null> = new Set([
  "project_itself",
  "project_filed",
  "project_citing",
  "project_limited",
]);

type Line = {
  readonly did: C.TaskLine["did"];
  readonly by?: Actor | null;
  readonly from?: Actor | null;
  readonly to?: Actor | null;
  readonly how?: C.RoutedBy | null;
  /** The project it was routed by. */
  readonly project?: string | null;
  readonly note?: string | null;
  /** When it happened, where that is not now. */
  readonly at?: Instant;
};
export function write(
  state: State,
  tx: Transaction,
  task: { readonly task: string; readonly subject: string },
  line: Line,
) {
  const { did, by = null, from = null, to = null, how = null, project = null, note = null } = line;
  const { at = state.instant() } = line;
  const [last] = state.rows(sql`SELECT max(line) AS line FROM ${TASK_LINE} WHERE task = ${task.task}`);
  const number = Number(last?.line ?? 0) + 1;
  if (project !== null) addTo(tx, LINE_PROJECT, { task: task.task, line: number, project });
  addTo(tx, TASK_LINE, {
    task: task.task,
    line: number,
    subject: task.subject,
    at,
    did,
    by_actor: by,
    from_actor: from,
    to_actor: to,
    how,
    note,
  });
}
/** The lines written, and, of an authority decided, the line that provenance's record of it makes until the consumer has
 *  written it. That a project was what a task was routed by is told only to a reader who sees that project. */
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export function historyOf(state: State, task: Task, reader: CallContext | null = null): readonly C.TaskLine[] {
  const by = new Map(
    state
      .rows(sql`SELECT line, project FROM ${LINE_PROJECT} WHERE task = ${task.task}`)
      .map(({ line, project }) => [Number(line), String(project)] as const),
  );
  const howOf = (row: Row): C.RoutedBy | null => {
    const how = textOrNull(row.how) as C.RoutedBy | null;
    if (reader === null || !BY_PROJECT.has(how)) return how;
    const project = by.get(Number(row.line));
    return project !== undefined && seesProject(reader, project) ? how : null;
  };
  const lines = state.rows(sql`SELECT * FROM ${TASK_LINE} WHERE task = ${task.task} ORDER BY line`).map(
    (row): C.TaskLine => ({
      at: String(row.at) as Instant,
      did: String(row.did) as C.TaskLine["did"],
      by: textOrNull(row.by_actor) as Actor | null,
      from: textOrNull(row.from_actor) as Actor | null,
      to: textOrNull(row.to_actor) as Actor | null,
      how: howOf(row),
      note: textOrNull(row.note),
    }),
  );
  const { ended } = task;
  if (
    ended === null ||
    lines.some(({ did, at }) => did === "put_aside_undecided" || (did === "resolved" && at === ended.at))
  )
    return lines;
  const decided = {
    at: ended.at,
    did: "resolved",
    by: ended.by,
    from: task.given,
    to: null,
    how: null,
    note: null,
  } as const;
  return [...lines, decided].sort((one, other) => byText(one.at, other.at));
}

/** Makes a task and answers its id. */
export function make(
  state: State,
  tx: Transaction,
  asked: Pick<Task, "kind" | "subject" | "capture"> & { readonly project: string | null; readonly by: Actor | null },
): { readonly task: C.TaskId; readonly subject: string } {
  const year = new Date(state.given.clock.now()).getUTCFullYear();
  const task = must(allocateId(tx, TASK_ID, year, null), "a task's id") as string as C.TaskId;
  const { kind, subject, capture, project, by } = asked;
  runIn(
    tx,
    sql`INSERT INTO ${TASK} (task, kind, subject_kind, subject, capture, made_at) VALUES (${task}, ${kind}, ${subject.kind}, ${subject.id}, ${capture}, ${state.instant()})`,
  );
  if (project !== null) runIn(tx, sql`INSERT INTO ${TASK_PROJECT} (task, project) VALUES (${task}, ${project})`);
  const made = { task, subject: subject.id };
  write(state, tx, made, { did: "made", by });
  return made;
}
export const give = (tx: Transaction, task: string, to: Actor | null): void =>
  void runIn(tx, sql`UPDATE ${TASK} SET assignee = ${to} WHERE task = ${task}`);
export const close = (
  state: State,
  tx: Transaction,
  task: string,
  as: "resolved" | "aside",
  by: Actor,
  at: Instant = state.instant(),
): void =>
  void runIn(tx, sql`UPDATE ${TASK} SET closed = ${as}, closed_by = ${by}, closed_at = ${at} WHERE task = ${task}`);

/** The project a task names, or `null`; and as the call may see it. */
export function projectOf(state: State, task: string): Id<string> | null {
  const [row] = state.rows(sql`SELECT project FROM ${TASK_PROJECT} WHERE task = ${task}`);
  return row === undefined ? null : (String(row.project) as Id<string>);
}
export function projectSeen(state: State, ctx: CallContext, task: string): Id<string> | null {
  const project = projectOf(state, task);
  return project !== null && seesProject(ctx, project) ? project : null;
}

// ---- to whom one goes ----

/** To whom a task on a document goes, and by what: the first active owner who may see it of the document itself, of the
 *  project it is recorded under, of the first project that cites it, or of one that it is limited to; an administrator
 *  who may see it, the founder never; or nobody. */
// canon:6jk15z — A task goes to an active owner of a project the document bears on, else to an administrator, else it is unassigned
// canon:2jcqrs — The founder is never a routing target; the administrator fallback picks only an administrator who may see the subject
function route(
  state: State,
  document: string,
  filed: string | null,
  citing: string | null,
): { readonly to: Actor | null; readonly how: C.RoutedBy; readonly project: string | null } {
  const { owners, custody, record } = state.given;
  const { administrators, founder } = custody();
  const sees = (member: Actor): boolean => member !== founder && maySee(state, member, document);
  for (const [project, how] of [
    [document, "project_itself"],
    [filed, "project_filed"],
    [citing, "project_citing"],
    ...(wholeRestriction(record, document as Id<string>) ?? []).map((one) => [one, "project_limited"] as const),
  ] as const) {
    const to = project === null ? undefined : owners(project as Id<string>)?.active.find(sees);
    if (to !== undefined) return { to, how, project };
  }
  const to = administrators.find(sees);
  return { to: to ?? null, how: to === undefined ? "nobody" : "administrator", project: null };
}
/** The first project, by its id, that cites a document. */
async function citingOf(state: State, ctx: CallContext, document: string): Promise<string | null> {
  const { above } = await state.given.above(ctx, { kind: "document", id: document });
  const [first] = above.flatMap(({ kind, id }) => (kind === "project" ? [String(id)] : [])).sort(byText);
  return first ?? null;
}

// ---- the consumer that makes tasks ----

const FEED = "authorities raised";
const DETERMINED = "authorities determined";
const BATCH = 50;
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

type Raised = Pick<AuthorityRaised, "capture" | "document" | "project" | "at">;
const after = (state: State): RaisedPosition | null => {
  const held = state.kept(FEED);
  return held === null ? null : (Number(held) as RaisedPosition);
};

const determinedAfter = (state: State): DeterminedPosition | null => {
  const held = state.kept(DETERMINED);
  return held === null ? null : (Number(held) as DeterminedPosition);
};
const authorityTasks = (state: State, document: string): readonly Task[] =>
  tasks(
    state,
    sql`SELECT * FROM ${TASK} WHERE subject = ${document} AND kind = 'authority_undetermined' AND closed IS NULL ORDER BY n`,
  );
/** Who resolved a task and when, where it was not raised again since: as its history says or, where the document came in
 *  again before that was written, as provenance recorded the authority, by a member or at a receipt. */
function resolvedLast(state: State, task: Task): Omit<Ended, "undecided"> | null {
  const history = historyOf(state, task);
  const last = history.at(-1);
  if (last?.did === "resolved" && last.by !== null) return { by: last.by, at: last.at };
  const raised = history.findLast(({ did }) => did === "made" || did === "raised_again");
  if (raised === undefined || task.capture === null) return null;
  const document = task.subject.id as Id<string>;
  const found = authoritiesRecorded(state.given.provenance, { document, capture: task.capture as Sha256Hex }).findLast(
    (one) => one.at >= raised.at && !awaits(state, document, task.capture as string, one),
  );
  return found === undefined ? null : { by: found.by, at: found.at };
}
/** Adds what members determined since to the histories of the tasks it resolved, each once, and answers how many
 *  documents it read. */
// canon:pzk1wd — Resolution is attributed and visible, never a deletion
function keepDetermined(state: State): number {
  const { documents, next } = authoritiesDetermined(state.given.provenance, determinedAfter(state), BATCH);
  if (documents.length === 0) return 0;
  state.transact(null, (tx) => {
    for (const document of new Set(documents))
      for (const task of authorityTasks(state, document)) {
        const { ended, given } = task;
        const isKept = (at: Instant): boolean =>
          state.rows(
            sql`SELECT 1 AS one FROM ${TASK_LINE} WHERE task = ${task.task} AND did = 'resolved' AND at = ${at}`,
          ).length > 0;
        if (ended === null || isKept(ended.at)) continue;
        write(
          state,
          tx,
          { task: task.task, subject: document },
          { did: "resolved", by: ended.by, from: given, at: ended.at },
        );
      }
    if (next !== null) keep(tx, DETERMINED, next);
    return accept(true);
  });
  return documents.length;
}

/** Whether an authority was raised by the receipt of what a member says they made or obtained in person, which is original
 *  evidence and no capture of a document that somebody published: nobody is asked who issued it. What a member was handed
 *  comes in by another route, as its giver's (`Uploaded`), and is asked about. */
// canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
const isOwnRecord = (state: State, ctx: CallContext, { document, capture, at }: Raised): boolean =>
  receiptsOf(state.given.provenance, ctx, capture).some(
    (one) => one.document === document && one.at === at && one.route === "in_person",
  );

/** Makes a task of what was raised, or adds a line to the one that is open on the document. What was dealt with before
 *  is passed over, and so is a document that is gone, or whose authority a member has decided meanwhile. What a member
 *  made themselves asks nothing anew (`isOwnRecord`). */
// canon:1f3vh2 — Queueing is idempotent on the document and the kind of task
function deal(state: State, tx: Transaction, ctx: CallContext, raised: Raised, citing: string | null): void {
  const { document, capture, at, project } = raised;
  const isNew =
    runIn(
      tx,
      sql`INSERT INTO ${RAISED} (document, capture, at) VALUES (${document}, ${capture}, ${at}) ON CONFLICT DO NOTHING RETURNING document`,
    ).length > 0;
  if (!isNew || !seesBundle(state, ctx, document)) return;
  const [authority] = authoritiesHeld(state.given.provenance, [{ document, capture }]);
  if (!authority || !awaits(state, document, capture, authority)) return;
  const isOwn = isOwnRecord(state, ctx, raised);
  for (const held of authorityTasks(state, document)) {
    const { task } = held;
    const resolved = resolvedLast(state, held);
    if (resolved === null) {
      if (isOwn) return;
      runIn(tx, sql`UPDATE ${TASK} SET capture = ${capture} WHERE task = ${task}`);
      write(state, tx, { task, subject: document }, { did: "raised_again" });
      return;
    }
    // One that was resolved stays so, whatever provenance says of the document now; another is due.
    close(state, tx, task, "resolved", resolved.by, resolved.at);
  }
  if (isOwn) return;
  const { to, how, project: by } = route(state, document, project, citing);
  const subject = { kind: "document", id: document } as const;
  const made = make(state, tx, {
    kind: "authority_undetermined",
    subject,
    capture,
    project: project ?? (how === "project_citing" ? citing : null),
    by: null,
  });
  give(tx, made.task, to);
  write(state, tx, made, { did: "routed", to, how, project: by });
}

const triesOf = (state: State, { document, capture, at }: Raised): number =>
  Number(
    state.rows(sql`SELECT tries FROM ${UNMADE} WHERE document = ${document} AND capture = ${capture} AND at = ${at}`)[0]
      ?.tries ?? 0,
  );
/** Deals with one, in a commit that also moves past it. One that fails is kept to be tried again, each time after twice
 *  as long and at longest after an hour, and what was raised after it doesn't wait for it; the error is answered. */
// canon:pbbh3w — No queued message is dropped by a count of attempts
async function attempt(
  state: State,
  ctx: CallContext,
  raised: Raised,
  position: RaisedPosition | null,
): Promise<{ readonly error: unknown } | null> {
  const { document, capture, at, project } = raised;
  const passed = (tx: Transaction): void => {
    if (position !== null) keep(tx, FEED, position);
  };
  try {
    const citing = await citingOf(state, ctx, document);
    state.transact(null, (tx) => {
      deal(state, tx, ctx, raised, citing);
      runIn(tx, sql`DELETE FROM ${UNMADE} WHERE document = ${document} AND capture = ${capture} AND at = ${at}`);
      passed(tx);
      return accept(true);
    });
    return null;
  } catch (error) {
    const tries = triesOf(state, raised) + 1;
    const next = instantAt(state.given.clock.now() + Math.min(MINUTE * 2 ** (tries - 1), HOUR), "millisecond");
    state.transact(null, (tx) => {
      runIn(
        tx,
        sql`INSERT INTO ${UNMADE} (document, capture, at, project, tries, next_at) VALUES (${document}, ${capture}, ${at}, ${project}, ${tries}, ${next}) ON CONFLICT (document, capture, at) DO UPDATE SET tries = excluded.tries, next_at = excluded.next_at`,
      );
      passed(tx);
      return accept(true);
    });
    return { error };
  }
}
/** When there is next something to make: now where something is raised, or when what failed is tried again. */
function owedAt(state: State, now: Instant): Instant | null {
  const { provenance } = state.given;
  if (undeterminedRaised(provenance, after(state), 1).raised.length > 0) return now;
  if (authoritiesDetermined(provenance, determinedAfter(state), 1).documents.length > 0) return now;
  const [row] = state.rows(sql`SELECT min(next_at) AS next_at FROM ${UNMADE}`);
  return textOrNull(row?.next_at) as Instant | null;
}

// canon:q9dbj2 — A capture whose authority is undetermined creates a task automatically, at the moment of capture, through a queue
export const authorityConsumer = (state: State): ConsumerSpec => ({
  name: "feed-authority" satisfies C.FeedConsumer,
  // After the consumers that take documents in, so that what one firing raised is a task by its end.
  phase: must(parsePhase(7), "the phase"),
  wake: (now) => owedAt(state, now),
  due: (now) => owedAt(state, now),
  holdsItself: false,
  async run(ctx) {
    // First, so that a document that came in again finds its task resolved.
    const determined = keepDetermined(state);
    if (determined === BATCH) return { endedRows: true };
    const again = state.rows(
      sql`SELECT * FROM ${UNMADE} WHERE next_at <= ${state.instant()} ORDER BY next_at LIMIT ${BATCH}`,
    );
    const failed: ({ readonly error: unknown } | null)[] = [];
    for (const row of again) {
      const raised = {
        document: String(row.document),
        capture: String(row.capture),
        project: textOrNull(row.project),
        at: String(row.at),
      };
      failed.push(await attempt(state, ctx, raised as unknown as Raised, null));
    }
    const { raised } = undeterminedRaised(state.given.provenance, after(state), BATCH);
    for (const one of raised) failed.push(await attempt(state, ctx, one, one.position));
    // Everything is kept by now; it is thrown on so that the firing's report names this consumer.
    const first = failed.find((one) => one !== null);
    if (first) throw first.error;
    return { endedRows: raised.length > 0 || determined > 0 };
  },
});

// ---- the consumer that routes them again ----

/** The open tasks whose member has left. */
function left(state: State): readonly Task[] {
  const gone = state
    .rows(sql`SELECT DISTINCT assignee FROM ${TASK} WHERE closed IS NULL AND assignee IS NOT NULL`)
    .map((row) => String(row.assignee) as Actor)
    .filter((member) => !state.given.activeMember(member));
  return gone.flatMap((member) =>
    tasks(state, sql`SELECT * FROM ${TASK} WHERE closed IS NULL AND assignee = ${member} ORDER BY n`).filter(
      ({ ended }) => ended === null,
    ),
  );
}

// canon:03rh50 — A task is never silently dropped
export const routingConsumer = (state: State): ConsumerSpec => ({
  name: "feed-routing" satisfies C.FeedConsumer,
  phase: must(parsePhase(7), "the phase"),
  wake: (now) => (left(state).length > 0 ? now : null),
  due: () => (left(state).length > 0 ? "every_firing" : null),
  holdsItself: false,
  async run(ctx) {
    const found = left(state).slice(0, BATCH);
    for (const { task, kind, subject, given } of found) {
      const isCheck = kind === "check_asked";
      const citing = isCheck ? null : await citingOf(state, ctx, subject.id);
      state.transact(null, (tx) => {
        // What stands above was awaited, and a member may have handled the task meanwhile: then it stays as they left it.
        const [now] = tasks(state, sql`SELECT * FROM ${TASK} WHERE task = ${task}`);
        if (now === undefined || now.ended !== null || now.given !== given || given === null) return accept(false);
        if (state.given.activeMember(given)) return accept(false);
        // A check is asked again of those it reached: any of them may take it.
        const { to, how, project } = isCheck
          ? { to: null, how: null, project: null }
          : route(state, subject.id, projectOf(state, task), citing);
        give(tx, task, to);
        write(state, tx, { task, subject: subject.id }, { did: "routed", from: given, to, how, project });
        return accept(true);
      });
    }
    return { endedRows: found.length > 0 };
  },
});

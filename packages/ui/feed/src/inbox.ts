// What members do with a task, and the checks a project's owner asks for. An act that turns on the task alone is judged
// by its standing check, which a screen asks beforehand and the act asks again in its commit.
import { type Id, type Instant } from "@civicsmith/kernel-grammar";
import { type ExpertiseLabel, memberFacts, membersWithExpertise } from "@civicsmith/kernel-members";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TEXT_MAX } from "./aside.ts";
import { subjectSeen } from "./reads.ts";
import { isSession, maySee, runIn, type State, seesBundle } from "./state.ts";
import { CHECK, REACHED, TASK } from "./tables.ts";
import {
  close,
  give,
  historyOf,
  holderOf,
  make,
  mayHandle,
  projectSeen,
  type Task,
  taskSeen,
  tasks,
  write,
} from "./tasks.ts";
import { accept, lineOf, refuse, textOrNull } from "./values.ts";

const taskIn = ({ task, subject }: Task) => ({ task, subject: subject.id });
/** A member, as a refusal's detail carries whoever it names. */
const naming = (member: Actor | null) => (member === null ? {} : { items: [member as string as Id<string>] });

// ---- what turns on the caller and the task alone ----

/** The task the caller may handle, or why they may not. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
export function handled(state: State, ctx: CallContext, asked: string) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const task = taskSeen(state, ctx, asked);
  if (task === null) return refuse("task_unknown");
  if (task.ended !== null) return refuse("task_resolved");
  return mayHandle(state, ctx, task) ? accept(task) : refuse("task_anothers", naming(holderOf(state, task)));
}
/** The check the caller was asked for and nobody has. One that was put aside is asked of nobody any more. */
// canon:9thqks — A task addressed by expertise closes for the others, saying who took it
export function takable(state: State, ctx: CallContext, asked: string) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const task = taskSeen(state, ctx, asked);
  if (task === null || !isReached(state, task, ctx.caller)) return refuse("task_unknown");
  const holder = holderOf(state, task);
  if (holder !== null) return refuse("check_taken", naming(holder));
  return task.ended === null ? accept(task) : refuse("task_unknown");
}
/** The check the caller has. */
export function theirs(state: State, ctx: CallContext, asked: string) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const task = taskSeen(state, ctx, asked);
  if (task === null || task.kind !== "check_asked") return refuse("task_unknown");
  if (task.ended !== null) return refuse("task_resolved");
  const holder = holderOf(state, task);
  if (holder === null) return refuse("check_untaken");
  return holder === ctx.caller ? accept(task) : refuse("task_anothers", naming(holder));
}
export const isReached = (state: State, { task }: Task, member: Actor): boolean =>
  state.rows(sql`SELECT 1 AS one FROM ${REACHED} WHERE task = ${task} AND member = ${member}`).length > 0;

// ---- a task ----

export async function readTaskRun(state: State, ctx: CallContext, args: { readonly task: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const task = taskSeen(state, ctx, args.task);
  const subject = task === null ? null : await subjectSeen(state, ctx, task.subject);
  if (task === null || subject === null) return refuse("task_unknown");
  const check = task.kind === "check_asked" ? checkOf(state, task) : null;
  return accept({
    task: task.task,
    kind: task.kind,
    subject,
    project: projectSeen(state, ctx, task.task),
    assignee: holderOf(state, task),
    open: task.ended === null,
    history: historyOf(state, task, ctx),
    expertise: check === null ? [] : [check.expertise],
  });
}

// canon:tktqav — A task can be forwarded to a member better placed to attest, and declared expertise is only a hint
export async function forwardRun(
  state: State,
  ctx: CallContext,
  args: { readonly task: string; readonly to: string; readonly note: string | null },
) {
  return state.transact(ctx, (tx) => {
    const task = handled(state, ctx, args.task);
    if (!task.ok) return task;
    const note = args.note === null ? null : lineOf(args.note, TEXT_MAX);
    if (args.note !== null && note === null) return refuse("text_malformed");
    const to = args.to as Actor;
    if (!maySee(state, to, task.value.subject.id)) return refuse("recipient_unfit");
    give(tx, task.value.task, to);
    const from = task.value.given;
    const did = to === ctx.caller ? "taken" : "forwarded";
    write(state, tx, taskIn(task.value), { did, by: ctx.caller, from, to, how: "member", note });
    return accept({ task: task.value.task, to });
  });
}

export async function putAsideRun(
  state: State,
  ctx: CallContext,
  args: { readonly task: string; readonly reason: string },
) {
  return state.transact(ctx, (tx) => {
    const task = handled(state, ctx, args.task);
    if (!task.ok) return task;
    const note = lineOf(args.reason, TEXT_MAX);
    if (note === null) return refuse("text_malformed");
    close(state, tx, task.value.task, "aside", ctx.caller);
    const from = task.value.given;
    write(state, tx, taskIn(task.value), { did: "put_aside_undecided", by: ctx.caller, from, note });
    return accept({ task: task.value.task });
  });
}

// ---- a check ----

type Checked = Omit<C.CheckShown, "takenBy">;
const checkFrom = (row: Row): Checked => ({
  task: String(row.task) as C.TaskId,
  by: String(row.asked_by) as Actor,
  at: String(row.at) as Instant,
  expertise: String(row.expertise),
  note: textOrNull(row.note),
  reached: Number(row.reached),
  said:
    row.says === null
      ? null
      : {
          says: String(row.says) as C.CheckSays,
          words: String(row.words),
          at: String(row.said_at) as Instant,
          expertise: textOrNull(row.said_expertise),
          confirmed: Number(row.said_confirmed) === 1,
        },
});
export function checkOf(state: State, { task }: Pick<Task, "task">): Checked {
  const [row] = state.rows(sql`SELECT * FROM ${CHECK} WHERE task = ${task}`);
  if (row === undefined) throw new TypeError("feed: a check's task stands with no check");
  return checkFrom(row);
}

const CHECKED: ReadonlySet<string> = new Set(["question", "document"]);

// canon:v1cqjq — A project owner may ask for a check by naming an expertise
export async function askForCheckRun(
  state: State,
  ctx: CallContext,
  args: {
    readonly project: string;
    readonly of: { readonly kind: string; readonly id: string };
    readonly expertise: string;
    readonly note: string | null;
  },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const project = args.project as Id<string>;
  const owns = () => {
    const position = state.given.position(ctx, project);
    return position === null ? refuse("case_unknown") : position === "owner" ? null : refuse("not_an_owner");
  };
  const refused = owns();
  if (refused !== null) return refused;
  const about = CHECKED.has(args.of.kind) ? await subjectSeen(state, ctx, args.of) : null;
  if (about === null) return refuse("item_unknown");
  const note = args.note === null ? null : lineOf(args.note, TEXT_MAX);
  if (args.note !== null && note === null) return refuse("text_malformed");
  const expertise = args.expertise.trim();
  const holding = await call(state.given.ops, ctx, membersWithExpertise, { label: expertise as ExpertiseLabel });
  if (!holding.ok) {
    if (holding.code === "arguments_malformed" || holding.code === "not_a_session") return refuse(holding.code);
    throw new TypeError(`feed: who holds an expertise was refused (${holding.code})`);
  }
  return state.transact(ctx, (tx) => {
    const lost = owns();
    if (lost !== null) return lost;
    const { kind, id } = about;
    if (!seesBundle(state, ctx, id)) return refuse("item_unknown");
    const reached = holding.value.filter((member) => member !== ctx.caller && maySee(state, member, id));
    if (reached.length === 0) return refuse("nobody_to_ask");
    const subject = { kind: kind as "question" | "document", id };
    const made = make(state, tx, { kind: "check_asked", subject, capture: null, project, by: ctx.caller });
    runIn(
      tx,
      sql`INSERT INTO ${CHECK} (task, subject, asked_by, at, expertise, note, reached) VALUES (${made.task}, ${id}, ${ctx.caller}, ${state.instant()}, ${expertise}, ${note}, ${reached.length})`,
    );
    for (const member of reached)
      runIn(tx, sql`INSERT INTO ${REACHED} (task, member, subject) VALUES (${made.task}, ${member}, ${id})`);
    return accept({ task: made.task, reached: reached.length });
  });
}

export async function takeCheckRun(state: State, ctx: CallContext, args: { readonly task: string }) {
  return state.transact(ctx, (tx) => {
    const task = takable(state, ctx, args.task);
    if (!task.ok) return task;
    give(tx, task.value.task, ctx.caller);
    const from = task.value.given;
    write(state, tx, taskIn(task.value), { did: "taken", by: ctx.caller, from, to: ctx.caller, how: "member" });
    return accept({ task: task.value.task });
  });
}

/** The expertise asked for, where the caller has declared it, and whether an administrator's confirmation of it stands. */
async function declared(state: State, ctx: CallContext, label: string) {
  const facts = await call(state.given.ops, ctx, memberFacts, { member: ctx.caller });
  if (!facts.ok) throw new TypeError(`feed: the caller's own facts were refused (${facts.code})`);
  const alike = (one: string): string => one.trim().replace(/\s+/gu, " ").toLowerCase();
  const held = facts.value.expertise.find((one) => alike(one.label) === alike(label));
  return {
    expertise: held === undefined ? null : String(held.label),
    confirmed: held?.confirmations.some(({ withdrawnBy }) => withdrawnBy === null) === true,
  };
}
export async function recordCheckRun(
  state: State,
  ctx: CallContext,
  args: { readonly task: string; readonly says: string; readonly words: string },
) {
  const first = theirs(state, ctx, args.task);
  if (!first.ok) return first;
  const held = await declared(state, ctx, checkOf(state, first.value).expertise);
  return state.transact(ctx, (tx) => {
    const task = theirs(state, ctx, args.task);
    if (!task.ok) return task;
    const words = lineOf(args.words, TEXT_MAX);
    if (words === null) return refuse("text_malformed");
    const says = args.says as C.CheckSays;
    const { task: id, given: from } = task.value;
    runIn(
      tx,
      sql`UPDATE ${CHECK} SET says = ${says}, words = ${words}, said_at = ${state.instant()}, said_expertise = ${held.expertise}, said_confirmed = ${held.confirmed ? 1 : 0} WHERE task = ${id}`,
    );
    close(state, tx, id, "resolved", ctx.caller);
    write(state, tx, taskIn(task.value), { did: "resolved", by: ctx.caller, from });
    return accept({ task: id, says });
  });
}

export async function checksOfRun(
  state: State,
  ctx: CallContext,
  args: { readonly of: { readonly kind: string; readonly id: string } },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const about = CHECKED.has(args.of.kind) ? await subjectSeen(state, ctx, args.of) : null;
  if (about === null) return refuse("item_unknown");
  const checks = tasks(
    state,
    sql`SELECT * FROM ${TASK} WHERE subject = ${about.id} AND kind = 'check_asked' ORDER BY n DESC`,
  ).map(
    (task): C.CheckShown => ({
      ...checkOf(state, task),
      // Who took one that is over stays known, whether or not they could still act on it.
      takenBy: task.ended === null ? holderOf(state, task) : task.given,
    }),
  );
  return accept({ checks });
}

// What members are told of runs and of what exploring found. An item is derived at each reading, under the caller's own
// sight, and says codes alone: no word of a run is in one, nor an address.

import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { AnyOp } from "@civicsmith/kernel-notice";
import {
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemCase,
  type ItemKind,
  type ItemKindSpec,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as States from "@civicsmith/slice-run-states";
import { toldOfFinds } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { attendRun, directRunLogin, openRunLogin } from "./attending.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { findSeen } from "./expunging.ts";
import { setFindAside } from "./finds.ts";
import { runProgress } from "./progress.ts";
import { overSeen, type Run, runAt, seenAs } from "./runs.ts";
import { orderAfter, positionAt, type State } from "./state.ts";
import { FIND, RUN, UNWATCHED, WORK } from "./tables.ts";
import { accept, asText, must, readBack, refuse } from "./values.ts";
import { answerRunWait, stopRun } from "./waiting.ts";

type Rest<S> = S extends unknown ? Omit<S, "owner" | "aboutBody"> : never;
const kind = <K extends string>(spec: Rest<ItemKindSpec<K>>): ItemKind<K> =>
  must(
    declareItemKind<K>({ aboutBody: false, ...spec, owner: PACKAGE_NAME } as ItemKindSpec<K>),
    `the kind of item ${spec.name}`,
  );

const WAITS = kind<States.RunWaitsCode>({
  name: "run_waits",
  id: "assistant-1",
  machineWork: false,
  says: ["estimate", "payer", "recipient", "provider_down", "member", "login"],
  class: "to_do",
  resolves: [answerRunWait, attendRun, directRunLogin, openRunLogin, stopRun],
});
const ENDED = kind<States.RunEndedCode>({
  name: "run_ended",
  id: "assistant-2",
  machineWork: false,
  says: [
    "finished",
    "nothing_new",
    "stopped",
    "unreadable",
    "declined",
    "too_long",
    "form_refused",
    "no_sign_of_life",
    "credential_ended",
    "bound",
    "refused",
  ],
  class: "status",
});
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const FOUND = kind<C.FindCode>({
  name: "find_offered",
  id: "assistant-3",
  machineWork: true,
  says: ["supports", "cuts_against", "unclear"],
  class: "noticed",
  setAside: true,
});
export const ASSISTANT_ITEMS: typeof C.ASSISTANT_ITEMS = Object.freeze([WAITS, ENDED, FOUND] as const);

/** The act by which a member answers each wait, which its item leads with. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
const ANSWERS: { readonly [W in Exclude<States.RunWaitsCode, "login">]: AnyOp } = {
  estimate: answerRunWait,
  payer: answerRunWait,
  recipient: answerRunWait,
  provider_down: answerRunWait,
  member: attendRun,
};
const isTold = (what: string): what is States.RunWaitsCode => what === "login" || Object.hasOwn(ANSWERS, what);

/** The question or project a run is over, where the call may see it yet. */
const caseOf = (state: State, ctx: CallContext, { over }: Run): ItemCase =>
  over.kind === "record" || overSeen(state, ctx, over) === null ? null : { kind: over.kind, id: over.item };
/** An item about a run, which its member alone is told. */
function aboutRun<K extends string>(
  state: State,
  ctx: CallContext,
  run: Run,
  of: { readonly kind: ItemKind<K>; readonly key: string; readonly code: K; readonly at: Instant } & {
    readonly values: Item["summary"]["values"];
    readonly door: AnyOp;
    readonly options: readonly AnyOp[];
  },
): Item {
  const subject: ItemRef = { kind: "run", id: String(run.run) };
  const leads = (op: AnyOp): ItemAct<AnyOp> => ({ op, on: subject });
  const words = { code: of.code, values: of.values };
  return {
    kind: of.kind,
    key: of.key,
    subject: { ...subject, title: null },
    instances: [],
    case: caseOf(state, ctx, run),
    summary: words,
    detail: words,
    basis: { rests: [subject], derivation: null },
    door: [leads(of.door)],
    options: of.options.map(leads),
    raised: { at: of.at },
    deadline: null,
    addressed: [{ to: "member", member: ctx.caller }],
  };
}
const own = (state: State, ctx: CallContext, row: Row): Run | null => {
  const run = runAt(state, Number(row.n));
  return run !== null && run.member === ctx.caller && seenAs(state, ctx, run) === "member" ? run : null;
};

/** One of the lists that are read one after another: its rows after a number, and the item each makes, if any. */
type List = {
  readonly rows: (state: State, ctx: CallContext, after: number, limit: number) => readonly Row[];
  readonly item: (state: State, ctx: CallContext, row: Row) => Item | null;
};
const waits: List = {
  rows: (state, ctx, after, limit) =>
    state.rows(
      sql`SELECT r.n FROM ${RUN} r JOIN ${WORK} w ON w.n = r.n WHERE r.member = ${ctx.caller} AND w.state = 'waiting' AND r.n > ${after} ORDER BY r.n LIMIT ${limit}`,
    ),
  item(state, ctx, row) {
    const run = own(state, ctx, row);
    const { work } = run ?? { work: null };
    const what = work?.wait?.for ?? "";
    if (run === null || work === null || work.wait === null || !isTold(what)) return null;
    const door =
      work.wait.for === "login"
        ? work.wait.directed === null
          ? directRunLogin
          : openRunLogin
        : ANSWERS[what as "payer"];
    return aboutRun(state, ctx, run, {
      kind: WAITS,
      // Each wait is another thing to answer.
      key: `${run.run} ${work.since}`,
      code: what,
      at: work.since,
      values: { part: run.part },
      door: door,
      options: [stopRun],
    });
  },
};
const ended: List = {
  rows: (state, ctx, after, limit) =>
    state.rows(sql`SELECT n FROM ${UNWATCHED} WHERE member = ${ctx.caller} AND n > ${after} ORDER BY n LIMIT ${limit}`),
  item(state, ctx, row) {
    const run = own(state, ctx, row);
    if (run === null || run.end === null) return null;
    return aboutRun(state, ctx, run, {
      kind: ENDED,
      key: String(run.run),
      code: run.end.end.why,
      at: run.end.at,
      values: { part: run.part },
      door: runProgress,
      options: [],
    });
  },
};
/** A find goes to whoever is told what is found for the question, once each, whichever way it bears. */
// canon:n6g1rj — A find goes once to each joined member of every project drawing on the question, in the queue and never by email
const found: List = {
  rows: (state, _ctx, after, limit) =>
    state.rows(sql`SELECT * FROM ${FIND} WHERE aside_at IS NULL AND n > ${after} ORDER BY n LIMIT ${limit}`),
  item(state, ctx, row) {
    const question = asText(row.question) as Id<string>;
    if (!toldOfFinds(state.given.steps, ctx, question)) return null;
    const find = asText(row.find);
    if (findSeen(state, ctx, find) === null) return null;
    const { met, of } = readBack<C.FindSignal["falseAlarms"]>(row.false_alarms);
    const words = { code: asText(row.bears) as C.FindCode, values: { false_alarms: met, false_alarms_of: of } };
    return {
      kind: FOUND,
      key: find,
      subject: { kind: "find", id: find, title: null },
      instances: [],
      case: { kind: "question", id: question },
      summary: words,
      detail: words,
      basis: {
        rests: [
          { kind: "question", id: question },
          { kind: "found", id: asText(row.found) },
        ],
        derivation: null,
      },
      door: null,
      options: [{ op: setFindAside, on: { kind: "find", id: find } }],
      raised: { at: asText(row.at) as Instant },
      deadline: null,
      addressed: "all_who_see",
    };
  },
};
const LISTS: readonly List[] = [waits, ended, found];

const LIST = "items";
/** The numbers of each list stand after those of the one before it. */
const APART = 2 ** 40;
const AT_ONCE = 200;
export const producer = (state: State): ItemProducerSpec => ({
  name: "assistant",
  raises: ASSISTANT_ITEMS,
  async read(ctx, after, limit) {
    const from = orderAfter(state, LIST, after, 0);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    if (ctx.class !== "interface") return accept({ items: [], next: null });
    const items: { readonly at: number; readonly item: Item }[] = [];
    const first = Math.floor(from.value / APART);
    for (let list = first; list < LISTS.length && items.length <= limit; list += 1) {
      const lists = LISTS[list];
      if (lists === undefined) break;
      let n = list === first ? from.value % APART : 0;
      for (;;) {
        const batch = lists.rows(state, ctx, n, AT_ONCE);
        for (const row of batch) {
          n = Number(row.n);
          const one = lists.item(state, ctx, row);
          if (one !== null) items.push({ at: list * APART + n, item: one });
        }
        if (batch.length < AT_ONCE || items.length > limit) break;
      }
    }
    const page = items.slice(0, limit);
    const last = page.at(-1);
    return accept({
      items: page.map(({ item }) => item),
      next: items.length > limit && last !== undefined ? positionAt(state, LIST, last.at) : null,
    });
  },
});

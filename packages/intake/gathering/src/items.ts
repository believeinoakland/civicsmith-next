// What members are told: that a capture of theirs came to its end, or needs their sign-in, while they weren't there; and
// that a request waits for another member. An item is derived at each reading, under the caller's own sight.
import { documentFacts, gradeOf } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemCase,
  type ItemProducerSpec,
  type ItemWords,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, retryCaptureRequest, takeOverCaptureRequest } from "./declare.ts";
import { wholeness } from "./pages.ts";
import { type Request, requestsOf } from "./requests.ts";
import { orderAfter, positionAt, type State } from "./state.ts";
import { ARCHIVE, ENTRY, REQUEST } from "./tables.ts";
import { isSeenPaused, purposeSeen } from "./told.ts";
import { accept, must, refuse } from "./values.ts";
import { leftBehind } from "./working.ts";

const OF_THIS = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;
// An id is never given to another kind: what members did with items is kept under it.
const ENDED = must(
  declareItemKind<C.CaptureEndedCode>({
    ...OF_THIS,
    name: "capture_ended",
    id: "gathering-1",
    says: ["captured", "already_held", "not_whole", "needs_login", "brought_nothing", "stopped_here"],
    class: "noticed",
    // Each is told to one member, whose own mute quiets it.
    setAside: false,
  }),
  "the kind of item for a capture that ended",
);
const PAUSED = must(
  declareItemKind<C.RequestPausedCode>({
    ...OF_THIS,
    name: "capture_request_paused",
    id: "gathering-2",
    says: ["asker_left"],
    class: "to_do",
    resolves: [takeOverCaptureRequest],
  }),
  "the kind of item for a paused request",
);
export const GATHERING_ITEMS: typeof C.GATHERING_ITEMS = Object.freeze([ENDED, PAUSED] as const);

/** What the team's own copy or browser stopped at, or its files, and no answer of a source. */
const OURS: readonly string[] = ["capture_stopped", "browser_stopped", "files_unavailable"];
/** What an item says of a request that ended, or waits for its member; `null` where it says nothing to this call. */
function saidOf(state: State, ctx: CallContext, r: Request) {
  const { address, document, refusal } = r;
  const alone = (code: C.CaptureEndedCode): ItemWords<C.CaptureEndedCode> => ({ code, values: { address } });
  if (r.state === "needs_login") return { summary: alone("needs_login"), detail: alone("needs_login") };
  if (r.state === "refused") {
    // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
    const isOurs =
      refusal !== null &&
      typeof refusal !== "string" &&
      (OURS.includes(refusal.why) || OURS.includes(refusal.reason ?? ""));
    const said = alone(isOurs ? "stopped_here" : "brought_nothing");
    return { summary: said, detail: said };
  }
  if (document === null) return null;
  const grade = gradeOf(state.given.capturing, ctx, document);
  if (!grade.ok) return null;
  // canon:j59hcx — A capture's grade note is shown whole, once, when the capture completes
  const { letter, gap } = grade.value;
  const code = r.confirmed === null ? "captured" : "already_held";
  const summary: ItemWords<C.CaptureEndedCode> = { code, values: { address, letter, gap } };
  const count = lackingOf(state, document);
  return { summary, detail: count === 0 ? summary : { code: "not_whole" as const, values: { address, count } } };
}
/** How many parts or files of a document are not held, and won't come. */
function lackingOf(state: State, document: string): number {
  const parts = wholeness(state.rows, document)?.partsNotHeld ?? [];
  // Nobody can count the files of an archive that was refused whole: it is one that is lacking.
  const [files] = state.rows(
    sql`SELECT (SELECT count(*) FROM ${ENTRY} WHERE document = ${document} AND state = 'not_filed')
      + (SELECT count(*) FROM ${ARCHIVE} WHERE document = ${document} AND state = 'refused') AS count`,
  );
  return parts.reduce((sum, { count }) => sum + count, Number(files?.count));
}

/** What a request was for, as far as the call may see it. */
function caseOf(state: State, ctx: CallContext, r: Request): ItemCase {
  const { question, project } = purposeSeen(state, ctx, r.purpose);
  if (question !== null) return { kind: "question", id: question };
  return project === null ? null : { kind: "project", id: project };
}
const subjectOf = (state: State, r: Request) => {
  if (r.document === null) return { kind: "capture_request", id: r.request, title: r.address };
  const [facts] = documentFacts(state.given.capturing, [r.document as Id<string>]);
  return { kind: "document", id: r.document, title: facts?.name ?? r.address };
};
const on = (r: Request) => ({ kind: "capture_request", id: r.request }) as const;

/** The producer of one kind: the requests a statement finds, each as the item it is to the call, or none. */
function producerOf(
  state: State,
  name: string,
  kind: Item["kind"],
  found: (ctx: CallContext, from: number) => Request[],
  itemOf: (ctx: CallContext, r: Request) => Item | null,
): ItemProducerSpec {
  return {
    name,
    raises: [kind],
    async read(ctx, after, limit) {
      const from = orderAfter(state, name, after, 0);
      if (!from.ok) return refuse(from.code as string as ForeignCode);
      const items: Item[] = [];
      let last = from.value;
      for (const r of found(ctx, from.value)) {
        const item = itemOf(ctx, r);
        if (item === null) continue;
        if (items.length === limit) return accept({ items, next: positionAt(state, name, last) });
        items.push(item);
        last = r.n;
      }
      return accept({ items, next: null });
    },
  };
}

export const producers = (state: State): readonly ItemProducerSpec[] => [
  producerOf(
    state,
    "captures_ended",
    ENDED,
    (ctx, from) =>
      requestsOf(
        state.rows(
          sql`SELECT * FROM ${REQUEST} WHERE asked_by = 'member' AND member = ${ctx.caller} AND told_by_item = 1 AND n > ${from}
            AND state IN ('captured', 'refused', 'needs_login') ORDER BY n`,
        ),
      ),
    (ctx, r) => {
      if (ctx.class !== "interface") return null;
      const said = saidOf(state, ctx, r);
      if (said === null) return null;
      const subject = subjectOf(state, r);
      const isTheirs = r.state !== "captured" && !r.isCut;
      const again: ItemAct<AnyOp> = { op: retryCaptureRequest, on: on(r) };
      return {
        kind: ENDED,
        key: r.request,
        subject,
        instances: [],
        case: caseOf(state, ctx, r),
        ...said,
        basis: { rests: [on(r)], derivation: null },
        door: isTheirs ? [again] : null,
        options: [],
        raised: { at: r.since as Instant },
        deadline: null,
        addressed: [{ to: "member", member: ctx.caller }],
      } as Item;
    },
  ),
  producerOf(
    state,
    "requests_paused",
    PAUSED,
    (_ctx, from) => {
      // It is told from when its member left, and written paused at the next firing.
      const left = JSON.stringify(leftBehind(state, state.rows).map(({ request }) => request));
      return requestsOf(
        state.rows(
          sql`SELECT * FROM ${REQUEST} WHERE asked_by = 'member' AND (state = 'paused' OR request IN (SELECT value FROM json_each(${left}))) AND n > ${from} ORDER BY n`,
        ),
      );
    },
    // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
    (ctx, r) => {
      if (ctx.class !== "interface" || !isSeenPaused(state, ctx, r)) return null;
      const said = { code: "asker_left", values: { address: r.address, member: r.member } } as const;
      return {
        kind: PAUSED,
        key: r.request,
        subject: { ...on(r), title: r.address },
        instances: [],
        case: caseOf(state, ctx, r),
        summary: said,
        detail: said,
        basis: { rests: [on(r)], derivation: null },
        door: null,
        options: [],
        raised: { at: r.since },
        deadline: null,
        addressed: "nobody_yet",
      } as Item;
    },
  ),
];

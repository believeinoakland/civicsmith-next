// What members are told: the three kinds of item, and what raises the first two. The third is raised in `still.ts`. An
// item is derived at each reading, under the caller's own sight, and is gone when what it tells of is.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { filesLeft, filesMissing } from "./archives.ts";
import { heldDocument, retryCaptureRequest, takeOverCaptureRequest } from "./declare.ts";
import { gradeNote } from "./grade.ts";
import { isPartial } from "./held.ts";
import { ON_DOCUMENT, ON_REQUEST, PACKAGE_NAME } from "./names.ts";
import { completeness } from "./parts.ts";
import { pausedRequests } from "./requests.ts";
import { rowOf } from "./rows.ts";
import { arrivalRows, purposeTold, seenDoc } from "./sight.ts";
import { page, type State } from "./state.ts";
import { REQUEST, type RequestRow } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** What every kind here shares. None tells of anyone's body, and none is work of an AI's. */
const base = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;
// An `id` is never given to another kind: what members did with items is kept under it.
const ENDED = must(
  declareItemKind<C.CaptureEndedCode>({
    ...base,
    name: "capture_ended",
    id: "capture-1",
    says: ["captured", "already_held", "not_whole", "needs_login", "brought_nothing"],
    class: "noticed",
    // It is told to one member, who quiets it for themselves.
    setAside: false,
  }),
  "the kind of item for a capture that ended",
);
const PAUSED = must(
  declareItemKind<C.RequestPausedCode>({
    ...base,
    name: "capture_request_paused",
    id: "capture-2",
    says: ["asker_left"],
    class: "to_do",
    resolves: [takeOverCaptureRequest],
  }),
  "the kind of item for a paused request",
);
const BYTES_HELD = must(
  declareItemKind<C.BytesHeldCode>({
    ...base,
    name: "removed_bytes_held",
    id: "capture-3",
    says: ["removed_elsewhere", "unlawful_to_hold", "confidential", "court_order", "lawful_demand"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for bytes removed elsewhere",
);
export const CAPTURE_ITEMS: typeof C.CAPTURE_ITEMS = Object.freeze([ENDED, PAUSED, BYTES_HELD] as const);

// ---- the captures that ended ----

type Said = Item<C.CaptureEndedCode>["summary"];
/** What became of a request whose document is in, with its grade note as it is now. The document was held before the
 *  request asked, where another arrival brought it in. */
// canon:j59hcx — A capture's grade note is shown whole, once, when the capture completes
function saidOf(state: State, ctx: CallContext, row: RequestRow, document: C.InformationId): Said {
  const { letter, rests, lowered, unprotected, coAttested, owed, gap } = gradeNote(state, ctx, document);
  // Whether anything is lacking is judged as a release's caution is; what a page lacks is read on the document.
  const page = completeness(state, document);
  const missing = filesMissing(state, document);
  const outstanding = (page?.outstanding ?? 0) + filesLeft(state, document);
  const [first] = arrivalRows(state, document);
  const mine =
    first?.asked === row.asked &&
    (row.cut || first.address_norm === row.address_norm) &&
    (first.by_actor === row.member || first.by_actor === row.first_member);
  const partial = (page !== null && isPartial(page)) || missing > 0;
  return {
    code: row.state === "needs_login" ? "needs_login" : partial ? "not_whole" : mine ? "captured" : "already_held",
    values: {
      address: row.address,
      letter,
      rests,
      gap,
      lowered,
      unprotected,
      coAttested,
      ...Object.fromEntries(ATTESTED.map((kind) => [`owed_${kind}`, owed.includes(kind)])),
      filesNotHeld: missing,
      outstanding,
    },
  };
}
const ATTESTED = ["timestamp", "day_end_timestamp", "archive_save", "signed_receipt"] as const;
/** What a request that brought nothing in came to: what refused it, and what goes with that. */
function nothingOf({ state, address, refusal }: RequestRow): Said {
  const { why, reason, status, until, target } =
    refusal === null || typeof refusal === "string"
      ? { why: refusal, reason: null, status: null, until: null, target: null }
      : refusal;
  const code = state === "needs_login" ? "needs_login" : "brought_nothing";
  return { code, values: { address, why, reason, status, until, target } };
}

function endedItem(state: State, ctx: CallContext, row: RequestRow): Item | null {
  const document = row.document === null ? null : (seenDoc(state, ctx, row.document)?.document ?? null);
  // A document that has gone from its member's sight is told of no more, nor is it said that there was one.
  if (row.document !== null && document === null) return null;
  const words = document === null ? nothingOf(row) : saidOf(state, ctx, row, document);
  const request = { kind: ON_REQUEST, id: row.request };
  const read = document === null ? [] : [{ op: heldDocument, on: { kind: ON_DOCUMENT, id: document } }];
  const retry = row.state === "captured" || row.cut ? [] : [{ op: retryCaptureRequest, on: request }];
  const [first, ...others] = [...retry, ...read];
  return {
    kind: ENDED,
    key: row.request,
    subject: { ...request, title: row.address },
    instances: [],
    case: caseOf(state, ctx, row),
    summary: words,
    detail: words,
    basis: { rests: [request, ...(document === null ? [] : [{ kind: ON_DOCUMENT, id: document }])], derivation: null },
    door: first === undefined ? null : [first],
    options: others,
    raised: { at: row.ended_at ?? row.asked },
    deadline: null,
    addressed: [{ to: "member", member: ctx.caller }],
  };
}
/** The question a request was made for, or else its project, where the call sees it. */
function caseOf(state: State, ctx: CallContext, row: RequestRow): Item["case"] {
  const { question, project } = purposeTold(state, ctx, { question: row.question, project: row.project });
  if (question !== null) return { kind: "question", id: question };
  return project === null ? null : { kind: "project", id: project };
}

/** A position another list made is refused by its code of this package's contract. */
type Page = Awaited<ReturnType<ItemProducerSpec["read"]>>;
const asPage = (page: Outcome<C.CapturePage<Item>, C.PositionMalformed>): Page =>
  page.ok ? page : refuse(page.code as string as ForeignCode);

/** Raises an item for each request of the caller's own that came to its end, or to a login, in no call of theirs. */
export const endedProducer = (state: State): ItemProducerSpec => ({
  name: "captures_ended",
  raises: [ENDED],
  read: async (ctx, after, limit) => {
    if (ctx.class !== "interface") return accept({ items: [], next: null });
    const read = (last: number | null, most: number) =>
      state
        .rows(
          sql`SELECT * FROM ${REQUEST} WHERE asked_by = 'member' AND member = ${ctx.caller} AND ended_unattended = 1
              AND state IN ('captured', 'refused', 'needs_login') AND n < ${last ?? Number.MAX_SAFE_INTEGER}
              ORDER BY n DESC LIMIT ${most}`,
        )
        .map((row) => rowOf(REQUEST, row));
    const see = (row: RequestRow) => endedItem(state, ctx, row);
    return asPage(page(state, `ended ${ctx.caller}`, after, limit, read, see, (row) => row.n));
  },
});

// ---- the paused requests ----

/** When a member left is told by nobody, so an item says only that they have. */
function pausedItem(state: State, ctx: CallContext, row: RequestRow): Item<C.RequestPausedCode> {
  const request = { kind: ON_REQUEST, id: row.request };
  const words = {
    code: "asker_left",
    values: { address: row.address, member: row.member, asked: row.asked },
  } as const;
  return {
    kind: PAUSED,
    key: row.request,
    subject: { ...request, title: row.address },
    instances: [],
    case: caseOf(state, ctx, row),
    summary: words,
    detail: words,
    basis: { rests: [request], derivation: null },
    door: null,
    options: [],
    raised: { at: null, why: "asker_left" },
    deadline: null,
    addressed: "nobody_yet",
  };
}
/** Raises an item for each request paused because its member left, for whoever `captureRequests` shows it to. */
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export const pausedProducer = (state: State): ItemProducerSpec => ({
  name: "requests_paused",
  raises: [PAUSED],
  read: async (ctx, after, limit) =>
    asPage(pausedRequests(state, ctx, after, limit, (row) => pausedItem(state, ctx, row))),
});

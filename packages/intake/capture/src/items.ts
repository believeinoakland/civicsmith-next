// What capture puts before members: a request of theirs that came to a stand while they were away, one paused because
// its member left, and a document that still holds bytes removed elsewhere. Each is worked out at each read.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  declareItemKind,
  type Item,
  type ItemCase,
  type ItemKind,
  type ItemPage,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type ExpungeGround, type Row, sql } from "@civicsmith/kernel-store";
import type { BytesHeldCode, CaptureEndedCode, HolderTold, RequestPausedCode } from "../contract.ts";
import { expungeDocument, heldDocument, retryCaptureRequest, takeOverCaptureRequest } from "./declare.ts";
import { holdersLeft, remainingOf, toldOf } from "./expunge.ts";
import { noteOf } from "./grade.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { completenessOf, lacks } from "./parts.ts";
import { isPaused, seesRequest } from "./requests.ts";
import { documentRow, ownSession, purposeTold, sees, seesProject } from "./sight.ts";
import type { CaptureState } from "./state.ts";
import { ARCHIVE, ENTRY, GONE, REMAINS, REQUEST, STILL_HELD } from "./tables.ts";
import { json, pageOf, textOrNull } from "./values.ts";

const common = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;

// canon:j59hcx — A capture's grade note is shown whole, once, when the capture completes
const ENDED: ItemKind<CaptureEndedCode> = must(
  declareItemKind<CaptureEndedCode>({
    ...common,
    name: "capture_ended",
    id: "capture-1",
    class: "noticed",
    setAside: false,
    says: ["captured", "already_held", "not_whole", "needs_login", "brought_nothing"],
  }),
  "the kind of item about a capture that ended",
);

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
const PAUSED: ItemKind<RequestPausedCode> = must(
  declareItemKind<RequestPausedCode>({
    ...common,
    name: "capture_request_paused",
    id: "capture-2",
    class: "to_do",
    resolves: [takeOverCaptureRequest],
    says: ["asker_left"],
  }),
  "the kind of item about a paused request",
);

// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
const BYTES_HELD: ItemKind<BytesHeldCode> = must(
  declareItemKind<BytesHeldCode>({
    ...common,
    name: "removed_bytes_held",
    id: "capture-3",
    class: "to_do",
    resolves: "general_resolve",
    says: ["removed_elsewhere", "unlawful_to_hold", "confidential", "court_order", "lawful_demand"],
  }),
  "the kind of item about bytes removed elsewhere",
);

export const CAPTURE_ITEMS = Object.freeze([ENDED, PAUSED, BYTES_HELD] as const);

const documentRef = (id: string): ItemRef => ({ kind: "document", id });
const requestRef = (id: string): ItemRef => ({ kind: "capture_request", id });

const blankless = (title: string | null): string | null => (title === null || title.trim() === "" ? null : title);

/** Where an item is filed: the question a capture was for, else its project, where the call may see it. */
function caseOf(state: CaptureState, ctx: CallContext, row: Row): ItemCase {
  const { question, project } = purposeTold(state, ctx, row);
  if (question !== null) return { kind: "question", id: question };
  return project === null ? null : { kind: "project", id: project };
}

type Read = (ctx: CallContext, after: string | null, limit: number) => Promise<Outcome<ItemPage, ForeignCode>>;

const position = "position_malformed" as string as ForeignCode;

/** A producer whose items are read from rows in an order that stays the same, each named by its place. */
const readBy =
  (
    state: CaptureState,
    rowsFrom: (ctx: CallContext) => readonly Row[],
    placeOf: (row: Row) => string,
    itemOf: (ctx: CallContext, row: Row) => Item | null,
  ): Read =>
  async (ctx, after, limit) => {
    if (!ownSession(state, ctx)) return accept({ items: [], next: null });
    const rows = rowsFrom(ctx);
    const start = after === null ? 0 : rows.findIndex((row) => placeOf(row) === after) + 1;
    if (after !== null && start === 0) return refuse(position);
    return accept(pageOf(rows.slice(start), limit, (row) => itemOf(ctx, row), placeOf));
  };

// ---- a member's own request that came to a stand ----

/** Whether a file of an archive, or of one held inside it, is not held; `false` for what is no archive. */
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
function isShort(state: CaptureState, document: string, seen: Set<string> = new Set()): boolean {
  if (seen.has(document)) return false;
  seen.add(document);
  const lacking = state.row(
    sql`SELECT 1 AS lacks FROM ${ARCHIVE} WHERE document = ${document} AND state = 'refused' UNION ALL SELECT 1 FROM ${ENTRY} WHERE document = ${document} AND state = 'not_filed' LIMIT 1`,
  );
  if (lacking !== null) return true;
  return state
    .rows(
      sql`SELECT DISTINCT e.filed FROM ${ENTRY} e JOIN ${ARCHIVE} a ON a.document = e.filed WHERE e.document = ${document}`,
    )
    .some(({ filed }) => isShort(state, String(filed), seen));
}

/** What an item says of a request that came to a stand: what it brought, and whether it is whole. */
function endedCode(state: CaptureState, row: Row): CaptureEndedCode {
  if (row.state === "needs_login") return "needs_login";
  const document = textOrNull(row.document);
  if (document === null || row.outcome === null) return "brought_nothing";
  const held = documentRow(state, document);
  const page = held === null ? null : completenessOf(state, held);
  if ((page !== null && lacks(page)) || isShort(state, document)) return "not_whole";
  return json<{ readonly how: "captured" | "already_held" }>(row.outcome).how;
}

function endedItem(state: CaptureState, ctx: CallContext, row: Row): Item | null {
  const request = String(row.request);
  const document = textOrNull(row.document);
  const seen = document !== null && sees(state, ctx, document) ? document : null;
  // One whose document has gone since has nothing left to tell of.
  if (document !== null && seen === null) return null;
  const code = endedCode(state, row);
  const note = seen === null ? null : noteOf(state, ctx, seen);
  const refusal = row.refusal === null ? null : json<string | { readonly why: string }>(row.refusal);
  const values = {
    address: String(row.address),
    letter: note?.letter ?? null,
    gap: note?.gap ?? null,
    rests: note?.rests ?? null,
    lowered: note?.lowered ?? null,
    unprotected: note?.unprotected ?? null,
    coAttested: note?.coAttested ?? null,
    why: refusal === null ? null : typeof refusal === "string" ? refusal : refusal.why,
  };
  const subject =
    seen === null
      ? { ...requestRef(request), title: blankless(String(row.address)) }
      : { ...documentRef(seen), title: blankless(textOrNull(documentRow(state, seen)?.name)) };
  const retries = row.state === "needs_login" || row.state === "refused";
  return {
    kind: ENDED,
    key: request,
    subject,
    instances: [],
    case: caseOf(state, ctx, row),
    summary: { code, values },
    detail: { code, values },
    basis: { rests: [requestRef(request), ...(seen === null ? [] : [documentRef(seen)])], derivation: null },
    door: null,
    options: [
      ...(seen === null ? [] : [{ op: heldDocument, on: documentRef(seen) }]),
      ...(retries ? [{ op: retryCaptureRequest, on: requestRef(request) }] : []),
    ],
    raised: { at: String(row.stood_at) as Instant },
    deadline: null,
    addressed: [{ to: "member", member: ctx.caller }],
  };
}

// ---- a request paused because its member left ----

function pausedItem(state: CaptureState, ctx: CallContext, row: Row): Item | null {
  if (!isPaused(state, row) || !seesRequest(state, ctx, row)) return null;
  const request = String(row.request);
  const values = { address: String(row.address), asker: String(row.member) };
  return {
    kind: PAUSED,
    key: request,
    subject: { ...requestRef(request), title: blankless(String(row.address)) },
    instances: [],
    case: caseOf(state, ctx, row),
    summary: { code: "asker_left", values },
    detail: { code: "asker_left", values },
    basis: { rests: [requestRef(request)], derivation: null },
    door: null,
    options: [],
    // When the member left is not capture's to know.
    raised: { at: null, why: "asker_left" },
    deadline: null,
    addressed: "nobody_yet",
  };
}

// ---- bytes removed elsewhere that a document still holds ----

/** Whether the call could see a document that is gone, by the projects it was limited to then. */
function couldSee(ctx: CallContext, limitedTo: readonly Id<string>[] | null): boolean {
  if (limitedTo === null) return true;
  if (limitedTo.some((project) => ctx.sight.keptAway?.includes(project) === true)) return false;
  const { projects } = ctx.sight;
  return projects === "all" || limitedTo.some((project) => projects.includes(project));
}

/** Whom an item is addressed to where the call is among them, naming only the projects it sees. */
function addressedTo(state: CaptureState, ctx: CallContext, tell: HolderTold): Item["addressed"] | null {
  if (tell === "administrators") return ctx.sight.administers ? [{ to: "administrators" }] : null;
  if ("member" in tell) return tell.member === ctx.caller ? [{ to: "member", member: tell.member }] : null;
  const owned = tell.ownersOf.filter(
    (project) => seesProject(state, ctx, project) && state.given.owners(project)?.owners.includes(ctx.caller) === true,
  );
  const [first, ...rest] = owned.map((project) => ({ to: "owners", project }) as const);
  return first === undefined ? null : [first, ...rest];
}

function heldItem(state: CaptureState, ctx: CallContext, row: Row): Item | null {
  const document = String(row.holder);
  const held = documentRow(state, document);
  if (held === null || !sees(state, ctx, document)) return null;
  const ground = String(row.ground) as ExpungeGround["ground"];
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  if (ground === "confidential" && !couldSee(ctx, remainingOf(state, Number(row.position))?.limitedTo ?? null))
    return null;
  const addressed = addressedTo(state, ctx, toldOf(state, held));
  if (addressed === null) return null;
  const on = String(row.day);
  return {
    kind: BYTES_HELD,
    key: String(row.item),
    subject: { ...documentRef(document), title: blankless(textOrNull(held.name)) },
    instances: [],
    case: null,
    summary: { code: "removed_elsewhere", values: { on } },
    detail: { code: ground, values: { on } },
    basis: { rests: [documentRef(document)], derivation: null },
    door: null,
    options: [{ op: expungeDocument, on: documentRef(document) }],
    raised: { at: `${on}T00:00:00Z` as Instant },
    deadline: null,
    addressed,
  };
}

/** One row for each removal and each document that still holds its bytes: of those made as confidential, whom it may be
 *  told to turns on the removed document; of the rest, on nothing else of it. */
function heldRows(state: CaptureState): readonly Row[] {
  const rows = [
    ...state.rows(
      sql`SELECT g.position, 'confidential' AS ground, substr(g.at, 1, 10) AS day, r.holders, r.removals FROM ${GONE} g JOIN ${REMAINS} r ON r.position = g.position WHERE g.ground ->> '$.ground' = 'confidential' ORDER BY g.position`,
    ),
    ...state.rows(sql`SELECT ground, day, holders, removals FROM ${STILL_HELD} ORDER BY still`),
  ];
  const places = new Map<string, number>();
  return rows.flatMap((row) =>
    holdersLeft(state, row).map((holder) => {
      // Two removals of one day on one ground are told apart by how many came before, never by which they were.
      const alike = `${holder} ${String(row.ground)} ${String(row.day)}`;
      const place = (places.get(alike) ?? 0) + 1;
      places.set(alike, place);
      return { ...row, holder, item: `${alike} ${place}` };
    }),
  );
}

/** The producers of capture's items, one for each kind. */
export const producersOf = (state: CaptureState): readonly ItemProducerSpec[] => [
  {
    name: "capture_requests_ended",
    raises: [ENDED],
    read: readBy(
      state,
      (ctx) =>
        state.rows(
          sql`SELECT * FROM ${REQUEST} WHERE asker = 'member' AND member = ${ctx.caller} AND answered = 0 AND address_cut = 0 AND stood_at IS NOT NULL AND state IN ('captured', 'refused', 'needs_login') AND (work IS NULL OR state = 'needs_login') ORDER BY seq DESC`,
        ),
      (row) => String(row.request),
      (ctx, row) => endedItem(state, ctx, row),
    ),
  },
  {
    name: "capture_requests_paused",
    raises: [PAUSED],
    read: readBy(
      state,
      (ctx) =>
        state.rows(
          sql`SELECT * FROM ${REQUEST} WHERE asker = 'member' AND member <> ${ctx.caller} AND work IS NOT NULL ORDER BY seq DESC`,
        ),
      (row) => String(row.request),
      (ctx, row) => pausedItem(state, ctx, row),
    ),
  },
  {
    name: "removed_bytes_held",
    raises: [BYTES_HELD],
    read: readBy(
      state,
      () => heldRows(state),
      (row) => String(row.item),
      (ctx, row) => heldItem(state, ctx, row),
    ),
  },
];

// Proposals held apart until a member decides, and the requests they answer: their rows, who may see them, and the list
// of those open.
// canon:hptb16 — A machine-proposed reading is labeled as machine work and never counted as extraction coverage
import type { InformationId, Purpose } from "@civicsmith/intake-capture";
import type { Instant, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId, WorkRequestId } from "@civicsmith/kernel-work";
import type * as C from "../../contract.ts";
import type { ArgsOf } from "../ops.ts";
import { roomOf } from "../pages.ts";
import { placeIn } from "../places.ts";
import { type HeldText, isRegister, purposeSeen, standing, textInUse } from "../standing.ts";
import { asJson, longJson, putLongJson, runIn, type State, textIn } from "../state.ts";
import { PROPOSAL, PROPOSAL_PART, WORK_REQUEST } from "../tables.ts";
import { ASSISTANT_READS, accept, bytesIn, limitOf, plain, refuse } from "../values.ts";
import { capOver, gradeOf } from "./earned.ts";

// ---- requests ----

export type AskedRow = { readonly document: string; readonly by: Actor };
export function askedRow(state: State, request: string): AskedRow | null {
  const row = state.row(sql`SELECT document, by_actor FROM ${WORK_REQUEST} WHERE request = ${request}`);
  return row === null ? null : { document: String(row.document), by: String(row.by_actor) as Actor };
}
export const putAsked = (state: State, tx: Transaction, request: WorkRequestId, asked: AskedRow): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${WORK_REQUEST} (request, document, by_actor, at) VALUES (${request}, ${asked.document}, ${asked.by}, ${state.instant()}) ON CONFLICT (request) DO NOTHING`,
  );

// ---- proposals ----

/** A proposal's row. `by` is null for a machine's: its caller names its run, and is kept nowhere. */
export type ProposalRow = {
  readonly n: number;
  readonly proposal: WorkProposalId;
  readonly document: InformationId;
  readonly request: WorkRequestId | null;
  readonly by: Actor | null;
  readonly at: Instant;
  readonly for: Purpose;
  readonly isDecided: boolean;
};
const proposalIn = (row: Row): ProposalRow => ({
  n: Number(row.n),
  proposal: String(row.proposal) as WorkProposalId,
  document: String(row.document) as InformationId,
  request: textIn(row.request) as WorkRequestId | null,
  by: textIn(row.by_actor) as Actor | null,
  at: String(row.at) as Instant,
  for: { question: textIn(row.question), project: textIn(row.project) } as Purpose,
  isDecided: row.decided !== null,
});
/** What a proposal says, as sent; and, of a cleaned text, the digest of the text it was made from. */
export const contentOfProposal = (state: State, { document, proposal }: ProposalRow): C.ReadingProposal => {
  const held = longJson<C.ReadingProposal>(state, PROPOSAL_PART, document, proposal, "sent");
  if (held === null) throw new TypeError("acquisition: what a proposal says is not held");
  return held;
};
export const digestOfProposal = (state: State, { document, proposal }: ProposalRow): Sha256Hex | null =>
  longJson<Sha256Hex>(state, PROPOSAL_PART, document, proposal, "digest");

export function putProposal(
  state: State,
  tx: Transaction,
  one: Pick<ProposalRow, "proposal" | "document" | "request" | "by">,
  sent: C.ReadingProposal,
  digest: Sha256Hex | null,
): void {
  const { proposal, document, request, by } = one;
  const { proposes } = sent;
  const { question, project } = proposes.of === "parts" ? proposes.for : { question: null, project: null };
  runIn(
    tx,
    sql`INSERT INTO ${PROPOSAL} (proposal, document, request, by_actor, at, proposes, question, project) VALUES (${proposal}, ${document}, ${request}, ${by}, ${state.instant()}, ${proposes.of}, ${question}, ${project})`,
  );
  const owned = { document, body: null, owner: proposal };
  putLongJson(state, tx, PROPOSAL_PART, owned, "sent", sent);
  putLongJson(state, tx, PROPOSAL_PART, owned, "digest", digest);
}

/** Whether a call may be told of a proposal: it sees the document and all that it is for. A document of a public register
 *  has no readings here to propose. */
const isSeen = (state: State, ctx: CallContext, row: ProposalRow): boolean =>
  standing(state, ctx, row.document).is !== "unknown" &&
  !isRegister(state, row.document) &&
  purposeSeen(state, ctx, row.for);
function proposalSeen(state: State, ctx: CallContext, proposal: string): ProposalRow | null {
  const row = state.row(sql`SELECT * FROM ${PROPOSAL} WHERE proposal = ${proposal}`);
  const held = row === null ? null : proposalIn(row);
  return held !== null && isSeen(state, ctx, held) ? held : null;
}
/** A proposal this call may decide, in use or not; `null` alike for one not held, decided, or of what it may not see. */
export function openProposal(state: State, ctx: CallContext, proposal: string): ProposalRow | null {
  const row = proposalSeen(state, ctx, proposal);
  return row === null || row.isDecided ? null : row;
}
/** Decides a proposal, in the transaction that read it as open and writes what comes of it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function decide(
  state: State,
  tx: Transaction,
  proposal: WorkProposalId,
  by: Actor,
  how: { readonly uptake: C.ReadingUptake } | { readonly setAside: string | null },
): Instant {
  const at = state.instant();
  const [decided, uptake, reason] =
    "uptake" in how ? ["taken", how.uptake, null] : (["set_aside", null, how.setAside] as const);
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET decided = ${decided}, decided_by = ${by}, decided_at = ${at}, reason = ${reason}, uptake = ${uptake} WHERE proposal = ${proposal} AND decided IS NULL`,
  );
  return at;
}

// ---- the list of those open ----

function shown(state: State, ctx: CallContext, held: HeldText, row: ProposalRow): C.ReadingProposed {
  const proposal = contentOfProposal(state, row);
  const { proposes, machine } = proposal;
  const given = proposes.of === "names" ? proposes.names.map(({ place }) => place) : [];
  const at = proposes.of === "table" || proposes.of === "cleaned" ? [proposes.place] : given;
  // A place a new reading no longer has bears no words, and so has no cap of its own.
  const places = at.flatMap((one) => {
    const place = placeIn(state, held, one);
    return place.ok ? [place.value] : [];
  });
  const isAsker = row.request !== null && ctx.class === "interface" && askedRow(state, row.request)?.by === ctx.caller;
  return {
    id: row.proposal,
    request: isAsker ? row.request : null,
    proposal,
    by: row.by,
    // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
    machine: row.by === null,
    at: row.at,
    grades: proposes.of === "names" ? proposes.names.map(gradeOf) : [],
    cap: plain(capOver(state, held, places, machine)) as C.ReadingProposed["cap"],
  };
}

const AT_ONCE = 64;
/** The proposals open, newest first. A page is read on after a proposal's id, as every package answers these: so what is
 *  passed over is walked to the next one the call may see, whose place alone is ever told of. */
export function openProposals(
  state: State,
  ctx: CallContext,
  { request, document, after, limit }: ArgsOf<typeof C.openReadingProposals>,
): Outcome<C.AcquisitionPage<C.ReadingProposed>, "document_unknown" | "position_malformed", OffendingItems> {
  if (document !== null && standing(state, ctx, document).is === "unknown") return refuse("document_unknown");
  const from = after === null ? null : proposalSeen(state, ctx, after);
  if (after !== null && from === null) return refuse("position_malformed");
  const isAssistant = ctx.class === "assistant";
  const most = isAssistant ? Math.min(limitOf(limit), ASSISTANT_READS.items) : limitOf(limit);
  const { characters, bytes } = roomOf(ctx);
  const room = characters ?? bytes ?? Number.POSITIVE_INFINITY;
  const texts = new Map<string, HeldText | null>();
  const textOf = (one: string): HeldText | null => {
    const known = texts.get(one);
    if (known !== undefined) return known;
    const held = textInUse(state, ctx, one);
    texts.set(one, held.ok ? held.value : null);
    return held.ok ? held.value : null;
  };
  const items: C.ReadingProposed[] = [];
  let used = 0;
  let before = from?.n ?? Number.MAX_SAFE_INTEGER;
  for (;;) {
    const rows = state
      .rows(
        sql`SELECT * FROM ${PROPOSAL} WHERE decided IS NULL AND n < ${before} AND document = coalesce(${document}, document) AND (${request} IS NULL OR request = ${request}) ORDER BY n DESC LIMIT ${AT_ONCE}`,
      )
      .map(proposalIn);
    for (const row of rows) {
      const held = purposeSeen(state, ctx, row.for) ? textOf(row.document) : null;
      if (held === null) continue;
      const item = shown(state, ctx, held, row);
      const says = asJson(item.proposal);
      const size = characters === null ? bytesIn(says) : [...says].length;
      if (items.length > 0 && (items.length >= most || used + size > room))
        return accept({ items, next: items.at(-1)?.id ?? null });
      items.push(item);
      used += size;
    }
    if (rows.length < AT_ONCE) return accept({ items, next: null });
    before = rows.at(-1)?.n ?? before;
  }
}

// A source's consents and withdrawals: asked, answered by their secret, and recorded by a member.
import type { CapturePage, PositionMalformed } from "@civicsmith/intake-capture";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AnswerUnrecognized,
  AskId,
  BoundReached,
  ClaimUnconfirmed,
  ConsentEntry,
  ConsentId,
  ConsentTo,
  ConsentUnknown,
  DetailWithheld,
  EntryId,
  EntryUnknown,
  EvidenceMissing,
  EvidenceRead,
  GivenMalformed,
  ItemStanding,
  ItemUnknown,
  NoSecret,
  SourceEvidence,
  SourceId,
  SourceUnknown,
} from "../contract.ts";
import { ANSWER_BOUNDS, newItem } from "./arriving.ts";
import { boundMet, countIn, countingOf } from "./bounds.ts";
import { changing, logReading, readsConsent } from "./disclose.ts";
import { evidenceRead, isEvidence } from "./evidence.ts";
import { History } from "./history.ts";
import { accept, refuse } from "./outcome.ts";
import { pageAfter } from "./pages.ts";
import { digestOf } from "./secret.ts";
import { add, idOf, runIn, type SourcesState } from "./state.ts";
import { ASKED, CONSENT, CONSENT_EVIDENCE, ITEM, SOURCE } from "./tables.ts";
import { documentsOf, tell } from "./telling.ts";
import { bit, json, msOf, pastInstant, written } from "./values.ts";
import { itemRow, sourceRow, View } from "./view.ts";

type Of = ConsentEntry["of"];

/** The entry a consent is about, or `null` for the pseudonym or everything. */
const entryIn = (of: Of): EntryId | null => {
  if (of === "everything") return null;
  if ("confirm" in of) return of.confirm;
  return of.detail === "pseudonym" ? null : of.detail.entry;
};

/** One spelling for one thing consented to, by which a repeated answer is known. */
function spelled(of: Of): string {
  if (of === "everything") return written(of);
  if ("confirm" in of) return written({ confirm: of.confirm });
  const detail = of.detail === "pseudonym" ? of.detail : { entry: of.detail.entry };
  return written({ detail, audience: of.audience });
}

/** Why a thing can't be consented to, or taken back, as the source's history stands to the call, or `null`. What is
 *  taken back shows nothing more by it, so neither another entry in its place nor an unconfirmed claim bars that. */
// canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
// canon:f5684r — A consent covers one entry for one audience
function barred(
  history: History,
  of: Of,
  gives: "consent" | "withdrawal" = "consent",
): EntryUnknown | ClaimUnconfirmed | null {
  if (of === "everything") return null;
  if ("detail" in of && of.detail === "pseudonym")
    return sourceRow(history.view.state, history.source)?.pseudonym == null ? "entry_unknown" : null;
  const found = history.find(entryIn(of) ?? "");
  if (found === null || (gives === "consent" && found.supersededBy !== null)) return "entry_unknown";
  const { kind, how } = found.row;
  if ("confirm" in of) return how === "hostile" ? null : "entry_unknown";
  if (kind !== "name" && kind !== "attribute") return "entry_unknown";
  return gives === "consent" && how === "hostile" ? "claim_unconfirmed" : null;
}

// canon:e7sb3z — A source with no account consents by presenting their secret
export function askConsent(
  state: SourcesState,
  ctx: CallContext,
  source: string,
  to: ConsentTo,
): Outcome<
  { readonly ask: AskId; readonly source: SourceId; readonly to: ConsentTo },
  SourceUnknown | EntryUnknown | NoSecret | ClaimUnconfirmed
> {
  const view = new View(state, ctx);
  if (!view.source(source)) return refuse("source_unknown");
  if (sourceRow(state, source)?.digest == null) return refuse("no_secret");
  const bar = barred(new History(view, source), to);
  if (bar !== null) return refuse(bar);
  const ask = state.drawn() as AskId;
  state.write(ctx.caller, (tx) =>
    add(tx, ASKED, {
      ask,
      source,
      asked_to: spelled(to),
      entry: entryIn(to),
      by_member: ctx.caller,
      at: state.instant(),
    }),
  );
  return accept({ ask, source: idOf<"SRC">(source), to });
}

/** What an answer is of, and by whom, where its secret and its question are known. */
function recognized(
  state: SourcesState,
  given: { readonly secret: string; readonly ask: string | null; readonly answer: "consent" | "withdraw" },
): { readonly source: string; readonly of: Of } | null {
  // The digest is worked out, and both looked for, whatever the answer turns out to be.
  const digest = digestOf(state, given.secret);
  const source = state.row(sql`SELECT source FROM ${SOURCE} WHERE digest = ${digest}`);
  const asked = state.row(sql`SELECT source, asked_to FROM ${ASKED} WHERE ask = ${given.ask ?? ""}`);
  if (source === null) return null;
  if (given.ask === null)
    return given.answer === "withdraw" ? { source: String(source.source), of: "everything" } : null;
  if (asked === null || asked.source !== source.source) return null;
  return { source: String(source.source), of: json<Of>(asked.asked_to) };
}

// canon:e7sb3z — A source with no account consents by presenting their secret
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export function answerAsSource(
  state: SourcesState,
  ctx: CallContext,
  given: { readonly secret: string; readonly ask: string | null; readonly answer: "consent" | "withdraw" },
): Outcome<{ readonly received: Instant }, AnswerUnrecognized | BoundReached> {
  const known = recognized(state, given);
  const received = state.instant();
  const counting = countingOf("answer", ANSWER_BOUNDS, ctx);
  if (known === null || given.answer === "consent") {
    const early = boundMet(state, counting);
    if (early !== null) return refuse(early.bound);
  }
  type Taken = { readonly refused: AnswerUnrecognized | BoundReached | null };
  const taken = state.write(null, (tx): Taken => {
    if (known === null || given.answer === "consent") {
      const reached = countIn(state, tx, counting);
      if (reached !== null) return { refused: reached.bound };
    }
    if (known === null) return { refused: "answer_unrecognized" };
    keepAnswer(state, tx, known, given.answer, received);
    return { refused: null };
  });
  return taken.refused === null ? accept({ received }) : refuse(taken.refused);
}

function keepAnswer(
  state: SourcesState,
  tx: Transaction,
  { source, of }: { readonly source: string; readonly of: Of },
  answer: "consent" | "withdraw",
  received: Instant,
): void {
  if (answer === "withdraw") {
    // One that says again what still waits moves its time on, so that a flood of them fills nothing.
    const again = runIn(
      tx,
      sql`UPDATE ${ITEM} SET answered_at = ${received} WHERE source = ${source} AND kind = 'answer' AND answer = 'withdraw' AND state = 'new' AND answer_to = ${spelled(of)} RETURNING item`,
    );
    if (again.length > 0) return;
  }
  const item = newItem(state, tx, { kind: "answer", received, source, secret: true });
  runIn(
    tx,
    sql`UPDATE ${ITEM} SET answer = ${answer}, answer_to = ${spelled(of)}, answer_entry = ${entryIn(of)}, answered_at = ${received} WHERE item = ${item}`,
  );
  if (answer === "withdraw") tell(tx, documentsOf(state, source), false);
}

// ---- recording ----

type Recorded = {
  readonly source: string;
  readonly of: Of;
  readonly gives: "consent" | "withdrawal";
  readonly given: Instant;
  readonly evidence: SourceEvidence | null;
};

function record(state: SourcesState, tx: Transaction, ctx: CallContext, given: Recorded): ConsentId {
  const consent = state.drawn() as ConsentId;
  changing(state, tx, given.source, () => {
    add(tx, CONSENT, {
      consent,
      source: given.source,
      given_of: spelled(given.of),
      entry: entryIn(given.of),
      gives: given.gives,
      given: given.given,
      given_ms: msOf(given.given),
      recorded: state.instant(),
      by_member: ctx.caller,
      by_secret: bit(given.evidence === null),
    });
    if (given.evidence !== null) add(tx, CONSENT_EVIDENCE, { consent, evidence: written(given.evidence) });
  });
  return consent;
}

const consentRow = (state: SourcesState, consent: string): Row | null =>
  state.row(sql`SELECT * FROM ${CONSENT} WHERE consent = ${consent}`);

const consentTold = (view: View, row: Row): ConsentEntry => ({
  consent: String(row.consent) as ConsentId,
  source: idOf<"SRC">(row.source),
  of: json<Of>(row.given_of),
  gives: String(row.gives) as ConsentEntry["gives"],
  given: String(row.given) as Instant,
  recorded: String(row.recorded) as Instant,
  recordedBy: String(row.by_member) as Actor,
  bySecret: Number(row.by_secret) === 1,
  mayRead: readsConsent(view, row),
});

const toldById = (state: SourcesState, ctx: CallContext, consent: ConsentId): ConsentEntry =>
  consentTold(new View(state, ctx), consentRow(state, consent) as Row);

// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export function recordAnswer(
  state: SourcesState,
  ctx: CallContext,
  item: string,
  reason: string,
): Outcome<ConsentEntry, ItemUnknown | ItemStanding | EntryUnknown> {
  const view = new View(state, ctx);
  const row = itemRow(state, item);
  if (row === null || !view.item(row)) return refuse("item_unknown");
  if (row.kind !== "answer" || row.state !== "new") return refuse("item_standing");
  const source = String(row.source);
  const of = json<Of>(row.answer_to);
  const isConsent = row.answer === "consent";
  if (isConsent && barred(new History(view, source), of) !== null) return refuse("entry_unknown");
  const consent = state.write(ctx.caller, (tx) => {
    const recorded = record(state, tx, ctx, {
      source,
      of,
      gives: isConsent ? "consent" : "withdrawal",
      given: String(row.answered_at) as Instant,
      evidence: null,
    });
    runIn(
      tx,
      sql`UPDATE ${ITEM} SET state = 'recorded', act = 'recorded', act_by = ${ctx.caller}, act_gatekeeper = NULL, act_at = ${state.instant()}, act_reason = ${reason} WHERE item = ${item}`,
    );
    return recorded;
  });
  return accept(toldById(state, ctx, consent));
}

/** Records what a source told a member, by any way but their secret. */
// canon:f5684r — A consent covers one entry for one audience
export function recordTold(
  state: SourcesState,
  ctx: CallContext,
  {
    source,
    of,
    gives,
    given,
    evidence,
  }: Omit<Recorded, "given" | "evidence"> & {
    readonly given: string;
    readonly evidence: SourceEvidence;
  },
): Outcome<ConsentEntry, SourceUnknown | EntryUnknown | ClaimUnconfirmed | GivenMalformed | EvidenceMissing> {
  const view = new View(state, ctx);
  if (!view.source(source)) return refuse("source_unknown");
  const bar = barred(new History(view, source), of, gives);
  if (bar !== null) return refuse(bar);
  const at = pastInstant(given, state.now());
  if (at === null) return refuse("given_malformed");
  if (!isEvidence(view, ctx, evidence)) return refuse("evidence_missing");
  const consent = state.write(ctx.caller, (tx) => record(state, tx, ctx, { source, of, gives, given: at, evidence }));
  return accept(toldById(state, ctx, consent));
}

/** Whether the call may see a consent: with its source, and with the entry it is about. */
const seesConsent = (view: View, row: Row): boolean => row.entry === null || view.entryOf(String(row.entry));

// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export function consents(
  state: SourcesState,
  ctx: CallContext,
  source: string,
  after: string | null,
  limit: number,
): Outcome<CapturePage<ConsentEntry>, SourceUnknown | PositionMalformed> {
  const view = new View(state, ctx);
  if (!view.source(source)) return refuse("source_unknown");
  const seen = state
    .rows(sql`SELECT * FROM ${CONSENT} WHERE source = ${source} ORDER BY write_order DESC`)
    .filter((row) => seesConsent(view, row))
    .map((row) => ({ key: String(row.consent), item: consentTold(view, row) }));
  return pageAfter(seen, after, limit);
}

// canon:zy2aav — A stored detail names who may read it, and every read is logged
export function readConsentEvidence(
  state: SourcesState,
  ctx: CallContext,
  source: string,
  consent: string,
): Outcome<
  { readonly consent: ConsentId; readonly evidence: EvidenceRead | null },
  SourceUnknown | ConsentUnknown | DetailWithheld
> {
  const view = new View(state, ctx);
  if (!view.source(source)) return refuse("source_unknown");
  const row = consentRow(state, consent);
  if (row === null || row.source !== source || !seesConsent(view, row)) return refuse("consent_unknown");
  if (!readsConsent(view, row)) return refuse("detail_withheld");
  logReading(state, ctx, source, { consent });
  const held = state.row(sql`SELECT evidence FROM ${CONSENT_EVIDENCE} WHERE consent = ${consent}`);
  return accept({ consent: consent as ConsentId, evidence: evidenceRead(state, ctx, held?.evidence) });
}

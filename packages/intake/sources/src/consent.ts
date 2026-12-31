// A source's consents and withdrawals: asked, answered by their secret, and recorded by a member.
import type { CapturePage, PositionMalformed, WordsMalformed } from "@civicsmith/intake-capture";
import {
  type AnswerGiven,
  answersHeld,
  type BoundReached,
  type ConsentTo,
  type EntryId,
  type ItemStanding,
  type ItemUnknown,
  recordAnswerItem,
  type SourceId,
  senderBySecret,
  takeAnswer,
} from "@civicsmith/intake-inbox";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AnswerUnrecognized,
  AskId,
  ClaimUnconfirmed,
  ConsentEntry,
  ConsentId,
  ConsentUnknown,
  DetailWithheld,
  EntryUnknown,
  EvidenceMissing,
  EvidenceRead,
  GivenMalformed,
  NoSecret,
  NotInDoubt,
  SourceEvidence,
  SourceUnknown,
} from "../contract.ts";
import { changing, logReading, readsConsent } from "./disclose.ts";
import { doubtsTold, judgeDoubts, settle } from "./doubts.ts";
import { evidenceRead, isEvidence } from "./evidence.ts";
import { History } from "./history.ts";
import { accept, refuse } from "./outcome.ts";
import { pageAfter } from "./pages.ts";
import { idOf, runIn, type SourcesState } from "./state.ts";
import { ASKED, CONSENT, CONSENT_EVIDENCE } from "./tables.ts";
import { bit, json, msOf, pastInstant, said, written } from "./values.ts";
import { itemOf, senderHeld, View } from "./view.ts";

type Of = ConsentEntry["of"];

/** The entry a consent is about, or `null` for the pseudonym or everything. */
export const entryIn = (of: Of): EntryId | null => {
  if (of === "everything") return null;
  if ("confirm" in of) return of.confirm;
  return of.detail === "pseudonym" ? null : of.detail.entry;
};

/** One spelling for one thing consented to. */
export function spelled(of: Of): string {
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
    return senderHeld(history.view.state, history.source)?.pseudonym == null ? "entry_unknown" : null;
  const found = history.find(entryIn(of) ?? "");
  if (found === null || (gives === "consent" && found.supersededBy !== null)) return "entry_unknown";
  const { kind, how } = found.row;
  if ("confirm" in of) return how === "hostile" ? null : "entry_unknown";
  if (kind !== "name" && kind !== "attribute") return "entry_unknown";
  return gives === "consent" && how === "hostile" ? "claim_unconfirmed" : null;
}

/** Whether a consent would show a stored detail that the call may not read itself, by its member's word alone. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:yt47r5 — A detail about a source is shown only by consent or if already public
const opensUnread = (view: View, of: Of): boolean =>
  of !== "everything" && "detail" in of && of.detail !== "pseudonym" && !view.reads(of.detail.entry);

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
  if (senderHeld(state, source)?.answers !== true) return refuse("no_secret");
  const bar = barred(new History(view, source), to);
  if (bar !== null) return refuse(bar);
  const ask = state.drawn() as AskId;
  state.write(ctx.caller, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${ASKED} (ask, source, asked_to, entry, by_member, at) VALUES (${ask}, ${source}, ${spelled(to)}, ${entryIn(to)}, ${ctx.caller}, ${state.instant()})`,
    ),
  );
  return accept({ ask, source: idOf<"SRC">(source), to });
}

type Answering = {
  readonly secret: string;
  readonly ask: string | null;
  readonly answer: "consent" | "withdraw";
};

/** What an answer says, once for each sender it is kept for; none where it isn't recognized. */
function recognized(
  state: SourcesState,
  senders: readonly SourceId[],
  { ask, answer }: Answering,
): readonly AnswerGiven[] {
  const asked = state.row(sql`SELECT source, asked_to FROM ${ASKED} WHERE ask = ${ask ?? ""}`);
  const whose = senders.find((source) => source === asked?.source);
  if (asked === null || whose === undefined)
    // The question may be in a part of a team's copy still closed, so that nothing here says of what it was.
    return answer === "withdraw" ? senders.map((source) => ({ source, to: "everything", answer })) : [];
  const to = json<ConsentTo>(asked.asked_to);
  const isOfAll = answer === "withdraw" && "detail" in to && to.detail === "pseudonym";
  return (isOfAll ? senders : [whose]).map((source) => ({ source, to, answer }));
}

// canon:e7sb3z — A source with no account consents by presenting their secret
// canon:vh5cnx — A source's consent from outside enters the history only when a member records it
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
export function answerAsSource(
  state: SourcesState,
  ctx: CallContext,
  answering: Answering,
): Outcome<{ readonly received: Instant }, AnswerUnrecognized | BoundReached> {
  // Whose the secret is and what the question was are both looked for, whatever the answer turns out to be.
  const senders = senderBySecret(state.given.inbox, answering.secret);
  const given = recognized(state, senders, answering);
  const taken = takeAnswer(state.answers, ctx, given, senders);
  if (!taken.ok) return taken;
  if (given.length === 0) return refuse("answer_unrecognized");
  // What it says stands in the inbox alone, and speaks of a source all the same.
  state.begin();
  return taken;
}

// ---- recording ----

type Recorded = {
  readonly source: string;
  readonly of: Of;
  readonly gives: "consent" | "withdrawal";
  readonly given: Instant;
  readonly evidence: SourceEvidence | null;
  /** When it was first given, where it was given again since. */
  readonly first?: Instant;
  /** When the part of a team's copy was opened in which a withdrawal waited. */
  readonly opened?: Instant | null;
};

function record(state: SourcesState, tx: Transaction, ctx: CallContext, given: Recorded): ConsentId {
  const consent = state.drawn() as ConsentId;
  changing(state, tx, given.source, () => {
    runIn(
      tx,
      sql`INSERT INTO ${CONSENT} (consent, source, given_of, entry, gives, given, given_ms, first, recorded, by_member, by_secret, opened) VALUES (${consent}, ${given.source}, ${spelled(given.of)}, ${entryIn(given.of)}, ${given.gives}, ${given.given}, ${msOf(given.given)}, ${given.first ?? given.given}, ${state.instant()}, ${ctx.caller}, ${bit(given.evidence === null)}, ${given.opened ?? null})`,
    );
    if (given.evidence !== null)
      runIn(
        tx,
        sql`INSERT INTO ${CONSENT_EVIDENCE} (consent, evidence) VALUES (${consent}, ${written(given.evidence)})`,
      );
  });
  if (given.gives === "withdrawal") judgeDoubts(state, tx);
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
  doubts: doubtsTold(
    view,
    String(row.consent),
    (withdrawal) => view.source(String(withdrawal.source)) && seesConsent(view, withdrawal),
  ),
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
): Outcome<ConsentEntry, ItemUnknown | ItemStanding | EntryUnknown | WordsMalformed> {
  const view = new View(state, ctx);
  const known = itemOf(state, item);
  if (known === null || !view.item(known)) return refuse("item_unknown");
  if (!said(reason)) return refuse("words_malformed");
  const [answer] = answersHeld(state.answers, item as Id<string>);
  if (answer?.waits !== true) return refuse("item_standing");
  const { source, to, first, last, opened } = answer;
  const isConsent = answer.answer === "consent";
  if (isConsent && barred(new History(view, source), to) !== null) return refuse("entry_unknown");
  const recorded = state.commit(ctx.caller, (tx): Outcome<ConsentId, ItemStanding> => {
    const marked = recordAnswerItem(state.answers, tx, ctx, item as Id<string>, reason);
    if (!marked.ok) return marked;
    const consent = record(state, tx, ctx, {
      source,
      of: to,
      gives: isConsent ? "consent" : "withdrawal",
      given: last,
      first,
      evidence: null,
      opened: isConsent ? null : opened,
    });
    return accept(consent);
  });
  return recorded.ok ? accept(toldById(state, ctx, recorded.value)) : recorded;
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
): Outcome<
  ConsentEntry,
  SourceUnknown | EntryUnknown | ClaimUnconfirmed | DetailWithheld | GivenMalformed | EvidenceMissing
> {
  const view = new View(state, ctx);
  if (!view.source(source)) return refuse("source_unknown");
  const bar = barred(new History(view, source), of, gives);
  if (bar !== null) return refuse(bar);
  if (gives === "consent" && opensUnread(view, of)) return refuse("detail_withheld");
  const at = pastInstant(given, state.now());
  if (at === null) return refuse("given_malformed");
  if (!isEvidence(view, ctx, evidence)) return refuse("evidence_missing");
  const consent = state.write(ctx.caller, (tx) => record(state, tx, ctx, { source, of, gives, given: at, evidence }));
  return accept(toldById(state, ctx, consent));
}

/** Whether the call may see a consent of a source it sees: with the entry it is about. */
export const seesConsent = (view: View, row: Row): boolean => row.entry === null || view.entryOf(String(row.entry));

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
    .rows(sql`SELECT * FROM ${CONSENT} WHERE source = ${source} ORDER BY recorded DESC, seq DESC`)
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

/** Records which holds, a consent or a withdrawal that came to light since. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:f5684r — A consent covers one entry for one audience
export function settleConsent(
  state: SourcesState,
  ctx: CallContext,
  given: {
    readonly source: string;
    readonly consent: string;
    readonly withdrawal: string;
    readonly holds: "consent" | "withdrawal";
    readonly reason: string;
  },
): Outcome<ConsentEntry, SourceUnknown | ConsentUnknown | NotInDoubt | DetailWithheld | WordsMalformed> {
  const { source, consent, withdrawal, reason } = given;
  const view = new View(state, ctx);
  if (!view.source(source)) return refuse("source_unknown");
  if (!said(reason)) return refuse("words_malformed");
  const row = consentRow(state, consent);
  if (row === null || row.source !== source || !seesConsent(view, row)) return refuse("consent_unknown");
  const { doubts } = consentTold(view, row);
  if (doubts.length === 0) return refuse("not_in_doubt");
  if (doubts.every((one) => one.withdrawal !== withdrawal)) return refuse("consent_unknown");
  if (given.holds === "consent" && opensUnread(view, json<Of>(row.given_of))) return refuse("detail_withheld");
  const settled = settle(state, ctx, row, withdrawal, given);
  return settled.ok ? accept(toldById(state, ctx, consent as ConsentId)) : settled;
}

/** Whether the call may see what a source answered: with the source, and with the entry it is about. */
export const seesAnswer = (view: View, source: string, to: Of): boolean => {
  const entry = entryIn(to);
  return view.source(source) && (entry === null || view.entryOf(entry));
};

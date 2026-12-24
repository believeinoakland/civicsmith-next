// An entry of an action's correspondence as its row holds it, and as a call reads it. The words it quotes stand together
// in `QUOTED`, so that they go together.

import type { When } from "@civicsmith/found-civil-time";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import type { AsJson, EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { ActionActId, ActionId, ClockId, EntryId, EntryShown, HeldAs } from "../contract.ts";
import type { Action } from "./action.ts";
import { entryId } from "./ids.ts";
import { hasStage } from "./laws.ts";
import { markShown } from "./marks.ts";
import type { Eyes, Sight } from "./sight.ts";
import type { ActionState } from "./state.ts";
import { ARISEN, CLOCK, ENTRY, QUOTED, RECEIPT } from "./tables.ts";
import { bit, json, textOrNull } from "./values.ts";

/** The words and names an entry quotes, each `null` or left out where it has none. */
export type Quoted = {
  /** By what means it was sent. */
  readonly means?: string | null;
  readonly officeSays?: string | null;
  readonly exemptions?: string | null;
  readonly feeBasis?: string | null;
  readonly receiptMeans?: string | null;
  readonly receiptOn?: string | null;
  readonly notQuotable?: string | null;
};
export type Fee = { readonly amount: string; readonly currency: string; readonly revises: EntryId | null };
type Claim = {
  readonly claim: QuestionId;
  readonly bearing: C.Bearing;
  readonly note: ActionActId | null;
  readonly part: string;
};

export type Entry = {
  readonly n: number;
  readonly id: EntryId;
  readonly action: ActionId;
  readonly act: ActionActId;
  readonly is: C.EntryIs;
  readonly at: AsJson<When>;
  readonly atMs: number;
  readonly document: string | null;
  readonly account: boolean;
  readonly noted: boolean;
  readonly stage: C.SentStage | C.ReceivedStage | null;
  readonly answers: EntryId | null;
  readonly spokenBy: Actor | null;
  readonly saidBy: "addressee" | "other" | "undetermined" | null;
  readonly saidEntity: EntityId | null;
  readonly came: EntryShown["came"];
  readonly outcome: C.ReplyOutcome | null;
  readonly status: string | null;
  readonly noneExists: boolean;
  readonly fee: Fee | null;
  readonly claims: readonly Claim[] | null;
  readonly taken: { readonly by: Actor; readonly at: Instant; readonly act: ActionActId } | null;
  readonly expunged: boolean;
  readonly by: Actor;
  readonly recordedAt: Instant;
};
export const entryRead = (row: Row): Entry => ({
  n: Number(row.n),
  id: String(row.entry) as EntryId,
  action: String(row.action) as ActionId,
  act: String(row.act) as ActionActId,
  is: String(row.is_what) as C.EntryIs,
  at: json(row.at),
  atMs: Number(row.at_ms),
  document: textOrNull(row.document),
  account: bit(row.account),
  noted: bit(row.noted),
  stage: textOrNull(row.stage) as Entry["stage"],
  answers: textOrNull<EntryId>(row.answers),
  spokenBy: textOrNull<Actor>(row.spoken_by),
  saidBy: textOrNull(row.said_by) as Entry["saidBy"],
  saidEntity: textOrNull<EntityId>(row.said_entity),
  came: textOrNull(row.came) as Entry["came"],
  outcome: textOrNull(row.outcome) as Entry["outcome"],
  status: textOrNull(row.status),
  noneExists: bit(row.none_exists),
  fee: row.fee === null ? null : json<Fee>(row.fee),
  claims: row.claims === null ? null : json<readonly Claim[]>(row.claims),
  taken:
    row.taken_at === null
      ? null
      : {
          by: String(row.taken_by) as Actor,
          at: String(row.taken_at) as Instant,
          act: String(row.taken_act) as ActionActId,
        },
  expunged: bit(row.expunged),
  by: String(row.by_actor) as Actor,
  recordedAt: String(row.recorded_at) as Instant,
});

export const entriesOf = (state: ActionState, action: string): readonly Entry[] =>
  state.rows(sql`SELECT * FROM ${ENTRY} WHERE action = ${action} ORDER BY at_ms, n`).map(entryRead);
export function entryHeld(state: ActionState, id: unknown): Entry | null {
  const read = entryId(id);
  const row = read === null ? null : state.row(sql`SELECT * FROM ${ENTRY} WHERE entry = ${read}`);
  return row === null ? null : entryRead(row);
}
/** An entry the call may see, with its action. */
export function entrySeen(eyes: Eyes, id: unknown): { readonly entry: Entry; readonly action: Action } | null {
  const entry = entryHeld(eyes.state, id);
  const action = entry === null ? null : eyes.action(entry.action);
  return entry === null || action === null ? null : { entry, action };
}

export const quotedOf = (state: ActionState, entry: string): Quoted => {
  const row = state.row(sql`SELECT words FROM ${QUOTED} WHERE entry = ${entry}`);
  return row === null ? {} : json<Quoted>(row.words);
};

/** What something is held as: the document, `null` where the call may not see it, or the member's own account. */
// canon:j7jxx2 — A response is recorded wherever it is found
export const heldShown = (
  sight: Sight,
  act: ActionActId,
  { document, account }: { readonly document: string | null; readonly account: boolean },
): HeldAs =>
  document === null && account
    ? { account: sight.text([act, "account"]) }
    : {
        document:
          document === null ? null : sight.seen(document, sight.eyes.document(document), sight.eyes.thing(document)),
      };

// canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
export function receiptOf(state: ActionState, entry: string) {
  const row = state.row(sql`SELECT * FROM ${RECEIPT} WHERE entry = ${entry} ORDER BY n DESC LIMIT 1`);
  if (row === null) return null;
  return {
    act: String(row.act) as ActionActId,
    at: json<AsJson<When>>(row.at),
    how: String(row.how) as "received" | "served",
    document: textOrNull(row.document),
    account: bit(row.account),
  };
}

/** What arose from a reply that the call may see. */
// canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
export const arisenOf = (eyes: Eyes, came: string): EntryShown["arisen"] =>
  eyes.state
    .rows(sql`SELECT kind, target FROM ${ARISEN} WHERE came = ${came} ORDER BY n`)
    .flatMap((row): EntryShown["arisen"] => {
      const target = String(row.target);
      if (row.kind === "project") return eyes.project(target) ? [{ project: target as Id<string> }] : [];
      if (row.kind === "question") return eyes.question(target) ? [{ question: target as QuestionId }] : [];
      return eyes.thing(target) ? [{ matter: target as Id<string> }] : [];
    });

function saidByShown(sight: Sight, { saidBy, saidEntity, act }: Entry): C.SaidBy | null {
  if (saidBy === null || saidBy === "addressee") return saidBy;
  return saidBy === "other" ? { other: saidEntity } : { undetermined: sight.text([act, "speaker"]) };
}

/** What a reply says it decided, with the office's own words beside. */
// canon:8sn115 — A response's outcome is recorded in the fixed vocabulary, with the office's own wording quoted beside it
export const decidedShown = ({ outcome, status, noneExists }: Entry, quoted: Quoted): C.DecidedAsked | null =>
  outcome === null
    ? null
    : {
        outcome,
        officeSays: quoted.officeSays ?? null,
        status,
        exemptions: quoted.exemptions ?? null,
        noneExists,
      };
// canon:5we7sp — A fee quote is held as evidence and stays the team's correspondence
export const feeShown = ({ fee }: Entry, quoted: Quoted): C.FeeQuote | null =>
  fee === null ? null : { ...fee, basis: quoted.feeBasis ?? null };

// canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
export function entryShown(sight: Sight, entry: Entry): EntryShown {
  const { eyes } = sight;
  const { state } = eyes;
  // Words quoted that would tell of a source the case withholds are withheld with the act that wrote them.
  const quoted = sight.tells(entry.act) ? quotedOf(state, entry.id) : {};
  const receipt = entry.is === "sent" ? receiptOf(state, entry.id) : null;
  const clock = state.row(sql`SELECT clock FROM ${CLOCK} WHERE entry = ${entry.id} ORDER BY n LIMIT 1`);
  return {
    entry: entry.id,
    action: entry.action,
    is: entry.is,
    at: entry.at,
    by: quoted.means ?? null,
    held: entry.is === "no_response" ? null : heldShown(sight, entry.act, entry),
    note: entry.noted ? sight.text([entry.act, "note"]) : null,
    stage: entry.stage,
    stageInLaw: entry.stage === null ? null : hasStage(state, entry.action, entry.stage),
    answers: entry.answers,
    spokenBy: entry.spokenBy,
    receipt:
      receipt === null
        ? null
        : {
            at: receipt.at,
            how: receipt.how,
            means: quoted.receiptMeans ?? null,
            on: quoted.receiptOn ?? null,
            held: heldShown(sight, receipt.act, receipt),
          },
    saidBy: saidByShown(sight, entry),
    came: entry.came,
    decided: decidedShown(entry, quoted),
    fee: feeShown(entry, quoted),
    pressure: entry.is === "received" ? markShown(sight, entry.id) : null,
    claims:
      entry.claims === null
        ? null
        : entry.claims.flatMap(({ claim, bearing, note, part }) => {
            const seen = sight.seen(claim, claim, eyes.question(claim));
            return seen === null
              ? []
              : [{ claim: seen, bearing, note: note === null ? null : sight.text([note, part]) }];
          }),
    notQuotable: quoted.notQuotable ?? null,
    arisen: arisenOf(eyes, entry.id),
    next: textOrNull<ClockId>(clock?.clock),
    stands: entry.taken === null,
    takenBack:
      entry.taken === null
        ? null
        : { by: entry.taken.by, at: entry.taken.at, why: sight.text([entry.taken.act, "reason"]) },
    expunged: entry.expunged,
    recordedBy: entry.by,
    recordedAt: entry.recordedAt,
  };
}

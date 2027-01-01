// An obligation as held and as read: its row and versions, whether the call may see it (every version's source and
// every passage, norm, clause, money fact and matter it rests on), whether it is in force on a date, derived on each
// read, and the obligation as answered.

import type { PortionPath } from "@civicsmith/found-passages";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readBefore } from "@civicsmith/kernel-passages";
import { bundleHeld, purgedBundle } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type FreeWords, proposalsTold } from "@civicsmith/kernel-work";
import { type Period as ContractPeriod, clauseAt, periodOf as contractPeriod } from "@civicsmith/substrate-contracts";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { factOf } from "@civicsmith/substrate-money";
import { type InForceAnswer, inForceTurns, type NormId, normOf } from "@civicsmith/substrate-norms";
import { moneyFactsIn, namedIn } from "@civicsmith/substrate-obligation-forms";
import {
  type Event,
  type EventId,
  eventOf,
  knownBy,
  type LimitedTo,
  limitedTo,
  seenOrGone,
} from "@civicsmith/substrate-time";
import type {
  InForceRead,
  Matter,
  Obligation,
  ObligationFields,
  ObligationId,
  ObligationsProposal,
  ObligationVersion,
  PassageUndetermined,
  Withdrawal,
} from "../contract.ts";
import { type Behind, clauseKey, dueInTextOf } from "./behind.ts";
import { answerFor, type Owed } from "./displaced.ts";
import { judgeMatter, obligorBinding } from "./fields.ts";
import { usesRemoved } from "./matched.ts";
import { passagesRemoved, whyRemoved } from "./removed.ts";
import { canonical, idText, json, placeless, text, textOrNull } from "./shapes.ts";
import { type ObligationsState, seesProject } from "./state.ts";
import { OBLIGATION, PROPOSAL, USE_LINK, VERSION } from "./tables.ts";

/** An obligation held: its row, every version, oldest first, and what went with the texts it was adopted from
 *  (`textsGone`). */
export type Held = {
  readonly row: Row;
  readonly versions: readonly ObligationVersion[];
  readonly gone: Gone;
};

/** The current version's fields of a held obligation. */
export const fieldsOf = (held: Held): ObligationFields => {
  const last = held.versions.at(-1);
  if (last === undefined) throw new TypeError("obligations: an obligation holds no version");
  return last.fields;
};

/** What went with the texts it was adopted from, of what its current version rests on. */
export function goneNow({ versions, gone }: Held): ReturnType<Gone> {
  const last = versions.at(-1);
  if (last === undefined) throw new TypeError("obligations: an obligation holds no version");
  return gone(last.at);
}

/** An obligation's row, or `null` where none is held under the id. */
export function obligationRow(state: ObligationsState, id: unknown): Row | null {
  const at = idText(id);
  if (at === null) return null;
  const [row] = state.rows(sql`SELECT * FROM ${OBLIGATION} WHERE id = ${at}`);
  return row ?? null;
}

/** A text an obligation was adopted from, of which what was read is gone: its document, and whom that was limited to as
 *  it was deleted, `null` for one that is held still, whose file gave way. */
type TextGone = { readonly document: Id<string>; readonly limitedTo: LimitedTo | null };

/** What was read by an instant, of what an obligation rests on, that went with a text it was adopted from, by the id or
 *  the key it is named by: the document of a law, a policy, a standard or a contract's clause that the record holds no
 *  more, or whose file gave way since; the clause; and each money fact read there. */
export type Gone = (at: Instant) => ReadonlyMap<string, TextGone>;

/** What went with the texts an obligation was adopted from. What a member adopted from one stays, in the words it has; of
 *  the passages cited there, only the document is told. What was read of a text in the copy that took a file's place
 *  stays, so each version, and each recorded change, is asked by when it was made. Whom a purged one was limited to
 *  can't be told, so it then hides what cites it from whoever doesn't see every project, unless its expunging was marked
 *  before the purge. */
// canon:te0cnm — An obligation adopted from the text of a norm or a contract stays once the team's copy of that text is expunged
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function textsGone({ record, time }: ObligationsState, { behind }: Pick<Row, string>): Gone {
  const rests = json<readonly Behind[]>(behind ?? "[]");
  const texts = new Map<string, TextGone>();
  for (const { by, document: id, limitedTo: kept } of rests) {
    const document = id as Id<string>;
    if (by !== "text" || texts.has(document)) continue;
    const isHeld = bundleHeld(record, document);
    const limited = () => kept ?? (purgedBundle(record, document) ? [[]] : limitedTo(time, document));
    texts.set(document, { document, limitedTo: isHeld ? null : limited() });
  }
  const read = new Map<Instant, ReadonlyMap<string, TextGone>>();
  return (at) => {
    const known = read.get(at);
    if (known !== undefined) return known;
    const gone = new Map(
      [...texts].filter(([, text]) => text.limitedTo !== null || readBefore(record, text.document, at)),
    );
    for (const { document, named } of rests) {
      const text = gone.get(document);
      if (named !== undefined && text !== undefined) gone.set(named, text);
    }
    read.set(at, gone);
    return gone;
  };
}

/** Whether what is named went with a text that the call sees, or could see while it was held. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function goneSeen(state: ObligationsState, ctx: CallContext, gone: ReturnType<Gone>, id: string): boolean {
  const text = gone.get(id);
  if (text === undefined) return false;
  const { document, limitedTo } = text;
  return limitedTo === null ? state.sees(ctx, document) : seenOrGone(state.time, ctx, document, limitedTo);
}

/** Every version of an obligation, oldest first, a passage that went with a text it was adopted from naming its document
 *  whole, and none whose place was untold and that stands no more. */
function versionsOf(state: ObligationsState, id: string, texts: Gone): readonly ObligationVersion[] {
  return state.rows(sql`SELECT * FROM ${VERSION} WHERE obligation = ${id} ORDER BY version`).map((row) => {
    const at = text(row.made_at) as Instant;
    const gone = texts(at);
    const fields = placeless(json<ObligationFields>(row.fields), gone);
    return {
      version: Number(row.version),
      fields,
      passagesUndetermined: json<readonly PassageUndetermined[]>(row.undetermined).filter(
        ({ passage }) => !gone.has(passage.document) && state.stands(passage, at),
      ),
      reason: textOrNull(row.reason),
      by: text(row.author) as Actor,
      at,
      ...dueInTextOf(fields, row.due_in_text),
    };
  });
}

/** What of a version says what it rests on: its fields, and when it was made. */
type Made = Pick<ObligationVersion, "fields" | "at">;

/** The documents of the passages a version cites that say no more what was read there, but for a text it was adopted
 *  from; none of a version whose fields are gone. */
export const fallen = (state: ObligationsState, { fields, at }: Made, gone: ReturnType<Gone>): readonly string[] =>
  areGone(fields)
    ? []
    : namedIn(fields).passages.flatMap((one) =>
        gone.has(one.document) || state.stands(one, at) ? [] : [one.document],
      );

/** Whether the call may see what one version's fields rest on: its source (a norm or a court's source, a clause, the
 *  report's passage, practice's passages), the norms named beside it, every passage it cites, the money facts it names (`moneyFactsIn`),
 *  and its matter. A public document a hidden project captured is held team-wide and seen by all;
 *  only what rests on confidential material or a project's own thinking is withheld. What is judged here, the matter's
 *  proceeding aside, `seenBy` names. What went with a text it was adopted from (`texts`) hides it only from
 *  who couldn't see that text; a passage of any other document that stands no more hides it from everybody. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
function restsOnSeen(state: ObligationsState, ctx: CallContext, version: Made, texts: Gone): boolean {
  const { fields } = version;
  const s = fields.source;
  const gone = texts(version.at);
  if (fallen(state, version, gone).length > 0) return false;
  const isGone = (id: string) => goneSeen(state, ctx, gone, id);
  if ((s.kind === "norm" || s.kind === "court") && !normOf(state.norms, ctx, s.norm).ok) return false;
  if (s.kind === "clause" && !clauseAt(state.contracts, ctx, s.clause).ok && !isGone(clauseKey(s.clause))) return false;
  const { normsBeside, passages } = namedIn(fields);
  for (const norm of normsBeside) if (!normOf(state.norms, ctx, norm).ok) return false;
  for (const { document } of passages) if (!state.sees(ctx, document) && !isGone(document)) return false;
  for (const fact of moneyFactsIn(fields)) if (!factOf(state.money, ctx, fact).ok && !isGone(fact)) return false;
  const { matter } = fields;
  if (matter === null || ("document" in matter && isGone(matter.document))) return true;
  return judgeMatter(state, ctx, matter) === null;
}

/** What one version's fields are seen by, which is what `restsOnSeen` judges but for a matter's proceeding, an entity:
 *  as `held`, the norm of its source and those beside it, and the document of its matter, of each passage and of its
 *  clause, `null` for a clause that the context doesn't find and that didn't go with its text; and its money facts. What is named twice is in it twice.
 *  The one list of these: what limits a document and what tells the documents behind an obligation both go by it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function seenBy(
  state: ObligationsState,
  ctx: () => CallContext,
  fields: ObligationFields,
  gone: ReturnType<Gone>,
): { readonly held: readonly (Id<string> | null)[]; readonly facts: readonly Id<string>[] } {
  const { source, matter } = fields;
  const { normsBeside, passages } = namedIn(fields);
  const held: (string | null)[] = [...normsBeside, ...passages.map((one) => one.document)];
  if (source.kind === "norm" || source.kind === "court") held.push(source.norm);
  if (matter !== null && "document" in matter) held.push(matter.document);
  if (source.kind === "clause") {
    const found = clauseAt(state.contracts, ctx(), source.clause);
    held.push(found.ok ? found.value.clause.passage.document : (gone.get(clauseKey(source.clause))?.document ?? null));
  }
  return { held: held as (Id<string> | null)[], facts: moneyFactsIn(fields) };
}

/** Whether a version's fields are gone with a document that is expunged, of which the row then holds the id alone. */
export const areGone = (fields: object): boolean => !("modality" in fields);

/** Whether each document is held still, in the file it was read in, that a proposal's clause, or the norm still proposed
 *  that is its source, says what it does in. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const isSaidStill = (state: ObligationsState, { behind, made_at }: Pick<Row, string>): boolean =>
  json<readonly Behind[]>(behind ?? "[]").every(
    ({ by, document }) =>
      by !== "source" ||
      (bundleHeld(state.record, document as Id<string>) && state.standsIn(document, text(made_at) as Instant)),
  );

/** The obligation held under the id, where the call may see every version of it; `null` otherwise. */
export function seenHeld(state: ObligationsState, ctx: CallContext, id: unknown): Held | null {
  const row = obligationRow(state, id);
  if (row === null) return null;
  const gone = textsGone(state, row);
  const versions = versionsOf(state, text(row.id), gone);
  const seen = versions.every((one) => !areGone(one.fields) && restsOnSeen(state, ctx, one, gone));
  return seen ? { row, versions, gone } : null;
}

/** Every obligation id held, in id order, after the one given. */
export const heldIds = (state: ObligationsState, after: string | null = null): readonly string[] =>
  state.rows(sql`SELECT id FROM ${OBLIGATION} WHERE id > ${after ?? ""} ORDER BY id`).map((row) => text(row.id));

/** An obligation's withdrawal, or `null`. */
export function withdrawalOf(row: Row): Withdrawal | null {
  if (row.withdrawn_at === null) return null;
  return {
    by: text(row.withdrawn_by) as Actor,
    at: text(row.withdrawn_at) as Instant,
    reason: text(row.withdrawn_reason),
  };
}

/** The matter a row names, from its fields. */
export const matterKey = (matter: Matter | null): string | null =>
  matter === null ? null : "document" in matter ? `document:${matter.document}` : `proceeding:${matter.proceeding}`;

/** A norm's in-force answer read as undetermined where the read was refused, as where the provision went with a letter's
 *  old file, with what the call is told went from the norm. */
// canon:tnxf4b — The removal of cited material is never silent
function unread(state: ObligationsState, ctx: CallContext, norm: NormId): InForceAnswer {
  const read = normOf(state.norms, ctx, norm);
  const removed = read.ok ? read.value.removed : [];
  const answer = { answer: "undetermined", reason: { noVersionDecides: [] }, version: null } as const;
  return removed.length === 0 ? answer : { ...answer, removed };
}

/** Whether the obligation is in force on the date, derived on the read: the held norm's or order's answer; practice, a
 *  dependency or a recommendation held as what it is; a contract's clause held under the contract, with its period
 *  beside it as `period` gives it. A norm answers for whoever owes by it (`answerFor`). */
// canon:shee42 — "In force" is the held norm's or order's answer on the date; practice, a dependency and a recommendation are held as what they are
// canon:smaexf — An obligation under a contract's clause is read as held under the contract, with the contract's period beside it
// canon:6jqt37 — Whether an obligation is in force is derived, never stored
export function inForceOn(
  state: ObligationsState,
  ctx: CallContext,
  { source: s, obligor }: Owed,
  day: string,
  period: ContractPeriod | null,
): InForceRead {
  switch (s.kind) {
    case "norm":
    case "court":
      return { source: s.kind, answer: answerFor(state, ctx, s, obligor, day) ?? unread(state, ctx, s.norm) };
    case "clause":
      return { source: "clause", heldAs: "clause", period };
    default:
      return { source: s.kind, heldAs: s.kind };
  }
}

/** The days on which what a norm answers of the portion, or of the whole that a duty is judged by, may turn, whomever it is
 *  asked for, as the call sees them; none where it
 *  isn't answered at all, so that every day answers alike. They are never kept or shown. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function turnsOf(
  state: ObligationsState,
  ctx: CallContext,
  { norm, path }: { readonly norm: NormId; readonly path: PortionPath | null },
): readonly string[] {
  const read = inForceTurns(state.norms, ctx, { norm, path, asRule: true });
  return read.ok ? read.value.days : [];
}

/** The contract's period as the call may see it, read synchronously from contracts by any caller, the scheduler's
 *  consumer among them; `null` for a source other than a clause, and where contracts holds no record of it. */
// canon:smaexf — An obligation under a contract's clause is read as held under the contract, with the contract's period beside it
export function periodOf(
  state: ObligationsState,
  ctx: CallContext,
  fields: Pick<ObligationFields, "source">,
): ContractPeriod | null {
  if (fields.source.kind !== "clause") return null;
  const read = contractPeriod(state.contracts, ctx, fields.source.contract);
  return read.ok ? read.value : null;
}

/** A version's fields as the call reads them: the project named as focus only to who may see it. */
const focusSeen = (ctx: CallContext, fields: ObligationFields): ObligationFields =>
  fields.focus === null || seesProject(ctx, fields.focus) ? fields : { ...fields, focus: null };

/** A member's act on a use of a power: whether it links, who made it, when and why. */
export type LinkAct = {
  readonly linked: boolean;
  readonly by: Actor;
  readonly at: Instant;
  readonly reason: string;
};

/** An event that a power has acts on, with the latest of them; and each that links it since it was last unlinked, by the
 *  id that it is kept by and when it was made. */
export type UseSeen = {
  readonly event: Event;
  readonly act: LinkAct;
  readonly links: readonly { readonly id: Id<string>; readonly at: Instant }[];
};

/** The events a power has acts on that the call may see, as known at the instant (or now), each once by the id it stands
 *  under though acts were made on others merged into it since, with the latest act on any of them. */
// canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function usesSeen(
  state: ObligationsState,
  ctx: CallContext,
  power: string,
  asOf: string | null = null,
): ReadonlyMap<EventId, UseSeen> {
  const read = new Map<string, Event | null>();
  const out = new Map<EventId, UseSeen>();
  for (const row of state.rows(sql`SELECT * FROM ${USE_LINK} WHERE obligation = ${power} ORDER BY seq`)) {
    if (asOf !== null && text(row.made_at) > asOf) continue;
    const named = text(row.event);
    if (!read.has(named)) {
      const found = eventOf(state.time, ctx, named);
      read.set(named, found.ok ? found.value : null);
    }
    const event = read.get(named) ?? null;
    if (event === null) continue;
    const isLinked = Number(row.linked) === 1;
    // Of two that were joined, what was done of one before that is told to whoever knew that one.
    const isJoined = event.aliases.some((one) => one.startsWith("EVT-"));
    const isTold = () => knownBy(state.time, ctx, named as Id<string>, text(row.made_at) as Instant).length > 0;
    if (isJoined && !((isLinked || out.has(event.id)) && isTold())) continue;
    const at = text(row.made_at) as Instant;
    const act = { linked: isLinked, by: text(row.author) as Actor, at, reason: text(row.reason) };
    const before = out.get(event.id)?.links ?? [];
    out.set(event.id, { event, act, links: isLinked ? [...before, { id: named as Id<string>, at }] : [] });
  }
  return out;
}

/** How many of a power's events stand linked and the call may see. */
export const useCount = (state: ObligationsState, ctx: CallContext, power: string): number =>
  [...usesSeen(state, ctx, power).values()].filter(({ act }) => act.linked).length;

/** The passages a proposal cites, and the one it was read from. */
export const passagesOf = ({ fields, from }: ObligationsProposal): readonly CitedPassage[] => [
  ...namedIn(fields as ObligationFields).passages,
  from,
];

/** The passage that the proposal an obligation was adopted from was read from, while all the proposal cites, and the text
 *  of its source, still say what was read there; `null` once one doesn't, or where it was adopted from none. */
export function proposedFrom(state: ObligationsState, { proposal }: Pick<Row, string>): CitedPassage | null {
  const [held] = state.rows(sql`SELECT proposal, behind, made_at FROM ${PROPOSAL} WHERE id = ${textOrNull(proposal)}`);
  if (held === undefined) return null;
  const proposed = json<ObligationsProposal>(held.proposal);
  const at = text(held.made_at) as Instant;
  const stands =
    "fields" in proposed &&
    passagesOf(proposed).every((one) => state.stands(one, at)) &&
    json<readonly Behind[]>(held.behind ?? "[]").every(({ document }) => state.standsIn(document, at));
  return stands ? proposed.from : null;
}

/** When a proposal was made, for whoever asks what its run had read by then: the last of its second, since no more is kept
 *  and a document read in that very second may stand in its words. */
export const madeAt = ({ made_at }: Pick<Row, string>): Instant =>
  instantAt(Date.parse(text(made_at)) + 999, "millisecond");

/** The proposal of an AI's whose words of why an obligation was proposed are still its own; `null` where the member who took
 *  it up kept them, which makes them the member's, and stays marked so once what they took goes (`takeWords`), and where a
 *  member proposed it. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function whyOfMachine(state: ObligationsState, { proposal }: Pick<Row, string>): Row | null {
  const [row] = state.rows(
    sql`SELECT proposer, project, made_at FROM ${PROPOSAL} WHERE id = ${textOrNull(proposal)} AND machine = 1 AND json_extract(uptake, '$.uptake') <> 'as_proposed' AND json_extract(uptake, '$.whyKept') IS NULL AND json_extract(uptake, '$.content.why') IS NOT json_extract(proposal, '$.why')`,
  );
  return row ?? null;
}
/** A proposal of which only why is judged. */
const WHY: FreeWords = { whole: [], beside: ["why"] };

/** Whether the call may read why an obligation was proposed: words about the passage the proposal was read from, so only
 *  where the call may see that passage's document, and it still says what was read there; and, where they are an AI's
 *  still (`whyOfMachine`), the project that its run was over and all that it had read by then. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function whySeen(state: ObligationsState, ctx: CallContext, row: Row): boolean {
  const from = proposedFrom(state, row);
  if (from === null || !state.sees(ctx, from.document)) return false;
  const own = whyOfMachine(state, row);
  if (own === null) return true;
  if (own.project !== null && !seesProject(ctx, text(own.project))) return false;
  const made = { by: text(own.proposer), machine: true, at: madeAt(own) };
  return proposalsTold(state.work, ctx, WHY)(made, { proposal: { why: "?" } })?.proposal.why === "?";
}

/** A version as the call reads it: the project named as focus only to who may see it, and a passage whose place was untold
 *  only where it may see the document. That of the proposal is one the version doesn't cite, so it may be hidden though
 *  the version isn't. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
const versionSeen = (state: ObligationsState, ctx: CallContext, version: ObligationVersion): ObligationVersion => ({
  ...version,
  fields: focusSeen(ctx, version.fields),
  passagesUndetermined: version.passagesUndetermined.filter(({ passage }) => state.sees(ctx, passage.document)),
});

/** An obligation as read on a date, with its period as given for a clause's obligation and, for a person named
 *  obligor under a law or an order, whether it binds them on the date. */
export function obligationView(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  day: string,
  period: ContractPeriod | null,
): Obligation {
  const fields = fieldsOf(held);
  const row = held.row;
  const isAsAdopted = canonical(held.versions[0]?.fields.source ?? null) === canonical(fields.source);
  const proposed =
    row.proposed_by === null
      ? null
      : {
          by: text(row.proposed_by) as Actor,
          machine: Number(row.proposed_machine) === 1,
          why: whySeen(state, ctx, row) ? textOrNull(row.proposed_why) : null,
          whyRemoved: whyRemoved(state, ctx, row),
        };
  return {
    id: text(row.id) as ObligationId,
    version: Number(row.version),
    fields: focusSeen(ctx, fields),
    versions: held.versions.map((one) => versionSeen(state, ctx, one)),
    passagesRemoved: passagesRemoved(state, ctx, held),
    adoption: {
      by: text(row.adopted_by) as Actor,
      at: text(row.adopted_at) as Instant,
      clause: text(row.clause),
      // It was asked of the source that it was adopted from, and tells nothing of another that a revision names.
      inText: row.in_text === null || !isAsAdopted ? null : Number(row.in_text) === 1,
    },
    proposedBy: proposed,
    withdrawn: withdrawalOf(row),
    inForce: inForceOn(state, ctx, fields, day, period),
    obligorBinding: obligorBinding(state, ctx, fields, day),
    uses: fields.modality === "power" ? useCount(state, ctx, text(row.id)) : null,
    usesRemoved: fields.modality === "power" ? usesRemoved(state, ctx, text(row.id)) : [],
  };
}

/** An obligation as read on a date, with the contract's period beside a clause's obligation. */
export function obligationRead(state: ObligationsState, ctx: CallContext, held: Held, day: string): Obligation {
  return obligationView(state, ctx, held, day, periodOf(state, ctx, fieldsOf(held)));
}

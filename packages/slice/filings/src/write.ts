// The one way each thing is kept: its rows, with the act that wrote it and the words it gave, and then what follows from
// them. An act judges first, in the same transaction, and gives here what it judged; nothing is judged here again.

import type { InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { ActionActId, ActionId, EntryId, Reason, Wording } from "@civicsmith/slice-action";
import type { ClockId } from "@civicsmith/slice-action-dates";
import type { BlankFilled, StatedAs } from "@civicsmith/slice-filing-facts";
import type { TemplateNamed } from "@civicsmith/slice-filing-templates";
import type { InBandStamp } from "@civicsmith/slice-public-read";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { followBundle, makeBundle } from "./bundle.ts";
import { bared, passageMark } from "./cutting.ts";
import { derive } from "./derive.ts";
import {
  type ApprovalHeld,
  type CiteKept,
  documentsIn,
  fillSlot,
  givesIn,
  type MarkHeld,
  markKey,
  nobodySlot,
  placeSlot,
  type ReasonHeld,
  reasonSlot,
  stampKept,
  stayWhySlot,
  type VersionHeld,
  versionsHeld,
  Writing,
  whySlot,
} from "./held.ts";
import type { PlacedHeld } from "./placed.ts";
import { add, runIn, type State } from "./state.ts";
import type { StayAsked } from "./stays.ts";
import {
  APPROVAL,
  CITE,
  COVERED,
  FILL,
  MARK,
  OUTGOING,
  OUTGOING_STATEMENT,
  OUTGOING_VERSION,
  PASSAGE,
  PROPOSAL,
  PROPOSED,
  SENDING,
  SIGNATURE,
  STAY,
} from "./tables.ts";
import { jsonOf, printOf } from "./values.ts";

/** Works out what follows from a text's rows once they are written. */
export function followText(state: State, tx: Transaction, ctx: CallContext, text: string): void {
  derive(state, tx, text);
  followBundle(state, tx, ctx, text);
}

// ---- texts ----

/** A blank as a version keeps it: the value with what it was read from, the acts of the action whose words it holds, and
 *  the documents by which what it was read from is known (`through`), which no page names. */
export type BlankKept = {
  readonly name: C.BlankName | C.QuotedName;
  readonly value: string;
  readonly from: Extract<BlankFilled, { readonly value: string }>["from"];
  readonly acts: readonly ActionActId[];
  readonly through: readonly Id<string>[];
  /** The passages of documents it holds, in their order, by the documents whose words each is; left out, a value that
   *  names documents is one passage of them all. */
  readonly passages?: readonly PassageKept[];
  /** The statements that `statement` holds, in the order of its passages. */
  readonly states?: readonly Omit<PlacedHeld, "says">[];
};
export type PassageKept = {
  readonly of: readonly Id<string>[];
  readonly bare: string;
  /** A quotation of a few letters that a member typed, or the value of a blank with no other in it (`isFew`). */
  readonly isShort?: boolean;
};
/** A mark as a version keeps it, its sentence by its key; why it stands, and the reasons that stood, with it. */
export type MarkKept = {
  readonly sentence: string;
  readonly as: StatedAs;
  readonly cites: readonly CiteKept[];
  readonly resolved: { readonly stands: Reason } | null;
  readonly covered: readonly ReasonHeld[];
};
/** A version as it is kept. Its words are spelled already (`wordsOf`), the blanks standing in them. */
export type VersionKept = Pick<VersionHeld, "language" | "namesBallot" | "starterBorn" | "basis"> & {
  readonly words: Wording;
  readonly answerBy: ClockId | null;
  readonly template: TemplateNamed | null;
  readonly fills: readonly BlankKept[];
  readonly marks: readonly MarkKept[];
};
/** Makes a text for an action, with no version yet: `keepVersion` writes the first in the same transaction. */
export function makeText(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: { readonly action: ActionId; readonly project: Id<string> | null; readonly purpose: C.TextPurpose },
): C.TextId {
  const text = makeBundle(state, tx, ctx, of.project) as C.TextId;
  add(tx, OUTGOING, { outgoing: text, action: of.action, project: of.project, purpose: JSON.stringify(of.purpose) });
  return text;
}
/** Writes the next version of a text, and answers its number. */
export function keepVersion(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  text: C.TextId,
  kept: VersionKept,
): number {
  const version = versionsHeld(state, text).length + 1;
  const act = new Writing(state, tx, ctx, "text_written", text);
  act.gives("words", kept.words.words, kept.words.drafted);
  const template = kept.template === null ? null : JSON.stringify(kept.template);
  add(tx, OUTGOING_VERSION, {
    outgoing: text,
    version,
    act: act.act,
    language: kept.language,
    names_ballot: kept.namesBallot ? 1 : 0,
    answer_by: kept.answerBy,
    template,
    starter_born: kept.starterBorn ? 1 : 0,
    basis: kept.basis,
  });
  for (const one of kept.fills) {
    keepFill(state, tx, { text, version, act: act.act }, one);
    for (const [place, { documents: from, pieces, ...of }] of (one.states ?? []).entries())
      add(tx, OUTGOING_STATEMENT, {
        ...{ outgoing: text, version, place, ...of },
        ...{ documents: JSON.stringify(from), pieces: JSON.stringify(pieces) },
      });
  }
  for (const [mark, one] of kept.marks.entries()) keepMark(tx, act, { text, version, mark }, one);
  followText(state, tx, ctx, text);
  return version;
}
/** Keeps what fills a blank of a version, in a slot of the version's act. */
export function keepFill(
  state: State,
  tx: Transaction,
  { text, version, act }: { readonly text: string; readonly version: number; readonly act: C.FilingsActId },
  { name, value, from, acts, through, passages }: BlankKept,
): void {
  givesIn(tx, { act, bundle: text }, fillSlot(name), value);
  add(tx, FILL, {
    ...{ outgoing: text, version, blank: name },
    ...{ source: JSON.stringify(from), acts: JSON.stringify(acts), through: JSON.stringify(through) },
  });
  const documents = documentsIn({ from });
  const whole = documents.length === 0 ? [] : [{ of: documents, bare: bared(value).bare }];
  keepPassages(state, tx, { text, version, blank: name }, passages ?? whole);
}
/** Keeps the passages of a blank in the place of any it had. One of no document keeps its place as the text's own; and the
 *  text stands beside the documents of a short quotation, and of no other passage. */
export function keepPassages(
  state: State,
  tx: Transaction,
  { text, version, blank }: { readonly text: string; readonly version: number; readonly blank: string },
  passages: readonly PassageKept[],
): void {
  runIn(tx, sql`DELETE FROM ${PASSAGE} WHERE outgoing = ${text} AND version = ${version} AND blank = ${blank}`);
  if (passages.length === 0) return;
  const [key, secret] = markKey(state, tx);
  const sources = ({ of, isShort = false }: PassageKept): ReadonlySet<string> => {
    const documents = of.filter((one) => one !== text);
    return new Set(documents.length === 0 || isShort ? [...documents, text] : documents);
  };
  for (const [place, one] of passages.entries()) {
    const { bare } = one;
    for (const source of sources(one))
      runIn(
        tx,
        sql`INSERT INTO ${PASSAGE} (outgoing, version, blank, place, source, length, digest, key) VALUES (${text}, ${version}, ${blank}, ${place}, ${source}, ${bare.length}, ${passageMark(bare, secret)}, ${key})`,
      );
  }
}
type MarkAt = { readonly text: C.TextId; readonly version: number; readonly mark: number };
function keepMark(tx: Transaction, act: Writing, { text, version, mark }: MarkAt, one: MarkKept): void {
  const { resolved } = one;
  const how: MarkHeld["resolved"] = resolved === null ? null : "stands";
  add(tx, MARK, { outgoing: text, version, mark, sentence: one.sentence, stated: one.as, resolved: how });
  if (resolved !== null) act.gives(whySlot(mark), resolved.stands.words);
  for (const [cite, { on, thing, movedFrom = null }] of one.cites.entries())
    for (const [form, named] of Object.entries(on))
      add(tx, CITE, { outgoing: text, version, mark, cite, form, named: String(named), thing, moved_from: movedFrom });
  for (const [reason, { for: pointed, by, phrase }] of one.covered.entries()) {
    const [came, proposal] = typeof by === "string" ? [by, null] : ["proposal", by.proposal as string];
    add(tx, COVERED, { outgoing: text, version, mark, reason, pointed_for: pointed, pointed_by: came, proposal });
    if (phrase !== null) act.gives(reasonSlot(mark, reason), phrase);
  }
}

/** Keeps a member's approval of a version: the file's text whole, the stamp over it, the project's stake apart from
 *  that, since it may have to go while the stamp stays, by what its words are known in a copy, and how all the text
 *  rests on stood. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function keepApproval(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: {
    readonly text: C.TextId;
    readonly version: number;
    readonly file: string;
    readonly stamp: InBandStamp;
    readonly fingerprint: Sha256Hex;
    readonly basis: string;
    readonly named: string;
    readonly nobody: readonly (ApprovalHeld["nobody"][number] & {
      readonly why: string;
      readonly address?: string | null;
    })[];
    readonly stays: readonly (StayAsked & { readonly why: Reason | null })[];
  },
): C.FilingsActId {
  const act = new Writing(state, tx, ctx, "approved", of.text);
  for (const [place, { sentence, missing, as, cites, said, why }] of of.stays.entries()) {
    const slot = stayWhySlot(place);
    if (why !== null) act.gives(slot, why.words);
    const at = why !== null || said === null ? { act: act.act, slot } : said;
    add(tx, STAY, {
      ...{ act: act.act, place, outgoing: of.text, version: of.version, sentence, missing, stated: as, cites },
      ...{ said_act: at.act, said_slot: at.slot },
    });
  }
  for (const [place, { why, address = null }] of of.nobody.entries()) {
    act.gives(nobodySlot(place), why);
    if (address !== null) act.gives(placeSlot(place), address);
  }
  const nobody = JSON.stringify(of.nobody.map(({ why: _why, address: _address, ...one }) => one));
  const { matterStake, ...stamp } = of.stamp;
  act.gives("file", of.file);
  if (matterStake !== null) act.gives("stake", matterStake.says);
  const since: Instant | null = matterStake?.since ?? null;
  const print = JSON.stringify(printOf(jsonOf<C.OutgoingFile>(of.file).words));
  runIn(
    tx,
    sql`INSERT INTO ${APPROVAL} (act, outgoing, version, fingerprint, print, stamp, stake_since, basis, named, nobody) VALUES (${act.act}, ${of.text}, ${of.version}, ${of.fingerprint}, ${print}, ${stampKept(stamp)}, ${since}, ${of.basis}, ${of.named}, ${nobody})`,
  );
  derive(state, tx, of.text);
  return act.act;
}
/** Takes an approval back, for good, with why. */
export function keepTakenBack(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: { readonly text: C.TextId; readonly approval: C.FilingsActId; readonly why: Wording },
): void {
  const act = new Writing(state, tx, ctx, "approval_taken_back", of.text);
  act.gives("why", of.why.words, of.why.drafted);
  runIn(tx, sql`UPDATE ${APPROVAL} SET taken_back = ${act.act} WHERE act = ${of.approval}`);
}
/** Keeps that a version was sent, by the entry of its action that records it, written in the same commit, and by the
 *  document that entry is held by. */
export function keepSending(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: {
    readonly text: C.TextId;
    readonly version: number;
    readonly entry: EntryId;
    readonly document: InformationId;
  },
): void {
  const act = new Writing(state, tx, ctx, "sent", of.text);
  const { text: outgoing, version, entry, document } = of;
  add(tx, SENDING, { outgoing, version, act: act.act, entry, document });
}
/** Keeps the fingerprint of a version that was sent plain again, once a partner gave it: words of it had gone before its
 *  sending was recorded, and what tells a letter that the team sent may stay as it is. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function knowAgain(
  state: State,
  tx: Transaction,
  of: { readonly text: C.TextId; readonly version: number },
  fingerprint: string,
): void {
  runIn(
    tx,
    sql`UPDATE ${APPROVAL} SET fingerprint = ${fingerprint} WHERE outgoing = ${of.text} AND version = ${of.version}`,
  );
  state.moved();
}
/** Keeps a partner's signature. */
export function keepSignature(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: {
    readonly text: C.TextId;
    readonly by: EntityId;
    readonly fingerprint: Sha256Hex;
    readonly held: { readonly document: InformationId } | { readonly account: Wording };
  },
): C.FilingsActId {
  const act = new Writing(state, tx, ctx, "signed_by_partner", of.text);
  const document = "document" in of.held ? of.held.document : null;
  if ("account" in of.held) act.gives("account", of.held.account.words, of.held.account.drafted);
  add(tx, SIGNATURE, { act: act.act, outgoing: of.text, signed_by: of.by, fingerprint: of.fingerprint, document });
  derive(state, tx, of.text);
  return act.act;
}
/** Holds a proposal apart, under the id its package drew for it (`newProposalId`). */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export function keepProposal(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: { readonly proposal: WorkProposalId; readonly request: string | null; readonly says: C.FilingsProposal },
): void {
  const { text, version } = of.says;
  add(tx, PROPOSAL, {
    proposal: of.proposal,
    outgoing: text,
    version,
    request: of.request,
    machine: ctx.class === "assistant" ? 1 : 0,
    project: ctx.class === "assistant" && ctx.run?.context.kind === "project" ? ctx.run.context.item : null,
    by_actor: ctx.caller,
    at: state.instant(),
  });
  runIn(
    tx,
    sql`INSERT INTO ${PROPOSED} (proposal, outgoing, says) VALUES (${of.proposal}, ${text}, ${JSON.stringify(of.says)})`,
  );
}

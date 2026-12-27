// The one way each thing is kept: its rows, with the act that wrote it and the words it gave, and then what follows from
// them. An act judges first, in the same transaction, and gives here what it judged; nothing is judged here again.
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type { ActionActId, ActionId, EntryId, Wording } from "@civicsmith/slice-action";
import type { ClockId } from "@civicsmith/slice-action-dates";
import type { InBandStamp } from "@civicsmith/slice-public-read";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { followBundle, makeBundle } from "./bundle.ts";
import { bared, passageMark } from "./cutting.ts";
import { derive } from "./derive.ts";
import {
  type CiteHeld,
  documentsIn,
  fillSlot,
  type MarkHeld,
  markKey,
  type ReasonHeld,
  reasonSlot,
  type TemplateHeld,
  type TemplateNamed,
  type TemplateVersionHeld,
  templateVersionsHeld,
  type VersionHeld,
  versionsHeld,
  Writing,
  whySlot,
} from "./held.ts";
import { add, runIn, type State } from "./state.ts";
import {
  APPROVAL,
  CITE,
  COVERED,
  FILL,
  MARK,
  OUTGOING,
  OUTGOING_VERSION,
  PASSAGE,
  PROPOSAL,
  PROPOSED,
  REVIEW,
  SENDING,
  SIGNATURE,
  TEMPLATE,
  TEMPLATE_VERSION,
} from "./tables.ts";
import { jsonOf, printOf } from "./values.ts";

/** Works out what follows from a text's rows once they are written. */
export function followText(state: State, tx: Transaction, ctx: CallContext, text: string): void {
  derive(state, tx, text);
  followBundle(state, tx, ctx, "text", text);
}

// ---- texts ----

/** A blank as a version keeps it: the value with what it was read from, the acts of the action whose words it holds, and
 *  the documents by which what it was read from is known (`through`), which no page names. */
export type BlankKept = {
  readonly name: C.BlankName;
  readonly value: string;
  readonly from: Extract<C.BlankFilled, { readonly value: string }>["from"];
  readonly acts: readonly ActionActId[];
  readonly through: readonly Id<string>[];
  /** The passages of documents it holds, in their order, by the documents whose words each is; left out, a value that
   *  names documents is one passage of them all. */
  readonly passages?: readonly PassageKept[];
};
export type PassageKept = { readonly of: readonly Id<string>[]; readonly bare: string };
/** A mark as a version keeps it, its sentence by its key; why it stands, and the reasons that stood, with it. */
export type MarkKept = {
  readonly sentence: string;
  readonly as: C.StatedAs;
  readonly cites: readonly { readonly on: CiteHeld; readonly thing: Id<string> }[];
  readonly resolved: { readonly stands: Wording } | { readonly claimsBreach: true } | null;
  readonly covered: readonly (Omit<ReasonHeld, "phrase"> & { readonly phrase: string })[];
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
  const text = makeBundle(state, tx, ctx, "text", of.project) as C.TextId;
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
  for (const { name, value, from, acts, through, passages } of kept.fills) {
    act.gives(fillSlot(name), value);
    add(tx, FILL, {
      ...{ outgoing: text, version, blank: name },
      ...{ source: JSON.stringify(from), acts: JSON.stringify(acts), through: JSON.stringify(through) },
    });
    const documents = documentsIn({ from });
    const whole = documents.length === 0 ? [] : [{ of: documents, bare: bared(value).bare }];
    keepPassages(state, tx, { text, version, blank: name }, passages ?? whole);
  }
  for (const [mark, one] of kept.marks.entries()) keepMark(tx, act, { text, version, mark }, one);
  followText(state, tx, ctx, text);
  return version;
}
/** Keeps the passages of a blank in the place of any it had. */
export function keepPassages(
  state: State,
  tx: Transaction,
  { text, version, blank }: { readonly text: string; readonly version: number; readonly blank: string },
  passages: readonly PassageKept[],
): void {
  runIn(tx, sql`DELETE FROM ${PASSAGE} WHERE outgoing = ${text} AND version = ${version} AND blank = ${blank}`);
  if (passages.length === 0) return;
  const [key, secret] = markKey(state, tx);
  for (const [place, { of, bare }] of passages.entries())
    for (const source of new Set(of))
      runIn(
        tx,
        sql`INSERT INTO ${PASSAGE} (outgoing, version, blank, place, source, length, digest, key) VALUES (${text}, ${version}, ${blank}, ${place}, ${source}, ${bare.length}, ${passageMark(bare, secret)}, ${key})`,
      );
}
type MarkAt = { readonly text: C.TextId; readonly version: number; readonly mark: number };
function keepMark(tx: Transaction, act: Writing, { text, version, mark }: MarkAt, one: MarkKept): void {
  const { resolved } = one;
  const how: MarkHeld["resolved"] = resolved === null ? null : "stands" in resolved ? "stands" : "claims_breach";
  add(tx, MARK, { outgoing: text, version, mark, sentence: one.sentence, stated: one.as, resolved: how });
  if (resolved !== null && "stands" in resolved)
    act.gives(whySlot(mark), resolved.stands.words, resolved.stands.drafted);
  for (const [cite, { on, thing }] of one.cites.entries())
    for (const [form, named] of Object.entries(on))
      add(tx, CITE, { outgoing: text, version, mark, cite, form, named: String(named), thing });
  for (const [reason, { for: pointed, by, phrase }] of one.covered.entries()) {
    const [came, proposal] = typeof by === "string" ? [by, null] : ["proposal", by.proposal as string];
    add(tx, COVERED, { outgoing: text, version, mark, reason, pointed_for: pointed, pointed_by: came, proposal });
    act.gives(reasonSlot(mark, reason), phrase);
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
  },
): C.FilingsActId {
  const act = new Writing(state, tx, ctx, "approved", of.text);
  const { matterStake, ...stamp } = of.stamp;
  act.gives("file", of.file);
  if (matterStake !== null) act.gives("stake", matterStake.says);
  const since: Instant | null = matterStake?.since ?? null;
  const print = JSON.stringify(printOf(jsonOf<C.OutgoingFile>(of.file).words));
  runIn(
    tx,
    sql`INSERT INTO ${APPROVAL} (act, outgoing, version, fingerprint, print, stamp, stake_since, basis) VALUES (${act.act}, ${of.text}, ${of.version}, ${of.fingerprint}, ${print}, ${JSON.stringify(stamp)}, ${since}, ${of.basis})`,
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
    by_actor: ctx.caller,
    at: state.instant(),
  });
  runIn(
    tx,
    sql`INSERT INTO ${PROPOSED} (proposal, outgoing, says) VALUES (${of.proposal}, ${text}, ${JSON.stringify(of.says)})`,
  );
}

// ---- templates ----

/** A version of a template as it is kept, its words spelled already. */
export type TemplateVersionKept = Pick<TemplateVersionHeld, "from" | "starterBorn" | "inUse"> & {
  readonly words: Wording;
  readonly notes: Wording | null;
};
/** Keeps a new template of the team's with its first version, or the next version of one held, and answers which. */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
export function keepTemplateVersion(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of:
    | { readonly template: C.TemplateId }
    | (Pick<TemplateHeld, "kind" | "use" | "purpose" | "profiles"> & { readonly title: string }),
  kept: TemplateVersionKept,
): { readonly template: C.TemplateId; readonly version: number } {
  const template = "template" in of ? of.template : (makeBundle(state, tx, ctx, "template", null) as C.TemplateId);
  const version = templateVersionsHeld(state, template).length + 1;
  const act = new Writing(state, tx, ctx, "template_written", template);
  if ("title" in of) {
    const profiles = of.profiles === null ? null : JSON.stringify(of.profiles);
    runIn(
      tx,
      sql`INSERT INTO ${TEMPLATE} (template, kind, use, purpose, profiles, act) VALUES (${template}, ${of.kind}, ${of.use}, ${of.purpose}, ${profiles}, ${act.act})`,
    );
    act.gives("title", of.title);
  }
  act.gives("words", kept.words.words, kept.words.drafted);
  if (kept.notes !== null) act.gives("notes", kept.notes.words, kept.notes.drafted);
  const from = kept.from === null ? null : JSON.stringify(kept.from);
  runIn(
    tx,
    sql`INSERT INTO ${TEMPLATE_VERSION} (template, version, act, made_from, starter_born, in_use) VALUES (${template}, ${version}, ${act.act}, ${from}, ${kept.starterBorn ? 1 : 0}, ${kept.inUse ? 1 : 0})`,
  );
  followBundle(state, tx, ctx, "template", template);
  return { template, version };
}
/** Puts a version in use or takes it out, by a member's act, which gives no words. */
export function keepInUse(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: { readonly template: C.TemplateId; readonly version: number; readonly inUse: boolean },
): void {
  new Writing(state, tx, ctx, "template_used", of.template);
  runIn(
    tx,
    sql`UPDATE ${TEMPLATE_VERSION} SET in_use = ${of.inUse ? 1 : 0} WHERE template = ${of.template} AND version = ${of.version}`,
  );
}
/** Retires a template, for good, with why. */
export function keepRetired(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: { readonly template: C.TemplateId; readonly why: Wording },
): void {
  const act = new Writing(state, tx, ctx, "template_retired", of.template);
  act.gives("why", of.why.words, of.why.drafted);
  runIn(tx, sql`UPDATE ${TEMPLATE} SET retired = ${act.act} WHERE template = ${of.template}`);
  followBundle(state, tx, ctx, "template", of.template);
}
/** Keeps a review beside its version; `professional` is `null` for the member's own. */
export function keepReview(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: TemplateNamed & {
    readonly professional: {
      readonly named: string;
      readonly of: string | null;
      readonly credential: string | null;
    } | null;
    readonly asLawyer: boolean;
    readonly found: C.TemplateReview["found"];
    readonly looked: Wording;
    readonly whole: boolean;
    readonly says: Wording | null;
  },
): C.FilingsActId {
  // A starter one is its profile's, and no bundle of the team's: its digest tells it from a team's own.
  const bundle = of.digest === null ? of.template : null;
  const act = new Writing(state, tx, ctx, "reviewed", bundle);
  for (const [slot, words] of Object.entries(of.professional ?? {})) if (words !== null) act.gives(slot, words);
  act.gives("looked", of.looked.words, of.looked.drafted);
  if (of.says !== null) act.gives("says", of.says.words, of.says.drafted);
  add(tx, REVIEW, {
    act: act.act,
    bundle,
    template: of.template,
    version: of.version,
    digest: of.digest,
    own: of.professional === null ? 1 : 0,
    as_lawyer: of.asLawyer ? 1 : 0,
    found: of.found,
    whole: of.whole ? 1 : 0,
  });
  return act.act;
}

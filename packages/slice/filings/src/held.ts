// What is held, read from the tables as this package's own values, and written there: the one place that knows the
// columns. It applies no sight (`sight.ts` does) and judges nothing: an act judges, then keeps.
import { INFORMATION_ID, type InformationId } from "@civicsmith/intake-capture";
import { type Id, type Instant, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readBefore } from "@civicsmith/kernel-passages";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark, WorkProposalId } from "@civicsmith/kernel-work";
import type { ActionActId, ActionId, ActionKind, EntryId } from "@civicsmith/slice-action";
import type { ClockId } from "@civicsmith/slice-action-dates";
import type { DeterminationId, FindingPin } from "@civicsmith/slice-determinations";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { parted } from "./cutting.ts";
import { type ApprovalState, approvalStates, type TemplateState } from "./stands.ts";
import { add, runIn, type State } from "./state.ts";
import {
  ACT,
  APPROVAL,
  CITE,
  COVERED,
  EMPTIED,
  FILL,
  MARK,
  MARK_KEY,
  OUTGOING,
  OUTGOING_VERSION,
  PASSAGE,
  PROPOSAL,
  PROPOSED,
  REMOVAL,
  REVIEW,
  SAID,
  SENDING,
  SIGNATURE,
  TEMPLATE,
  TEMPLATE_VERSION,
  WORDS,
} from "./tables.ts";
import { filled, jsonOf, jsonOrNull, keyedFingerprint, type Print, partsFilled, textOf } from "./values.ts";

// ---- acts and their words ----

/** What an act did, and the slots in which each gives words: a version of a text also `fill.<blank>`,
 *  `mark.<mark>.why` and `mark.<mark>.reason.<reason>`, and `stays.<blank>.<place>` for a passage of a blank that was
 *  emptied for another's sake, which no page shows. */
export type Did =
  | "template_written"
  | "template_used"
  | "template_retired"
  | "reviewed"
  | "text_written"
  | "approved"
  | "approval_taken_back"
  | "sent"
  | "signed_by_partner";
export const SLOTS = Object.freeze({
  template_written: ["title", "words", "notes"],
  template_used: [],
  template_retired: ["why"],
  reviewed: ["named", "of", "credential", "looked", "says"],
  text_written: ["words"],
  approved: ["file", "stake"],
  approval_taken_back: ["why"],
  sent: [],
  signed_by_partner: ["account"],
} as const satisfies Readonly<Record<Did, readonly string[]>>);
export const fillSlot = (blank: string): string => `fill.${blank}`;
export const staysSlot = (blank: string, place: number): string => `stays.${blank}.${place}`;
export const whySlot = (mark: number): string => `mark.${mark}.why`;
export const reasonSlot = (mark: number, reason: number): string => `mark.${mark}.reason.${reason}`;

export type ActHeld = {
  readonly act: C.FilingsActId;
  /** The text or team's template it was on, `null` for a review of a starter one. */
  readonly bundle: Id<string> | null;
  readonly did: Did;
  readonly by: Actor;
  readonly at: Instant;
};
export function actHeld(state: State, act: string): ActHeld | null {
  const [row] = state.rows(sql`SELECT * FROM ${ACT} WHERE act = ${act}`);
  if (row === undefined) return null;
  const { bundle, did, by_actor, at } = row;
  return { act, bundle: textOf(bundle), did, by: by_actor, at } as unknown as ActHeld;
}
/** What an act gave in a slot: `null` where it gave nothing there; else its words, `null` once they are expunged. */
export function said(
  state: State,
  act: string,
  slot: string,
): { readonly words: string | null; readonly drafted: DraftMark | null } | null {
  const [row] = state.rows(
    sql`SELECT s.drafted, w.words FROM ${SAID} s LEFT JOIN ${WORDS} w ON w.act = s.act AND w.slot = s.slot WHERE s.act = ${act} AND s.slot = ${slot}`,
  );
  return row === undefined ? null : { words: textOf(row.words), drafted: jsonOrNull<DraftMark>(row.drafted) };
}

/** What one act writes, in the open transaction: the act itself, then each slot of words it gives. */
export class Writing {
  readonly act: C.FilingsActId;
  readonly at: Instant;
  private readonly tx: Transaction;
  private readonly bundle: string | null;
  constructor(state: State, tx: Transaction, ctx: CallContext, did: Did, bundle: string | null) {
    this.act = state.drawn() as C.FilingsActId;
    this.at = state.instant();
    this.tx = tx;
    this.bundle = bundle;
    add(tx, ACT, { act: this.act, bundle, did, by_actor: ctx.caller, at: this.at });
  }
  gives(slot: string, words: string, drafted: DraftMark | null = null): void {
    const { act, bundle, tx } = this;
    const mark = drafted === null ? null : JSON.stringify(drafted);
    add(tx, SAID, { act, slot, bundle, drafted: mark });
    runIn(tx, sql`INSERT INTO ${WORDS} (act, slot, bundle, words) VALUES (${act}, ${slot}, ${bundle}, ${words})`);
  }
}

// ---- texts ----

export type TextHeld = {
  readonly text: C.TextId;
  /** Its place among the texts, for a list. */
  readonly order: number;
  readonly action: ActionId;
  readonly project: Id<string> | null;
  readonly purpose: C.TextPurpose;
};
const textRead = (row: Row): TextHeld =>
  ({
    ...{ text: row.outgoing, order: Number(row.write_order), action: row.action, project: textOf(row.project) },
    purpose: jsonOf(row.purpose),
  }) as unknown as TextHeld;
export function textHeld(state: State, text: string): TextHeld | null {
  const [row] = state.rows(sql`SELECT * FROM ${OUTGOING} WHERE outgoing = ${text}`);
  return row === undefined ? null : textRead(row);
}
/** The texts of an action, the first prepared first. */
export const textsHeld = (state: State, action: string): readonly TextHeld[] =>
  state.rows(sql`SELECT * FROM ${OUTGOING} WHERE action = ${action} ORDER BY write_order`).map(textRead);

/** The texts before one in the order they were first prepared, the last first: of an action or a project, or of any. */
export const textsBefore = (
  state: State,
  before: number,
  { action, project }: { readonly action: string | null; readonly project: string | null },
): readonly TextHeld[] =>
  state
    .rows(
      sql`SELECT * FROM ${OUTGOING} WHERE write_order < ${before} AND (${action} IS NULL OR action = ${action}) AND (${project} IS NULL OR project = ${project}) ORDER BY write_order DESC`,
    )
    .map(textRead);

/** A version of a template that words were taken from: a team's by its id, or a starter one by the name its profile
 *  gives it, and then by the digest of its words too (rule: one spelling). */
export type TemplateNamed = {
  readonly template: string;
  readonly version: number;
  readonly digest: Sha256Hex | null;
};
export type VersionHeld = {
  readonly text: C.TextId;
  readonly version: number;
  readonly act: C.FilingsActId;
  readonly by: Actor;
  readonly at: Instant;
  readonly language: string;
  readonly namesBallot: boolean;
  readonly answerBy: ClockId | null;
  /** What this version took its words from, `null` where the member wrote their own. */
  readonly template: TemplateNamed | null;
  readonly starterBorn: boolean;
  /** How all it rests on stood as it was written (`given.ts`). */
  readonly basis: string;
};
const versionRead = (row: Row): VersionHeld =>
  ({
    ...{ text: row.outgoing, version: Number(row.version), act: row.act, by: row.by_actor, at: row.at },
    ...{ language: row.language, namesBallot: row.names_ballot === 1, answerBy: textOf(row.answer_by) },
    ...{ template: jsonOrNull(row.template), starterBorn: row.starter_born === 1, basis: row.basis },
  }) as unknown as VersionHeld;
/** The versions of a text, the first first. There is always one. */
export const versionsHeld = (state: State, text: string): readonly VersionHeld[] =>
  state
    .rows(
      sql`SELECT v.*, a.by_actor, a.at FROM ${OUTGOING_VERSION} v JOIN ${ACT} a ON a.act = v.act WHERE v.outgoing = ${text} ORDER BY v.version`,
    )
    .map(versionRead);

/** A passage of a filled blank, by the documents whose words it is (`PASSAGE`), any of which it goes with. */
export type PassageHeld = {
  /** Its text, version, blank and place, by which it is this one and no other. */
  readonly at: string;
  readonly place: number;
  readonly of: readonly Id<string>[];
  readonly length: number;
  readonly digest: string;
  readonly key: string;
};
export type FillHeld = {
  readonly blank: C.BlankName;
  readonly from: Extract<C.BlankFilled, { readonly value: string }>["from"];
  /** The acts of its action whose words it holds, so that it goes with them. */
  readonly acts: readonly ActionActId[];
  /** The documents by which what it was read from is known. */
  readonly through: readonly Id<string>[];
  /** The passages of documents it holds, in their order. */
  readonly passages: readonly PassageHeld[];
  /** `null` once it is expunged, or a document whose passage it holds is held no more. */
  readonly value: string | null;
};
/** The things a blank was read from, or that what a member changed was. */
export const thingsOf = ({ from }: Pick<FillHeld, "from">): readonly Id<string>[] =>
  typeof from === "string" ? [] : "changed" in from ? from.changed : from;
/** The documents from which a blank was filled with passages, as it names them. */
export const documentsIn = (one: Pick<FillHeld, "from">): readonly InformationId[] =>
  thingsOf(one).flatMap((thing) => {
    const document = parseId(INFORMATION_ID, thing);
    return document.ok ? [document.value] : [];
  });
/** The documents of which a blank holds a passage, as it was read or as a member changed it, and those whose words a
 *  passage was that came out of another letter: no other blank is read from a document itself. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const passagesIn = (one: Pick<FillHeld, "from" | "passages">): readonly Id<string>[] => [
  ...new Set<Id<string>>([...documentsIn(one), ...one.passages.flatMap((passage) => passage.of)]),
];
/** The passages of each blank of a version, by the blank's name. */
export function passagesHeld(
  state: State,
  of: Pick<VersionHeld, "text" | "version">,
): ReadonlyMap<string, readonly PassageHeld[]> {
  const held = new Map<string, PassageHeld[]>();
  for (const row of state.rows(
    sql`SELECT * FROM ${PASSAGE} WHERE outgoing = ${of.text} AND version = ${of.version} ORDER BY blank, place, source`,
  )) {
    const blank = String(row.blank);
    const [place, source] = [Number(row.place), String(row.source) as Id<string>];
    const mine = held.get(blank) ?? [];
    held.set(blank, mine);
    const last = mine.at(-1);
    if (last?.place === place) mine[mine.length - 1] = { ...last, of: [...last.of, source] };
    else {
      const [length, digest, key] = [Number(row.length), String(row.digest), String(row.key)];
      mine.push({ at: passageAt(row), place, of: [source], length, digest, key });
    }
  }
  return held;
}
export const passageAt = ({ outgoing, version, blank, place }: Row): string =>
  `${outgoing} ${version} ${blank} ${place}`;
/** The words of each passage of a blank of a version, `null` for one whose words aren't held here any more. */
export function passageWords(state: State, { act }: VersionHeld, one: FillHeld): readonly (string | null)[] {
  if (one.value === null)
    return one.passages.map(({ place }) => said(state, act, staysSlot(one.blank, place))?.words ?? null);
  return parted(
    one.value,
    one.passages.map(({ length }) => length),
  );
}
/** The blanks of a version that were filled, each with what is kept of it: for what works out or removes what is kept,
 *  since a passage stays there until it is removed. */
export function fillsKept(state: State, of: Pick<VersionHeld, "text" | "version" | "act">): readonly FillHeld[] {
  const passages = passagesHeld(state, of);
  return state
    .rows(
      sql`SELECT f.*, w.words FROM ${FILL} f LEFT JOIN ${WORDS} w ON w.act = ${of.act} AND w.slot = ${fillSlot("")} || f.blank WHERE f.outgoing = ${of.text} AND f.version = ${of.version} ORDER BY f.blank`,
    )
    .map((row) => ({
      ...{ blank: row.blank as C.BlankName, from: jsonOf(row.source), acts: jsonOf(row.acts) },
      through: jsonOf(row.through),
      passages: passages.get(String(row.blank)) ?? [],
      value: textOf(row.words),
    }));
}
/** The same as anything else reads them, and all that is shown, approved or made anew: without a passage of a document
 *  that the record holds no more, or whose file gave way since, whether or not it was removed here yet, as while a hold
 *  stops that. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const fillsHeld = (
  state: State,
  of: Pick<VersionHeld, "text" | "version" | "act" | "at">,
): readonly FillHeld[] =>
  fillsKept(state, of).map((one) => {
    const stands =
      passagesIn(one).every((document) => stillHeld(state, document)) &&
      !documentsIn(one).some((document) => readBefore(state.given.record, document, of.at));
    return stands ? one : { ...one, value: null };
  });
export const stillHeld = (state: State, document: Id<string>): boolean =>
  state.once(null, `held ${document}`, () => heldAndVisible(state.given.record, state.given.whole(), document).ok);
/** When a passage was removed from a slot, `null` where it wasn't yet. */
export function emptiedAt(state: State, act: string, slot: string): Instant | null {
  const [row] = state.rows(
    sql`SELECT r.at FROM ${EMPTIED} e JOIN ${REMOVAL} r ON r.removal = e.removal WHERE e.act = ${act} AND e.slot = ${slot}`,
  );
  return row === undefined ? null : (String(row.at) as Instant);
}
/** A version's words with its blanks filled, those without a value standing; `null` once the words are expunged. Whose
 *  they are is `said`'s to say. */
export const wordsFilled = (state: State, of: VersionHeld): string | null => wordsWith(state, of, () => true);
/** The same with the blanks standing that hold a passage of a document. */
export const wordsSearched = (state: State, of: VersionHeld): string | null =>
  wordsWith(state, of, (one) => passagesIn(one).length === 0);
function wordsWith(state: State, of: VersionHeld, which: (one: FillHeld) => boolean): string | null {
  const words = said(state, of.act, "words")?.words ?? null;
  if (words === null) return null;
  const fills = fillsHeld(state, of).filter(which);
  return filled(words, new Map(fills.map(({ blank, value }) => [blank, value])));
}

/** A version's words in their order, with a place wherever a blank's value is gone; `null` once the words are expunged. */
export function partsLeft(state: State, of: VersionHeld): readonly (string | { readonly blank: string })[] | null {
  const words = said(state, of.act, "words")?.words ?? null;
  if (words === null) return null;
  return partsFilled(words, new Map(fillsHeld(state, of).map(({ blank, value }) => [blank, value])));
}

/** Whether all the words of a version stand, none of a filled blank gone among them, by its blanks as they are kept or
 *  as they are shown. */
export const standsWhole = (state: State, of: VersionHeld, fills: readonly FillHeld[]): boolean =>
  (said(state, of.act, "words")?.words ?? null) !== null && fills.every((one) => one.value !== null);

/** What a sentence cites, as it is kept: a finding by its pin, from which alone what it is now is told. */
export type CiteHeld =
  { readonly finding: FindingPin } | { readonly determination: DeterminationId } | { readonly entry: EntryId };
/** Why a sentence was pointed out, by a list, by the record, or by a proposal. */
export type ReasonHeld = {
  readonly for: C.PointedOut["for"];
  readonly by: "list" | "record" | { readonly proposal: WorkProposalId };
  /** `null` once it is expunged, by the version's act or with its proposal. */
  readonly phrase: string | null;
};
export type MarkHeld = {
  readonly mark: number;
  readonly sentence: string;
  readonly as: C.StatedAs;
  readonly cites: readonly { readonly on: CiteHeld; readonly thing: Id<string> }[];
  /** Why it stands is the slot `whySlot(mark)` of the version's act. */
  readonly resolved: "stands" | "claims_breach" | null;
  /** The reasons that stood as it was resolved. */
  readonly covered: readonly ReasonHeld[];
};
export function marksHeld(state: State, of: Pick<VersionHeld, "text" | "version" | "act">): readonly MarkHeld[] {
  const { text, version, act } = of;
  const cites = state.rows(sql`SELECT * FROM ${CITE} WHERE outgoing = ${text} AND version = ${version} ORDER BY cite`);
  const covered = state.rows(
    sql`SELECT * FROM ${COVERED} WHERE outgoing = ${text} AND version = ${version} ORDER BY reason`,
  );
  return state
    .rows(sql`SELECT * FROM ${MARK} WHERE outgoing = ${text} AND version = ${version} ORDER BY mark`)
    .map((row) => {
      const mark = Number(row.mark);
      const mine = (one: Row) => Number(one.mark) === mark;
      return {
        ...{ mark, sentence: String(row.sentence), as: row.stated as C.StatedAs },
        cites: cites.filter(mine).map((one) => ({
          on: { [String(one.form)]: one.named } as unknown as CiteHeld,
          thing: one.thing as Id<string>,
        })),
        resolved: textOf(row.resolved) as MarkHeld["resolved"],
        covered: covered.filter(mine).map((one) => ({
          for: one.pointed_for as ReasonHeld["for"],
          by:
            one.pointed_by === "proposal"
              ? { proposal: one.proposal as unknown as WorkProposalId }
              : (one.pointed_by as "list" | "record"),
          phrase: said(state, act, reasonSlot(mark, Number(one.reason)))?.words ?? null,
        })),
      };
    });
}

export type ApprovalHeld = {
  readonly approval: C.FilingsActId;
  readonly version: number;
  readonly by: Actor;
  readonly at: Instant;
  /** `null`, as the stamp's digest is, once words it is of went before the version was sent. */
  readonly fingerprint: Sha256Hex | null;
  /** The same as it is kept: then under a secret (`isFingerprint`). */
  readonly kept: string | null;
  readonly print: Print;
  readonly stamp: Omit<C.Approval["stamp"], "matterStake">;
  /** When the project's stake in the stamp was declared, `null` where it declares none; its words are a slot. */
  readonly stakeSince: Instant | null;
  readonly basis: string;
  readonly takenBack: C.FilingsActId | null;
  readonly state: ApprovalState;
};
const plainOf = (kept: unknown): Sha256Hex | null =>
  textOf(kept)?.includes(".") === false ? (textOf(kept) as Sha256Hex) : null;
/** Whether a fingerprint is the one that is kept, plain or under a secret; `false` too where that secret isn't here. */
export function isFingerprint(state: State, kept: string | null, fingerprint: string): boolean {
  const [key = "", keyed] = (kept ?? "").split(".");
  if (keyed === undefined) return kept === fingerprint;
  const secret = secretOf(state, { key });
  return secret !== null && keyedFingerprint(fingerprint, key, secret) === kept;
}
/** The approvals of a text, of every version, the first given first. */
export function approvalsHeld(state: State, text: string): readonly ApprovalHeld[] {
  const rows = state.rows(
    sql`SELECT p.*, a.by_actor, a.at FROM ${APPROVAL} p JOIN ${ACT} a ON a.act = p.act WHERE p.outgoing = ${text} ORDER BY a.write_order`,
  );
  const read = rows.map((row) => ({
    ...{ approval: row.act as unknown as C.FilingsActId, version: Number(row.version) },
    ...{ by: row.by_actor as unknown as Actor, at: row.at as unknown as Instant },
    ...{
      fingerprint: plainOf(row.fingerprint),
      kept: textOf(row.fingerprint),
      stamp: jsonOf<ApprovalHeld["stamp"]>(row.stamp),
    },
    ...{ print: jsonOf<Print>(row.print), stakeSince: textOf(row.stake_since) as Instant | null },
    ...{ basis: String(row.basis), takenBack: textOf(row.taken_back) as C.FilingsActId | null },
  }));
  const states = approvalStates(read.map((one) => ({ ...one, takenBack: one.takenBack !== null })));
  return read.map((one, at) => ({ ...one, state: states[at] ?? "standing" }));
}

/** What an approved file holds beside its words, which is all that is kept of it once a passage was removed from them:
 *  what is left of those is the version's. */
export type FileRest = Omit<C.OutgoingFile, "format" | "words">;
/** The file of an approval of a version, `null` once it is expunged; `text`, exactly what was approved, `null` once a
 *  passage in its words is removed or its document is held no more. */
export function fileHeld(
  state: State,
  { approval }: Pick<ApprovalHeld, "approval">,
  version: VersionHeld,
): { readonly rest: FileRest; readonly text: string | null } | null {
  const text = said(state, approval, "file")?.words ?? null;
  if (text === null) return null;
  const file = jsonOf<FileRest | C.OutgoingFile>(text);
  const whole = "words" in file && fillsHeld(state, version).every((one) => one.value !== null);
  return { rest: file, text: whole ? text : null };
}

/** The secret that a print is kept under, `null` for a plain one and where this copy doesn't hold it. */
export function secretOf(state: State, { key }: Pick<Print, "key">): string | null {
  if (key === undefined) return null;
  const [row] = state.rows(sql`SELECT secret FROM ${MARK_KEY} WHERE key = ${key}`);
  return row === undefined ? null : String(row.secret);
}

/** The secret that a digest is kept under, by its name: the one held last, or one drawn now. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function markKey(state: State, tx: Transaction): readonly [key: string, secret: string] {
  const held = state.rows(sql`SELECT key, secret FROM ${MARK_KEY} ORDER BY write_order`).at(-1);
  if (held !== undefined) return [String(held.key), String(held.secret)];
  const [key, secret] = [state.drawn(), `${state.drawn()}${state.drawn()}`];
  add(tx, MARK_KEY, { key, secret });
  return [key, secret];
}

/** The texts a member ever approved, each with the order of their first approval of it, by which a list goes on. */
export const textsApprovedBy = (
  state: State,
  member: string,
  after: number,
): readonly { readonly text: string; readonly order: number }[] =>
  state
    .rows(
      sql`SELECT p.outgoing, MIN(a.write_order) AS first FROM ${APPROVAL} p JOIN ${ACT} a ON a.act = p.act WHERE a.by_actor = ${member} GROUP BY p.outgoing HAVING first > ${after} ORDER BY first`,
    )
    .map(({ outgoing, first }) => ({ text: String(outgoing), order: Number(first) }));

export type SendingHeld = {
  readonly act: C.FilingsActId;
  readonly version: number;
  readonly entry: EntryId;
  readonly at: Instant;
};
/** The versions recorded as sent by a document, each with the entry that records it, the first first. */
export const sentBy = (
  state: State,
  document: Id<string>,
): readonly { readonly version: VersionHeld; readonly entry: EntryId }[] =>
  state
    .rows(sql`SELECT outgoing, version, entry FROM ${SENDING} WHERE document = ${document} ORDER BY write_order`)
    .flatMap((row) => {
      const version = versionsHeld(state, String(row.outgoing)).find((one) => one.version === Number(row.version));
      return version === undefined ? [] : [{ version, entry: row.entry as unknown as EntryId }];
    });
/** The times a text was recorded as sent, the first first; whether an entry stands is its action's to say. */
export const sendingsHeld = (state: State, text: string): readonly SendingHeld[] =>
  state
    .rows(
      sql`SELECT s.*, a.at FROM ${SENDING} s JOIN ${ACT} a ON a.act = s.act WHERE s.outgoing = ${text} ORDER BY s.write_order`,
    )
    .map(({ act, version, entry, at }) => ({ act, version, entry, at }) as unknown as SendingHeld);

export type SignatureHeld = {
  readonly text: C.TextId;
  readonly act: C.FilingsActId;
  readonly of: EntityId;
  /** As an approval's is, and as it is kept. */
  readonly fingerprint: Sha256Hex | null;
  readonly kept: string | null;
  /** `null` for one held by a member's account, a slot of its act. */
  readonly document: InformationId | null;
  readonly by: Actor;
  readonly at: Instant;
};
export const signaturesHeld = (state: State, text: string): readonly SignatureHeld[] =>
  state
    .rows(
      sql`SELECT s.*, a.by_actor, a.at FROM ${SIGNATURE} s JOIN ${ACT} a ON a.act = s.act WHERE s.outgoing = ${text} ORDER BY s.write_order`,
    )
    .map(
      (row) =>
        ({
          ...{
            act: row.act,
            text: row.outgoing,
            of: row.signed_by,
            fingerprint: plainOf(row.fingerprint),
            kept: textOf(row.fingerprint),
            document: textOf(row.document),
          },
          ...{ by: row.by_actor, at: row.at },
        }) as unknown as SignatureHeld,
    );

// ---- templates ----

export type TemplateHeld = {
  readonly template: C.TemplateId;
  readonly kind: ActionKind;
  readonly use: C.TemplateUse;
  readonly purpose: C.TextPurpose["for"] | null;
  readonly profiles: readonly string[] | null;
  /** The act that first wrote it and gave its title. */
  readonly act: C.FilingsActId;
  readonly retired: C.FilingsActId | null;
  readonly state: TemplateState;
};
const templateRead = (row: Row): TemplateHeld =>
  ({
    ...{ template: row.template, kind: row.kind, use: row.use, purpose: textOf(row.purpose) },
    ...{ profiles: jsonOrNull(row.profiles), act: row.act, retired: textOf(row.retired) },
    state: row.retired === null ? "in_use" : "retired",
  }) as unknown as TemplateHeld;
export function templateHeld(state: State, template: string): TemplateHeld | null {
  const [row] = state.rows(sql`SELECT * FROM ${TEMPLATE} WHERE template = ${template}`);
  return row === undefined ? null : templateRead(row);
}
export const templatesHeld = (state: State): readonly TemplateHeld[] =>
  state.rows(sql`SELECT * FROM ${TEMPLATE} ORDER BY template`).map(templateRead);

export type TemplateVersionHeld = {
  readonly template: C.TemplateId;
  readonly version: number;
  readonly act: C.FilingsActId;
  readonly by: Actor;
  readonly at: Instant;
  /** What it was made from, whoever may see that. */
  readonly from: TemplateNamed | { readonly text: C.TextId; readonly version: number } | null;
  readonly starterBorn: boolean;
  /** Whether a member has it in use; whether it is offered `versionState` says. */
  readonly inUse: boolean;
};
export const templateVersionsHeld = (state: State, template: string): readonly TemplateVersionHeld[] =>
  state
    .rows(
      sql`SELECT v.*, a.by_actor, a.at FROM ${TEMPLATE_VERSION} v JOIN ${ACT} a ON a.act = v.act WHERE v.template = ${template} ORDER BY v.version`,
    )
    .map(
      (row) =>
        ({
          ...{ template: row.template, version: Number(row.version), act: row.act, by: row.by_actor, at: row.at },
          ...{ from: jsonOrNull(row.made_from), starterBorn: row.starter_born === 1, inUse: row.in_use === 1 },
        }) as unknown as TemplateVersionHeld,
    );

export type ReviewHeld = {
  readonly act: C.FilingsActId;
  readonly version: number;
  readonly digest: Sha256Hex | null;
  /** The recording member's own; else a professional's, whose name and what they state are slots of the act. */
  readonly own: boolean;
  readonly asLawyer: boolean;
  readonly found: C.TemplateReview["found"];
  readonly whole: boolean;
  readonly by: Actor;
  readonly at: Instant;
};
/** The reviews a member recorded of a template, a starter one too by its profile's name, the first first. */
export const reviewsHeld = (state: State, template: string): readonly ReviewHeld[] =>
  state
    .rows(
      sql`SELECT r.*, a.by_actor, a.at FROM ${REVIEW} r JOIN ${ACT} a ON a.act = r.act WHERE r.template = ${template} ORDER BY r.write_order`,
    )
    .map(
      (row) =>
        ({
          ...{ act: row.act, version: Number(row.version), digest: textOf(row.digest), own: row.own === 1 },
          ...{ asLawyer: row.as_lawyer === 1, found: row.found, whole: row.whole === 1 },
          ...{ by: row.by_actor, at: row.at },
        }) as unknown as ReviewHeld,
    );

// ---- proposals ----

export type ProposalKept = {
  readonly proposal: WorkProposalId;
  readonly text: C.TextId;
  readonly version: number;
  readonly request: string | null;
  readonly machine: boolean;
  readonly by: Actor;
  readonly at: Instant;
  /** What it proposes, each sentence by its key, so that its words are the text's alone; `null` once expunged. */
  readonly says: C.FilingsProposal | null;
};
const proposalRead = (row: Row): ProposalKept =>
  ({
    ...{ proposal: row.proposal, text: row.outgoing, version: Number(row.version), request: textOf(row.request) },
    ...{ machine: row.machine === 1, by: row.by_actor, at: row.at, says: jsonOrNull(row.says) },
  }) as unknown as ProposalKept;
export const proposalsHeld = (state: State, text: string): readonly ProposalKept[] =>
  state
    .rows(
      sql`SELECT p.*, s.says FROM ${PROPOSAL} p LEFT JOIN ${PROPOSED} s ON s.proposal = p.proposal WHERE p.outgoing = ${text} ORDER BY p.write_order`,
    )
    .map(proposalRead);
export function proposalHeld(state: State, proposal: string): ProposalKept | null {
  const [row] = state.rows(
    sql`SELECT p.*, s.says FROM ${PROPOSAL} p LEFT JOIN ${PROPOSED} s ON s.proposal = p.proposal WHERE p.proposal = ${proposal}`,
  );
  return row === undefined ? null : proposalRead(row);
}
/** The proposals made after one, `null` for all, the first first; those that answer a request, `null` for any. */
export const proposalsAfter = (state: State, after: string | null, request: string | null): readonly ProposalKept[] =>
  state
    .rows(
      sql`SELECT p.*, s.says FROM ${PROPOSAL} p LEFT JOIN ${PROPOSED} s ON s.proposal = p.proposal WHERE (${after} IS NULL OR p.write_order > (SELECT write_order FROM ${PROPOSAL} WHERE proposal = ${after})) AND (${request} IS NULL OR p.request = ${request}) ORDER BY p.write_order`,
    )
    .map(proposalRead);

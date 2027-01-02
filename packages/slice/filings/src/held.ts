// What is held, read from the tables as this package's own values, and written there: the one place that knows the
// columns. It applies no sight (`eyes.ts` does) and judges nothing: an act judges, then keeps.

import { INFORMATION_ID, type InformationId } from "@civicsmith/intake-capture";
import { type Id, type Instant, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readBefore } from "@civicsmith/kernel-passages";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark, WorkProposalId } from "@civicsmith/kernel-work";
import { type ActionActId, type ActionId, type EntryId, entryOf } from "@civicsmith/slice-action";
import type { ClockId } from "@civicsmith/slice-action-dates";
import { type BlankFilled, type Cited, type CiteHeld, type StatedAs, thingsOf } from "@civicsmith/slice-filing-facts";
import type { TemplateNamed } from "@civicsmith/slice-filing-templates";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { parted } from "./cutting.ts";
import { type ApprovalState, approvalStates } from "./stands.ts";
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
  SAID,
  SENDING,
  SIGNATURE,
  WORDS,
} from "./tables.ts";
import {
  filled,
  isQuoted,
  jsonOf,
  jsonOrNull,
  keyedFingerprint,
  type Print,
  partsFilled,
  STATEMENT,
  textOf,
  unquoted,
} from "./values.ts";

// ---- acts and their words ----

/** What an act did, and the slots in which each gives words: a version of a text also `fill.<blank>`,
 *  `mark.<mark>.why` and `mark.<mark>.reason.<reason>`, and `stays.<blank>.<place>` for a passage of a blank that was
 *  emptied for another's sake, which no page shows; and an approval `stays_why.<place>`, why a sentence stays, and
 *  `lists_nobody.<place>`, why an exhibit is no list of people, or how it is known that anybody can get it, and
 *  `lists_public.<place>`, the web address where. */
export type Did = "text_written" | "approved" | "approval_taken_back" | "sent" | "signed_by_partner";
export const SLOTS = Object.freeze({
  text_written: ["words"],
  approved: ["file", "stake"],
  approval_taken_back: ["why"],
  sent: [],
  signed_by_partner: ["account"],
} as const satisfies Readonly<Record<Did, readonly string[]>>);
export const fillSlot = (blank: string): string => `fill.${blank}`;
export const staysSlot = (blank: string, place: number): string => `stays.${blank}.${place}`;
export const whySlot = (mark: number): string => `mark.${mark}.why`;
export const stayWhySlot = (place: number): string => `stays_why.${place}`;
export const nobodySlot = (place: number): string => `lists_nobody.${place}`;
export const placeSlot = (place: number): string => `lists_public.${place}`;
export const reasonSlot = (mark: number, reason: number): string => `mark.${mark}.reason.${reason}`;

export type ActHeld = {
  readonly act: C.FilingsActId;
  /** The text it was on. */
  readonly bundle: C.TextId;
  readonly did: Did;
  readonly by: Actor;
  readonly at: Instant;
};
export function actHeld(state: State, act: string): ActHeld | null {
  const [row] = state.rows(sql`SELECT * FROM ${ACT} WHERE act = ${act}`);
  if (row === undefined) return null;
  const { bundle, did, by_actor, at } = row;
  return { act, bundle, did, by: by_actor, at } as unknown as ActHeld;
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
  readonly bundle: string;
  constructor(state: State, tx: Transaction, ctx: CallContext, did: Did, bundle: string) {
    this.act = state.drawn() as C.FilingsActId;
    this.at = state.instant();
    this.tx = tx;
    this.bundle = bundle;
    add(tx, ACT, { act: this.act, bundle, did, by_actor: ctx.caller, at: this.at });
  }
  gives(slot: string, words: string, drafted: DraftMark | null = null): void {
    givesIn(this.tx, this, slot, words, drafted);
  }
}
/** Keeps the words of a slot of an act. */
export function givesIn(
  tx: Transaction,
  { act, bundle }: { readonly act: string; readonly bundle: string },
  slot: string,
  words: string,
  drafted: DraftMark | null = null,
): void {
  add(tx, SAID, { act, slot, bundle, drafted: drafted === null ? null : JSON.stringify(drafted) });
  runIn(tx, sql`INSERT INTO ${WORDS} (act, slot, bundle, words) VALUES (${act}, ${slot}, ${bundle}, ${words})`);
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
  /** How all it rests on stood as it was written (`basis.ts`). */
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
  /** Whether it is a quotation of a few letters that a member typed, or the value of a blank with no other in it
   *  (`PassageKept`): it stays in the version that was sent, and in the document of that letter. */
  readonly isShort: boolean;
  readonly length: number;
  readonly digest: string;
  readonly key: string;
};
export type FillHeld = {
  readonly blank: C.BlankName | C.QuotedName;
  readonly from: Extract<BlankFilled, { readonly value: string }>["from"];
  /** The acts of its action whose words it holds, so that it goes with them. */
  readonly acts: readonly ActionActId[];
  /** The documents by which what it was read from is known. */
  readonly through: readonly Id<string>[];
  /** The passages of documents it holds, in their order. */
  readonly passages: readonly PassageHeld[];
  /** `null` once it is expunged, or a document whose passage it holds is held no more. */
  readonly value: string | null;
};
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
      mine.push({ at: passageAt(row), place, of: [source], isShort: false, length, digest, key });
    }
  }
  // The text beside the documents says that it is a short quotation (`keepPassages`).
  const told = (one: PassageHeld): PassageHeld =>
    one.of.length > 1 && one.of.some((source) => source === of.text)
      ? { ...one, of: one.of.filter((source) => source !== of.text), isShort: true }
      : one;
  return new Map([...held].map(([blank, mine]) => [blank, mine.map(told)] as const));
}
/** Whether all that a blank holds of documents is such a quotation. */
export const isShortQuoted = ({
  passages,
}: {
  readonly passages: readonly { readonly isShort?: boolean }[];
}): boolean => passages.length > 0 && passages.every((one) => one.isShort === true);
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
      ...{ blank: row.blank as FillHeld["blank"], from: jsonOf(row.source), acts: jsonOf(row.acts) },
      through: jsonOf(row.through),
      passages: passages.get(String(row.blank)) ?? [],
      value: textOf(row.words),
    }));
}
/** The same as anything else reads them, and all that is shown, approved or made anew: without a passage of a document
 *  that the record holds no more, or whose file gave way since, whether or not it was removed here yet, as until the
 *  next run; but for a short quotation in the version that was sent. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:1kgn89 — A passage of under 16 letters goes from a sent letter only where Civicsmith filled it in, and the member is told that it may stand elsewhere
export const fillsHeld = (
  state: State,
  of: Pick<VersionHeld, "text" | "version" | "act" | "at">,
): readonly FillHeld[] =>
  fillsKept(state, of).map((one) => {
    const stands =
      passagesIn(one).every((document) => stillHeld(state, document)) &&
      !documentsIn(one).some((document) => readBefore(state.given.record, document, of.at));
    return stands || (isShortQuoted(one) && versionSent(state, of.text) === of.version) ? one : { ...one, value: null };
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
/** A version's words as their member gave them, the blanks standing in them: each quotation in its place, and the blank it
 *  stood in where it is gone; `null` once the words are expunged. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function wordsGiven(state: State, of: VersionHeld): string | null {
  const words = said(state, of.act, "words")?.words ?? null;
  if (words === null) return null;
  const quoted = fillsHeld(state, of).filter((one) => isQuoted(one.blank));
  return filled(words, new Map(quoted.map(({ blank, value }) => [blank, value])));
}
/** A version's words with its blanks filled, those without a value standing; `null` once the words are expunged. Whose
 *  they are is `said`'s to say. */
export const wordsFilled = (state: State, of: VersionHeld): string | null => wordsWith(state, of, () => true);
/** The same without Civicsmith's statement, which is no sentence of the team's: what is said of a sentence, and what
 *  accuses, is asked of these alone. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export function wordsWritten(state: State, of: VersionHeld): string | null {
  const words = said(state, of.act, "words")?.words ?? null;
  return words === null ? null : filled(words, writtenBy(fillsHeld(state, of)));
}
/** What fills the blanks of words, but that of the statement, which then reads as nothing. */
export const writtenBy = (
  fills: readonly { readonly blank: string; readonly value: string | null }[],
): ReadonlyMap<string, string | null> =>
  new Map([...fills.map(({ blank, value }) => [blank, value] as const), [STATEMENT, ""] as const]);
/** The same with the blanks standing that hold a passage of a document, and a sign of leaving out in the place of every
 *  quotation: of which document one is may be found only later, when the copy a search reads can be changed by nobody. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function wordsSearched(state: State, of: VersionHeld): string | null {
  const isLeftOut = (one: FillHeld) => isQuoted(one.blank);
  const words = wordsWith(state, of, (one) => passagesIn(one).length === 0 || isLeftOut(one), isLeftOut);
  return words === null ? null : unquoted(words);
}
function wordsWith(
  state: State,
  of: VersionHeld,
  which: (one: FillHeld) => boolean,
  isLeftOut: (one: FillHeld) => boolean = () => false,
): string | null {
  const words = said(state, of.act, "words")?.words ?? null;
  if (words === null) return null;
  const fills = fillsHeld(state, of).filter(which);
  return filled(words, new Map(fills.map((one) => [one.blank, isLeftOut(one) ? "…" : one.value])));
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

/** Why a sentence was pointed out, by a list, by the record, or by a proposal. */
export type ReasonHeld = {
  readonly for: C.PointedOut["for"];
  readonly by: "list" | "record" | { readonly proposal: WorkProposalId };
  /** `null` once it is expunged, by the version's act or with its proposal; and of a machine's
   *  proposal, which alone holds it. */
  readonly phrase: string | null;
};
/** What a sentence cites, with the edition that the member gave where it was kept at a newer one (`TextCite`). */
export type CiteKept = Cited & { readonly movedFrom?: number };
export type MarkHeld = {
  readonly mark: number;
  readonly sentence: string;
  readonly as: StatedAs;
  readonly cites: readonly CiteKept[];
  /** Why it stands is the slot `whySlot(mark)` of the version's act. */
  readonly resolved: "stands" | null;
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
        ...{ mark, sentence: String(row.sentence), as: row.stated as StatedAs },
        cites: cites.filter(mine).map((one) => ({
          on: { [String(one.form)]: one.named } as unknown as CiteHeld,
          thing: one.thing as Id<string>,
          ...(one.moved_from === null ? {} : { movedFrom: Number(one.moved_from) }),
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
  /** The documents that the file may call by a name that holds a detail of somebody, each with a print of that name
   *  (`details.ts`); `null` for an approval given before that was asked. */
  readonly named: Readonly<Record<string, string>> | null;
  /** The exhibits that read as lists of people of which its approver said what lets them go, what that was, and a print of
   *  every column that told them so (`lists.ts`), in the order of the slots that say why. Where anybody can get one, also the
   *  document that says where, `null` where an address does, which is a slot; whether its approver gave any version of the letter;
   *  and a print of the file that the exhibit was then. */
  readonly nobody: readonly {
    readonly document: Id<string>;
    readonly says: C.ListSaid | "public";
    readonly columns: readonly string[];
    readonly at?: Id<string> | null;
    readonly wrote?: boolean;
    readonly file?: string;
  }[];
  readonly takenBack: C.FilingsActId | null;
  readonly state: ApprovalState;
};
/** A stamp as its row keeps it: of an author credited by their cover without the cover. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const stampKept = ({ author, ...stamp }: ApprovalHeld["stamp"]): string =>
  JSON.stringify({ ...stamp, author: author.level === "cover" ? { level: author.level } : author });
/** A stamp read from its row: a cover is the one that the roster had of the approval's author at that instant, `null`
 *  where it isn't held here, as in a team's copy put back without the covers. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
function stampOf(state: State, { stamp: kept, by_actor: by, at }: Row): ApprovalHeld["stamp"] {
  const stamp = jsonOf<ApprovalHeld["stamp"]>(kept);
  if (stamp.author.level !== "cover") return stamp;
  const name = state.given.cover(String(by) as Actor, String(at) as Instant);
  return { ...stamp, author: { level: "cover", name } };
}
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
      stamp: stampOf(state, row),
    },
    ...{ print: jsonOf<Print>(row.print), stakeSince: textOf(row.stake_since) as Instant | null },
    named: jsonOrNull<Readonly<Record<string, string>>>(row.named),
    nobody: jsonOrNull<ApprovalHeld["nobody"]>(row.nobody) ?? [],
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

/** The texts that anybody approved after a place in the order of their first approvals, whatever became of those. */
export const textsApproved = (
  state: State,
  after: number,
): readonly { readonly text: string; readonly order: number }[] =>
  state
    .rows(
      sql`SELECT p.outgoing, MIN(a.write_order) AS first FROM ${APPROVAL} p JOIN ${ACT} a ON a.act = p.act GROUP BY p.outgoing HAVING first > ${after} ORDER BY first`,
    )
    .map(({ outgoing, first }) => ({ text: String(outgoing), order: Number(first) }));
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
/** The sending by which a text is sent now: its last one, while the entry that records it stands in its action. */
// canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
export function sentNow(state: State, text: string): SendingHeld | null {
  const last = sendingsHeld(state, text).at(-1);
  if (last === undefined) return null;
  const entry = entryOf(state.given.actions, state.given.whole(), last.entry);
  return entry.ok && entry.value.stands ? last : null;
}
/** The version of a text that was sent, `null` for none. */
export const versionSent = (state: State, text: string): number | null => sentNow(state, text)?.version ?? null;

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

// ---- proposals ----

export type ProposalKept = {
  readonly proposal: WorkProposalId;
  readonly text: C.TextId;
  readonly version: number;
  readonly request: string | null;
  readonly machine: boolean;
  /** The project that the assistant's run was over, which alone is told of it (`isToldOf`); `null` for any other. */
  readonly project: Id<string> | null;
  readonly by: Actor;
  readonly at: Instant;
  /** What it proposes, each sentence by its key, so that its words are the text's alone; `null` once expunged. */
  readonly says: C.FilingsProposal | null;
};
const proposalRead = (row: Row): ProposalKept =>
  ({
    ...{ proposal: row.proposal, text: row.outgoing, version: Number(row.version), request: textOf(row.request) },
    ...{ machine: row.machine === 1, project: row.project, by: row.by_actor, at: row.at, says: jsonOrNull(row.says) },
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

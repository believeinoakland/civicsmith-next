// What the parts of a text that a member sends read and remember, on whichever screen one is prepared: the action it is
// for, with its letters and dates; the texts prepared from it, and one of them whole; what the record gives for one; what
// would keep it from being approved; and the templates.

import type { ResolutionAsked } from "@civicsmith/slice-filings";
import {
  type Ask,
  type AskedMemory,
  type AskedRead,
  askAsked,
  look,
  NOTHING_ASKED,
  type Reading,
  refreshed,
  type ScreenView,
} from "@civicsmith/ui-shell";
import {
  type Action,
  around,
  askInvited,
  type Holding,
  type Invited,
  type Letters,
  lettersAround,
  mayHere,
  type Whole,
} from "./action-seen.ts";
import { askHeld, type Looking, type Passage } from "./choosing.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { askOutside, documentsNamed, type Outside } from "./outgoing.ts";
import { type Bundle, bundled, type Labels, maybe, valueOf } from "./parts.ts";
import { type ApartReads, askApart } from "./told-apart.ts";

export type Text = Answer<"readOutgoing">["text"];
export type Sentence = Text["sentences"][number];
export type Exhibit = Text["exhibits"][number];
export type Blank = Text["blanks"][number];
/** The place of a quotation that went with its document (`QuotedName` of `slice/filings`), which nobody fills. */
export type QuotationGone = Extract<Blank, { readonly name: `quoted_${string}` }>;
export const isQuotationGone = (blank: Blank): blank is QuotationGone => blank.name.startsWith("quoted_");
export type Approval = Text["approvals"][number];
/** What its approver is told before they approve it, which comes with the letter itself. */
export type Asking = NonNullable<Answer<"readOutgoing">["approving"]>;
export type Purpose = Text["purpose"];
export type TextStates = Taken<"prepareText">["states"];
export type Mark = TextStates["marks"][number];
export type Before = Answer<"beforePreparing">;

type Held = Answer<"heldDocument">;
type Documents = { readonly [document: `document:${string}`]: Held };
type CalledOut = { readonly [Part in keyof Outside]: Answer<"calledOutside"> };

export type TextReads = {
  /** The action, and what tells each of its partners from another of its name, where there is more than one. */
  readonly whole: Whole & Bundle<unknown, ApartReads>;
  readonly own: Answer<"ownProjects">;
  readonly court: Answer<"courtNotice">;
  readonly zone: Answer<"teamZone">;
  readonly letters: Letters;
  readonly clocks: Answer<"clocks">;
  /** The texts of the action, and the one of them that is shown, which is known once they were read. */
  readonly texts: Bundle<Answer<"texts">, { readonly text?: Shown }>;
  /** What the record gives for a text that is still to be prepared, by its purpose. */
  readonly before?: Given;
  /** What the assistant, or a member, pointed out in texts, each with why. */
  readonly pointed: Answer<"openFilingsProposals">;
  /** Asked where there is something to ask it of. */
  readonly template?: Answer<"readTemplate">;
  readonly library?: Answer<"templates">;
  readonly opened?: Answer<"readTemplate">;
  readonly held?: Answer<"search">;
  readonly proposed: Answer<"clocksProposed">;
  readonly invited: Invited;
};
/** What the record gives for a text, with the names of what that names. */
type Given = Bundle<Before, Documents & { readonly labels?: Labels }>;
/** A text, and while it can be approved what its approver is told first; with the names of what it holds; what the record
 *  gives for it now, while it can still be changed; and whether words that a member pasted hold it. */
export type Shown = Bundle<
  Answer<"readOutgoing">,
  Documents &
    CalledOut & {
      readonly labels?: Labels;
      readonly before?: Given;
      readonly compared?: Answer<"compareCopy">;
      /** The work that members asked for about it. */
      readonly askedWork: AskedRead;
    }
>;

/** What a member has said of a sentence and not kept yet. */
export type Said = Pick<Mark, "as" | "cites"> & { readonly resolved: ResolvedAsked | null };
type ResolvedAsked = Mark["resolved"] extends infer R | null ? Exclude<R, null> : ResolutionAsked;

export type TextMemory = {
  /** The text shown, where the member chose one: else the latest that wasn't sent, or the latest. */
  readonly text: string | null;
  readonly version: number | null;
  readonly anew: boolean;
  readonly purpose: "" | Purpose["for"];
  readonly audience: "" | Audience;
  readonly from: "" | "template" | "record" | "own";
  readonly template: { readonly id: string; readonly version: number } | null;
  /** Whether the words are being changed, on the version they were read at (`version`); and what was said of each sentence, by its words, that no version has yet. */
  readonly changing: boolean;
  readonly marks: Readonly<Record<string, Said>>;
  readonly sentence: string | null;
  /** Whether the program knew one of the sentences that marks were given for no more. */
  readonly marksLost: boolean;
  readonly comparing: { readonly version: number; readonly words: string } | null;
  /** The kind whose templates are listed, once they are asked for; which of them is open; whose review of it is being
   *  recorded; and what a letter kept as one is for. */
  readonly library: string | null;
  readonly open: string | null;
  readonly found: string;
  readonly use: string;
  readonly holding: Holding;
  readonly looking: Looking;
  readonly basis: string;
  readonly cites: Passage | null;
  readonly lettersOn: readonly string[];
  readonly askedWork: AskedMemory;
};
export type Audience = Extract<Purpose, { readonly for: "account" }>["audience"];
export const EMPTY_TEXT: TextMemory = {
  ...{ text: null, version: null, anew: false, purpose: "", audience: "", from: "", template: null, changing: false },
  ...{ marks: {}, sentence: null, marksLost: false, comparing: null },
  ...{ library: null, open: null, found: "", use: "", holding: { of: "", by: "", document: null }, looking: null },
  ...{ basis: "", cites: null, lettersOn: [], askedWork: NOTHING_ASKED },
};
/** What the member had begun to say of one text goes as another is shown. */
export const TURNED = {
  ...{ version: null, anew: false, purpose: "", audience: "", from: "", template: null, changing: false, marks: {} },
  ...{ sentence: null, marksLost: false, comparing: null, askedWork: NOTHING_ASKED },
} as const satisfies Partial<TextMemory>;

export type TextView = Pick<
  ScreenView<TextReads, TextMemory>,
  "me" | "liking" | "readings" | "memory" | "remember" | "offers"
>;

export { mayHere };
export const isOver = ({ state }: Pick<Action, "state">): boolean => state === "resolved" || state === "abandoned";
export const actionOf = ({ readings }: Pick<TextView, "readings">): Action | null =>
  valueOf(readings.whole)?.given.action ?? null;
/** The text that is shown, with what is read by it: `undefined` where there is none, or none is known yet. */
export const shownText = ({ readings }: Pick<TextView, "readings">): Reading<Shown> | undefined =>
  maybe(valueOf(readings.texts)?.more.text);
export const textOf = (view: Pick<TextView, "readings">): Text | null => valueOf(shownText(view))?.given.text ?? null;
/** What the record gives for the text at hand, prepared already or not. */
export const beforeOf = (view: Pick<TextView, "readings" | "memory">): Reading<Given> | undefined =>
  view.memory.anew || textOf(view) === null
    ? maybe(view.readings.before)
    : maybe(valueOf(shownText(view))?.more.before);
/** What tells the fields of one version from those of another, so that nothing typed for one stands in the other. */
export const fieldKey = (text: Text | null): string => (text === null ? "new" : `${text.text}-${text.version}`);
/** The purpose of the text at hand: that of the one shown, or of one still to be prepared, `null` until it is whole. */
export function purposeOf({ purpose, audience }: Pick<TextMemory, "purpose" | "audience">): Purpose | null {
  if (purpose === "") return null;
  if (purpose !== "account") return { for: purpose };
  return audience === "" ? null : { for: purpose, audience };
}

const PAGE = 200;
export const TEXTS_ASKED = PAGE;
const documentsOf = (ids: readonly string[]) =>
  Object.fromEntries([...new Set(ids)].map((id) => [`document:${id}`, look(OPS.heldDocument, { document: id })]));
/** The registry's ids among what a blank was read from, by which it is named. */
export const isEntity = (id: string): boolean => id.startsWith("ENT-");
export const isDocument = (id: string): boolean => id.startsWith("INFO-");
/** Everything a blank was read from, by its id. */
export const sourcesOf = (blank: Blank): readonly string[] =>
  blank.value === null || typeof blank.from === "string"
    ? []
    : ("changed" in blank.from ? blank.from.changed : blank.from).map(String);
const namesIn = (blanks: readonly Blank[], documents: readonly string[], more: readonly string[]) => {
  const ids = blanks.flatMap(sourcesOf);
  const all = [...new Set([...ids.filter(isEntity), ...more])];
  return {
    ...documentsOf([...ids.filter(isDocument), ...documents]),
    ...(all.length > 0 && { labels: look(OPS.labelsOf, { ids: all }) }),
  };
};

const askBefore = (action: string, purpose: Purpose) =>
  bundled(refreshed(look(OPS.beforePreparing, { action, purpose })), ({ exhibits, blanks, responsible }) =>
    namesIn(
      blanks,
      exhibits.map(({ piece }) => String(piece.document)),
      responsible === null ? [] : [String(responsible)],
    ),
  ) as Ask<NonNullable<TextReads["before"]>>;

function askShown(action: string, text: string, { version, comparing, askedWork }: TextMemory): Ask<Shown> {
  return bundled(refreshed(look(OPS.readOutgoing, { text, version })), ({ text: one, approving }) => ({
    ...namesIn(
      one.blanks,
      [
        ...one.exhibits.map(({ piece }) => String(piece.document)),
        ...one.passageElsewhere.map(String),
        ...(approving?.details ?? []).flatMap(({ document }) => (document === null ? [] : [String(document)])),
        ...(approving?.lists ?? []).map(({ document }) => String(document)),
        ...one.approvals.flatMap(({ unnamed, listsNobody }) => [
          ...unnamed.map(String),
          ...listsNobody.flatMap(({ document, says }) => [
            String(document),
            ...(typeof says !== "string" && "document" in says.publicAt && says.publicAt.document !== null
              ? [String(says.publicAt.document)]
              : []),
          ]),
        ]),
        ...one.statements.flatMap(({ from }) => from.map(String)),
        ...one.signatories.flatMap(({ held }) =>
          "document" in held && held.document !== null ? [String(held.document)] : [],
        ),
      ],
      one.signatories.map(({ of }) => String(of)),
    ),
    ...askOutside([
      ...one.exhibits.map(({ piece }) => String(piece.document)),
      ...one.approvals.flatMap(documentsNamed),
    ]),
    ...(one.sent === null &&
      one.version === one.latest && {
        before: askBefore(action, one.purpose),
      }),
    askedWork: askAsked({ kind: "text", id: text }, askedWork),
    ...(comparing !== null && { compared: look(OPS.compareCopy, { text, ...comparing }) }),
  })) as Ask<Shown>;
}

/** The text that is shown first: the latest not recorded as sent, else the latest of all. */
export const firstOf = ({ items }: Answer<"texts">): string | null =>
  (items.find(({ sent }) => sent === null) ?? items[0])?.text ?? null;

/** What is read of an action whose text is prepared. */
export function askTexts(
  action: string,
  memory: TextMemory,
  now: () => number,
): { readonly [K in keyof TextReads]: Ask<TextReads[K]> } {
  const { anew, template, looking, library } = memory;
  const purpose = purposeOf(memory);
  const held = askHeld(looking, "document", ["documents"]) ?? askHeld(looking, "cites", ["passages"]);
  return {
    whole: bundled(refreshed(look(OPS.readAction, { action })), (read) => {
      const { partners } = read.action;
      return {
        ...around(read),
        ...askApart(partners.length < 2 ? [] : partners.map(({ of }) => ({ id: String(of) })), now),
      };
    }),
    own: look(OPS.ownProjects, {}),
    court: look(OPS.courtNotice, {}),
    zone: look(OPS.teamZone, {}),
    letters: bundled(refreshed(look(OPS.correspondence, { action, after: null, limit: PAGE })), lettersAround),
    clocks: refreshed(
      look(OPS.clocks, { project: null, action, owedBy: null, stands: null, after: null, limit: PAGE }),
    ),
    proposed: look(OPS.clocksProposed, { action }),
    invited: askInvited(),
    texts: bundled(
      refreshed(look(OPS.texts, { action, project: null, unsent: false, after: null, limit: PAGE })),
      (listed): { text?: Ask<Shown> } => {
        const text = memory.text ?? firstOf(listed);
        return anew || text === null ? {} : { text: askShown(action, text, memory) };
      },
    ),
    ...(purpose !== null && { before: askBefore(action, purpose) }),
    pointed: look(OPS.openFilingsProposals, { request: null, after: null, limit: PAGE }),
    ...(template !== null && { template: look(OPS.readTemplate, { template: template.id }) }),
    ...(memory.open !== null && { opened: look(OPS.readTemplate, { template: memory.open }) }),
    ...(library !== null && {
      library: look(OPS.templates, { kind: library, retired: true, after: null, limit: PAGE }),
    }),
    ...(held !== null && { held }),
  };
}

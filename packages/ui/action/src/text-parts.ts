// What a text is made of, as its page shows it: what is shown once as it is prepared; its blanks, each with what filled it
// or why nothing did; the exhibits beside the standard of where it goes; what is printed with it; and how it is named.

import { codeWord, say } from "@civicsmith/edge-words";
import {
  called,
  fold,
  foundIn,
  gap,
  grade,
  layout,
  list,
  moment,
  type Phrase,
  paragraph,
  type Reading,
  row,
  said,
  section,
  strong,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import type { Action } from "./action-seen.ts";
import { documentNamed } from "./holding.ts";
import type { Answer } from "./ops.ts";
import { lineShown, namesLeftOut, type Outside, outsideNamed, outsideToCome, printed } from "./outgoing.ts";
import {
  isUnread,
  joined,
  type Labels,
  line,
  maybe,
  note,
  small,
  space,
  subjectNamed,
  toCounsel,
  valueOf,
} from "./parts.ts";
import {
  type Blank,
  beforeOf,
  isDocument,
  isEntity,
  isQuotationGone,
  shownText,
  sourcesOf,
  type Text,
  type TextView,
} from "./text-seen.ts";

/** The rules that a letter or a packet speaks of, of which something that the reader may see tells otherwise, and those of
 *  which it tells that the act was put right, each under what is said of that and above what is to be known of it; nothing
 *  for none. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export function rulesOtherwise(
  rules: Answer<"beforeApproving">["otherwise"],
  screen: "screen.send" | "screen.brief-counsel",
): View | null {
  const told = (of: typeof rules, title: Phrase, says: Phrase): View | null =>
    of.length === 0
      ? null
      : layout(
          "box",
          strong(said(title)),
          list(
            of.map(({ norm, citedAs }) =>
              thing({ kind: "norm", id: String(norm), name: called(citedAs), card: [called(citedAs)] }),
            ),
          ),
          small(said(says)),
        );
  const otherwise = rules.filter(({ putRight }) => !putRight);
  const cured = rules.filter(({ putRight }) => putRight);
  return rules.length === 0
    ? null
    : together(
        told(otherwise, `${screen}.rule-otherwise`, `${screen}.rule-otherwise-says`),
        told(cured, `${screen}.rule-put-right`, `${screen}.rule-put-right-says`),
      );
}

type Seen = Pick<TextView, "readings" | "memory">;
/** What was read of the things a text or a packet names, as far as its blanks and exhibits are named here. */
export type Around = {
  readonly [document: `document:${string}`]: Reading<Answer<"heldDocument">> | undefined;
} & Outside & { readonly labels?: Reading<Labels | undefined> };
/** What is known by name of the things a text, or what the record gives for one, is made of. */
const aroundOf = (view: Seen): Around =>
  ({
    ...valueOf(beforeOf(view))?.more,
    ...(view.memory.anew ? null : valueOf(shownText(view))?.more),
  }) as Around;
export const documentHere = (view: Seen, id: string): View => documentNamed(id, aroundOf(view)[`document:${id}`]);
/** What a document is called in the file that leaves the team, where no name is a link; on the page, that it couldn't be
 *  read. */
export const documentWords =
  (view: Seen) =>
  (id: string): string => {
    const around = aroundOf(view);
    const isUntold = isUnread(outsideToCome(around, id));
    return (
      outsideNamed(around, id) ?? say({ key: isUntold ? "screen.action.name-unread" : "screen.document.a-document" })
    );
  };
/** What is still to come of what such a file calls these documents, or can't be had, so that none is given without it;
 *  `undefined` where nothing is. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const nameToCome = (view: Seen, documents: readonly string[]): Reading<unknown> | undefined =>
  documents.length === 0 ? undefined : outsideToCome(aroundOf(view));

/** What a member is told above such a file, before they send it: which documents it doesn't call by their names, and why.
 *  They are named as the team knows them. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const leftOutSaid = (ids: readonly string[], named: (id: string) => View): View | null =>
  ids.length === 0 ? null : layout("box", note(said("screen.letter.names-left-out")), list(ids.map(named)));
export const leftOutHere = (view: Seen, documents: readonly string[]): View | null =>
  leftOutSaid(namesLeftOut(aroundOf(view), documents), (id) => documentHere(view, id));

/** Words of several paragraphs, as a letter has them. */
export const prose = (words: string): readonly View[] => paragraphs(words).map((one) => paragraph(written(one)));
const paragraphs = (words: string): readonly string[] => words.split("\n").filter((one) => one.trim() !== "");

// ---- what a text is for ----

export const purposeSaid = (purpose: Text["purpose"]): View =>
  purpose.for === "account"
    ? line(said(codeWord("filing-templates", "account")), said(codeWord("filing-templates", purpose.audience)))
    : said(purpose.for === "action" ? "screen.send.for-action" : codeWord("filing-templates", purpose.for));

/** That a template, or a text made from one, needs competent review before filing, wherever either stands. */
// canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
export const needsReview = (origin: "starter" | "team"): View =>
  layout("box", strong(said(codeWord("filing-templates", origin === "starter" ? "starter" : "needs_review"))));

// ---- what is shown once ----

/** What bears on the text and is no part of it. That the team is asked about a stake is drawn with its own field. */
// canon:g620gz — Legal facts are shown with their citations at the moment they matter
// canon:y8zgab — When an action's text names a pending measure or a candidate, the campaign-spending rule is shown once
export function noticesShown(notices: Text["notices"], { action }: Pick<Action, "action">): View | null {
  const shown = notices.flatMap((one) => {
    switch (one.notice) {
      case "stake_asked":
        return [];
      case "legal_fact":
      case "campaign_rule":
        return [
          together(
            strong(said(codeWord("filings", one.notice))),
            called(": "),
            called(one.says),
            space,
            small(called(one.citation)),
          ),
        ];
      case "packet_offered":
        return [together(said(codeWord("filings", one.notice)), space, toCounsel(String(action)))];
      case "written_elsewhere":
        return [
          together(said(codeWord("filings", one.notice)), space, joined(one.profiles.map((name) => called(name)))),
        ];
      default:
        return [said(codeWord("filings", one.notice))];
    }
  });
  return shown.length === 0 ? null : layout("box", ...shown.map((one) => paragraph(one)));
}

// ---- blanks ----

type Kebab<S extends string> = S extends `${infer A}_${infer B}` ? `${A}-${Kebab<B>}` : S;
type Own<N> = Exclude<N, `quoted_${string}`>;
/** What a blank is of. */
export const blankSaid = <N extends Blank["name"]>(name: N) =>
  name.startsWith("quoted_")
    ? ("screen.send.blank-quoted" as const)
    : (`screen.send.blank-${name.replaceAll("_", "-") as Kebab<Own<N>>}` as const);
/** Words with their blanks filled, each by what `by` gives for it and as it stands where that is nothing. A blank within
 *  what fills one is never filled, as the program fills none. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
export const fillIn = (words: string, by: (name: string) => string | null | undefined): string =>
  words.replace(/\{\{(\w+)\}\}/g, (open, name: string) => by(name) ?? open);
const BLANK = /(\{\{\w+\}\})/;
/** Words with their blanks as they read: what filled one is marked, and one that nothing fills is named in brackets, or
 *  says that its words are withheld or were removed. No blank stands there as it is written. A piece is a line's. */
// canon:xqks2a — Start and send
function lettered(words: string, blanks: readonly Blank[]): readonly (readonly View[])[] {
  const lines: View[][] = [[]];
  const add = (one: View): void => void lines.at(-1)?.push(one);
  for (const part of words.split(BLANK)) {
    const name = BLANK.test(part) ? (part.slice(2, -2) as Blank["name"]) : null;
    const blank = blanks.find((one) => one.name === name);
    if (name !== null && typeof blank?.value !== "string") {
      add(blank === undefined || blank.value !== null ? unfilled(name) : openIn(blank));
      continue;
    }
    for (const [nth, one] of (blank?.value ?? part).split("\n").entries()) {
      if (nth > 0) lines.push([]);
      // A line of nothing is no paragraph.
      if (one !== "" && (one.trim() !== "" || lines.at(-1)?.length !== 0))
        add(blank === undefined ? written(one) : foundIn(one, [{ from: 0, to: one.length }]));
    }
  }
  return lines.filter((one) => one.length > 0);
}
const unfilled = (name: Blank["name"]): View =>
  strong(said({ key: "screen.send.unfilled", values: { name: { key: blankSaid(name) } } }));
const openIn = ({ name, why }: Extract<Blank, { readonly value: null }>): View =>
  why === "withheld"
    ? gap("withheld")
    : why === "expunged" || why === "passage_removed"
      ? strong(said(codeWord("filings", why)))
      : unfilled(name);
/** A letter, or a template's words, as they read, a paragraph for each line; with what its marks and brackets are, where
 *  it has any. Of a template by itself no `blanks` are given. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
export function asItReads(words: string, blanks: readonly Blank[] | null, framed = (body: View): View => body): View {
  const body = framed(layout("passage", ...lettered(words, blanks ?? []).map((one) => paragraph(...one))));
  return !BLANK.test(words)
    ? body
    : together(body, small(said(blanks === null ? "screen.send.reads-blanks" : "screen.send.reads-filled")));
}
/** A sentence of a letter, whose blanks are filled but for those still open. */
export const sentenceRead = (words: string, blanks: readonly Blank[]): View =>
  together(
    ...lettered(
      words,
      blanks.filter(({ value }) => value === null),
    ).flat(),
  );
/** What a source of a blank is, by the kind its id tells. */
const SOURCES: Readonly<Record<string, readonly [kind: string, word: Phrase]>> = {
  ACTN: ["action", "screen.find.kind-action"],
  DETR: ["determination", "screen.start-action.a-determination"],
};
function sourceNamed(around: Around, id: string): View {
  if (isEntity(id)) return subjectNamed(maybe(around.labels), id);
  if (isDocument(id)) return documentNamed(id, around[`document:${id}`]);
  const known = SOURCES[id.split("-")[0] ?? ""];
  if (known === undefined) return said("screen.send.from-record");
  const name = said(known[1]);
  return thing({ kind: known[0], id, name, card: [name] });
}
/** What filled a blank, or why nothing did. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
export const blankFilled = (view: Seen, blank: Blank): View => blankIn(aroundOf(view), blank);
/** The same by what was read of the things it names. */
export function blankIn(around: Around, blank: Blank): View {
  if (blank.value === null)
    return blank.why === "withheld"
      ? gap("withheld")
      : blank.why === "undetermined"
        ? blank.name === "statement"
          ? said(codeWord("filings.statement-placed.stands", "gone"))
          : undetermined(said("screen.send.blank-untold"))
        : "at" in blank && blank.at !== null
          ? together(said(codeWord("filings", blank.why)), space, moment(blank.at))
          : said(codeWord("filings", blank.why));
  const { from } = blank;
  // Civicsmith's statements are its own words, and there may be none of them on the action.
  if (blank.name === "statement")
    return blank.value === ""
      ? said("screen.send.statement-none")
      : together(...paragraphs(blank.value).map((one) => paragraph(called(one))));
  const source =
    typeof from === "string"
      ? said(codeWord("filings.blank-filled.from", from))
      : "changed" in from
        ? together(
            said("screen.send.from-changed"),
            space,
            joined([...new Set(sourcesOf(blank))].map((id) => sourceNamed(around, id))),
          )
        : together(
            said("screen.send.from"),
            space,
            joined([...new Set(sourcesOf(blank))].map((id) => sourceNamed(around, id))),
          );
  return together(written(blank.value), small(source));
}
/** Where a quotation went with its document, and when; then the blanks that the record couldn't fill, and the filled ones
 *  with what each was read from. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function blanksShown(view: Seen, blanks: readonly Blank[]): View | null {
  if (blanks.length === 0) return null;
  const rows = (all: readonly Blank[]): View =>
    layout(
      "sheet",
      ...all.map((one) =>
        row({ key: one.name, words: strong(said(blankSaid(one.name))), says: blankFilled(view, one) }),
      ),
    );
  const quoted = blanks.filter(isQuotationGone);
  const open = blanks.filter((one) => one.value === null && !isQuotationGone(one));
  const filled = blanks.filter(({ value }) => value !== null);
  return layout(
    "stack",
    quoted.length === 0 ? null : together(note(said("screen.send.quoted-gone")), rows(quoted)),
    open.length === 0 ? null : together(note(said("screen.send.blanks-open")), rows(open)),
    filled.length === 0 ? null : fold("blanks-filled", "screen.send.blanks-filled", rows(filled)),
  );
}

// ---- exhibits ----

/** What the text rests on by its pieces: each one's grade and whether another party's copy bears it out, beside what is
 *  accepted where it goes. None of it stops anything. */
// canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
// canon:q23br9 — The venue sets the standard of evidence, and no action is refused for its evidence grade
export const exhibitsShown = (view: Seen, text: Pick<Text, "exhibits" | "standard">): View | null =>
  section(
    "screen.send.exhibits",
    layout(
      "stack",
      note(said("screen.send.exhibits-says")),
      exhibitsBeside(text, (id) => documentHere(view, id)),
    ),
  );
/** Each exhibit beside the standard; `named` is how a document is called there. */
export const exhibitsBeside = (
  { exhibits, standard }: Pick<Text, "exhibits" | "standard">,
  named: (document: string) => View,
): View =>
  layout(
    "stack",
    standard === null
      ? small(undetermined(said("screen.send.standard-none")))
      : paragraph(
          said("screen.send.standard"),
          space,
          called(standard.says),
          space,
          small(said("screen.send.accepts"), space, called(standard.accepts.join(", "))),
        ),
    exhibits.length === 0
      ? small(said("screen.send.exhibits-none"))
      : layout(
          "sheet",
          ...exhibits.map(({ piece, grade: held, borneOut, atVenue }) =>
            row({
              key: `${piece.document}-${piece.address}`,
              words: named(String(piece.document)),
              beneath: line(
                held?.letter == null
                  ? undetermined(said("screen.send.grade-untold"))
                  : grade({ scale: held.scale, letter: held.letter }),
                borneOut === "undetermined"
                  ? undetermined(said("screen.send.borne-out-untold"))
                  : said(borneOut ? "screen.send.borne-out" : "screen.send.not-borne-out"),
              ),
              says:
                atVenue === "undetermined"
                  ? small(undetermined(said("screen.send.venue-untold")))
                  : small(said(codeWord("filings", atVenue))),
            }),
          ),
        ),
  );

/** What is printed with the text before its words: its lines, in their order. */
export const linesShown = (view: Seen, lines: Text["lines"]): View | null =>
  lines.length === 0
    ? null
    : layout(
        "box",
        strong(said("screen.send.printed-with")),
        list(lines.map((one) => lineShown(printed(one, documentWords(view))))),
      );

/** The advice to have it reviewed, which stands before anything else of a text that has it. */
// canon:a99j6g — A tier 2 filing carries its advisory note recommending legal review before filing
export const adviceFirst = (says: string | null): View =>
  layout("box", strong(said(codeWord("filings.face-line.line", "advice"))), says === null ? null : called(says));

// What a member does with a passage they chose on the page: cites it in a question, marks it to be cited, or keeps it for
// a copy with parts covered. And with one that is marked: sees its words, with what each stretch of them is; vouches that
// its text matches the page, reads it in another language, or says that it contradicts a passage of another document.

import { codeWord } from "@civicsmith/edge-words";
import type { WordsAbsent } from "@civicsmith/slice-content";
import {
  act,
  called,
  empty,
  field,
  fileAddress,
  fold,
  form,
  layout,
  list,
  madeBy,
  moment,
  type Phrase,
  paragraph,
  picture,
  press,
  type Reading,
  said,
  screenAddress,
  state,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { AT, line, placeOf, RUNNING, sentences, space, type Turned, turning } from "./parts.ts";
import { asDocuments, chosenFor, finder } from "./picking.ts";
import { type DocumentView, type ListName, type PieceRead, type PiecesRead, turnedIn, turner } from "./seen.ts";

/** Whether whoever reads may cite or mark at all, so that the page offers its passages to be chosen. */
// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
export const mayCite = ({ offers }: DocumentView): boolean => offers(OPS.citeLeg) || offers(OPS.markCitable);

/** The longest a passage is shown among several to choose from. */
const QUOTED = 90;
/** The first words of a passage, where there is room for no more. */
export const quoteOf = (text: string): string => {
  const plain = text.replace(/\s+/g, " ").trim();
  return plain.length > QUOTED ? `${plain.slice(0, QUOTED)}…` : plain;
};

/** That something limited to projects is cited knowingly: said only of a document that is limited. */
// canon:cvxbqn — Informing once, at the act, is respect
export const limitedKnowingly = ({ readings: { document } }: DocumentView, name: string): View | null =>
  document.is === "read" && document.value.given.limitedTo !== null
    ? field({
        name,
        label: "screen.document.limited-cite",
        takes: { any: [{ value: "yes", words: said("screen.document.limited-cite-yes") }] },
        choices: "plain",
      })
    : null;

// ---- a passage chosen on the page ----

/** The form beneath the chosen passage. How it bears on the question is the member's to say, and nothing is chosen for
 *  them: what they said of one passage stands in the fields of that one alone. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function onPassage(view: DocumentView): View {
  const { address, memory, readings, remember } = view;
  const { passage } = memory;
  const document = address.subject;
  if (passage === null || document === null) return together();
  const { key, place } = passage;
  const of = (field: string): string => `cite-${field}-${key}`;
  return form(
    layout("small", said("screen.document.cite-whole")),
    state(readings.questions, ({ items, next }) =>
      items.length === 0
        ? layout("small", said("screen.document.no-open-questions"))
        : together(
            field({
              name: of("in"),
              label: "screen.document.cite-in",
              help: next === null ? "screen.document.cite-in-help" : "screen.document.cite-in-latest",
              takes: { one: items.map(({ question, words }) => ({ value: question, words: called(words) })) },
              choices: "menu",
            }),
            field({
              name: of("role"),
              label: "screen.document.cite-role",
              takes: {
                one: (["supports", "cuts_against"] as const).map((role) => ({
                  value: role,
                  words: said(codeWord("basis", role)),
                })),
              },
              choices: "plain",
            }),
            field({
              name: of("note"),
              label: "screen.document.cite-note",
              help: "screen.document.optional",
              takes: "line",
              ownWords: true,
            }),
            limitedKnowingly(view, of("limited")),
          ),
    ),
    layout(
      "acts",
      act(OPS.citeLeg, {
        key,
        label: "screen.document.cite-this",
        tone: "primary",
        args: ({ chosen, typed, ticked }) => {
          const [question, role] = [chosen(of("in")), chosen(of("role"))];
          if (question === null) return { missing: "screen.document.cite-in-needed" };
          if (role === null) return { missing: "screen.document.cite-role-needed" };
          return {
            question,
            rests: { document, place },
            role: role === "supports" ? ("supports" as const) : ("cuts_against" as const),
            stated: { capture: null, connection: null },
            hunch: false,
            note: typed(of("note")).trim() || null,
            drafted: null,
            limited: ticked(of("limited")).includes("yes"),
          };
        },
      }),
      act(OPS.markCitable, {
        on: document,
        key,
        tone: "quiet",
        args: () => ({ document, place, quote: null }),
      }),
      press({
        label: "screen.document.cite-close",
        means: "screen.document.cite-close-means",
        tone: "quiet",
        does: () => remember({ passage: null }),
      }),
    ),
  );
}

// ---- a passage marked ----

type Marked = PiecesRead["given"]["items"][number];
type Words = Extract<PieceRead["text"], { readonly stretches: unknown }>;

/** What is said of some of a passage's words: what they are, where that isn't the running text; that they are no part of
 *  the text itself; that the file hides them; and that a machine read them. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:a91wgz — Document
const saidOf = ({ part, says, hidden, machineRead }: Omit<Words["stretches"][number], "from" | "to">): View | null => {
  const all = [
    part === null || RUNNING.has(part) ? null : said(codeWord("text", part)),
    says === "envelope" ? said("screen.document.beside-the-text") : null,
    hidden ? said("screen.document.hidden") : null,
    machineRead ? said("screen.document.machine-read") : null,
  ];
  return all.every((one) => one === null) ? null : line(...all);
};

/** The limit on how what stands in a document may be used, by the law or the terms it comes from; `null` for none. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const limitSaid = (limit: Marked["useLimit"]): View | null =>
  limit === null
    ? null
    : together(said("screen.document.use-limit"), space, called(limit.law), space, written(limit.words));

/** What goes with a passage wherever it stands: that more may stand at its place than was read; that some of its words
 *  may stand outside it; and the limit on how they may be used; `null` for none of these. */
export const goesWith = ({ readInPart, wordsWider, useLimit }: Marked): View | null =>
  !readInPart && !wordsWider && useLimit === null
    ? null
    : sentences(
        // canon:8ghvb1 — Undetermined is a first-class answer
        readInPart ? said("screen.document.more-stands-here") : null,
        wordsWider ? said("screen.document.words-wider") : null,
        limitSaid(useLimit),
      );

/** Why a passage stands without its words: undetermined where nothing was read there as it was marked, though it may have
 *  been since, and a fact otherwise. */
// canon:k5yf9r — "Undetermined" never appears without its reason, a mandatory "because…" line
// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
export const wordsMissing = (why: WordsAbsent): View =>
  why === "not_read" ? unread() : layout("small", said(codeWord("content", why)));
const unread = (): View => undetermined(said("screen.document.passage-unread"));

/** What goes with a passage whose words aren't shown with it: that nothing was read at its place, in place of that more
 *  may stand there, once its words were asked for and it is known. */
export function besidePassage(piece: Marked, read: Reading<PieceRead> | undefined): View | null {
  const text = read?.is === "read" ? read.value.text : null;
  return text?.words === null && text.why === "not_read"
    ? sentences(unread(), limitSaid(piece.useLimit))
    : goesWith(piece);
}

/** The words of a passage, each stretch of them under what is said of it, or why they aren't there. */
function wordsShown(piece: PieceRead): View {
  const { text } = piece;
  if (text.words === null) {
    const beside = text.why === "not_read" ? limitSaid(piece.useLimit) : goesWith(piece);
    return together(
      wordsMissing(text.why),
      text.why === "cited_as_itself"
        ? picture(
            fileAddress("picture", { document: piece.document, place: piece.place }),
            "screen.document.passage-picture",
          )
        : null,
      beside === null ? null : layout("small", beside),
    );
  }
  const { words } = text;
  const beside = goesWith(piece);
  return together(
    ...text.stretches.map((stretch) => {
      const over = saidOf(stretch);
      return together(
        over === null ? null : layout("small", over),
        layout("passage", written(words.slice(stretch.from, stretch.to))),
      );
    }),
    text.whole ? null : layout("small", said("screen.document.piece-in-part")),
    beside === null ? null : layout("small", beside),
  );
}

/** A passage among several to choose from: its place, its first words, and what is said of any of them. */
function quoted(piece: Marked, read: Reading<PieceRead> | undefined): View {
  const text = read?.is === "read" ? read.value.text : null;
  const stretches = text === null || text.words === null ? [] : text.stretches;
  return line(
    placeOf(piece.place),
    text === null || text.words === null ? null : called(quoteOf(text.words)),
    saidOf({
      part: piece.part,
      says: stretches.some(({ says }) => says === "envelope") ? "envelope" : "document",
      hidden: piece.hidden,
      machineRead: piece.machineRead,
    }),
  );
}

/** Choosing one of a document's marked passages, a page of them at a time. */
export const passageField = (given: {
  readonly name: string;
  readonly label: Phrase;
  readonly read: Reading<PiecesRead>;
  readonly turned: Turned;
  readonly turn: (to: Turned) => void;
}): View =>
  state(given.read, ({ given: { items, next }, each }) => {
    const { name, label, turned, turn } = given;
    const noted = items.flatMap((piece, at) => {
      const beside = besidePassage(piece, each[at]);
      return beside === null ? [] : [sentences(placeOf(piece.place), beside)];
    });
    return items.length === 0 && turned.length === 0
      ? layout("small", strong(said(label)), space, empty("screen.document.mark-first"))
      : together(
          field({
            name,
            label,
            takes: { one: items.map((piece, at) => ({ value: piece.address, words: quoted(piece, each[at]) })) },
            choices: "menu",
          }),
          noted.length === 0 ? null : layout("small", list(noted)),
          turning(name, turned, next, turn),
        );
  });
/** The passage chosen in such a field, where it stands on the page of them that is shown. */
export const passageIn = (read: Reading<PiecesRead>, address: string | null): Marked | undefined =>
  read.is === "read" ? read.value.given.items.find((piece) => piece.address === address) : undefined;

/** The languages a passage can be asked for in, each by its own name; any other is written as its tag. */
const LANGUAGES = [
  ["en", "English"],
  ["es", "Español"],
  ["zh-Hans", "简体中文"],
  ["zh-Hant", "繁體中文"],
  ["vi", "Tiếng Việt"],
  ["tl", "Tagalog"],
  ["ko", "한국어"],
  ["ar", "العربية"],
  ["fr", "Français"],
  ["ht", "Kreyòl ayisyen"],
  ["pt", "Português"],
  ["ru", "Русский"],
] as const;

/** The passage in another language, made for the member who asks and kept nowhere. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function inAnotherLanguage(view: DocumentView, piece: PieceRead): View | null {
  const { memory, remember, offers } = view;
  const { document, address } = piece;
  if (!offers(OPS.translateContent)) return null;
  const { translated } = memory;
  // The passage was asked for again since, so its limit is the later of the two, and one page tells one limit.
  const limited = limitSaid(piece.useLimit);
  return fold(
    `translate-${address}`,
    "screen.document.translate",
    together(
      form(
        field({
          name: "translate-to",
          label: "screen.document.translate-to",
          takes: { one: LANGUAGES.map(([value, name]) => ({ value, words: called(name) })) },
          choices: "menu",
        }),
        act(OPS.translateContent, {
          key: address,
          args: ({ chosen }) => {
            const to = chosen("translate-to");
            return to === null
              ? { missing: "screen.document.translate-to-needed" }
              : { document, address, to, project: null, account: null };
          },
          then: ({ written: answer }) => remember({ translated: answer }),
        }),
      ),
      translated === null || piece.text.words === null || translated.of !== piece.text.digest
        ? null
        : madeBy(
            { by: "machine", facts: said("screen.document.translated-says") },
            paragraph(written(translated.text)),
            limited === null ? null : layout("small", limited),
          ),
    ),
  );
}

/** What of a passage is opened: its words as they stood when it was marked, who vouched that they match the page, and the
 *  acts on it. */
export function pieceOpened(view: DocumentView): View {
  return state(view.readings.piece, (piece) => {
    const { attestations } = piece;
    const standing = attestations.filter(({ covers, withdrawn, stale }) => covers && withdrawn === null && !stale);
    return layout(
      "stack",
      wordsShown(piece),
      standing.length === 0
        ? null
        : list(
            standing.map(({ by, at, compared }) =>
              sentences(
                said({ key: "screen.document.vouched-text", values: { member: by } }),
                moment(at),
                written(compared),
              ),
            ),
          ),
      checking(view, piece),
      inAnotherLanguage(view, piece),
    );
  });
}

/** Vouching that a passage matches the page, for a member who can: whoever typed it can't, nor whoever has already, nor
 *  anybody where the page was read otherwise since, or where not all of it is shown here. */
// canon:315838 — Type a transcription of a part, and have a second member attest it
function checking({ me, readings: { typings } }: DocumentView, piece: PieceRead): View | null {
  const { document, address, text, attestations, machineRead, typed, current } = piece;
  // Only what a machine read or a member typed is anybody's reading of the page.
  if (text.words === null || !(machineRead || typed) || me === null) return null;
  const typing = typings.is === "read" ? typings.value.items.find(({ content }) => content.address === address) : null;
  if (typing?.by === me.member) return layout("small", said("screen.document.compared-says"));
  if (!current) return layout("small", said("screen.document.checked-not-now"));
  if (!text.whole) return layout("small", said("screen.document.checked-in-parts"));
  const already = attestations.some(
    ({ by, covers, withdrawn, stale }) => by === me.member && covers && withdrawn === null && !stale,
  );
  return already ? null : attesting(document, address, text.digest);
}

/** Vouching that a text matches the page: what the member compared is the reason. */
// canon:315838 — Type a transcription of a part, and have a second member attest it
const attesting = (document: string, address: string, shown: string): View =>
  form(
    field({
      name: `compared-${address}`,
      label: "screen.document.compared",
      help: "screen.document.compared-help",
      takes: "lines",
      ownWords: true,
    }),
    layout("small", said("screen.document.compared-says")),
    act(OPS.attestText, {
      key: address,
      reason: "own",
      args: ({ typed }) => {
        const compared = typed(`compared-${address}`).trim();
        return compared === ""
          ? { missing: "screen.document.compared-needed" }
          : { document, address, shown, compared };
      },
    }),
  );

// ---- two passages that contradict each other ----

/** Saying that a passage here and one of another document can't both be true. */
// canon:a91wgz — Document
export function contradicts(view: DocumentView): View | null {
  const { address, memory, readings, remember, offers, go } = view;
  const document = address.subject;
  if (document === null || !offers(OPS.flagCandidate)) return null;
  const opened = memory.open?.is === "contradicts";
  const other = chosenFor(memory, "contradicts");
  // The other document's passage is chosen anew for each document: the same address may stand in two of the same bytes.
  const there = `contradicts-there-${other?.id}`;
  const offered = (name: string, label: Phrase, read: Reading<PiecesRead>, list: ListName): View =>
    passageField({ name, label, read, turned: turnedIn(memory, list), turn: turner(view, list) });
  return subsection(
    "screen.document.contradicts",
    layout("note", said("screen.document.contradicts-says")),
    layout(
      "acts",
      press({
        label: "screen.document.contradicts-begin",
        means: "screen.document.contradicts-says",
        on: opened,
        does: () => remember({ open: opened ? null : { is: "contradicts" } }),
      }),
    ),
    !opened
      ? null
      : layout(
          "box",
          offered("contradicts-here", "screen.document.contradicts-here", readings.mine, "mine"),
          finder(view, {
            name: "contradicts",
            label: "screen.document.contradicts-other",
            found: readings.found,
            offers: asDocuments,
          }),
          other === null
            ? null
            : offered(there, "screen.document.contradicts-there", readings.theirs, `theirs-${other.id}`),
          form(
            field({
              name: "contradicts-why",
              label: "screen.document.contradicts-why",
              help: "screen.document.contradicts-why-help",
              takes: "lines",
              ownWords: true,
            }),
            act(OPS.flagCandidate, {
              label: "screen.document.contradicts-act",
              reason: "own",
              args: ({ chosen, typed }) => {
                const here = passageIn(readings.mine, chosen("contradicts-here"));
                const theirs = passageIn(readings.theirs, chosen(there));
                const reason = typed("contradicts-why").trim();
                if (here === undefined || theirs === undefined || other === null)
                  return { missing: "screen.document.contradicts-both-needed" };
                return reason === ""
                  ? { missing: "screen.document.contradicts-why-needed" }
                  : {
                      a: { passage: { document, address: here.address } },
                      b: { passage: { document: other.id, address: theirs.address } },
                      reason,
                    };
              },
              then: ({ written: made }) => go(screenAddress(AT.contradiction, { subject: made.candidate })),
            }),
          ),
        ),
  );
}

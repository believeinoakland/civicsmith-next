// What a member does with a passage they chose on the page: cites it in a question, marks it to be cited, or keeps it for
// a copy with parts covered. And with one that is marked: vouches that its text matches the page, reads it in another
// language, or says that it contradicts a passage of another document.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  empty,
  field,
  fold,
  form,
  layout,
  list,
  madeBy,
  moment,
  type Phrase,
  paragraph,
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
import { AT, line, placeOf, sentences, space } from "./parts.ts";
import { asDocuments, chosenFor, finder } from "./picking.ts";
import type { DocumentView, PieceRead, PiecesRead } from "./seen.ts";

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
 *  them. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function onPassage(view: DocumentView): View {
  const { address, memory, readings, remember } = view;
  const { passage } = memory;
  const document = address.subject;
  if (passage === null || document === null) return together();
  const { key, place } = passage;
  return form(
    state(readings.questions, ({ items, next }) =>
      items.length === 0
        ? layout("small", said("screen.document.no-open-questions"))
        : together(
            field({
              name: "cite-in",
              label: "screen.document.cite-in",
              help: next === null ? "screen.document.cite-in-help" : "screen.document.cite-in-latest",
              takes: { one: items.map(({ question, words }) => ({ value: question, words: called(words) })) },
              choices: "menu",
            }),
            field({
              name: "cite-role",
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
              name: "cite-note",
              label: "screen.document.cite-note",
              help: "screen.document.optional",
              takes: "line",
              ownWords: true,
            }),
            limitedKnowingly(view, "cite-limited"),
          ),
    ),
    layout(
      "acts",
      act(OPS.citeLeg, {
        key,
        label: "screen.document.cite-this",
        tone: "primary",
        args: ({ chosen, typed, ticked }) => {
          const [question, role] = [chosen("cite-in"), chosen("cite-role")];
          if (question === null) return { missing: "screen.document.cite-in-needed" };
          if (role === null) return { missing: "screen.document.cite-role-needed" };
          return {
            question,
            rests: { document, place },
            role: role === "supports" ? ("supports" as const) : ("cuts_against" as const),
            stated: { capture: null, connection: null },
            hunch: false,
            note: typed("cite-note").trim() || null,
            drafted: null,
            limited: ticked("cite-limited").includes("yes"),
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
          ),
    ),
  );
}

/** What of a passage is opened: its words as they stood when it was marked, who vouched that they match the page, and the
 *  acts on it. */
export function pieceOpened(view: DocumentView): View {
  return state(view.readings.piece, (piece) => {
    const { document, address, text, attestations, machineRead, typed } = piece;
    const standing = attestations.filter(({ covers, withdrawn, stale }) => covers && withdrawn === null && !stale);
    return layout(
      "stack",
      text.words === null
        ? undetermined(said(codeWord("content", text.why)))
        : together(
            layout("passage", written(text.words)),
            text.whole ? null : layout("small", said("screen.document.piece-in-part")),
          ),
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
      // Only what a machine read or a member typed is anybody's reading of the page.
      text.words === null || !(machineRead || typed) ? null : attesting(document, address, text.digest),
      inAnotherLanguage(view, piece),
    );
  });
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

const offeredPieces = (name: string, label: Phrase, read: Reading<PiecesRead>): View =>
  state(read, ({ each }) => {
    const pieces = each.flatMap((one) => (one.is === "read" && one.value.text.words !== null ? [one.value] : []));
    return pieces.length === 0
      ? layout("small", strong(said(label)), space, empty("screen.document.mark-first"))
      : field({
          name,
          label,
          takes: {
            one: pieces.map(({ address, place, text }) => ({
              value: address,
              words: line(placeOf(place), called(quoteOf(text.words ?? ""))),
            })),
          },
          choices: "menu",
        });
  });

/** Saying that a passage here and one of another document can't both be true. */
// canon:a91wgz — Document
export function contradicts(view: DocumentView): View | null {
  const { address, memory, readings, remember, offers, go } = view;
  const document = address.subject;
  if (document === null || !offers(OPS.flagCandidate)) return null;
  const opened = memory.open?.is === "contradicts";
  const other = chosenFor(memory, "contradicts");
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
          offeredPieces("contradicts-here", "screen.document.contradicts-here", readings.mine),
          finder(view, {
            name: "contradicts",
            label: "screen.document.contradicts-other",
            found: readings.found,
            offers: asDocuments,
          }),
          other === null
            ? null
            : offeredPieces("contradicts-there", "screen.document.contradicts-there", readings.theirs),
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
                const [here, there] = [chosen("contradicts-here"), chosen("contradicts-there")];
                const reason = typed("contradicts-why").trim();
                if (here === null || there === null || other === null)
                  return { missing: "screen.document.contradicts-both-needed" };
                return reason === ""
                  ? { missing: "screen.document.contradicts-why-needed" }
                  : {
                      a: { passage: { document, address: here } },
                      b: { passage: { document: other.id, address: there } },
                      reason,
                    };
              },
              then: ({ written: made }) => go(screenAddress(AT.contradiction, { subject: made.candidate })),
            }),
          ),
        ),
  );
}

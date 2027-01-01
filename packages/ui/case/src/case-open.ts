// What a case is to say of words that a rule leaves open, written in its draft beside the rule.

import { codeWord } from "@civicsmith/edge-words";
import { termStands } from "@civicsmith/found-rule-questions";
import type { DraftRule } from "@civicsmith/slice-case-drafts";
import {
  called,
  day,
  field,
  fold,
  form,
  layout,
  type Phrase,
  paragraph,
  row,
  said,
  strong,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { citesField, citesLine } from "./case-citing.ts";
import { type CaseView, type Draft, evidenceOf, mayWrite } from "./case-seen.ts";
import { openSeems } from "./case-statements.ts";
import { type Changed, changedIn, opening, overtaken, saving } from "./case-writing.ts";
import { piecesOf, TELLING } from "./open-said.ts";
import { formOf, line, missing, note, orNull, small } from "./parts.ts";
import { isRule, type RuleOf, rulesBack } from "./rules-seen.ts";
import { statedOf } from "./rules-stated.ts";

type Held = NonNullable<DraftRule["open"]>;
type Statement = Held["says"][number];
/** What is opened by itself: the words with the day, or one statement, `null` for a new one. */
type Piece = { readonly key: string; readonly of: "words" | { readonly says: Statement | null } };
const NOTHING: Held = { words: [], says: [], unsettledOn: null };
const [WORDS_MAX, SAYS_MAX] = [12_000, 2000];
const SHOWING = ["finding", "leg", "material", "calculation", "timeline"] as const;

/** The pieces that may be opened of one rule, by keys that hold whatever else is changed in the part since. */
const piecesIn = (key: string, says: readonly Statement[]): readonly Piece[] => [
  { key: `${key} words`, of: "words" },
  ...says.map((one): Piece => ({ key: `${key} ${one.is} ${one.says}`, of: { says: one } })),
  { key: `${key} new`, of: { says: null } },
];
/** The statements as they are given back, each hidden cite named by where it stood. */
export const statementsBack = (says: readonly Statement[]): unknown[] =>
  says.map(({ is, says: words, cites }, at) => ({
    ...{ is, says: words },
    cites: cites.map((cite, place) => ("unseen" in cite ? { keep: { in: at, cite: place } } : cite)),
  }));

/** The part as it is given back with this said of one rule's words; every other rule keeps what was said of it. */
// canon:343836 — A write over a stale base is never silently applied
export const withOpen = (draft: Draft, rule: RuleOf, open: unknown): unknown[] =>
  rulesBack(draft).map((one) => ("determination" in one && isRule(one, rule) ? { ...one, open } : one));

/** What a copy has in place of a rule's words read in a document that nobody looked through (`slice/case-checks`, where a
 *  copy's rules are cut), or of a name in them: then it can't be told from the copy whether a piece stands in them. */
const IS_CUT = /^\[not shown: |▮/;
/** The words of a rule as the draft's copy gives them whole, by which a piece is held as the checks hold it; `null` where
 *  it doesn't. */
function wordsOfRule(view: CaseView, rule: RuleOf): string | null {
  const facts = evidenceOf(view);
  const words = facts === null ? null : (statedOf(facts, rule)?.rule.words ?? null);
  return words === null || IS_CUT.test(words) ? null : words;
}
/** The first piece that doesn't stand in the rule's words, said as it is; `null` for none, or where that can't be told. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
export function notInRule(pieces: readonly string[], rule: string | null): Phrase | null {
  const words = rule === null ? undefined : pieces.find((one) => !termStands(rule, one));
  return words === undefined ? null : { key: "screen.case.open-not-in-rule", values: { words } };
}

function wordsForm(view: CaseView, draft: Draft, rule: RuleOf, held: Held, writes: Changed<Piece>): View {
  const of = formOf(view, writes.form);
  return form(
    overtaken(view, draft.parts.rules, writes.at),
    field({
      name: `${of}-words`,
      label: codeWord("case-drafts", "open_words"),
      help: "screen.case.open-words-help",
      takes: "lines",
      most: WORDS_MAX,
      starts: held.words.join("\n"),
    }),
    field({
      name: `${of}-day`,
      label: codeWord("case-drafts", "unsettled_on"),
      help: "screen.case.open-day-help",
      takes: "day",
      ...(held.unsettledOn !== null && { starts: held.unsettledOn }),
    }),
    layout(
      "acts",
      saving(view, {
        ...{ part: "rules", over: writes.over, key: of, form: writes.form, label: "screen.case.save" },
        words: ({ typed }) => {
          const words = typed(`${of}-words`)
            .split("\n")
            .flatMap((one) => orNull(one) ?? []);
          const wrong =
            words.length === 0 ? "screen.case.open-words-needed" : notInRule(words, wordsOfRule(view, rule));
          return wrong !== null
            ? missing(wrong)
            : withOpen(draft, rule, {
                words,
                says: statementsBack(held.says),
                unsettledOn: orNull(typed(`${of}-day`)),
              });
        },
      }),
    ),
  );
}

function statementForm(view: CaseView, draft: Draft, rule: RuleOf, held: Held, writes: Changed<Piece>): View {
  const of = formOf(view, writes.form);
  const was = writes.was.of === "words" ? null : writes.was.of.says;
  const at = was === null ? -1 : held.says.findIndex((one) => one.is === was.is && one.says === was.says);
  const now = held.says[at];
  const cites = citesField(view, draft, of, was?.cites ?? [], now !== undefined, SHOWING);
  return form(
    overtaken(view, draft.parts.rules, writes.at),
    field({
      name: `${of}-is`,
      label: "screen.case.open-is",
      takes: { one: TELLING.map((is) => ({ value: is, words: said(codeWord("case-document", is)) })) },
      choices: "plain",
      ...(was !== null && { held: [was.is] }),
    }),
    field({
      name: `${of}-says`,
      label: "screen.case.open-says",
      help: "screen.case.open-says-help",
      takes: "lines",
      most: SAYS_MAX,
      ...(was !== null && { starts: was.says }),
    }),
    note("screen.case.open-shown"),
    cites.shown,
    layout(
      "acts",
      saving(view, {
        ...{ part: "rules", over: writes.over, key: of, form: writes.form },
        label: was === null ? "screen.case.open-add" : "screen.case.save",
        words: (given) => {
          const is = TELLING.find((one) => one === given.chosen(`${of}-is`));
          const says = orNull(given.typed(`${of}-says`));
          if (is === undefined) return missing("screen.case.open-is-needed");
          if (says === null) return missing("screen.case.open-says-needed");
          const made = { is, says, cites: cites.chosen(given, now === undefined ? null : { at, cites: now.cites }) };
          if (made.cites.length === 0) return missing("screen.case.open-shown-needed");
          const back = statementsBack(held.says);
          return withOpen(draft, rule, {
            words: held.words,
            says: now === undefined ? [...back, made] : back.map((one, place) => (place === at ? made : one)),
            unsettledOn: held.unsettledOn,
          });
        },
      }),
    ),
  );
}

/** What the draft says of one rule's open words, for whoever may write it: the words with the day, each statement with
 *  what shows it, and changing any of them, one at a time. `null` for anybody else, who reads what the case says. */
// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
export function openWords(view: CaseView, draft: Draft, rule: RuleOf): View | null {
  const part = draft.parts.rules;
  const entry = (part.words ?? []).find(
    (one) =>
      !("unseen" in one.rule) &&
      isRule(rule, {
        ...{ determination: String(one.rule.determination), norm: String(one.rule.norm) },
        portion: one.rule.portion,
      }),
  );
  if (entry === undefined || !mayWrite(view, draft)) return null;
  const { open } = entry;
  const held = open ?? NOTHING;
  const all = piecesIn(String(entry.key), held.says);
  const mine = changedIn(view, "rules", part, all, ({ key }) => key);
  // What was opened may be gone since: its key still says of which rule it was.
  const isMine = view.memory.writing?.key?.startsWith(`${entry.key} `) === true;
  const writes = isMine ? mine : null;
  const ofWords = writes !== null && writes.was.of === "words";
  const toOpen = (piece: Piece, label: "screen.case.change" | "screen.case.open-new" | "screen.case.open-say") =>
    opening(
      view,
      { part: "rules", stamp: part.stamp, key: piece.key, was: piece },
      label,
      label === "screen.case.change" ? "screen.case.change-means" : `${label}-means`,
    );
  const out = (key: string, words: () => unknown) =>
    saving(view, {
      ...{ part: "rules", over: part.stamp, key: `open-out-${key}`, tone: "quiet" },
      ...{ label: "screen.case.take-out", words },
    });
  const [ofPieces] = all;
  const last = all.at(-1);
  if (ofPieces === undefined || last === undefined) return null;
  const ruled = wordsOfRule(view, rule);
  const wrong = notInRule(held.words, ruled);
  const isWriting = (piece: Piece): boolean => writes !== null && writes.at !== null && all[writes.at] === piece;
  return fold(
    `open-${entry.key}`,
    open === undefined ? "screen.case.open-none" : codeWord("case-drafts", "open_words"),
    layout(
      "stack",
      small(said("screen.case.open-help")),
      open === undefined ? null : paragraph(strong(written(piecesOf(open.words)))),
      wrong === null ? null : layout("note", said(wrong)),
      ruled === null && (open !== undefined || ofWords) ? small(said("screen.case.open-not-told")) : null,
      held.unsettledOn === null
        ? null
        : small(said(codeWord("case-drafts", "unsettled_on")), called(": "), day(held.unsettledOn)),
      layout(
        "acts",
        toOpen(ofPieces, open === undefined ? "screen.case.open-say" : "screen.case.change"),
        open === undefined ? null : out(ofPieces.key, () => withOpen(draft, rule, null)),
      ),
      ofWords && writes !== null ? wordsForm(view, draft, rule, held, writes) : null,
      held.says.length === 0
        ? null
        : layout(
            "sheet",
            ...held.says.flatMap((one, at) => {
              const piece = all[at + 1];
              return piece === undefined
                ? []
                : [
                    row({
                      key: piece.key,
                      words: strong(said(codeWord("case-document", one.is))),
                      beneath: layout(
                        "stack",
                        line(written(one.says), citesLine(view, draft, one.cites, null, "screen.case.open-shown-by")),
                        openSeems(view, one.says),
                      ),
                      // Beneath the words, since a row within a row has no room for them at its side on a phone.
                      says: layout(
                        "stack",
                        layout(
                          "acts",
                          toOpen(piece, "screen.case.change"),
                          out(piece.key, () => {
                            const says = statementsBack(held.says).filter((_, place) => place !== at);
                            return withOpen(draft, rule, { ...held, says });
                          }),
                        ),
                        writes !== null && isWriting(piece) ? statementForm(view, draft, rule, held, writes) : null,
                      ),
                    }),
                  ];
            }),
          ),
      open === undefined ? null : layout("acts", toOpen(last, "screen.case.open-new")),
      open !== undefined && writes !== null && !ofWords && (writes.at === null || isWriting(last))
        ? statementForm(view, draft, rule, held, writes)
        : null,
    ),
  );
}

// What an office said of one act of its own, part by part: what documents state of it, which of them somebody read and
// found to state none, or that nobody has looked yet. It is of any act, a use of a power or one time a duty fell due.

import { codeWord } from "@civicsmith/edge-words";
import type { ActPart, ActRead, NoneStated, PartRead, Statement } from "@civicsmith/substrate-office-acts";
import {
  act,
  called,
  facts,
  fold,
  layout,
  type Phrase,
  row,
  said,
  strong,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { dateShown, documentNamed, inLine, type Names, note, passageNamed } from "./parts.ts";
import { recordedBy } from "./standard-page.ts";

/** The parts that one act can have, in the order they are told in. */
export const partsOf = ({ decision, terms }: Pick<ActRead, "decision" | "terms">): readonly ActPart[] => [
  ...(decision === null ? [] : (["decision"] as const)),
  "reason",
  ...(terms === null ? [] : (["scope", "conditions", "expiry"] as const)),
];
/** The documents whose names are asked for. */
export const documentsIn = (acts: readonly (ActRead | { readonly unread: true } | null)[]): readonly string[] =>
  acts.flatMap((one) =>
    one === null || "unread" in one
      ? []
      : [
          ...[one.reason, one.decision, ...Object.values(one.terms ?? {})].flatMap((part: PartRead | null) =>
            part === null || part.is === "not_looked_for"
              ? []
              : part.is === "stated"
                ? part.statements.map(documentOf)
                : part.read.map(({ document }) => document),
          ),
          ...one.withdrawn.map(({ statement }) => documentOf(statement)),
        ],
  );
const isStatement = (one: Statement | NoneStated): one is Statement => "said" in one;
const documentOf = (one: Statement | NoneStated): string =>
  isStatement(one) && one.cites !== null ? one.cites.document : (one as { readonly document: string }).document;

/** What a statement says beside its words: which decision it is, or the day a waiver ends. */
const saidIn = (one: Statement): ViewPart =>
  one.part === "decision"
    ? strong(said(codeWord("office-acts", one.decided)))
    : one.part === "expiry"
      ? one.on === null
        ? said("screen.power.no-day")
        : strong(dateShown(one.on.precision === "edtf" ? one.on.value : one.on.value.slice(0, 10)))
      : null;

/** A source's own words with where they stand and whose document that is; and whether its text holds them. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
const quoted = (names: Names, one: Statement): View =>
  together(
    saidIn(one),
    one.words === null ? note("screen.power.words-kept") : layout("passage", written(one.words)),
    layout(
      "note",
      inLine(
        said(codeWord("office-acts", one.said)),
        one.cites === null
          ? documentNamed(names, one.document)
          : passageNamed(names, { ...one.cites, ...(one.unchecked !== undefined && { unchecked: one.unchecked }) }),
        one.words === null || one.inText === true
          ? null
          : one.inText === false
            ? said("screen.power.words-not-found")
            : undetermined(said("screen.power.words-untold")),
        one.membersOnly === true && one.words !== null ? said("screen.power.members-only") : null,
      ),
    ),
    layout("note", recordedBy(one.by, one.at)),
  );
/** That a member read a document and found it to state none. */
const foundNone = (names: Names, one: NoneStated): View =>
  inLine(documentNamed(names, one.document), said({ key: "screen.power.read-by", values: { member: one.by } }));

/** Takes a statement back, whoever made it. */
const takeBack = ({ id }: Statement | NoneStated): View =>
  layout(
    "acts",
    act(OPS.withdrawStatement, {
      key: id,
      label: "screen.standard.withdraw",
      tone: "quiet",
      args: ({ reason }) => ({ statement: id, reason }),
    }),
  );

/** How one part stands. That none is stated is of the documents named and no others, and that nobody looked is neither. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:0qkhff — That an office stated no reason is a member's word on a document they read
function partSaid(names: Names, part: PartRead): View {
  if (part.is === "not_looked_for") return undetermined(said(codeWord("office-acts", part.is)));
  if (part.is === "none_stated")
    return together(
      said(codeWord("office-acts", part.is)),
      ...part.read.map((one) => together(layout("note", foundNone(names, one)), takeBack(one))),
    );
  return together(...part.statements.map((one) => together(quoted(names, one), takeBack(one))));
}

/** What is said of an act, each part by its name, and folded beneath what was taken back. A `duty` has a reason alone. */
// canon:xp48ts — What an office decided in a case is never told as whether a rule was followed
export function actSaid(names: Names, key: string, one: ActRead): View {
  const { decision, terms, withdrawn } = one;
  const of = (part: ActPart): PartRead | null =>
    part === "reason" ? one.reason : part === "decision" ? decision : (terms?.[part] ?? null);
  return together(
    facts(
      partsOf(one).flatMap((part): readonly (readonly [Phrase, ViewPart])[] => {
        const read = of(part);
        if (read === null) return [];
        const differs = part === "decision" && decision?.decided === "differ";
        return [
          [
            codeWord("office-acts", part),
            together(differs ? undetermined(said(codeWord("office-acts", "differ"))) : null, partSaid(names, read)),
          ],
        ];
      }),
    ),
    withdrawn.length === 0
      ? null
      : fold(
          `withdrawn ${key}`,
          "screen.power.taken-back",
          layout(
            "sheet",
            ...withdrawn.map(({ statement, withdrawn: back }) =>
              row({
                key: statement.id,
                mark: withIcon("document"),
                words: inLine(
                  said(codeWord("office-acts", statement.part)),
                  isStatement(statement) ? null : said(codeWord("office-acts", "none_stated")),
                ),
                beneath: together(
                  said({ key: "screen.power.taken-back-by", values: { member: back.by } }),
                  called(": "),
                  written(back.reason),
                ),
                says: isStatement(statement) ? quoted(names, statement) : foundNone(names, statement),
              }),
            ),
          ),
        ),
  );
}
/** The decision in a word, for the end of an act's row; nothing where none can be told. */
export const decisionSaid = ({ decision }: ActRead): View | null =>
  decision === null || decision.decided === null || decision.decided === "differ"
    ? null
    : said(codeWord("office-acts", decision.decided));

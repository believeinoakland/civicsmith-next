// What whoever approves a letter is asked besides its sentences: whether each address, phone number and e-mail address in
// it stays, and that an exhibit which reads as a list of people is none. And what they answered of both, as their
// approval has it, with what the file calls "a document" in place of its name.
import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  field,
  type Given,
  layout,
  list,
  type Missing,
  row,
  said,
  strong,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import type { Taken } from "./ops.ts";
import { note, small, space, worded, wordsOf } from "./parts.ts";
import { documentHere } from "./text-parts.ts";
import { type Approval, type Asking, fieldKey, type Text, type TextView } from "./text-seen.ts";

type Detail = Asking["details"][number];
type List = Asking["lists"][number];
type Approving = Taken<"approveText">;

/** The name of a field about one thing in one version, so that nothing said of one stands at another once they change. */
const fieldOf = (of: "detail" | "nobody" | "nobody-why", text: Text, told: readonly (string | null)[]): string =>
  `${of}-${fieldKey(text)}-${encodeURIComponent(JSON.stringify(told))}`;
const inQuotes = (words: string): View => together(called("“"), written(words), called("”"));

// ---- addresses, phone numbers and e-mail addresses ----

const detailField = (text: Text, { words, document }: Detail): string =>
  fieldOf("detail", text, [words, document === null ? null : String(document)]);
const STAYS = "stays";
const OUT = "out";

/** Each detail found that the file would tell, and whether it stays, which nobody chose beforehand. One in the words, or in
 *  a stake printed with them, is taken out only by changing those; one in a document's name, here. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function detailsAsked(view: TextView, text: Text, details: readonly Detail[]): View | null {
  const leave = { value: STAYS, words: said("screen.send.detail-leave") };
  const inWords = details.filter(({ document }) => document === null);
  const inNames = details.filter(({ document }) => document !== null);
  return details.length === 0
    ? null
    : layout(
        "stack",
        strong(said("screen.send.details")),
        small(said("screen.send.details-say")),
        inWords.length === 0
          ? null
          : together(
              small(said("screen.send.details-in-words")),
              layout(
                "sheet",
                ...inWords.map((one, nth) =>
                  row({
                    key: `detail-${nth}`,
                    words: inQuotes(one.words),
                    beneath: small(said(codeWord("filings", one.is))),
                    says: field({
                      name: detailField(text, one),
                      label: "screen.send.detail-stays",
                      takes: { any: [leave] },
                      choices: "plain",
                    }),
                  }),
                ),
              ),
            ),
        inNames.length === 0
          ? null
          : together(
              small(said("screen.send.details-in-names")),
              layout(
                "sheet",
                ...inNames.map((one, nth) =>
                  row({
                    key: `detail-of-${nth}`,
                    words: documentHere(view, String(one.document)),
                    beneath: together(
                      small(said("screen.send.detail-called"), space, inQuotes(one.words)),
                      small(said(codeWord("filings", one.is))),
                    ),
                    says: field({
                      name: detailField(text, one),
                      label: "screen.send.detail-stays",
                      takes: { one: [leave, { value: OUT, words: said("screen.send.detail-take-out") }] },
                      choices: "plain",
                    }),
                  }),
                ),
              ),
            ),
      );
}
/** What was said of each, as `approve_text` takes it, or what is still missing. */
export function detailsGiven(
  text: Text,
  details: readonly Detail[],
  { ticked, chosen }: Given,
): Missing | Pick<Approving, "details"> {
  const says = (one: Detail): string | null =>
    one.document === null ? (ticked(detailField(text, one))[0] ?? null) : chosen(detailField(text, one));
  if (details.some((one) => one.document === null && says(one) === null))
    return { missing: "screen.send.details-in-words-needed" };
  if (details.some((one) => says(one) === null)) return { missing: "screen.send.details-in-names-needed" };
  return {
    details: details.map((one) => ({
      words: one.words,
      document: one.document === null ? null : String(one.document),
      stays: says(one) === STAYS,
    })),
  };
}

// ---- exhibits that read as lists of people ----

/** One of which its approver may say that it is no list of people, in the words that the program has for it. */
type Sayable = List & { readonly maySay: NonNullable<List["maySay"]> };
const sayable = (lists: readonly List[]): readonly Sayable[] =>
  lists.filter((one): one is Sayable => one.maySay !== null);
/** Named by what may be said too, so that no word stands under another once the document reads otherwise. */
const noneField = (of: "nobody" | "nobody-why", text: Text, { document, maySay }: Sayable): string =>
  fieldOf(of, text, [String(document), maySay]);
/** What is said before each of the two, and what helps with why. */
const BEFORE_SAYING = {
  nobody: { look: "screen.send.lists-look", help: "screen.send.list-why-help" },
  figures: { look: "screen.send.lists-figures", help: "screen.send.list-why-help-figures" },
} as const;

/** What tells that an exhibit reads so: what a member said of a photo; and each heading, with the first few values read
 *  beneath it. */
const readsSo = ({ marked, columns }: List): View =>
  layout(
    "stack",
    marked ? small(said("screen.send.list-marked")) : null,
    ...columns.map(({ heading, first }) =>
      together(
        small(said("screen.send.list-heading"), space, inQuotes(heading)),
        first === null
          ? small(said("screen.send.list-unread"))
          : first.length === 0
            ? small(said("screen.send.list-empty"))
            : together(small(said("screen.send.list-first")), list(first.map((one) => written(one)))),
      ),
    ),
  );
/** The documents for which one can't be approved, each leading to its page, with what tells it of each that is such a
 *  list; and nothing to say of them. */
// canon:wg6dga — Outside the team, a person's race, ethnicity, sex, age or the like in a comparison is given only anonymized, as aggregated figures, or both, but for a person whom a case names with a reason
export const listsNamed = (view: TextView, documents: readonly unknown[], lists: readonly List[]): View | null =>
  documents.length === 0
    ? null
    : layout(
        "sheet",
        ...[...new Set(documents.map(String))].map((id) => {
          const one = lists.find(({ document }) => String(document) === id);
          return row({
            key: `list-${id}`,
            words: documentHere(view, id),
            beneath: one === undefined ? null : readsSo(one),
          });
        }),
      );
/** Each exhibit of which its approver may say that it is no list of people, and has to before they approve, with why: that
 *  it lists nobody, or that it holds figures, whichever the program offers of it, and never both. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function listsAsked(view: TextView, text: Text, lists: readonly List[]): View | null {
  const open = sayable(lists);
  const asked = (one: Sayable): View =>
    row({
      key: `list-${one.document}`,
      words: documentHere(view, String(one.document)),
      beneath: readsSo(one),
      says: together(
        field({
          name: noneField("nobody", text, one),
          label: "screen.send.list-says",
          takes: { any: [{ value: one.maySay, words: said(codeWord("filings", one.maySay)) }] },
          choices: "plain",
        }),
        field({
          name: noneField("nobody-why", text, one),
          label: "screen.send.list-why",
          help: BEFORE_SAYING[one.maySay].help,
          takes: "lines",
          most: 2_000,
          ownWords: true,
        }),
      ),
    });
  return open.length === 0
    ? null
    : layout(
        "stack",
        strong(said("screen.send.lists")),
        small(said("screen.send.lists-say")),
        ...(["nobody", "figures"] as const).map((says) => {
          const its = open.filter(({ maySay }) => maySay === says);
          return its.length === 0
            ? null
            : together(small(said(BEFORE_SAYING[says].look)), layout("sheet", ...its.map(asked)));
        }),
      );
}
/** What was said of each, as `approve_text` takes it, or that it is still missing. */
export function listsGiven(
  text: Text,
  lists: readonly List[],
  { ticked, typed }: Given,
): Missing | Pick<Approving, "listsNobody"> {
  const open = sayable(lists);
  const why = (one: Sayable): string => typed(noneField("nobody-why", text, one)).trim();
  return open.some((one) => !ticked(noneField("nobody", text, one)).includes(one.maySay) || why(one) === "")
    ? { missing: "screen.send.lists-needed" }
    : {
        listsNobody: open.map((one) => ({
          document: String(one.document),
          says: one.maySay,
          why: worded(why(one)),
        })),
      };
}

// ---- as it was approved ----

/** Which exhibits its approver said are no lists of people, in which of the two words, and why, for whoever reads this page;
 *  nothing of it is in the file. */
export const nobodyListed = (view: TextView, { by, listsNobody }: Approval): View | null =>
  listsNobody.length === 0
    ? null
    : layout(
        "stack",
        strong(said({ key: "screen.send.listed-nobody", values: { member: String(by) } })),
        layout(
          "sheet",
          ...listsNobody.map(({ document, says, why }) =>
            row({
              key: `nobody-${document}`,
              words: documentHere(view, String(document)),
              beneath: small(said(codeWord("filings", says))),
              says: small(said("screen.send.list-why-said"), space, wordsOf(why)),
            }),
          ),
        ),
      );
/** Which documents the file calls only "a document", by the names that the team knows. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
export const unnamedSaid = (view: TextView, { unnamed }: Approval): View | null =>
  unnamed.length === 0
    ? null
    : layout(
        "box",
        note(said("screen.letter.names-left-out")),
        list(unnamed.map((document) => documentHere(view, String(document)))),
      );

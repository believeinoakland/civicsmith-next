// The signed text of a case: its format on the first line, the page a person reads, and on the last line the same facts
// as canonical JSON. Reading takes the facts and writes the whole text again from them, so the page cannot say one
// thing and the facts another.
//
// A line of the page that the format wrote never begins with `|`: each further line of a text of the case's own does,
// so no text of a case can lay out a heading or an item of its own.

import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import { type Say, sayIn } from "@civicsmith/slice-case-words";
import type {
  CaseDocument,
  CaseFormatUnknown,
  CaseMalformed,
  CaseMethodUnknown,
  CasePageDiffers,
  CaseTooLarge,
} from "../contract.ts";
import type { Block, Item } from "./blocks.ts";
import { headOf, sectionsOf } from "./content.ts";
import { caseDocument } from "./document-shape.ts";
import { caseFormatOf, pastCaseLimits, versionNotHeld } from "./format.ts";
import { parseJson } from "./json.ts";
import { accept, refuse } from "./outcome.ts";
import { visibleLines } from "./visible.ts";

function* lines(indent: string, mark: string, text: string): Generator<string, void> {
  let start = `${indent}${mark}`;
  for (const line of visibleLines(text)) {
    yield `${start}${line}`;
    start = `${indent}| `;
  }
}

function* blockLines(block: Block, indent: string): Generator<string, void> {
  switch (block.is) {
    case "heading":
      yield* lines(indent, "### ", block.text);
      yield "";
      return;
    case "paragraph":
      yield* lines(indent, "", block.text);
      if (indent === "") yield "";
      return;
    case "quote":
      yield* lines(indent, "> ", block.text);
      return;
    case "list":
      for (const one of block.items) yield* itemLines(one, indent);
      if (indent === "") yield "";
  }
}

function* itemLines({ text, under }: Item, indent: string): Generator<string, void> {
  yield* lines(indent, "- ", text);
  for (const block of under) yield* blockLines(block, `${indent}  `);
}

/** The lines above the facts, one at a time. */
function* pageLines(document: CaseDocument, say: Say): Generator<string, void> {
  yield document.format;
  yield "";
  yield* lines("", "# ", document.title);
  yield "";
  for (const block of headOf(document, say)) yield* blockLines(block, "");
  // The method's words belong to its version, which the page names; how to check the case tells of the case file.
  for (const { heading, blocks } of sectionsOf(document, say, ["method", "how_to_check"])) {
    yield `## ${heading}`;
    yield "";
    for (const block of blocks) yield* blockLines(block, "");
  }
  yield say("made_with");
  yield "";
  yield `## ${say("label.facts")}`;
  yield "";
}

const factsLine = (document: CaseDocument): string => `${canonicalJson(document as unknown as JsonValue)}\n`;

// canon:4qwpn4 — Case document
export const writeCaseDocument = (document: CaseDocument): string =>
  `${[...pageLines(document, sayIn(document.format))].join("\n")}\n${factsLine(document)}`;

/** That more was said than the page read could hold. */
class PastPage extends Error {}

// A phrase may stand in a phrase in turn, and none in more than four, so no page takes the saying of more than four
// times its length; the fifth is for the odd word that is said and not used.
const SAID_FOR_EACH = 5;

/** Whether a page is the one that facts write. Facts from outside may repeat one long text in any number of places, so
 *  the page is never written out: each line is compared as it is made, and what is said to make them is bounded by the
 *  length of the page given. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
function isPageOf(document: CaseDocument, page: string): boolean {
  let left = SAID_FOR_EACH * page.length;
  const say = sayIn(document.format, (length) => {
    left -= length;
    if (left < 0) throw new PastPage();
  });
  let at = 0;
  try {
    for (const line of pageLines(document, say)) {
      if (!page.startsWith(line, at) || page[at + line.length] !== "\n") return false;
      at += line.length + 1;
    }
  } catch (error) {
    if (error instanceof PastPage) return false;
    throw error;
  }
  return at === page.length;
}

/** What a text's first line names as its format, or `null` where that line is no format's name. */
const namedFormat = (text: string): string | null => /^([a-z0-9.-]{1,64}\/[0-9]{1,9})(?:\n|$)/.exec(text)?.[1] ?? null;

// canon:pmnrez — An older case document is read in the form it was signed in
export function readCaseDocument(
  text: string,
): Outcome<
  CaseDocument,
  CaseFormatUnknown | CaseTooLarge | CaseMethodUnknown | CaseMalformed | CasePageDiffers,
  { readonly at: string | null; readonly version?: string }
> {
  const named = namedFormat(text);
  const format = caseFormatOf(named);
  if (format === null) return refuse("case_format_unknown", { at: named });
  // Canonical JSON holds no line break, so the facts are the last line, whatever the page above them says.
  const end = text.endsWith("\n") ? text.length - 1 : text.length;
  const above = text.lastIndexOf("\n", end - 1) + 1;
  const json = text.slice(above, end);
  const bound = pastCaseLimits(text, json);
  if (bound !== null) return refuse("case_too_large", { at: bound });
  const facts = parseJson(json);
  const later = versionNotHeld(facts);
  if (later !== null) return refuse("case_method_unknown", later);
  const at = facts === undefined ? "" : caseDocument(facts, "");
  if (at !== null) return refuse("case_malformed", { at: at === "" ? null : at });
  const document = facts as CaseDocument;
  return isPageOf(document, text.slice(0, above)) && factsLine(document) === text.slice(above)
    ? accept(document)
    : refuse("case_page_differs", { at: null });
}

// The signed text of a case: its format on the first line, the page a person reads, and on the last line the same facts
// as canonical JSON. Reading takes the facts and writes the whole text again from them, so the page cannot say one
// thing and the facts another.
//
// A line of the page that the format wrote never begins with `|`: each further line of a text of the case's own does,
// so no text of a case can lay out a heading or an item of its own.

import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type {
  CaseDocument,
  CaseFormatUnknown,
  CaseMalformed,
  CaseMethodUnknown,
  CasePageDiffers,
  CaseTooLarge,
} from "../contract.ts";
import { type Block, headOf, type Item, sectionsOf } from "./content.ts";
import { caseDocument } from "./document-shape.ts";
import { caseFormatOf, pastCaseLimits, versionNotHeld } from "./format.ts";
import { parseJson } from "./json.ts";
import { accept, refuse } from "./outcome.ts";
import { visibleLines } from "./visible.ts";
import { sayIn } from "./words.ts";

const lines = (indent: string, mark: string, text: string): readonly string[] =>
  visibleLines(text).map((line, place) => (place === 0 ? `${indent}${mark}${line}` : `${indent}| ${line}`));

function blockLines(block: Block, indent: string): readonly string[] {
  switch (block.is) {
    case "heading":
      return [...lines(indent, "### ", block.text), ""];
    case "paragraph":
      return [...lines(indent, "", block.text), ...(indent === "" ? [""] : [])];
    case "quote":
      return lines(indent, "> ", block.text);
    case "list":
      return [...block.items.flatMap((item) => itemLines(item, indent)), ...(indent === "" ? [""] : [])];
  }
}

const itemLines = ({ text, under }: Item, indent: string): readonly string[] => [
  ...lines(indent, "- ", text),
  ...under.flatMap((block) => blockLines(block, `${indent}  `)),
];

// canon:4qwpn4 — Case document
export function writeCaseDocument(document: CaseDocument): string {
  const say = sayIn(document.format);
  const page = [
    document.format,
    "",
    ...lines("", "# ", document.title),
    "",
    ...headOf(document).flatMap((block) => blockLines(block, "")),
    // The method's words belong to its version, which the page names; how to check the case tells of the case file.
    ...sectionsOf(document, ["method", "how_to_check"]).flatMap(({ heading, blocks }) => [
      `## ${heading}`,
      "",
      ...blocks.flatMap((block) => blockLines(block, "")),
    ]),
    say("made_with"),
    "",
    `## ${say("label.facts")}`,
    "",
  ];
  return `${page.join("\n")}\n${canonicalJson(document as unknown as JsonValue)}\n`;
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
  const json = text.slice(text.lastIndexOf("\n", end - 1) + 1, end);
  const bound = pastCaseLimits(text, json);
  if (bound !== null) return refuse("case_too_large", { at: bound });
  const facts = parseJson(json);
  const later = versionNotHeld(facts);
  if (later !== null) return refuse("case_method_unknown", later);
  const at = facts === undefined ? "" : caseDocument(facts, "");
  if (at !== null) return refuse("case_malformed", { at: at === "" ? null : at });
  const document = facts as CaseDocument;
  return writeCaseDocument(document) === text ? accept(document) : refuse("case_page_differs", { at: null });
}

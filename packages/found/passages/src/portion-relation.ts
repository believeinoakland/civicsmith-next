// How two portions of one instrument stand to each other, read from their paths alone: by how laws, standards and orders
// number their parts. What the numbering doesn't settle is said to be unsettled, and never guessed.
import type { PortionPath, PortionRelation } from "../contract.ts";

/** One step of a path: a number ("2.20.030"), a letter or numeral that heads a part ("II"), a mark beneath one ("(b)",
 *  ".1"), or words for a piece of it ("first sentence"). `unit` is the word before it, none for a plain section. */
type Step = { readonly unit: string; readonly is: "number" | "head" | "mark" | "words"; readonly text: string };

/** What says "section", which is the same as no word at all. "S." alone may be a letter of an outline. */
const SECTION = /^(?:§|[Ss]ections?(?![A-Za-z])|[Ss]ecs?\.|[Ss]ec(?![A-Za-z])|ss?\.)\s*/;
/** Before a mark, what says no more than the mark does: "subdivision (b)", "subd. (b)". */
const BEFORE_MARK = /^(?:sub)?(?:division|section|paragraph|clause|item|part|d\.|para\.)s?\s*(?=\()/i;
const UNIT =
  /^(title|chapter|article|art\.|part|division|subchapter|appendix|schedule|exhibit|table|figure|rule|task|item|paragraph|para\.|¶|clause)\s*(?=[\dA-Z])/i;
/** How high a unit stands. One names a part of another only below it: which of a chapter and a part holds the other
 *  differs from code to code. */
const RANKS: Readonly<Record<string, number>> = { title: 0, "": 2, rule: 2 };
const LOW = ["table", "figure", "task", "item", "paragraph", "clause"];
/** What is numbered apart from its like in a law, as its sections are: "Chapter 3.5" isn't in chapter 3. An item 5.1 or an
 *  exhibit 1A may be in the shorter one. */
const LIKE_SECTIONS = ["", "title", "chapter", "article", "part", "division", "subchapter", "rule"];
const rankOf = (unit: string): number => RANKS[unit] ?? (LOW.includes(unit) ? 3 : 1);

/** "832.5-832.8" isn't one: it names all from the first to the last. */
const NUMBER = /^\d+[A-Za-z]?(?:\.\d+[A-Za-z]?)*(?:-\d+[A-Za-z]?(?!\.\d))?(?![\p{L}\p{N}-])/u;
const HEAD = /^(?:[A-Z]|[IVXLC]{2,7})(?![\p{L}\p{N}-])/u;
const MARK = /^(?:\(\s*([A-Za-z]{1,5}|\d+(?:\.\d+)*)\s*\)|\.([A-Za-z]{1,5}|\d+)(?![\p{L}\p{N}-]))/u;
const WORDS =
  /^,\s*(?:the )?((?:first|second|third|fourth|fifth|last|final|opening|introductory) (?:sentence|paragraph|clause|phrase|proviso|words?))$/i;

/** The steps of a path, or `null` where it can't be read so: a list, a range of marks, or words of another kind. */
function stepsOf(path: string): readonly Step[] | null {
  let left = path.replace(/\s+/g, " ").trim().replace(/\.$/, "");
  const steps: Step[] = [];
  const take = (all: string): void => {
    left = left.slice(all.length).trimStart();
  };
  while (left !== "") {
    const last = steps.at(-1);
    const words = last === undefined ? null : WORDS.exec(left)?.[1];
    if (words != null) return [...steps, { unit: "", is: "words", text: words.toLowerCase() }];
    const isAfterComma = last !== undefined && left.startsWith(",");
    if (isAfterComma) take(",");
    const before = BEFORE_MARK.exec(left);
    if (before !== null) take(before[0]);
    // "5(a), (b)" names two, one beside the other, and so does "5(a)(b)".
    if (isAfterComma && before === null && left.startsWith("(")) return null;
    const mark = MARK.exec(left);
    if (mark !== null && (left.startsWith("(") || last !== undefined)) {
      const text = mark[1] ?? mark[2] ?? "";
      if (last?.is === "mark" && stylesOf(last.text).join() === stylesOf(text).join()) return null;
      steps.push({ unit: "", is: "mark", text });
      take(mark[0]);
      continue;
    }
    const named = SECTION.exec(left) ?? UNIT.exec(left);
    if (named === null && last !== undefined) {
      // "2.20.030 A". Anything else with no word before it is a list, or something else; "5 A" may be another section.
      const letter = last.is === "number" && last.text.includes(".") && !isAfterComma ? HEAD.exec(left) : null;
      if (letter === null) return null;
      steps.push({ unit: "", is: "mark", text: letter[0] });
      take(letter[0]);
      continue;
    }
    const unit = (named?.[1] ?? "")
      .toLowerCase()
      .replace("art.", "article")
      .replace(/^(?:para\.|¶)$/, "paragraph");
    const above = steps.findLast(({ is }) => is === "number" || is === "head");
    // "§ 5, § 6" is a list, and "Section 5, Article IV" names the larger part last.
    if (last !== undefined && (above === undefined || rankOf(unit) <= rankOf(above.unit))) return null;
    if (named !== null) take(named[0]);
    const [number, head] = [NUMBER.exec(left), HEAD.exec(left)];
    const found = number ?? head;
    if (found === null) return null;
    steps.push({ unit, is: number === null ? "head" : "number", text: found[0] });
    take(found[0]);
  }
  return steps.length === 0 ? null : steps;
}

const isNumeral = (text: string): boolean => /^[ivx]+$/i.test(text) || (text.length > 1 && /^[ivxlc]+$/i.test(text));
/** How a mark may be meant: "i" is a letter or a numeral. */
function stylesOf(text: string): readonly string[] {
  if (/^\d/.test(text)) return ["digit"];
  const at = text === text.toLowerCase() ? "lower" : text === text.toUpperCase() ? "upper" : "mixed";
  const isLetter = text.length === 1 || (text.length === 2 && !isNumeral(text));
  return [...(isNumeral(text) ? [`${at} numeral`] : []), ...(isLetter ? [`${at} letter`] : [])];
}

const rangeOf = (text: string): readonly [number, number] | null => {
  const both = /^(\d+)-(\d+)$/.exec(text);
  return both === null || Number(both[1]) >= Number(both[2]) ? null : [Number(both[1]), Number(both[2])];
};
/** A number with no zeros before its parts: "2.20.30" may be written for "2.20.030". */
const unpadded = (text: string): string => text.toLowerCase().replace(/(^|[.-])0+(?=\d)/g, "$1");
/** How two numbers that differ stand to each other. */
function numbers(one: string, other: string, isLaw: boolean): "apart" | "unsettled" {
  if (unpadded(one) === unpadded(other)) return "unsettled";
  const [short, long] = one.length < other.length ? [one, other] : [other, one];
  const [range, beside] = [rangeOf(long) ?? rangeOf(short), rangeOf(long) === null ? long : short];
  if (range !== null) {
    // "12-30" and "12-40" are two sections of one chapter; "5-7" and "6-8" may both be ranges.
    const n = Number.parseInt(beside, 10);
    const [from, to] = rangeOf(beside) ?? [n, n];
    if (from <= range[1] && to >= range[0] && !(beside.includes("-") && from === range[0])) return "unsettled";
  }
  if (!long.startsWith(short)) return "apart";
  const more = long.slice(short.length);
  if (/^\d/.test(more)) return "apart";
  if (!isLaw || !/^(?:\.\d|[A-Z])/.test(more)) return "unsettled";
  // "832.7" is another section than "832"; "2.20.040" may lie in chapter "2.20", or in title "2", and "2.20.030A" is often
  // written for "2.20.030(A)".
  return long.split(".").length > 2 || (!more.startsWith(".") && short.includes(".")) ? "unsettled" : "apart";
}

/** Whether a number with the mark after it may be the other number, or begin it: "5.A" and "5A", or "5A.1". */
const mayBe = (number: Step, mark: Step | undefined, other: Step): boolean =>
  mark?.is === "mark" && `${other.text}.`.toLowerCase().startsWith(`${number.text}${mark.text}.`.toLowerCase());

// canon:xhmky6 — Portion, of an instrument
export function portionRelation(one: PortionPath, other: PortionPath, isLaw: boolean): PortionRelation {
  if (one === other) return "same";
  const [a, b] = [stepsOf(one), stepsOf(other)];
  if (a === null || b === null) return "unsettled";
  for (let at = 0; ; at += 1) {
    const [x, y] = [a[at], b[at]];
    if (x === undefined) return y === undefined ? "same" : "within";
    if (y === undefined) return "around";
    if (x.unit !== y.unit || x.is !== y.is) return "unsettled";
    if (x.text === y.text) continue;
    if (x.is === "words") return "unsettled";
    if (x.is === "number")
      return mayBe(x, a[at + 1], y) || mayBe(y, b[at + 1], x)
        ? "unsettled"
        : numbers(x.text, y.text, isLaw && LIKE_SECTIONS.includes(x.unit));
    // With nothing before them, "(i)" may be a numeral that lies in "(a)", and "B" may lie in "V".
    if (at === 0 && isNumeral(x.text) !== isNumeral(y.text)) return "unsettled";
    const styles = stylesOf(y.text);
    if (!stylesOf(x.text).some((style) => styles.includes(style))) return "unsettled";
    return styles.includes("digit") ? numbers(x.text, y.text, isLaw) : "apart";
  }
}

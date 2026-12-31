// The form a person reads of a place (`ref`): kept where the place's own fields bear it out, and else worked out from
// them. So whoever sends a place names it by no words of their own. No facts of the document are asked: a sheet's name
// is compared with the one in the fields and not judged, and what no list bounds, as a part's name, is not told.
import type { DocPartExtent, EnvelopeExtent, Extent, SheetRangeExtent } from "../contract.ts";
import { cellAt, letters, rangeCorners } from "./a1.ts";

// ---- the names the readers give what stands outside a body ----

// Each is one of the readers' own words with a number of its own, never any word with one: a file, or whoever sends a
// place, may write any name.
const N = String.raw`(?:0|[1-9]\d{0,9})`;
const NAMES = [
  `¶${N}(?: run ${N})?`,
  `(?:footnote|endnote|comment|text box|drawn text|shape) ${N}`,
  `slide ${N}(?: shape ${N})?`,
  `table ${N}`,
  `section ${N} (?:even |first )?(?:header|footer)`,
  "(?:footnote|endnote) (?:separator|continuation separator|continuation notice)",
  "headers|document|WordDocument",
].join("|");
const SAYS = "notes|comment|picture|notes, picture|comment, picture|drawn text|drawing|description";
/** A name as a reader gives it, with what it is of there, and which of several alike. */
const NAMED = new RegExp(`^(?:${NAMES})(?: \\((?:${SAYS})\\)| deletion)?(?: #${N})?$`, "u");
const SLIDE = new RegExp(`^slide ${N}$`);
/** A number that no field of the place holds, as a comment's own in a text or the slide that a comment's part hangs on:
 *  four digits at most, so that it is no telephone number. */
const FEW = String.raw`(?:0|[1-9]\d{0,3})`;
const COMMENT = new RegExp(`^comment ${FEW}$`);
/** A comment of a deck, by the slide it hangs on; the group is its own name. */
const SLIDE_COMMENT = new RegExp(`^slide ${FEW} \\((comment ${N})\\)$`);
/** What a run of a piece adds to its name. */
const RUN = new RegExp(`, part ${N}$`);
/** A picture in a file is named by its digest; anything else there is free text. */
const DIGEST = /^[0-9a-f]{64}$/i;

/** The cell at the end of an element that names one, as a cell's note is named by the sheet it is on; `null` for none.
 *  The sheet is not told: nothing here says that there is one. */
function cellIn({ element }: DocPartExtent): string | null {
  const cell = element.slice(element.lastIndexOf("!") + 1).trim();
  const at = element.includes("!") ? cellAt(cell) : null;
  // The largest sheet there is ends at XFD1048576: past it, it is no cell.
  return at !== null && at.row <= 1_048_576 && at.col <= 16_384 ? cell : null;
}

/** Whether a form is the name a reader gave a part's element, or, in a deck, that name with the slide it is on. */
function ofElement(ref: string, place: DocPartExtent): boolean {
  if (ref === cellIn(place)) return true;
  const run = RUN.exec(place.element)?.[0] ?? "";
  if (!ref.endsWith(run)) return false;
  const [said, name] = [ref, place.element].map((one) => one.slice(0, one.length - run.length)) as [string, string];
  if (said === name) return NAMED.test(name);
  return (SLIDE.test(name) && said === `${name} (notes)`) || SLIDE_COMMENT.exec(said)?.[1] === name;
}

function ofEnvelope(ref: string, { item, at, n }: EnvelopeExtent): boolean {
  for (const named of [`envelope: ${item}`, `envelope: ${item.replace("-", " ")}`]) {
    if (ref === named) return true;
    if (at !== null && ref.startsWith(`${named} at `)) return isBorneOut(ref.slice(named.length + 4), at);
  }
  if (item === "tracked-change") {
    if (at?.kind !== "doc-para") return false;
    const change = `tracked change ¶${at.para + 1}`;
    return ref === change || (at.run !== undefined && ref === `${change} run ${at.run + 1}`);
  }
  if (item === "speaker-note") return at?.kind === "slide-shape" && ref === `slide ${at.slide} (notes)`;
  if (item !== "comment") return false;
  return COMMENT.test(ref) || (at?.kind === "slide-shape" && ref === `slide ${at.slide} (comment ${n + 1})`);
}

// ---- the forms of a place that its fields alone say ----

/** The ways to write the rows, the columns or the whole of a sheet, for a range that is that. */
function wholes({ range }: SheetRangeExtent): readonly string[] {
  const k = rangeCorners(range);
  if (k === null) return [];
  return [
    ...(k.c0 === 1 ? [`!${k.r0}:${k.r1}`] : []),
    ...(k.r0 === 1 ? [`!${letters(k.c0)}:${letters(k.c1)}`] : []),
    ...(k.c0 === 1 && k.r0 === 1 ? [""] : []),
  ];
}
const asSentOrTrimmed = (text: string): readonly string[] => [text, text.trim()];

type Told = Exclude<Extent, { readonly kind: "doc-part" | "envelope" }>;
/** Every form of a place that its numbers, its cells and its sheet bear out, but for its run. */
function formsOf(place: Told): readonly string[] {
  switch (place.kind) {
    case "document":
      return ["document", "the document", "the whole document"];
    case "pdf-page": {
      const pages = [`page ${place.page + 1}`, `p. ${place.page + 1}`];
      return place.rect === undefined ? pages : [...pages, ...pages.map((page) => `${page}, region`)];
    }
    case "sheet-cell":
    case "sheet-range": {
      const cells = asSentOrTrimmed(place.kind === "sheet-cell" ? place.cell : place.range);
      const after = [...cells.map((one) => `!${one}`), ...(place.kind === "sheet-range" ? wholes(place) : [])];
      return [...cells, ...asSentOrTrimmed(place.sheet).flatMap((sheet) => after.map((one) => `${sheet}${one}`))];
    }
    case "slide-shape":
      return [
        `slide ${place.slide}`,
        ...(place.shape === undefined ? [] : [`slide ${place.slide}, shape ${place.shape}`]),
      ];
    case "doc-para":
      return [`¶${place.para + 1}`];
    case "doc-table": {
      const table = `table ${place.table + 1}`;
      const cells = place.cell === undefined ? [] : asSentOrTrimmed(place.cell);
      return [table, ...cells, ...cells.map((cell) => `${table}, ${cell}`)];
    }
    case "image": {
      if (place.page !== undefined) {
        const page = `page ${place.page + 1}`;
        return ["image", `image on ${page}`, `${page}, image`];
      }
      const part = place.part.trim();
      return ["image", ...(DIGEST.test(part) ? [`image ${part.slice(0, 12)}`, `image ${part}`] : [])];
    }
  }
}
const runOf = (place: Extent): string => ("run" in place && place.run !== undefined ? `, part ${place.run + 1}` : "");

/** Whether a form is one that the readers, the pages or `slice/content` write for exactly this place. */
export function isBorneOut(ref: string, place: Extent): boolean {
  if (place.kind === "doc-part") return ref === "part" || ofElement(ref, place);
  if (place.kind === "envelope") return ofEnvelope(ref, place);
  const forms = formsOf(place);
  const run = runOf(place);
  return forms.includes(ref) || (run !== "" && forms.some((form) => ref === `${form}${run}`));
}

/** The form a person reads, from the fields alone, in the readers' spelling. */
function workedOut(place: Extent): string {
  const run = runOf(place);
  switch (place.kind) {
    case "document":
      return "document";
    case "pdf-page":
      return `page ${place.page + 1}${place.rect === undefined ? "" : ", region"}${run}`;
    case "sheet-cell":
      return `${place.sheet.trim()}!${place.cell.trim()}`;
    case "sheet-range":
      return `${place.sheet.trim()}!${place.range.trim()}${run}`;
    case "slide-shape":
      return `slide ${place.slide}${place.shape === undefined ? "" : `, shape ${place.shape}`}${run}`;
    case "doc-para":
      return `¶${place.para + 1}${run}`;
    case "doc-table":
      return `table ${place.table + 1}${place.cell === undefined ? "" : `, ${place.cell.trim()}`}`;
    case "image": {
      if (place.page !== undefined) return `image on page ${place.page + 1}`;
      const part = place.part.trim();
      return DIGEST.test(part) ? `image ${part.slice(0, 12)}` : "image";
    }
    case "doc-part":
      return ofElement(place.element, place) ? place.element : (cellIn(place) ?? "part");
    case "envelope":
      return `envelope: ${place.item.replace("-", " ")}${place.at === null ? "" : ` at ${place.at.ref}`}`;
  }
}

/** The form a place is told by: its own where its fields bear it out, and else the one worked out from them. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export const readable = (place: Extent): string => (isBorneOut(place.ref, place) ? place.ref : workedOut(place));

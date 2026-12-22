// PowerPoint decks. A deck's text is its slides in the order it declares, then what stands beside them: their text
// boxes, their speaker notes, the comments made on them, and the masters they are drawn from. `deck.ts` finds the
// parts, `slide.ts` and `comments.ts` read them, `side.ts` places what is no slide's own, and `structure.ts` reads
// what is no text.

import type { DocumentRefusal, Unread } from "../../contract.ts";
import { bytesInFile, Gathered, textOver } from "../office/parts.ts";
import { readProperties, titleOf } from "../office/properties.ts";
import type { OfficeFile, OfficeOpened, OfficeReader, Section, SectionRead } from "../reader.ts";
import type { Element } from "../units.ts";
import { readComments } from "./comments.ts";
import { onlySlide, readDeck, type SidePart, type Slide, shapePlace } from "./deck.ts";
import { boxPlaces, commentPlace, masterPlace, notesPlace } from "./side.ts";
import { readSlideText, readWholeText } from "./slide.ts";
import { readStructure } from "./structure.ts";

/** What reading a slide once told, for the sections after it: whether it is hidden, and whether it holds text boxes. */
type Known = { readonly hidden: boolean; readonly boxed: boolean };

// Each section counts what it gathers by itself, since no other is held beside it: a deck then reads the same however
// its pieces were asked for, and is never refused for the number of its slides.
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
class SlideSections {
  private readonly file: OfficeFile;
  private readonly known = new Map<Slide, Known>();
  constructor(file: OfficeFile) {
    this.file = file;
  }

  /** A slide's own text and its text boxes', apart. */
  private async read(
    slide: Slide,
  ): Promise<
    | { readonly ok: true; readonly body: Element | null; readonly boxes: Element[]; readonly unread: Unread[] }
    | DocumentRefusal
  > {
    const unread: Unread[] = [];
    const read = await readSlideText(this.file, slide, unread);
    if (!read.ok) return read;
    const hidden = slide.listedHidden || read.slide?.notShown === true;
    const texts = read.slide?.boxes ?? [];
    this.known.set(slide, { hidden, boxed: texts.length > 0 });
    if (read.slide === null) return { ok: true, body: null, boxes: [], unread };
    const places = boxPlaces(
      slide,
      texts.map((b) => b.shape),
    );
    const boxes = texts.flatMap(({ shape, text }, k): Element[] => {
      const place = places[k];
      const anchor = slide.number === null ? null : shapePlace(slide, shape);
      return place === undefined ? [] : [{ kind: "text-box", place, text, hidden, anchor }];
    });
    return { ok: true, body: { kind: "body", place: slide.place, text: read.slide.body, hidden }, boxes, unread };
  }

  /** Whether every slide a part hangs on is hidden, reading the slides this opening has not read. */
  private async hides(side: SidePart): Promise<boolean | DocumentRefusal> {
    for (const slide of side.slides) {
      if (!this.known.has(slide)) {
        const read = await this.read(slide);
        if (!read.ok) return read;
      }
      if (this.known.get(slide)?.hidden !== true) return false;
    }
    return side.slides.length > 0;
  }

  body(slide: Slide): Section {
    return {
      bytes: bytesInFile(this.file, slide.part),
      read: async () => {
        const read = await this.read(slide);
        if (!read.ok) return read;
        return { ok: true, elements: read.body === null ? [] : [read.body], unread: read.unread };
      },
    };
  }

  /** A slide's text boxes. They stand after every slide, so a slide that holds some is read again, and what of it was
   * not read is stated once, with the slide. */
  boxes(slide: Slide): Section {
    return {
      bytes: 0,
      read: async () => {
        if (this.known.get(slide)?.boxed === false) return { ok: true, elements: [], unread: [] };
        const read = await this.read(slide);
        return read.ok ? { ok: true, elements: read.boxes, unread: [] } : read;
      },
    };
  }

  /** What hangs on slides: `elements` reads it, given where in the deck it hangs and whether that is hidden. */
  private side(
    side: SidePart,
    elements: (
      beside: Pick<Element, "hidden" | "anchor">,
      unread: Unread[],
    ) => Promise<{ readonly ok: true; readonly elements: readonly Element[] } | DocumentRefusal>,
  ): Section {
    return {
      bytes: bytesInFile(this.file, side.part),
      read: async (): Promise<SectionRead | DocumentRefusal> => {
        const hidden = await this.hides(side);
        if (typeof hidden !== "boolean") return hidden;
        const unread: Unread[] = [];
        const slide = onlySlide(side);
        const anchor = slide === null || slide.number === null ? null : slide.place;
        const read = await elements({ hidden, anchor }, unread);
        return read.ok ? { ok: true, elements: read.elements, unread } : read;
      },
    };
  }

  // canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
  notes(side: SidePart): Section {
    return this.side(side, async (beside, unread) => {
      const read = await readWholeText(this.file, side.part, side.slides[0] ?? null, unread, new Gathered());
      if (!read.ok) return read;
      return { ok: true, elements: [{ kind: "speaker-note", place: notesPlace(side), text: read.text, ...beside }] };
    });
  }

  // canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
  comments(side: SidePart): Section {
    return this.side(side, async (beside, unread) => {
      const read = await readComments(this.file, side, unread, new Gathered());
      if (!read.ok) return read;
      const elements = read.comments.map(
        ({ text }, n): Element => ({ kind: "comment", place: commentPlace(side, n), text, ...beside }),
      );
      return { ok: true, elements };
    });
  }
}

/** Opens a PPTX. A deck whose slide, notes, comments and master parts together declare more text than an office
 * document's may is refused before any of them is inflated; a part that cannot be read is stated, and the rest of the
 * deck is read. */
export const openPptx: OfficeReader = async (file): Promise<OfficeOpened | DocumentRefusal> => {
  const deck = await readDeck(file);
  if (!deck.ok) return deck;
  const { slides, notes, comments, masters } = deck;
  const texts = new Set<string>([...slides, ...notes, ...comments].map((p) => p.part).concat(masters));
  const over = textOver(file, (name) => texts.has(name));
  if (over !== null) return over;
  const stated = await readProperties(file, deck.relationships);
  if (!stated.ok) return stated;
  const read = new SlideSections(file);
  return {
    ok: true,
    title: titleOf(stated.properties?.title ?? null),
    sections: [
      ...slides.map((slide) => read.body(slide)),
      ...slides.map((slide) => read.boxes(slide)),
      ...notes.map((side) => read.notes(side)),
      ...comments.map((side) => read.comments(side)),
      ...masters.map(
        (part): Section => ({
          bytes: bytesInFile(file, part),
          read: async () => {
            const unread: Unread[] = [];
            const text = await readWholeText(file, part, null, unread, new Gathered());
            if (!text.ok) return text;
            return { ok: true, elements: [{ kind: "master-text", place: masterPlace(part), text: text.text }], unread };
          },
        }),
      ),
    ],
    unread: deck.unread,
    structure: () => readStructure(file, deck, stated),
  };
};

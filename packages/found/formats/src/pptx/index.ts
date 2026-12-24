// PowerPoint decks. A deck's text is its slides in the order it declares, each followed by its text boxes and what it
// says of its pictures, then what stands beside them: their speaker notes, the comments made on them, the masters they
// are drawn from, and the words of their charts and diagrams. `deck.ts` finds the
// parts, `slide.ts` and `comments.ts` read them, `side.ts` places what is no slide's own, and `structure.ts` reads
// what is no text.

import type { PartName } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import type { DocumentRefusal, Unread } from "../../contract.ts";
import { readGraphic } from "../office/graphics.ts";
import { bytesInFile, linksUnread, textOver } from "../office/parts.ts";
import { readProperties, titleOf } from "../office/properties.ts";
import type { OfficeFile, OfficeOpened, OfficeReader, Section, SectionRead } from "../reader.ts";
import { type Element, NOTHING, numbersUnread, saying, unread } from "../units.ts";
import { readComments } from "./comments.ts";
import { type Deck, type Owner, onlySlide, readDeck, type SidePart, type Slide, shapePlace } from "./deck.ts";
import { Inherited } from "./inherited.ts";
import { apartPlaces, commentPlace, masterPlace, notesPlace, picturePlaces } from "./side.ts";
import { type Drawn, isNotShown, readDrawn } from "./slide.ts";
import { readStructure } from "./structure.ts";

// The most pictures one slide states one by one; the rest are one statement with their count.
const PICTURES_STATED = 4096;

/** A slide's pictures, each stated at its shape. */
function picturesUnread(slide: Slide, pictures: readonly (number | null)[]): Unread[] {
  const { part, place } = slide;
  const stated = pictures
    .slice(0, PICTURES_STATED)
    .map((shape) => unread("picture-unread", true, { part, at: shapePlace(slide, shape) }));
  const more = pictures.length - stated.length;
  return more === 0 ? stated : [...stated, unread("picture-unread", true, { part, at: place, count: more })];
}

/** The pictures of a part that is no slide, stated together at the place of its text: `count` where there are several. */
function picturesOn(part: PartName, at: Extent, drawn: Drawn | null): readonly Unread[] {
  const { length } = drawn?.pictures ?? [];
  return length === 0 ? [] : [unread("picture-unread", true, { part, at, count: length > 1 ? length : null })];
}

/** What a part says of its pictures, each at its shape. */
const pictureTexts = (
  part: PartName,
  slide: Slide | undefined,
  described: Drawn["described"] | undefined,
  beside: (shape: number | null, hidden: boolean) => Pick<Element, "hidden" | "anchor">,
): readonly Element[] => {
  const places = picturePlaces(part, slide, described ?? []);
  return (described ?? []).flatMap(({ shape, hidden, text }, k): Element[] => {
    const place = places[k];
    return place === undefined ? [] : [{ kind: "picture-text", place, text, ...beside(shape, hidden) }];
  });
};

// Each section counts what it gathers by itself, since no other is held beside it: a deck then reads the same however
// its pieces were asked for, and is never refused for the number of its slides. A section reads its own part, what
// of its layout and master gives its lists their marks, and of a slide it hangs on no more than whether that is shown, so a piece reads its own bytes in a new opening too; but for a
// chart, which its slide's shape may hide.
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
class SlideSections {
  private readonly file: OfficeFile;
  private readonly deck: Deck;
  private readonly inherited: Inherited;
  // The relationships each slide uses in a hidden shape, for the slides that draw a chart.
  private readonly unseen = new Map<Slide, ReadonlySet<string>>();
  constructor(file: OfficeFile, deck: Deck, inherited: Inherited) {
    this.inherited = inherited;
    this.file = file;
    this.deck = deck;
  }

  /** A slide's own text, then what of it stands apart, in the order of its shapes. */
  slide(slide: Slide): Section {
    return {
      bytes: bytesInFile(this.file, slide.part),
      read: async () => {
        const missing: Unread[] = [];
        const read = await readDrawn(
          this.file,
          slide.part,
          { inherited: this.inherited, at: slide.place, apart: true },
          missing,
        );
        if (!read.ok) return read;
        const { drawn } = read;
        if (drawn === null) return { ok: true, elements: [], unread: missing };
        const hidden = slide.unshown || drawn.notShown;
        const places = apartPlaces(slide, drawn.apart);
        const apart = drawn.apart.flatMap((t, k): Element[] => {
          const place = places[k];
          if (place === undefined) return [];
          const beside = { place, ...saying(t.said), hidden: hidden || t.hidden };
          if (!t.box) return [{ kind: "body", ...beside }];
          return [{ kind: "text-box", ...beside, anchor: slide.number === null ? null : shapePlace(slide, t.shape) }];
        });
        return {
          ok: true,
          elements: [
            { kind: "body", place: slide.place, ...saying(drawn.said), hidden },
            ...apart,
            ...pictureTexts(slide.part, slide, drawn.described, (shape, own) => ({
              hidden: hidden || own,
              anchor: slide.number === null ? null : shapePlace(slide, shape),
            })),
          ],
          unread: [
            ...missing,
            ...picturesUnread(slide, drawn.pictures),
            ...numbersUnread(slide.part, drawn.unnumbered, slide.place),
          ],
        };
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
        const slide = onlySlide(side);
        const hidden = slide === null ? false : await isNotShown(this.file, slide);
        if (typeof hidden !== "boolean") return hidden;
        const unread: Unread[] = [];
        const anchor = slide === null || slide.number === null ? null : slide.place;
        const read = await elements({ hidden, anchor }, unread);
        return read.ok ? { ok: true, elements: read.elements, unread } : read;
      },
    };
  }

  // canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
  notes(side: SidePart): Section {
    return this.side(side, async (beside, unread) => {
      const at = side.slides[0]?.place ?? null;
      const read = await readDrawn(this.file, side.part, { inherited: this.inherited, at, apart: false }, unread);
      if (!read.ok) return read;
      unread.push(...numbersUnread(side.part, read.drawn?.unnumbered ?? 0, at));
      unread.push(...picturesOn(side.part, notesPlace(side), read.drawn));
      const said = saying(read.drawn?.said ?? NOTHING);
      return {
        ok: true,
        elements: [
          { kind: "speaker-note", place: notesPlace(side), ...said, ...beside },
          ...pictureTexts(side.part, side.slides[0], read.drawn?.described, () => beside),
        ],
      };
    });
  }

  // canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
  comments(side: SidePart): Section {
    return this.side(side, async (beside, unread) => {
      const read = await readComments(this.file, side, unread);
      if (!read.ok) return read;
      const elements = read.comments.map(
        ({ text }, n): Element => ({ kind: "comment", place: commentPlace(side, n), text, ...beside }),
      );
      return { ok: true, elements };
    });
  }

  /** The words of a chart or a diagram, at the slide that draws it. */
  graphic(part: PartName, owner: Owner | undefined): Section {
    return this.side({ part, slides: owner === undefined ? [] : [owner.slide] }, async (beside, unread) => {
      const lost: Unread[] = [];
      const read = await readGraphic(this.file, part, lost);
      if (!read.ok) return read;
      for (const u of lost) unread.push({ ...u, at: owner?.slide.place ?? null });
      const unseen = owner === undefined ? null : await this.unseenOn(owner.slide);
      if (unseen !== null && "ok" in unseen) return unseen;
      const hidden = beside.hidden === true || unseen?.has(owner?.id ?? "") === true;
      const place = masterPlace(part);
      return { ok: true, elements: [{ kind: "graphic-text", place, text: read.text, ...beside, hidden }] };
    });
  }

  private async unseenOn(slide: Slide): Promise<ReadonlySet<string> | DocumentRefusal> {
    let unseen = this.unseen.get(slide);
    if (unseen === undefined) {
      const uses = this.deck.byPart.get(slide.part) ?? [];
      // What of the slide is not read, its own section states.
      const read = await readDrawn(
        this.file,
        slide.part,
        { inherited: this.inherited, at: null, apart: true, uses },
        [],
      );
      if (!read.ok) return read;
      unseen = read.drawn?.unseen ?? new Set();
      this.unseen.set(slide, unseen);
    }
    return unseen;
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
  const inherited = new Inherited(file, deck);
  const read = new SlideSections(file, deck, inherited);
  return {
    ok: true,
    title: titleOf(stated.properties?.title ?? null),
    sections: [
      ...slides.map((slide) => read.slide(slide)),
      ...notes.map((side) => read.notes(side)),
      ...comments.map((side) => read.comments(side)),
      ...masters.map(
        (part): Section => ({
          bytes: bytesInFile(file, part),
          read: async () => {
            const unread: Unread[] = [];
            const master = await readDrawn(file, part, { inherited, at: null, apart: false }, unread);
            if (!master.ok) return master;
            unread.push(...numbersUnread(part, master.drawn?.unnumbered ?? 0));
            unread.push(...picturesOn(part, masterPlace(part), master.drawn));
            const said = saying(master.drawn?.said ?? NOTHING);
            return {
              ok: true,
              elements: [
                { kind: "master-text", place: masterPlace(part), ...said },
                ...pictureTexts(part, undefined, master.drawn?.described, () => ({})),
              ],
              unread,
            };
          },
        }),
      ),
      ...deck.graphics.map((part) => read.graphic(part, deck.owners.get(part))),
    ],
    // Text may be missing with relationships that could not be read, so they are stated with the units too.
    unread: [...deck.unread, ...linksUnread(deck.relationships), ...(stated.unread === null ? [] : [stated.unread])],
    structure: (stretch) => readStructure(file, deck, stated, inherited, stretch),
  };
};

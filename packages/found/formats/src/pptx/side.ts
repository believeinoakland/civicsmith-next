// The text a deck carries beside its slides' own: where each piece is placed, and what it hangs on.

import type { PartName } from "@civicsmith/found-formats-container";
import type { DocPartExtent, Extent, SlideShapeExtent } from "@civicsmith/found-passages";
import { PartPlaces } from "../units.ts";
import { numberedPlace, onlySlide, type SidePart, type Slide, shapePlace } from "./deck.ts";

// A piece's `element` is part of the address of what cites it, so its spelling never changes: `slide 3` for its notes,
// `slide 3 shape 2` for a text box, `comment 4`, and its part's own name for a master and for a piece of a slide with
// no number. What a person reads says which kind it is, where the element does not.

const slideName = (slide: Slide | undefined): string | null =>
  slide === undefined || slide.number === null ? null : `slide ${slide.number}`;

const readAs = (place: DocPartExtent, name: string | null, what: string): DocPartExtent =>
  name === null ? place : { ...place, ref: `${name} (${what})` };

/** The place of a slide's speaker notes, by the first slide that names them. */
// canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
export function notesPlace(notes: SidePart): DocPartExtent {
  const name = slideName(notes.slides[0]);
  return readAs(new PartPlaces().place(notes.part, name), name, "notes");
}

/** The places of a part's comments, by their order in it: the ids a file gives them are made for programs. */
export function commentPlace(comments: SidePart, n: number): DocPartExtent {
  const name = `comment ${n + 1}`;
  return readAs(new PartPlaces().place(comments.part, name), slideName(comments.slides[0]), name);
}

/** The places of a slide's texts that stand apart from its own, in order: a text box by its name, and the words of a
 * hidden shape by the shape, or by the part where the slide has no number. */
export function apartPlaces(
  slide: Slide,
  apart: readonly { readonly shape: number; readonly box: boolean }[],
): readonly Extent[] {
  const places = new PartPlaces();
  const name = slideName(slide);
  return apart.map(({ shape, box }) =>
    name !== null && !box
      ? shapePlace(slide, shape)
      : places.place(slide.part, name === null ? null : `${name} shape ${shape + 1}`),
  );
}

/** The places of what a part says of its pictures, each by its shape; `slide` is the slide the part is or hangs on. */
export function picturePlaces(
  part: PartName,
  slide: Slide | undefined,
  described: readonly { readonly shape: number | null }[],
): readonly DocPartExtent[] {
  const places = new PartPlaces();
  const name = slideName(slide);
  return described.map(({ shape }) => {
    const of = [name, shape === null ? null : `shape ${shape + 1}`].filter((s) => s !== null).join(" ");
    return places.place(part, `${of} (picture)`.trim());
  });
}

/** The place of a text that is all its part's: a master's, a layout's, a chart's. */
export const masterPlace = (part: PartName): DocPartExtent => new PartPlaces().place(part, null);

/** The slide a piece of the envelope is anchored at, by its number: null where it has none, or hangs on several. */
export const anchorOf = (side: SidePart): SlideShapeExtent | null => numberedPlace(onlySlide(side));

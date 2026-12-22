// The text a deck carries beside its slides' own: where each piece is placed, and what it hangs on.

import type { PartName } from "@civicsmith/found-formats-container";
import type { DocPartExtent, SlideShapeExtent } from "@civicsmith/found-passages";
import { PartPlaces } from "../units.ts";
import { numberedPlace, onlySlide, type SidePart, type Slide } from "./deck.ts";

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

/** The places of a slide's text boxes, by their shapes, in order. */
export function boxPlaces(slide: Slide, shapes: readonly number[]): readonly DocPartExtent[] {
  const places = new PartPlaces();
  const name = slideName(slide);
  return shapes.map((shape) => places.place(slide.part, name === null ? null : `${name} shape ${shape + 1}`));
}

/** The place of a master's or a layout's text. */
export const masterPlace = (part: PartName): DocPartExtent => new PartPlaces().place(part, null);

/** The slide a piece of the envelope is anchored at, by its number: null where it has none, or hangs on several. */
export const anchorOf = (side: SidePart): SlideShapeExtent | null => numberedPlace(onlySlide(side));

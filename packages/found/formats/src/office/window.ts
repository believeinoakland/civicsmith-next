// A long body's text, a window at a time. The body of a word-processing document or of an OpenDocument deck is one
// part, which may state more text than a Worker holds; so a reading keeps the elements from the one asked for as far as
// there is room for them, and a later window walks the part again. Where a window ends rests on what else the reading
// holds and shows in nothing it answers: an element is known by its number among all the body shows.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { Element, ParagraphElement } from "../units.ts";
import type { Gathered } from "./parts.ts";
import { SHARE } from "./stretch.ts";

const WIDE = /[\u0100-\uffff]/;
/** The room a text takes, in characters of one byte: one with a character past U+00FF takes two bytes for each. */
const roomOf = (text: string): number => (WIDE.test(text) ? 2 : 1) * text.length;

// What every window has room for, whatever else the reading holds: a sixteenth of what may be held at once. Each window
// is a walk of the whole body, so one that held little would make a long body the work of days.
const { retained_objects, decoded_chars } = readBounds.office;
const LEAST_OBJECTS = Math.floor(retained_objects.standard / 16);
const LEAST_CHARS = Math.floor(decoded_chars.standard / 16);
// What none keeps more than, a share as a stretch has: a window is held beside what the walk itself holds and what is
// made of it, and one of all that may be held at once would leave a Worker's memory no room for either.
const MOST_OBJECTS = Math.floor(retained_objects.standard / SHARE);
const MOST_CHARS = Math.floor(decoded_chars.standard / SHARE);

/** The elements of a body from the `from`th on, as many as there is room for in its share, of those it is given in order. What it
 * keeps past the least a window has is counted among what the reading gathers, and is let go, the last first, before
 * anything is refused for want of room. The first is always kept, so each window goes further than the one before. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export class BodyWindow<E extends Element | ParagraphElement> {
  readonly from: number;
  readonly elements: E[] = [];
  /** How many elements the body has, once all are given. */
  count = 0;
  private readonly gathered: Gathered;
  private full = false;
  // Those within the least, which are not counted among what is gathered; and what all it keeps takes.
  private free = 0;
  private objects = 0;
  private chars = 0;

  constructor(from: number, gathered: Gathered) {
    this.from = from;
    this.gathered = gathered;
    gathered.spare = () => this.lets();
  }

  /** Whether it holds this element, or the body has none of the number. */
  holds(element: number): boolean {
    return element >= this.count || (element >= this.from && element < this.from + this.elements.length);
  }

  /** Takes the body's next element, and says whether it is kept. */
  take(element: E): boolean {
    const n = this.count++;
    if (n < this.from || this.full) return false;
    const [objects, chars] = [objectsOf(element), roomOf(element.text)];
    const [allObjects, allChars] = [this.objects + objects, this.chars + chars];
    if (this.elements.length > 0 && (allObjects > MOST_OBJECTS || allChars > MOST_CHARS)) {
      this.full = true;
      return false;
    }
    this.elements.push(element);
    this.objects = allObjects;
    this.chars = allChars;
    if (
      this.free === this.elements.length - 1 &&
      (this.free === 0 || (allObjects <= LEAST_OBJECTS && allChars <= LEAST_CHARS))
    ) {
      this.free++;
      return true;
    }
    this.gathered.spend(objects, chars);
    return !this.full;
  }

  private lets(): boolean {
    if (this.elements.length <= this.free) return false;
    const last = this.elements.pop();
    this.full = true;
    if (last !== undefined) this.gathered.release(objectsOf(last), roomOf(last.text));
    return true;
  }
}

// A paragraph kept by its number takes the room of one, and one with a cell, or with a place of its own, of two.
const objectsOf = (element: Element | ParagraphElement): number =>
  "place" in element || element.cell !== undefined ? 2 : 1;

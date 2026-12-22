// OpenDocument decks: the slides, each one unit followed by its text boxes, the words of its hidden shapes and what is
// said of its pictures, then the
// slides' notes, their comments and the text of the master pages, each a unit of its own kind.

import type { EnvelopeRead } from "../../contract.ts";
import { Envelope, type Kind, opensOdf } from "../odf/document.ts";
import type { OfficeReader } from "../reader.ts";
import { type Element, isVisible, slidePlace } from "../units.ts";
import { Deck, textOf } from "./deck.ts";

const unsigned = { author: null, date: null, initials: null } as const;

// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
const deck: Kind<Deck> = {
  deck: true,
  walk: (part, gathered, placeOf) => new Deck(part, gathered, placeOf),
  read(walked, masters, places) {
    const body: Element[] = [];
    const said: Element[] = [];
    const remarks: Element[] = [];
    const envelope = new Envelope(walked.part);
    for (const slide of walked.slides) {
      const { number, hidden, notes } = slide;
      const place = slidePlace(number);
      const text = textOf(slide.shapes.filter((s) => !s.box && !s.hidden));
      if (isVisible(text)) body.push({ kind: "body", place, text, hidden });
      for (const shape of slide.shapes) {
        if (!(shape.box || shape.hidden) || !isVisible(shape.text)) continue;
        const at = slidePlace(number, shape.number);
        const unshown = hidden || shape.hidden;
        if (!shape.box) {
          body.push({ kind: "body", place: at, text: shape.text, hidden: unshown });
          continue;
        }
        // The names of what hangs on a slide are part of the addresses of what is cited in it: a shape's is from zero.
        const box = places.name(walked.part, `slide ${number} shape ${shape.number}`);
        body.push({ kind: "text-box", place: box, text: shape.text, hidden: unshown, anchor: at });
      }
      for (const { piece, shape, within, hidden: own } of slide.described) {
        const of = [`slide ${number}`, shape === null ? null : `shape ${shape}`].filter((s) => s !== null).join(" ");
        places.give(piece, `${of} (${within === null ? "" : `${within}, `}picture)`);
        body.push(...places.element(piece, { hidden: hidden || own, anchor: slidePlace(number, shape) }));
      }
      if (notes !== null) {
        places.give(notes, `slide ${number} (notes)`);
        said.push(...places.element(notes, { hidden, anchor: place }));
        if (isVisible(notes.text))
          envelope.items.push({
            item: "speaker-note",
            place: envelope.place("speaker-note", place),
            at: place,
            ...unsigned,
            text: notes.text,
          });
      }
      if (hidden) envelope.items.push({ item: "hidden-slide", place: null, at: place, ...unsigned, text: null });
      for (const shape of slide.hiddenShapes)
        envelope.items.push({
          item: "hidden-shape",
          place: null,
          at: slidePlace(number, shape),
          ...unsigned,
          text: null,
        });
      for (const comment of slide.comments) {
        places.give(comment, `slide ${number} (comment)`);
        remarks.push(...places.element(comment, { hidden, anchor: place }));
        const item: EnvelopeRead = {
          item: "comment",
          place: envelope.place("comment", place),
          at: place,
          ...(comment.signed ?? unsigned),
          text: comment.text,
        };
        envelope.items.push(item);
      }
    }
    const hiddenShapes = new Set(
      walked.slides.flatMap((s) => s.shapes.flatMap((shape) => (shape.hidden ? [`${s.number} ${shape.number}`] : []))),
    );
    const beside: Element[] = [...said, ...remarks];
    for (const { piece, name } of walked.running) {
      places.give(piece, name);
      beside.push(...places.element(piece));
    }
    for (const piece of masters?.pieces ?? []) {
      places.give(piece, piece.name);
      beside.push(...places.element(piece));
    }
    return {
      body,
      beside,
      facts: {
        container: "presentation",
        paragraphs: null,
        slides: walked.slides.length,
        shapes: new Map(walked.slides.map((s) => [s.number, s.count])),
        tables: null,
      },
      tables: null,
      envelope: envelope.items,
      kept: { body: [], beside: [] },
      hides: (at) =>
        at?.kind === "slide-shape" &&
        (walked.slides[at.slide - 1]?.hidden === true || hiddenShapes.has(`${at.slide} ${at.shape}`)),
      named(fragment) {
        const slide = walked.names.get(fragment);
        if (slide !== undefined) return slidePlace(slide);
        const inMaster = masters?.bookmarks.get(fragment);
        if (inMaster !== undefined) return places.of(inMaster);
        return walked.shapeNames.get(fragment) ?? (fragment === "" ? null : undefined);
      },
    };
  },
};

/** Opens an ODP. */
export const openOdp: OfficeReader = opensOdf(deck);

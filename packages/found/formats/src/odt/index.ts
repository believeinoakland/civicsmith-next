// OpenDocument texts: a document's paragraphs, then its notes, headers, footers, comments, tracked deletions and text
// boxes, each a unit of its own kind.

import type { DocParaExtent } from "@civicsmith/found-passages";
import { Envelope, type Kind, opensOdf } from "../odf/document.ts";
import { Hiding } from "../odf/hidden.ts";
import type { Cover, Piece } from "../odf/walk.ts";
import type { OfficeReader } from "../reader.ts";
import { type Element, paraPlace, tablePlace } from "../units.ts";
import { TextBody } from "./body.ts";

const at = (para: number | null): DocParaExtent | null => (para === null ? null : paraPlace(para));

/** What a piece is named by in its part: the paragraph it hangs at, and `document` for none. The name is part of the
 * addresses of what is cited in it, so its spelling does not change. */
const nameOf = (piece: Piece): string => at(piece.para)?.ref ?? "document";

// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
const text: Kind<TextBody> = {
  deck: false,
  walk: (part, gathered, placeOf) => new TextBody(part, gathered, placeOf),
  read(body, masters, places) {
    const changes = body.changes.all;
    const markOf = (id: string | null): number | null => (id === null ? null : (body.changes.marks.get(id) ?? null));
    for (const { id, deleted, comment } of changes) {
      deleted.para = markOf(id);
      if (comment !== null) comment.para = deleted.para;
    }
    const deletions = changes.flatMap((c) => (c.change === "deletion" ? [c.deleted] : []));
    const remarks = changes.flatMap((c) => (c.comment === null ? [] : [c.comment]));
    // Of two pieces alike the first named keeps its name, so those that content was first cited by are named first, in
    // the order they stand, and the others after them.
    const first = body.pieces.filter((p) => !body.later.has(p) && !body.pictureTexts.has(p));
    for (const piece of [...first, ...deletions, ...body.later, ...remarks]) places.give(piece, nameOf(piece));
    for (const [piece, table] of body.pictureTexts) {
      // One in a deletion is where that is marked.
      piece.para ??= piece.cover?.piece?.para ?? null;
      places.give(piece, table === null ? `${nameOf(piece)} (picture)` : `${tablePlace(table).ref} (description)`);
    }
    const running = masters?.pieces ?? [];
    for (const piece of running) places.give(piece, piece.name);

    const pieces: readonly Piece[] = [...body.pieces, ...remarks, ...deletions, ...running];
    const hiding = new Hiding([body.styles, ...(masters === null ? [] : [masters.styles])]);
    // What is drawn is hidden with the words it stands among and with the box around it, which is asked before it.
    const unseen = new Map<Piece, boolean>();
    const covered = ({ gone, standing, stretch, piece }: Cover): boolean =>
      gone ||
      standing?.hidden === true ||
      (stretch !== null && hiding.hides(stretch)) ||
      (piece !== null && unseen.get(piece) === true);
    for (const piece of pieces) unseen.set(piece, piece.cover !== null && covered(piece.cover));
    const parted: Element["place"][] = [];
    const of = (kind: Element["kind"]): readonly Element[] =>
      pieces
        .filter((p) => p.kind === kind)
        .flatMap((p) => {
          const table = body.pictureTexts.get(p) ?? null;
          const words = hiding.of(p.rests);
          const hidden = words === "all" || unseen.get(p) === true;
          const given = places.element(p, { anchor: table === null ? at(p.para) : tablePlace(table), hidden });
          if (words === "part" && !hidden) for (const { place } of given) parted.push(place);
          return given;
        });
    const some: number[] = [];
    const elements = body.elements.map((element, k) => {
      const rests = body.rests[k];
      const words = rests === undefined ? "none" : hiding.of(rests);
      if (words === "part") some.push(element.para);
      return words === "all" ? { ...element, hidden: true } : element;
    });

    const envelope = new Envelope(body.part);
    envelope.reviews(
      body.changes,
      body.pieces.filter((p) => p.kind === "comment"),
    );

    return {
      body: elements,
      kept: { body: some, beside: parted },
      beside: [
        ...of("footnote"),
        ...of("endnote"),
        ...of("header"),
        ...of("footer"),
        ...of("comment"),
        ...of("tracked-deletion"),
        ...of("text-box"),
        ...of("picture-text"),
      ],
      paragraphs: body.paragraphs,
      facts: {
        container: "word-processing",
        paragraphs: body.paragraphs,
        slides: null,
        shapes: null,
        tables: body.tables.length,
      },
      tables: body.tablesRead,
      envelope: envelope.items,
      hides: (_, cover) => cover !== null && covered(cover),
      named(fragment) {
        const bookmark = body.bookmarks.get(fragment);
        if (bookmark !== undefined) return paraPlace(bookmark);
        const inMaster = masters?.bookmarks.get(fragment);
        if (inMaster !== undefined) return places.of(inMaster);
        // `Table1|table` names a table; `Chapter|outline` and the like name what is given no place here.
        const [, name, what] = /^([\s\S]*)\|([a-z]+)$/.exec(fragment) ?? [];
        if (what === "table") {
          const table = body.tableNames.get(name ?? "");
          return table === undefined ? undefined : tablePlace(table);
        }
        return what !== undefined || fragment === "" ? null : undefined;
      },
    };
  },
};

/** Opens an ODT. */
export const openOdt: OfficeReader = opensOdf(text);

// OpenDocument texts: a document's paragraphs, then its notes, headers, footers, comments, tracked deletions and text
// boxes, each a unit of its own kind.

import type { DocParaExtent } from "@civicsmith/found-passages";
import { Envelope, type Kind, opensOdf } from "../odf/document.ts";
import type { Piece, Signed } from "../odf/walk.ts";
import type { OfficeReader } from "../reader.ts";
import { type Element, isVisible, paraPlace, tablePlace } from "../units.ts";
import { TextBody } from "./body.ts";

const at = (para: number | null): DocParaExtent | null => (para === null ? null : paraPlace(para));
const nameless: Signed = { author: null, date: null, initials: null };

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
    const markOf = (id: string | null): number | null => (id === null ? null : (body.marks.get(id) ?? null));
    for (const { id, deleted, comment } of body.changes) {
      deleted.para = markOf(id);
      if (comment !== null) comment.para = deleted.para;
    }
    const deletions = body.changes.flatMap((c) => (c.change === "deletion" ? [c.deleted] : []));
    const remarks = body.changes.flatMap((c) => (c.comment === null ? [] : [c.comment]));
    // The order the names are given in is the order the pieces stand in, so the first of two alike keeps its name.
    for (const piece of [...body.pieces, ...deletions, ...remarks]) places.give(piece, nameOf(piece));
    for (const piece of masters) places.give(piece, piece.name);

    const pieces: readonly Piece[] = [...body.pieces, ...remarks, ...deletions, ...masters];
    const of = (kind: Element["kind"]): readonly Element[] =>
      pieces.filter((p) => p.kind === kind).flatMap((p) => places.element(p, { anchor: at(p.para) }));

    const envelope = new Envelope(body.part);
    for (const { id, change, deleted } of body.changes)
      envelope.items.push({
        item: "tracked-change",
        change,
        place: envelope.place("tracked-change", at(deleted.para)),
        at: at(deleted.para),
        ...(deleted.signed ?? nameless),
        text: change === "deletion" ? deleted.text : body.insertedText(id),
      });
    const comments = [...body.pieces.filter((p) => p.kind === "comment"), ...remarks.filter((r) => isVisible(r.text))];
    for (const comment of comments)
      envelope.items.push({
        item: "comment",
        place: envelope.place("comment", at(comment.para)),
        at: at(comment.para),
        ...(comment.signed ?? nameless),
        text: comment.text,
      });

    return {
      body: body.elements,
      beside: [
        ...of("footnote"),
        ...of("endnote"),
        ...of("header"),
        ...of("footer"),
        ...of("comment"),
        ...of("tracked-deletion"),
        ...of("text-box"),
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
      named(fragment) {
        const bookmark = body.bookmarks.get(fragment);
        if (bookmark !== undefined) return paraPlace(bookmark);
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

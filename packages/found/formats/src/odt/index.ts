// OpenDocument texts: a document's paragraphs, then its notes, headers, footers, comments, tracked deletions and text
// boxes, each a unit of its own kind.

import type { DocParaExtent } from "@civicsmith/found-passages";
import { Envelope, type Kind, opensOdf } from "../odf/document.ts";
import { HidingStyles, type Rests } from "../odf/hidden.ts";
import type { Piece } from "../odf/walk.ts";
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
    for (const piece of body.pictureTexts) places.give(piece, `${nameOf(piece)} (picture)`);
    const running = masters?.pieces ?? [];
    for (const piece of running) places.give(piece, piece.name);

    const pieces: readonly Piece[] = [...body.pieces, ...remarks, ...deletions, ...running];
    const styles = [body.styles, ...(masters === null ? [] : [masters.styles])];
    const of = (kind: Element["kind"]): readonly Element[] =>
      pieces
        .filter((p) => p.kind === kind)
        .flatMap((p) => places.element(p, { anchor: at(p.para), hidden: HidingStyles.hides(p.rests, styles) }));
    // Most paragraphs rest on few styles, so what each hides is asked once.
    const asked = new Map<Rests, boolean>();
    const hides = (rests: Rests | undefined): boolean => {
      if (rests === undefined) return false;
      let hidden = asked.get(rests);
      if (hidden === undefined) {
        hidden = HidingStyles.hides(rests, styles);
        asked.set(rests, hidden);
      }
      return hidden;
    };

    const envelope = new Envelope(body.part);
    envelope.reviews(
      body.changes,
      body.pieces.filter((p) => p.kind === "comment"),
    );

    return {
      body: body.elements.map((element, k) => (hides(body.rests[k]) ? { ...element, hidden: true } : element)),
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
      hides: () => false,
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

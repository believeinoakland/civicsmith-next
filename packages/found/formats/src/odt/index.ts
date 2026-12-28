// OpenDocument texts: a document's paragraphs, then its notes, headers, footers, comments, tracked deletions and text
// boxes, each a unit of its own kind.

import type { DocParaExtent } from "@civicsmith/found-passages";
import type { Change } from "../odf/changes.ts";
import { Envelope, type Kind, opensOdf } from "../odf/document.ts";
import { Hiding } from "../odf/hidden.ts";
import type { Cover, Piece } from "../odf/walk.ts";
import type { OfficeReader } from "../reader.ts";
import { type Element, paraPlace, tablePlace } from "../units.ts";
import { TextBody } from "./body.ts";

const at = (para: number | null): DocParaExtent | null => (para === null ? null : paraPlace(para));

/** What a piece is named by in its part: the paragraph it hangs at, and `document` for none. The name is part of the
 * addresses of what is cited in it, so its spelling does not change. */
const nameOf = (piece: Piece): string => at(piece.para)?.ref ?? UNPLACED[0];
/** The names of a piece that hangs at no paragraph: one of words, and one that says what a picture shows. */
const UNPLACED = ["document", "document (picture)"] as const;

// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
const text: Kind<TextBody> = {
  deck: false,
  walk: (part, gathered, placeOf, into) => new TextBody(part, gathered, placeOf, into),
  read(body, masters, places, held, before) {
    const changes = body.changes.all.filter((c) => body.asksChange(c));
    const markOf = (id: string | null): number | null => (id === null ? null : (body.changes.marks.get(id) ?? null));
    for (const { id, deleted, comment } of changes) {
      deleted.para = markOf(id);
      if (comment !== null) comment.para = deleted.para;
    }
    const deletions = changes.flatMap((c) => (c.change === "deletion" ? [c.deleted] : []));
    const remarks = changes.flatMap((c) => (c.comment === null ? [] : [c.comment]));
    // What another stretch holds is not given here: a piece whose own first paragraph is past the end of this one, or one
    // in the declaration of a change marked elsewhere, and what is said of a picture in either.
    const asked = new Set<Piece>(changes.map((c) => c.deleted));
    const ofChange = new Set<Change>(changes);
    const others = new Set<Piece>();
    for (const piece of body.pieces) {
      const { para } = piece;
      const within = piece.cover?.piece ?? null;
      const change = body.inChange.get(piece);
      const its =
        change !== undefined
          ? ofChange.has(change)
          : within?.kind === "tracked-deletion"
            ? asked.has(within)
            : !others.has(within ?? piece);
      if (!its || (para !== null && !body.asks(para))) others.add(piece);
    }
    const own = body.pieces.filter((p) => !others.has(p));
    const later = own.filter((p) => body.later.has(p));
    for (const [k, name] of UNPLACED.entries()) places.begins(body.part, name, before.named[k] ?? 0);
    // Of two pieces alike the first named keeps its name, so those that content was first cited by are named first, in
    // the order they stand, and the others after them.
    const first = own.filter((p) => !body.later.has(p) && !body.pictureTexts.has(p));
    for (const piece of [...first, ...deletions, ...later, ...remarks]) places.give(piece, nameOf(piece));
    for (const [piece, table] of body.pictureTexts) {
      if (others.has(piece)) continue;
      // One in a deletion is where that is marked.
      piece.para ??= piece.cover?.piece?.para ?? null;
      places.give(piece, table === null ? `${nameOf(piece)} (picture)` : `${tablePlace(table).ref} (description)`);
    }
    const running = held ? (masters?.pieces ?? []) : [];
    for (const piece of running) places.give(piece, piece.name);

    const pieces: readonly Piece[] = [...own, ...remarks, ...deletions, ...running];
    const hiding = new Hiding([body.styles, ...(masters === null ? [] : [masters.styles])]);
    // What is drawn is hidden with the words it stands among and with the box around it. Boxes stand in one another as
    // deep as a file makes them, so what is found is kept for each gone past.
    const unseen = new Map<Piece, boolean>();
    const isHidden = ({ gone, standing, stretch }: Cover): boolean =>
      gone || standing?.hidden === true || (stretch !== null && hiding.hides(stretch));
    const isUnseen = (piece: Piece): boolean => {
      const passed: Piece[] = [];
      let hidden: boolean | undefined;
      for (let at: Piece | null = piece; at !== null && hidden === undefined; at = at.cover?.piece ?? null) {
        hidden = unseen.get(at);
        if (hidden !== undefined) break;
        passed.push(at);
        if (at.cover !== null && isHidden(at.cover)) hidden = true;
      }
      for (const one of passed) unseen.set(one, hidden ?? false);
      return hidden ?? false;
    };
    const covered = (cover: Cover): boolean => isHidden(cover) || (cover.piece !== null && isUnseen(cover.piece));
    const parted: Element["place"][] = [];
    const of = (kind: Element["kind"]): readonly Element[] =>
      pieces
        .filter((p) => p.kind === kind)
        .flatMap((p) => {
          const table = body.pictureTexts.get(p) ?? null;
          const words = hiding.of(p.rests);
          const hidden = words === "all" || isUnseen(p);
          const given = places.element(p, { anchor: table === null ? at(p.para) : tablePlace(table), hidden });
          if (words === "part" && !hidden) for (const { place } of given) parted.push(place);
          return given;
        });

    const envelope = new Envelope(body.part, before);
    envelope.reviews(
      body.changes,
      changes,
      own.filter((p) => p.kind === "comment"),
    );

    return {
      kept: { body: body.parted.stated(body.part), beside: parted },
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
        tables: body.tableCount,
      },
      tables: body.tablesRead,
      envelope: envelope.items,
      changes: changes.length,
      after: {
        ...envelope.unanchored,
        named: [places.count(body.part, UNPLACED[0]), places.count(body.part, UNPLACED[1])],
      },
      hides: ({ cover }) => cover !== null && covered(cover),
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

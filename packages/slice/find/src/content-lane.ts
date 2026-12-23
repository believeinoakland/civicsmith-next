// The lane of content: pieces already marked, cited or typed, which `slice/content` finds.
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { type ContentFound, type ContentSought, contentWhere } from "@civicsmith/slice-content";
import { documentParts, meets, type Verdict } from "./judging.ts";
import type { Found, LookIn } from "./looking.ts";
import type { Asked, FieldAsked, Way } from "./plan.ts";
import { isDocumentId } from "./reading.ts";
import { pieceVerdict, soughtOf } from "./sought.ts";
import { LaneUnreadable } from "./unreadable.ts";
import { LOOK_THINGS } from "./values.ts";

const PIECES = 200;

const ownParts = (way: Way): readonly FieldAsked[] =>
  way.filter((one): one is FieldAsked => one.by === "field" && one.of === "own");

/** How a piece stands to a part asked of it, whose words `contentWhere` was asked for. */
const ownOf =
  (piece: ContentFound["piece"]) =>
  (part: Asked): Verdict =>
    part.by === "words" ? [] : pieceVerdict(piece, [part]);

/** Where a look is: how many of the documents carried over are gone through, and the position in the next. */
type From = { readonly document: number; readonly after: string | null };

// canon:w5j55g — Search at content grain
export const lookInContent: LookIn<ContentFound> = (call, look) => {
  const [way = []] = look.ways;
  const { batch, earlier, enough } = look;
  const { scope } = look.ask;
  const parts = ownParts(way);
  const words = way.find((one) => one.by === "words")?.words ?? null;
  const sought = soughtOf(parts);
  if (sought === null) return { found: [], cut: false, next: null };
  const documents: readonly (Id<string> | null)[] = batch.documents ?? [null];
  const found: Found<ContentFound>[] = [];
  let through = 0;
  let { document: n, after } = (look.from ?? { document: 0, after: null }) as unknown as From;
  const place = (): JsonValue => ({ document: n, after });
  for (; n < documents.length; n++, after = null) {
    do {
      const page = contentWhere(
        call.state.given.contents,
        call.ctx,
        { ...sought, document: documents[n] ?? null, words },
        after,
        PIECES,
      );
      if (!page.ok) throw new LaneUnreadable("content", page.code);
      const { items } = page.value;
      call.facts.ready(
        documentParts([way, ...earlier]),
        items.map(({ piece }) => piece.document),
      );
      for (const one of items) {
        through += 1;
        const { piece } = one;
        if (call.facts.seen([piece.document]).length === 0) continue;
        if (!isAdmitted(piece.document)) continue;
        const verdict = meets(call, way, ownOf(piece), [piece.document]);
        if (verdict === false) continue;
        found.push({ id: `${piece.document} ${piece.address}`, thing: one, undetermined: verdict });
      }
      after = page.value.next;
      const isEnough = found.length > enough;
      if (!isEnough && through < LOOK_THINGS) continue;
      if (after === null) n += 1;
      if (n < documents.length) return { found: fresh(found), cut: !isEnough, next: place() };
      return { found: fresh(found), cut: false, next: null };
    } while (after !== null);
  }
  return { found: fresh(found), cut: false, next: null };

  function isAdmitted(id: Id<string>): boolean {
    if (!isDocumentId(id)) {
      const item = call.items([id]).get(id);
      return item !== undefined && scope.admitsItem(item);
    }
    const row = call.facts.rows.of(id);
    return row !== null && scope.admitsDocument(row);
  }

  /** Those not given by a way asked before. */
  function fresh(all: readonly Found<ContentFound>[]): readonly Found<ContentFound>[] {
    return all.filter(({ thing: { piece } }) => !earlier.some((before) => isMetBy(before, piece)));
  }

  function isMetBy(before: Way, piece: ContentFound["piece"]): boolean {
    const typed = before.find((one) => one.by === "words")?.words ?? null;
    const asked = soughtOf(ownParts(before));
    if (asked === null) return false;
    const isCited = ownParts(before).some(({ on }) => on?.field === "cited");
    // What a piece shows doesn't say what was typed of it or whether anything cites it: that is asked again of it.
    const isAsked =
      (typed === null && !isCited) || piecesOf(piece.document, { ...asked, words: typed }).has(piece.address);
    return isAsked && meets(call, before, ownOf(piece), [piece.document]) !== false;
  }

  function piecesOf(document: Id<string>, asked: ContentSought): ReadonlySet<string> {
    const addresses = new Set<string>();
    let from: string | null = null;
    do {
      const page = contentWhere(call.state.given.contents, call.ctx, { ...asked, document }, from, PIECES);
      if (!page.ok) throw new LaneUnreadable("content", page.code);
      for (const { piece } of page.value.items) addresses.add(piece.address);
      from = page.value.next;
    } while (from !== null);
    return addresses;
  }
};

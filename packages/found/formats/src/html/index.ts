// Web pages. A page is gone over once for what of it is content, and then read from where a piece begins.

import type { DocumentFacts } from "@civicsmith/found-passages";
import type { DocumentLink, DocumentRefusal, DocumentStructure, PieceBudget, Unread } from "../../contract.ts";
import type { CursorState } from "../cursor.ts";
import type { TextOpened, TextPiece, TextReader } from "../reader.ts";
import { sourceUnreadable } from "../source.ts";
import type { StructureStretch } from "../structure.ts";
import { partlyDecoded, TextView } from "../text/view.ts";
import { PieceRoom, refused, unread } from "../units.ts";
import { type Plan, planOf } from "./furniture.ts";
import { Links } from "./links.ts";
import { Paragraphs, type Place, placeOf, stateOf } from "./paragraphs.ts";
import { pageTitle } from "./title.ts";

/** What of a page its reading does not hold, or holds unjudged. */
// canon:8ghvb1 — Undetermined is a first-class answer
const unreadIn = ({ decoded, unended, overlong, untold, judged }: Plan): readonly Unread[] => [
  ...partlyDecoded(decoded),
  // What follows a tag that never ends is read as text; what follows a comment or a script that never ends is not.
  ...(unended === null ? [] : [unread("markup-unterminated", unended === "passed-over")]),
  // An element whose last attributes are not read is kept, whatever they would have made of it. But the content taken
  // for the page's may stand in one that is its navigation.
  ...(overlong > 0 ? [unread("tag-over-limit", untold, { count: overlong })] : []),
  ...(judged ? [] : [unread("furniture-kept", false)]),
];

const structure = (
  paragraphs: number,
  links: readonly DocumentLink[],
  unread: readonly Unread[],
): DocumentStructure => {
  const facts: DocumentFacts = {
    container: "web-page",
    pages: null,
    pageBoxes: null,
    paragraphs,
    slides: null,
    shapes: null,
    tables: null,
    sheets: null,
    parts: null,
    pageImages: null,
  };
  return {
    ok: true,
    facts,
    tables: null,
    named: [],
    images: null,
    imagesWhy: null,
    links,
    properties: null,
    envelope: [],
    active: null,
    unread,
  };
};

class WebPage implements TextOpened {
  readonly ok = true;
  readonly head: TextOpened["head"];
  private readonly view: TextView;
  private plan: Plan | null = null;
  // The page where the last piece left it, which the next most often goes on from.
  private left: { readonly place: Place; readonly at: Paragraphs } | null = null;
  constructor(view: TextView, title: string | null) {
    this.view = view;
    const { encoding, assumed, headReplaced: replaced, headDisagrees: disagree, head } = view;
    this.head = { title, dialect: null, encoding: { encoding, assumed, replaced, disagree }, head };
  }

  async units(state: CursorState | null, budget: PieceBudget | undefined): Promise<TextPiece | DocumentRefusal> {
    const { view } = this;
    const place = state === null ? null : placeOf(state, view.size);
    if (state !== null && place === null) return refused("cursor-differs");
    const plan = (this.plan ??= await planOf(view));
    if (plan === null) return sourceUnreadable;
    const { left } = this;
    this.left = null;
    const from = JSON.stringify(place);
    const page = left !== null && JSON.stringify(left.place) === from ? left.at : new Paragraphs(view, plan, place);
    const room = new PieceRoom(budget);
    for (;;) {
      const next = await page.peek();
      if (next === undefined) return sourceUnreadable;
      const total = view.bytes;
      if (next === null) {
        // A page is gone over whole wherever a piece of it begins, so all of it is judged at its end.
        const disagree = await view.disagreeing(0, total);
        if (disagree === undefined) return sourceUnreadable;
        const { replaced } = plan.decoded;
        const encoding = { encoding: view.encoding, assumed: view.assumed, replaced, disagree };
        return {
          ok: true,
          units: room.units,
          next: null,
          through: total,
          total,
          unread: [...unreadIn(plan), ...page.picturesTo()],
          totals: { ...page.totals, rows: null, encoding },
        };
      }
      if (!room.take(next.unit)) {
        this.left = { place: next.place, at: page };
        const through = next.place.at * view.width;
        const unread = page.picturesTo(next.place.at);
        return { ok: true, units: room.units, next: stateOf(next.place), through, total, unread, totals: null };
      }
      page.take();
    }
  }

  async structure(stretch: CursorState): Promise<StructureStretch | DocumentStructure | DocumentRefusal> {
    const place = stretch === null ? null : placeOf(stretch, this.view.size);
    if (stretch !== null && place === null) return refused("cursor-differs");
    const plan = (this.plan ??= await planOf(this.view));
    if (plan === null) return sourceUnreadable;
    // What a stretch before this gave of its first paragraph is links, and no units.
    const links = new Links(place?.given ?? 0);
    const page = new Paragraphs(this.view, plan, place === null ? null : { ...place, given: 0 }, links);
    for (;;) {
      const next = await page.peek();
      if (next === undefined) return sourceUnreadable;
      const after = links.next;
      if (after !== null && (links.ended || next === null))
        return { ok: true, lists: { links: links.all, unread: page.picturesTo(after.at) }, next: stateOf(after) };
      if (next === null) return structure(page.totals.paragraphs, links.all, [...unreadIn(plan), ...page.picturesTo()]);
      page.take();
    }
  }
}

/** Opens a web page. */
// canon:ctbwte — A paragraph of a captured web page is an indexed unit and can be cited
export const openHtml: TextReader = async (file) => {
  const view = TextView.of(file, "html");
  return view instanceof TextView ? new WebPage(view, await pageTitle(view)) : view;
};

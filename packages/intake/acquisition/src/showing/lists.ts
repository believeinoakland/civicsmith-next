// The lists that tell of a document's text without being it: what was not read, the pictures beside it and their tries,
// its pages, its readings, the lines an engine read, and what the file holds beside its text.
import type { Extent } from "@civicsmith/found-passages";
import type { Chain } from "@civicsmith/found-text-chain";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type * as C from "../../contract.ts";
import { aboutOf, besideAfter, isUnreadFor, linesAfter, pagesAfter, unreadAfter } from "../body.ts";
import { coverageAt } from "../coverage.ts";
import { chainOf, completeOf, type ReadingRow, readingLong, readingsBefore } from "../documents.ts";
import type { Handlers } from "../ops.ts";
import type { SHOWING_OPS } from "../ops-showing.ts";
import { pageOf } from "../pages.ts";
import { askable, type PictureRow, pictureAt, picturesAfter, pictureTriesBefore } from "../pictures.ts";
import { capAt, placeIn, WHOLE } from "../places.ts";
import type { Order } from "../positions.ts";
import { documentInUse, type HeldText, isRegister, textInUse } from "../standing.ts";
import type { State } from "../state.ts";
import type { BodyOf } from "../units.ts";
import { accept, plain, refuse } from "../values.ts";

/** A chain's steps as an op answers them. */
const chainShown = (chain: Chain): C.ChainShown => plain(chain) as C.ChainShown;
/** How many rows are read at once where one may be long. */
const FEW = 8;
/** An item that holds much of what this program says, such as the marks of a page, is bounded by its whole length. */
const whole = (item: object): string => JSON.stringify(item);
const numberAt = (after: Order | null, start: number): number => (after === null ? start : Number(after[0]));
const pairAt = (after: Order | null): readonly [number, number] | null =>
  after === null ? null : [Number(after[0]), Number(after[1])];

function pictureShown(state: State, held: HeldText, one: PictureRow): C.PictureShown {
  const base = { picture: one.place, at: one.anchor, askable: askable(state, one) };
  if (one.words !== null) {
    const cap = capAt(state, held, one.place);
    if (one.unit === null || cap === null) throw new TypeError("acquisition: a picture's words have no unit or chain");
    const { producer, chain, partlyLegible, digestChecked, asked } = one.words;
    const read = { unit: one.unit, producer, chain: chainShown(chain), cap, partlyLegible, digestChecked, asked };
    return { ...base, words: { are: "read", ...read, triedSince: one.triedSince } };
  }
  if (one.unread === null) throw new TypeError("acquisition: a picture is neither read nor unread");
  return { ...base, words: { are: "unread", ...one.unread } };
}
/** Whether a page whose text was read may show pictures that could not be listed, as `unreadOf` says of it. */
function picturesUndetermined(state: State, of: BodyOf): boolean {
  const most = 200;
  for (let after: readonly [number, number] | null = null; ; ) {
    const rows = unreadAfter(state, of, after, most);
    if (rows.some(({ item }) => item.of === "page_in_part" && item.picturesUndetermined)) return true;
    const last = rows.at(-1);
    if (last === undefined || rows.length < most) return false;
    after = [last.seq, last.n];
  }
}

const readingPast = (state: State, one: ReadingRow): C.ReadingPast => {
  const { document, reading, build, counts, asked, why } = one;
  if (one.ended === null) throw new TypeError("acquisition: a reading that goes on was listed as past");
  const chain = chainOf(state, document, reading);
  return {
    reading,
    at: one.ended,
    build,
    chain: chain === null ? null : chainShown(chain),
    counts,
    compared: readingLong(state, document, reading, "compared"),
    asked,
    complete: completeOf(state, one),
    producers: readingLong(state, document, reading, "producers") ?? [],
    why,
    current: one.stands === "current",
  };
};

/** What of a thing beside the text the file itself says. */
function besideWords(item: C.BesideItem): string {
  const words = (...said: readonly (string | null)[]): string => said.filter((one) => one !== null).join("");
  switch (item.of) {
    case "name":
      return item.name;
    case "link":
      return words(item.target);
    case "envelope":
      return words(item.author, item.date, item.text);
    case "active":
      return words(item.part);
    default:
      return "";
  }
}

/** The place `linesOf` is asked about, as `placeIn` judges it. */
const linesPlace = (of: { readonly page: number } | { readonly picture: JsonValue }): JsonValue | Extent =>
  "picture" in of ? of.picture : { kind: "pdf-page", ref: `page ${of.page + 1}`, page: of.page };

type Lists = "unreadOf" | "picturesOf" | "pictureTriesOf" | "pagesOf" | "readingsOf" | "linesOf" | "besideText";
export const lists: Pick<Handlers<typeof SHOWING_OPS>, Lists> = {
  unreadOf: async (state, ctx, { document, after, limit }) => {
    const held = textInUse(state, ctx, document);
    if (!held.ok) return held;
    return pageOf(
      state,
      ctx,
      { list: ["unread_of", held.value.document], after, limit },
      (from, most) => unreadAfter(state, held.value, pairAt(from), most),
      ({ seq, n, item }) => ({ order: [seq, n], item }),
    );
  },

  picturesOf: async (state, ctx, { document, after, limit }) => {
    const held = textInUse(state, ctx, document);
    if (!held.ok) return held;
    const page = pageOf(
      state,
      ctx,
      { list: ["pictures_of", held.value.document], after, limit },
      (from, most) => picturesAfter(state, held.value, pairAt(from), most),
      (one) => ({ order: one.order, item: pictureShown(state, held.value, one) }),
    );
    return page.ok ? accept({ ...page.value, undetermined: picturesUndetermined(state, held.value) }) : page;
  },

  pictureTriesOf: async (state, ctx, { document, picture, after, limit }) => {
    const held = textInUse(state, ctx, document);
    if (!held.ok) return held;
    const place = placeIn(state, held.value, picture);
    if (!place.ok && place.code === "place_malformed") return refuse("place_malformed");
    const shown = place.ok ? pictureAt(state, held.value, place.value) : null;
    if (shown === null) return refuse("picture_absent");
    return pageOf(
      state,
      ctx,
      { list: ["picture_tries", held.value.document, shown.picture], after, limit },
      (from, most) =>
        pictureTriesBefore(state, held.value.document, shown.picture, numberAt(from, Number.MAX_SAFE_INTEGER), most),
      ({ n, asked, ended, producer, gave }) => ({
        order: [n],
        item: {
          asked,
          ended,
          producer,
          gave:
            gave.gave === "words"
              ? {
                  gave: "words" as const,
                  chain: chainShown(gave.chain),
                  digest: gave.digest,
                  current: n === shown.wordsTry,
                }
              : gave,
        },
      }),
    );
  },

  pagesOf: async (state, ctx, { document, after, limit }) => {
    const held = textInUse(state, ctx, document);
    if (!held.ok) return held;
    return pageOf(
      state,
      ctx,
      { list: ["pages_of", held.value.document], after, limit, says: whole, atOnce: FEW },
      (from, most) => pagesAfter(state, held.value, numberAt(from, -1), most),
      ({ record, digestChecked }) => ({
        order: [record.page],
        item: { ...record, digestChecked } as C.PageShown,
      }),
    );
  },

  readingsOf: async (state, ctx, { document, after, limit }) => {
    const one = documentInUse(state, ctx, document);
    if (!one.ok && one.code !== "nothing_captured") return refuse(one.code, one);
    // A source never captured has had no reading, and of a register's kept file `textOf` tells none either.
    const read = one.ok && !isRegister(state, one.value.document) ? one.value.document : null;
    return pageOf(
      state,
      ctx,
      { list: ["readings_of", document], after, limit, says: whole, atOnce: FEW },
      (from, most) => (read === null ? [] : readingsBefore(state, read, numberAt(from, Number.MAX_SAFE_INTEGER), most)),
      (row) => ({ order: [row.n], item: readingPast(state, row) }),
    );
  },

  linesOf: async (state, ctx, { document, of, after, limit }) => {
    const held = textInUse(state, ctx, document);
    if (!held.ok) return held;
    const place = placeIn(state, held.value, linesPlace(of));
    if (!place.ok) return place;
    const picture = "picture" in of ? pictureAt(state, held.value, place.value) : null;
    if ("picture" in of && picture === null) return refuse("picture_absent");
    const read = picture !== null ? { picture: picture.picture } : { page: "page" in of ? of.page : -1 };
    return pageOf(
      state,
      ctx,
      {
        list: ["document_lines", held.value.document, "picture" in read ? read.picture : read.page],
        after,
        limit,
        says: ({ text }) => text,
      },
      (from, most) => linesAfter(state, held.value, read, numberAt(from, -1), most),
      ({ at, line }) => ({ order: [at], item: line }),
    );
  },

  besideText: async (state, ctx, { document, what, after, limit }) => {
    const held = textInUse(state, ctx, document);
    if (!held.ok) return held;
    const { properties, lookedFor } = aboutOf(state, held.value);
    // What the file says of itself goes with every page, so it takes its share of what each holds.
    let beside = properties === null ? "" : Object.values(properties).join("");
    const says = (item: C.BesideItem): string => {
      const words = beside + besideWords(item);
      beside = "";
      return words;
    };
    const page = pageOf(
      state,
      ctx,
      { list: ["beside_text", held.value.document, what], after, limit, says, atOnce: FEW },
      (from, most) => besideAfter(state, held.value, what, numberAt(from, -1), most),
      ({ at, item }) => ({ order: [at], item }),
    );
    if (!page.ok) return page;
    // What stands on a page or in a part that nobody opened was looked for by none, whether or not text is missing there,
    // and a reader may state of links alone that not all of them are held.
    const { unopened } = coverageAt(state, held.value, WHOLE).missing;
    const isPart = unopened || (what === "link" && isUnreadFor(state, held.value, "links-unread"));
    return accept({ ...page.value, properties, lookedFor: lookedFor.includes(what) && !isPart });
  },
};

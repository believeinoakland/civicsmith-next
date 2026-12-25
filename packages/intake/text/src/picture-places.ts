// Which pictures stand beside a document's text, and where. A picture is named by one place whatever it is asked for or
// cited as, and `spot` is that place's form.
import type { StructureLists, Unread } from "@civicsmith/found-formats";
import type { Extent, ImageExtent, Rect } from "@civicsmith/found-passages";
import type { PageRecord } from "@civicsmith/found-reading";
import { sql } from "@civicsmith/kernel-store";
import { missedOf, pagesIn, spotOf } from "./held.ts";
import type { Body, State } from "./state.ts";
import { BESIDE, MISSED } from "./tables.ts";
import { unpacked } from "./values.ts";

/** One picture beside a text. `at` is the one place that shows it, `null` where the file ties it to none; `after` how
 *  many pictures stand before it on its page, or in a document without pages. */
export type Beside = {
  readonly spot: string;
  readonly place: ImageExtent;
  readonly at: Extent | null;
  readonly after: number;
  /** Whether an engine can be given it. */
  // canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
  readonly readable: boolean;
};

/** A picture's place as text, which its words are cited at. */
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
const asText = (place: ImageExtent): ImageExtent => ({ ...place, citedAs: "text" });
/** The one form of a picture's place, `null` for a place of any other kind. */
export const spotOfPicture = (place: Extent): string | null => (place.kind === "image" ? spotOf(asText(place)) : null);

/** Each picture a page paints beside its text, whose words are not among it: as often as it is painted. */
export const paintedBeside = ({
  page,
  marks,
}: PageRecord): readonly { readonly spot: string; readonly place: ImageExtent; readonly rect: Rect }[] =>
  marks.flatMap(({ reason, rect }) => {
    if (reason !== "image-unread" || rect === undefined) return [];
    const place = asText({ kind: "image", ref: `image on page ${page + 1}`, page, rect, space: "user" });
    return [{ spot: spotOf(place), place, rect }];
  });
/** The pictures the text of a page shows, by its account; the same place twice is one of several there. A page that
 *  has no text is a page, and no picture beside one. */
function* paintedOn(state: State, body: Body, encrypted: boolean): Generator<Omit<Beside, "after">> {
  for (const { record } of pagesIn(state, body)) {
    if (record.glyphs === 0 || record.unreadPictures === 0) continue;
    const { page } = record;
    const found = new Map<string, { readonly place: ImageExtent; count: number }>();
    for (const { spot, place } of paintedBeside(record)) {
      const seen = found.get(spot);
      if (seen === undefined) found.set(spot, { place, count: 1 });
      else seen.count += 1;
    }
    const at: Extent = { kind: "pdf-page", ref: `p. ${page + 1}`, page };
    for (const [spot, { place, count }] of found) yield { spot, place, at, readable: count === 1 && !encrypted };
  }
}
type ImageRef = NonNullable<StructureLists["images"]>[number];
/** The kinds of picture an engine is given (`picturePixels` of `found/images`). */
const DECODED: readonly string[] = ["image/jpeg", "image/png"];
/** The places of a document without pages that show a picture, as its reader stated them. */
export const showing = (state: State, body: Body): readonly Unread[] =>
  missedOf(state, body).flatMap((missed) =>
    missed.of === "part" && missed.said.code === "picture-unread" ? [missed.said] : [],
  );
/** The pictures of an office file: the members of its container, where any place shows one. The file says which member
 *  stands where only when there is one of each. */
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
export function* containedIn(state: State, body: Body): Generator<Omit<Beside, "after">> {
  const images = state
    .rows(sql`SELECT item FROM ${BESIDE[body.side]} WHERE body = ${body.body} AND list = 'images' ORDER BY n`)
    .map(({ item }) => unpacked(String(item)) as ImageRef);
  if (images.length === 0) return;
  const shown = showing(state, body);
  if (shown.length === 0) return;
  const found = new Map(images.map((image) => [String(image.part), image]));
  const only = found.size === 1 && shown.length === 1 ? (shown[0]?.at ?? null) : null;
  for (const { ref, part, mime } of found.values()) {
    const place = asText({ kind: "image", ref, part });
    yield { spot: spotOf(place), place, at: only, readable: DECODED.includes(mime) };
  }
}
/** Every picture beside a text, in the document's order. */
export function* picturesBeside(state: State, body: Body): Generator<Beside> {
  let [page, after]: [number | undefined, number] = [undefined, 0];
  for (const one of paintedOn(state, body, isEncrypted(state, body))) {
    if (one.place.page !== page) [page, after] = [one.place.page, 0];
    yield { ...one, after: after++ };
  }
  after = 0;
  for (const one of containedIn(state, body)) yield { ...one, after: after++ };
}
const isEncrypted = (state: State, body: Body): boolean =>
  state.rows(
    sql`SELECT 1 FROM ${MISSED[body.side]} WHERE body = ${body.body} AND of = 'note' AND said ->> '$.code' = 'encrypted' LIMIT 1`,
  ).length > 0;

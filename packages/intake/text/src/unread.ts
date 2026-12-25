// The reads of what was not read of a document, of its pages and the pictures beside its text, and of the readings it
// has had.
import type { PageProducer } from "@civicsmith/found-reading";
import { derivationCap } from "@civicsmith/found-text-chain";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { keyAfter, type Listed, type PageAsked, pageOf, placeGiven, textFor } from "./asking.ts";
import { outOfUse } from "./gate.ts";
import { accountFrom, pagesIn, producersOf, says, type Tried, wordsRead } from "./held.ts";
import { completeOf, type Key, mayMiss, missingOf, picturesLeft } from "./missing.ts";
import { type Beside, picturesBeside, spotOfPicture } from "./picture-places.ts";
import { askableOf, lastTries, unreadBy } from "./pictures.ts";
import { chainShown } from "./stands.ts";
import type { Body, State } from "./state.ts";
import { PAGE, PICTURE_TRY, READING } from "./tables.ts";
import { accept, refuse, unpacked } from "./values.ts";

type Answer<T, K extends string> = Promise<Outcome<T, K, OffendingItems>>;
type OfText = C.NoText | "document_unknown" | "document_not_in_use" | "position_malformed";

/** A page of what is listed of a document's text, from the position asked. */
function listed<T>(
  state: State,
  ctx: CallContext,
  name: string,
  asked: PageAsked,
  items: (body: Body, after: Key | null) => Iterable<Listed<T>>,
): Outcome<C.AcquisitionPage<T> & { readonly body: Body }, OfText, OffendingItems> {
  const text = textFor(state, ctx, asked.document);
  if (!text.ok) return text;
  const list = `${name} ${asked.document}`;
  const after = keyAfter(list, asked.after);
  if (!after.ok) return after;
  return accept({ ...pageOf(ctx, list, after.value, asked.limit, items(text.value, after.value)), body: text.value });
}

export async function unreadRun(
  state: State,
  ctx: CallContext,
  asked: PageAsked,
): Answer<C.AcquisitionPage<C.UnreadItem>, OfText> {
  const page = listed(state, ctx, "unread", asked, (body, after) =>
    missingOf(state, body, { from: after === null ? 0 : after[0] === 0 ? (after[1] ?? 0) : Number.MAX_SAFE_INTEGER }),
  );
  return page.ok ? accept({ items: page.value.items, next: page.value.next }) : page;
}

// ---- pages ----

export async function pagesRun(
  state: State,
  ctx: CallContext,
  asked: PageAsked,
): Answer<C.AcquisitionPage<C.PageShown>, OfText> {
  const page = listed(state, ctx, "pages", asked, (body, after) => pagesShown(state, body, after?.[0] ?? 0));
  return page.ok ? accept({ items: page.value.items, next: page.value.next }) : page;
}
function* pagesShown(state: State, body: Body, from: number): Generator<Listed<C.PageShown>> {
  const read = wordsRead(state, body);
  for (const { record, digestChecked } of pagesIn(state, body, from)) {
    const item = { ...record, unreadPictures: picturesLeft(record, read), digestChecked };
    yield { key: [record.page], item: item as C.PageShown };
  }
}

// ---- pictures ----

export async function picturesRun(
  state: State,
  ctx: CallContext,
  asked: PageAsked,
): Answer<C.AcquisitionPage<C.PictureShown> & { readonly undetermined: boolean }, OfText> {
  const page = listed(state, ctx, "pictures", asked, (body) => picturesShown(state, body));
  if (!page.ok) return page;
  const { body, items, next } = page.value;
  return accept({ items, next, undetermined: mayShowMore(state, body) });
}
function* picturesShown(state: State, body: Body): Generator<Listed<C.PictureShown>> {
  const read = wordsRead(state, body);
  const tries = lastTries(state, body.document);
  for (const beside of picturesBeside(state, body)) {
    const last = tries.get(beside.spot);
    const words = read.get(beside.spot);
    const item = {
      picture: beside.place,
      at: beside.at,
      words:
        words === undefined
          ? { are: "unread", ...unreadShown(state, beside, last), asked: last?.asked ?? null }
          : {
              are: "read",
              unit: words.unit.n,
              producer: words.read.producer,
              chain: chainShown(words.chain),
              cap: derivationCap(words.chain),
              partlyLegible: words.read.partlyLegible,
              digestChecked: words.digestChecked,
              asked: words.asked,
              triedSince:
                last === undefined || last.n === words.unit.tried
                  ? null
                  : { ...unreadShown(state, beside, last), asked: last.asked },
            },
      askable: askableOf(state, beside),
    };
    yield { key: [beside.after], item: item as unknown as C.PictureShown };
  }
}
const unreadShown = (state: State, beside: Beside, last: Tried | undefined) => ({
  ...unreadBy(state, beside, last),
  refusal: last === undefined || last.read.ok ? null : last.read.refusal,
});
/** Whether a document may show pictures that are not listed. A web page lists none: one served beside it is a document of
 *  its own, and one in its markup has no place it could be named by. */
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
function mayShowMore(state: State, body: Body): boolean {
  if (says(state, body, "profile")?.format.format === "html") return false;
  const [unlisted] = state.rows(
    sql`SELECT 1 FROM ${PAGE[body.side]} WHERE body = ${body.body} AND record ->> '$.pictures' IS NULL LIMIT 1`,
  );
  return unlisted !== undefined || mayMiss(state, body, "images");
}

export async function triesRun(
  state: State,
  ctx: CallContext,
  asked: PageAsked & { readonly picture: JsonValue },
): Answer<C.AcquisitionPage<C.PictureTry>, OfText | C.PlaceMalformed | C.PictureAbsent> {
  const { document, limit } = asked;
  const text = textFor(state, ctx, document);
  if (!text.ok) return text;
  const place = placeGiven(asked.picture);
  if (!place.ok) return place;
  const spot = spotOfPicture(place.value);
  const beside = [...picturesBeside(state, text.value)].find((one) => one.spot === spot);
  if (beside === undefined) return refuse("picture_absent");
  const list = `tries ${document} ${beside.spot}`;
  const after = keyAfter(list, asked.after);
  if (!after.ok) return after;
  const current = wordsRead(state, text.value).get(beside.spot)?.unit.tried ?? null;
  const tries = state
    .rows(
      sql`SELECT n, asked, ended, read, digest FROM ${PICTURE_TRY} WHERE document = ${document} AND spot = ${beside.spot} ORDER BY n DESC`,
    )
    .map((row) => ({ key: [-Number(row.n)], item: tryShown(row, current) }));
  return accept(pageOf(ctx, list, after.value, limit, tries));
}
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
function tryShown({ n, asked, ended, read, digest }: Row, current: number | null): C.PictureTry {
  const gave = unpacked(String(read)) as Tried["read"];
  return {
    asked: unpacked(String(asked)),
    ended,
    producer: gave.producer,
    gave: gave.ok
      ? { gave: "words", chain: chainShown(gave.chain), digest, current: n === current }
      : { gave: "nothing", why: gave.unread, refusal: gave.refusal },
  } as C.PictureTry;
}

// ---- readings ----

export async function readingsRun(
  state: State,
  ctx: CallContext,
  asked: PageAsked,
): Answer<C.AcquisitionPage<C.ReadingPast>, "document_unknown" | "document_not_in_use" | "position_malformed"> {
  const document = asked.document as Id<string>;
  const refused = outOfUse(state, ctx, document);
  if (refused !== null) {
    const { code, ...detail } = refused;
    // A source that was cited and not captured has had no reading.
    return code === "nothing_captured" ? accept({ items: [], next: null }) : { ...detail, code };
  }
  const list = `readings ${document}`;
  const after = keyAfter(list, asked.after);
  if (!after.ok) return after;
  return accept(pageOf(ctx, list, after.value, asked.limit, readingsShown(state, document, after.value)));
}
/** Every reading a document has had, newest first. What its text alone tells of one is read from that text while it is
 *  there, and stands in its account once it is gone. */
// canon:7kjcr1 — Reading provenance
function* readingsShown(state: State, document: Id<string>, after: Key | null): Generator<Listed<C.ReadingPast>> {
  const before = after === null ? Number.MAX_SAFE_INTEGER : -(after[0] ?? 0);
  const told = state.told(document);
  const texts = new Map(state.bodiesOf(document).map((body) => [body.reading as string, body]));
  const rows = state.rows(
    sql`SELECT * FROM ${READING.held} WHERE document = ${document} AND n < ${before} ORDER BY n DESC`,
  );
  for (const row of rows) {
    const reading = String(row.reading);
    const { at, build, chain, counts, compared, asked, why } = accountFrom(row);
    const body = texts.get(reading);
    if (row.complete === null && body === undefined)
      throw new Error("text: a reading that is past was left no account");
    const item = {
      reading,
      at,
      build,
      chain: chain === null ? null : chainShown(chain),
      counts,
      compared,
      asked,
      complete: row.complete ?? completeOf(state, body as Body),
      producers:
        row.producers === null
          ? producersOf(state, body as Body)
          : (unpacked(String(row.producers)) as readonly PageProducer[]),
      why,
      current: told?.reading === reading,
    };
    yield { key: [-Number(row.n)], item: item as unknown as C.ReadingPast };
  }
}

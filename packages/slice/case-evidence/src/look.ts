// A look through one document for what it tells of a person: what is found there, what a member says of each, and the
// copy in which all the rest is covered.
import { readExtent } from "@civicsmith/found-passages";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import {
  type CoveredCopy,
  type CoverUnmade,
  carry,
  coverDocument,
  isWebAddress,
  type PrintedDetails,
  printedDetails,
  type ToCover,
  wasPublic,
} from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { nameOf } from "./declare.ts";
import { askedOf, contributorOn, doorFor } from "./door.ts";
import { isPhoto, materialIn } from "./material.ts";
import { behindOf, isObservation, reachIn, seesMaterial } from "./reach.ts";
import { type Look, lookActOf, lookOf, namesInside, readingNow, saidBefore } from "./said.ts";
import { type Here, moved, runIn, type State } from "./state.ts";
import { LOOK } from "./tables.ts";
import { accept, asJson, json, refuse, refuseFor } from "./values.ts";

/** Whether a draft's case would carry a document, or an archive that holds it or that one of its documents was cut from, as
 *  the caller may see. A photo's people
 *  are its marks', an observation is its author's own words, and a register's file never travels: none is looked
 *  through here. */
async function carries(state: State, ctx: CallContext, door: Here, id: string): Promise<Id<string> | null> {
  const document = id as Id<string>;
  if (isObservation(id) || !seesMaterial(state, ctx, document)) return null;
  const reach = await reachIn(state, ctx, askedOf(door));
  const seen = reach.materials.filter((one) => one.seen).map(({ material }) => material);
  if (seen.includes(document)) {
    const [one] = (await materialIn(state, ctx, reach, [document])).materials;
    return one === undefined || !("own" in one) || one.is === "photo" || one.travels.as === "register_extract"
      ? null
      : document;
  }
  const archives = new Set(seen.flatMap((one) => [one, ...behindOf(state, one, "unpacked")]));
  const isHeld = archives.has(document) || behindOf(state, document, "unpacked").some((one) => archives.has(one));
  if (!isHeld) return null;
  const [travels] = await carry(state.given.renditions, ctx, [document], () => null);
  return travels == null || isPhoto(travels) || travels.as === "register_extract" ? null : document;
}

type Read = { readonly told: PrintedDetails; readonly why: C.HomeDetailsShown["notLookedThrough"] };
/** What of a person is printed in a document; or that it could not be looked through, and why. */
async function readIn(state: State, ctx: CallContext, document: Id<string>) {
  const read = await printedDetails(state.given.renditions, ctx, document);
  if (read.ok) return accept<Read>({ told: read.value, why: null });
  if (read.code === "not_looked_through" && read.why !== undefined)
    return accept<Read>({ told: { details: [], readsStreets: false, unread: [], unheaded: [] }, why: read.why });
  return read.code === "files_unavailable" || read.code === "document_not_in_use"
    ? refuse(read.code)
    : refuse("not_in_the_case");
}

type Copy = { readonly copy: CoveredCopy | null; readonly cannot: CoverUnmade | null };
/** The copy that would travel by the look that counts. Until somebody has looked there is none. */
async function copyBy(state: State, ctx: CallContext, document: Id<string>, look: Look | null) {
  if (look === null || look.lists === true || look.covers.length === 0)
    return accept<Copy>({ copy: null, cannot: null });
  const made = await coverDocument(state.given.renditions, ctx, document, look.covers);
  if (made.ok) return accept<Copy>({ copy: made.value, cannot: null });
  if (made.code === "cover_refused") return accept<Copy>({ copy: null, cannot: made.why ?? null });
  return made.code === "files_unavailable" || made.code === "document_not_in_use"
    ? refuse(made.code)
    : refuse("not_in_the_case");
}

/** How a document stands in a draft's case, by what was read in it and by the look that counts now. */
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
function shownBy(
  state: State,
  door: Here,
  document: Id<string>,
  { told, why }: Read,
  { copy, cannot }: Copy,
): C.HomeDetailsShown {
  const look = lookOf(state, door.here, document);
  const { notPersonal, marked } = saidBefore(state, door.here, document);
  const isStated = (key: string) => notPersonal.includes(key);
  const publicBy = wasPublic(state.given.renditions, document)
    ? { by: "record" as const }
    : look === null || look.publicAt === null
      ? null
      : { by: "member" as const, where: look.publicAt };
  const lists = publicBy === null ? (look?.lists ?? null) : null;
  const answer = {
    document,
    found: told.details.map((one) => ({
      ...one,
      inTheCase: {
        as: isStated(one.key) ? "not_personal" : publicBy !== null ? "public" : "covered",
      } as const,
    })),
    marked,
    publicBy,
    lists,
    unread: told.unread,
    unheaded: told.unheaded,
    readsStreets: told.readsStreets,
    notLookedThrough: why,
    holds: namesInside(state, document),
    checked: look === null ? null : { by: look.by, at: look.at },
    copy,
    cannot,
  };
  const shown = state.sealed(door.project, "home", [
    answer,
    lookActOf(state, door.here, document),
    readingNow(state, document),
  ]);
  return asJson({ ...answer, shown }) as unknown as C.HomeDetailsShown;
}

type Asked = C.DraftNamed & { readonly document: string };
async function standsNow(state: State, ctx: CallContext, door: Here, id: string) {
  const document = await carries(state, ctx, door, id);
  if (document === null) return refuse("not_in_the_case");
  const read = await readIn(state, ctx, document);
  if (!read.ok) return read;
  const copy = await copyBy(state, ctx, document, lookOf(state, door.here, document));
  if (!copy.ok) return copy;
  // The document may have gone from the caller's sight, or the draft from them, while its file was read.
  if (!seesMaterial(state, ctx, document)) return refuse("not_in_the_case");
  return accept({ document, read: read.value, shown: shownBy(state, door, document, read.value, copy.value) });
}

export async function homeRun(state: State, ctx: CallContext, args: Asked) {
  const door = doorFor(state, ctx, args);
  if (!door.ok) return door;
  const stands = await standsNow(state, ctx, door.value, args.document);
  if (!stands.ok) return stands;
  const again = doorFor(state, ctx, args);
  return again.ok ? accept(stands.value.shown) : again;
}

/** The page or picture a place is on, by which an area marked there takes out what stands there without a place. */
const pageOf = (extent: unknown): number | null => {
  const { page } = (extent ?? {}) as { readonly page?: unknown };
  return typeof page === "number" ? page : null;
};
/** Every place a look covers. In a document that was public, by the record or as the member says, it is what was marked
 *  and nothing else, and of a list that wasn't there is no copy. In any other: where each thing found stands that is not said to be no person's, and what was marked.
 *  What has no place of its own is covered by its whole page, or by an area marked for it, as the same kind of thing: one
 *  marked for an address, or for another number, says nothing of a number that stands elsewhere on the page. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
function coversOf(
  told: PrintedDetails,
  { notPersonal, marked }: Pick<Look, "notPersonal" | "marked">,
  as: "public" | "private_list" | "other",
) {
  if (as !== "other") return accept(as === "public" ? marked : []);
  const covers = new Map<string, ToCover>();
  /** Each area marked, once. */
  const areas = new Map(
    marked.flatMap(({ what, place }) =>
      place.at === "area" ? [[json([what, place.page, place.box]), { what, page: place.page }] as const] : [],
    ),
  );
  /** How many things of a kind stand on a page without a place, as far as they were gone through. */
  const placeless = new Map<string, number>();
  for (const [index, { key, what, stands }] of told.details.entries()) {
    if (notPersonal.includes(key)) continue;
    for (const { at, places } of stands) {
      for (const place of places) covers.set(json({ what, place }), { what, place });
      if (places.length > 0) continue;
      const page = pageOf(at);
      if (marked.some(({ place }) => place.at === "page" && place.page === page)) continue;
      const nth = (placeless.get(`${what} ${page}`) ?? 0) + 1;
      placeless.set(`${what} ${page}`, nth);
      const its = [...areas.values()].filter((one) => one.what === what && (page === null || one.page === page));
      if (its.length < nth) return refuseFor("detail_unplaced", { name: "place", value: index });
    }
  }
  for (const one of marked) covers.set(json(one), one);
  return accept([...covers.values()]);
}

const isCount = (value: unknown): boolean => Number.isSafeInteger(value) && Number(value) >= 0;
/** A mark as it is kept and told: a passage by what `found/passages` reads of it, its name worked out from where it is and
 *  not taken as it was sent; `null` for what is no place, and for a hidden detail of a document of which no copy is asked
 *  for, since only that would judge its name. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:ca9j12 — An extent names its kind and carries a form a person can read
function asRead({ what, place }: ToCover, isCopied: boolean): ToCover | null {
  switch (place.at) {
    case "extent": {
      const read = readExtent(place.extent);
      const { chars } = place;
      const isPart = chars !== undefined && Array.isArray(chars) && chars.length === 2 && chars.every(isCount);
      if (!read.ok || (chars !== undefined && !isPart)) return null;
      return { what, place: { at: "extent", extent: asJson(read.extent), ...(isPart ? { chars } : {}) } };
    }
    case "page":
      return isCount(place.page) ? { what, place: { at: "page", page: place.page } } : null;
    case "area": {
      const { page, box } = place;
      const isBox = Array.isArray(box) && box.length === 4 && box.every(Number.isFinite);
      return isCount(page) && isBox ? { what, place: { at: "area", page, box } } : null;
    }
    case "metadata":
      return isCopied && typeof place.field === "string"
        ? { what, place: { at: "metadata", field: place.field } }
        : null;
    default:
      return null;
  }
}

/** Whose code says why no copy could be made. */
const ownerOf = (why: CoverUnmade) =>
  nameOf(why.by === "redaction" ? "found-redaction" : why.code === "still_shown" ? "slice-renditions" : "found-images");

// canon:343836 — A write over a stale base is never silently applied
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
export async function checkRun(
  state: State,
  ctx: CallContext,
  args: Asked & {
    readonly shown: string;
    readonly notPersonal: readonly string[];
    readonly marked: readonly ToCover[];
    readonly lists: boolean | null;
    readonly publicAt: C.WhereToGet | null;
  },
) {
  const door = contributorOn(state, ctx, args);
  if (!door.ok) return door;
  const stands = await standsNow(state, ctx, door.value, args.document);
  if (!stands.ok) return stands;
  const { document, read, shown } = stands.value;
  if (shown.shown !== args.shown) return refuse("shown_moved");
  // Nobody can say of names that weren't shown that no person's home stands in them.
  if (shown.holds?.whole === false) return refuse("files_unavailable");
  const { project, here } = door.value;
  const known = new Set(read.told.details.map(({ key }) => key));
  const strange = args.notPersonal.findIndex((key) => !known.has(key));
  if (strange >= 0)
    return refuseFor("detail_unknown", { name: "field", code: "not_personal" }, { name: "place", value: strange });
  // Of a document that was public nothing more is asked, so nothing more is kept.
  const isOnRecord = wasPublic(state.given.renditions, document);
  const publicAt = isOnRecord ? null : args.publicAt;
  if (publicAt !== null && "address" in publicAt && !isWebAddress(publicAt.address)) return refuse("address_malformed");
  const lists = isOnRecord || publicAt !== null ? null : args.lists;
  if (!isOnRecord && publicAt === null && lists === null) return refuse("lists_unsaid");
  const marked: ToCover[] = [];
  for (const [value, sent] of args.marked.entries()) {
    const one = asRead(sent, lists !== true);
    if (one === null) return refuseFor("detail_unknown", { name: "field", code: "marked" }, { name: "place", value });
    marked.push(one);
  }
  const covers = coversOf(
    read.told,
    { notPersonal: args.notPersonal, marked },
    isOnRecord || publicAt !== null ? "public" : lists === true ? "private_list" : "other",
  );
  if (!covers.ok) return covers;
  const over = { act: lookActOf(state, here, document), reading: readingNow(state, document) };
  let copy: Copy = { copy: null, cannot: null };
  if (covers.value.length > 0) {
    const made = await coverDocument(state.given.renditions, ctx, document, covers.value);
    if (!made.ok) {
      if (made.code === "files_unavailable" || made.code === "document_not_in_use") return refuse(made.code);
      if (made.code !== "cover_refused") return refuse("not_in_the_case");
      const { why } = made;
      const at =
        why?.by === "redaction" && why.code === "place_unknown" && why.place !== null
          ? marked.findIndex((one) => json(one) === json(why.place))
          : -1;
      if (at >= 0) return refuseFor("detail_unknown", { name: "field", code: "marked" }, { name: "place", value: at });
      return why === undefined
        ? refuse("cover_refused")
        : refuseFor("cover_refused", { name: "why", code: why.code, owner: ownerOf(why) });
    }
    copy = { copy: made.value, cannot: null };
  }
  return state.transact(ctx, project, (tx) => {
    const again = contributorOn(state, ctx, args);
    if (!again.ok) return again;
    if (!seesMaterial(state, ctx, document)) return refuse("not_in_the_case");
    // Another look, or another reading of the document, while the copy was made.
    const isMoved = lookActOf(state, here, document) !== over.act || readingNow(state, document) !== over.reading;
    if (isMoved || wasPublic(state.given.renditions, document) !== isOnRecord) return refuse("shown_moved");
    const act = moved(state, tx, project, { draft: here.draft, did: "cover", material: document });
    runIn(
      tx,
      sql`INSERT INTO ${LOOK} (project, act, draft, document, reading, not_personal, marked, covers, lists, public_at, by_actor, at) VALUES (${project}, ${act}, ${here.draft}, ${document}, ${over.reading}, ${json(args.notPersonal)}, ${json(marked)}, ${json(covers.value)}, ${lists === null ? null : Number(lists)}, ${publicAt === null ? null : json(publicAt)}, ${ctx.caller}, ${state.instant()})`,
    );
    return accept(shownBy(state, again.value, document, read, copy));
  });
}

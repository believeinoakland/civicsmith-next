// What of a person stands in the documents of a case, and what members decided of it for one draft: what was found is
// covered unless a member says that it is no person's, or leaves a home address visible with why. What is kept here is
// the keys and the places alone, never the words found.
import { extentRelation } from "@civicsmith/found-passages";
import { heldDocuments } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import { type Id, type Instant, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { LeftVisible } from "@civicsmith/slice-case-document";
import {
  type CoveredCopy,
  type CoverUnmade,
  coverDocument,
  type PrintedDetails,
  printedDetails,
  type ToCover,
} from "@civicsmith/slice-content";
import type * as C from "../contract.ts";
import { carriedBy } from "./carried.ts";
import { extentOf } from "./gather.ts";
import { accept, refuse } from "./outcome.ts";
import type { RunOf } from "./runs.ts";
import { HANDS, type Reached, reach, reasonOf } from "./sight.ts";
import { putWords, runIn, type Shelf, wordsAt } from "./state.ts";
import { HOME_CHECK, LEFT_VISIBLE } from "./tables.ts";
import { json, keyOf, plain } from "./values.ts";

const NOTHING: PrintedDetails = { details: [], readsStreets: true, unread: [] };

type Check = {
  readonly over: string;
  readonly notPersonal: readonly string[];
  readonly marked: readonly ToCover[];
  readonly by: Actor;
  readonly at: Instant;
};
/** Something left visible: the key of what was found, or the place a member marked. */
type Left = {
  readonly id: string;
  readonly detail: string;
  readonly reason: string;
  readonly by: Actor;
  readonly at: Instant;
};

/** What was found in a document, looked through now; or why it could not be. */
export type LookedThrough = {
  readonly printed: PrintedDetails;
  readonly cannot: AsData<NonNullable<C.HomeDetailsShown["notLookedThrough"]>> | null;
};
type Unread = "not_in_use" | "files_unavailable";

/** One document as it stands for a draft: what was found, how each stands, and what is to be covered. */
export class Home {
  readonly shelf: Shelf;
  readonly draft: string;
  readonly document: Id<string>;
  readonly looked: LookedThrough;

  constructor(shelf: Shelf, draft: string, document: Id<string>, looked: LookedThrough) {
    this.shelf = shelf;
    this.draft = draft;
    this.document = document;
    this.looked = looked;
  }

  /** How the document was found to stand, by which a check made of it as it stood before is known. */
  get stamp(): string {
    const { details, unread } = this.looked.printed;
    return sha256(keyOf([details.map(({ key, what, stands }) => ({ key, what, stands })), unread, this.looked.cannot]));
  }
  /** The last check, whether or not it is of the document as it stands. */
  get kept(): Check | null {
    return checkOf(this.shelf, this.draft, this.document);
  }
  get check(): Check | null {
    const { kept } = this;
    return kept?.over === this.stamp ? kept : null;
  }
  get left(): readonly Left[] {
    return leftIn(this.shelf, this.draft, this.document);
  }
  get shown(): C.AsShown {
    return sha256(keyOf([this.stamp, this.kept, this.left])) as string as C.AsShown;
  }

  /** Every place to be covered: of what was found and is a person's, and what members marked; `null` where nobody looked
   *  through the document as it stands. */
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  covers(): readonly ToCover[] | null {
    const { check } = this;
    return check === null ? null : this.coversBy(check);
  }
  coversBy({ notPersonal, marked }: Pick<Check, "notPersonal" | "marked">): readonly ToCover[] {
    const visible = new Set(this.left.map(({ detail }) => detail));
    const found = this.looked.printed.details
      .filter(({ key }) => !notPersonal.includes(key) && !visible.has(key))
      .flatMap(({ what, stands }) => stands.flatMap(({ places }) => places.map((place): ToCover => ({ what, place }))));
    return unique([...found, ...marked.filter((one) => !visible.has(keyOf(one)))]);
  }
  /** Whether something found that is to be covered stands where nothing here takes it out and no member marked. */
  isUnplaced({ notPersonal, marked }: Pick<Check, "notPersonal" | "marked">): boolean {
    const visible = new Set(this.left.map(({ detail }) => detail));
    return this.looked.printed.details
      .filter(({ key }) => !notPersonal.includes(key) && !visible.has(key))
      .some(({ stands }) =>
        stands.some(({ at, places }) => places.length === 0 && !marked.some((one) => reaches(one, at))),
      );
  }
  leftVisible(): readonly (LeftVisible & { readonly by: Actor; readonly at: Instant })[] {
    return this.left.map(({ reason, by, at }) => ({ what: "home_address", reason, by, at }));
  }
}

const unique = (all: readonly ToCover[]): readonly ToCover[] => [
  ...new Map(all.map((one) => [keyOf(one), one])).values(),
];

/** Whether a place marked by hand may take out what stands at a part of the document. */
function reaches({ place }: ToCover, at: Parameters<typeof extentRelation>[0]): boolean {
  if (place.at === "extent") {
    const extent = extentOf(place.extent);
    return extent !== null && ["same", "narrower", "wider"].includes(extentRelation(at, extent));
  }
  if (place.at === "metadata") return false;
  // An area or a page marked by hand: of a page named otherwise, only the member can tell.
  const page = (at as { readonly page?: unknown }).page;
  return typeof page !== "number" || page === place.page || page === place.page + 1;
}

export function checkOf(shelf: Shelf, draft: string, document: string): Check | null {
  const row = shelf.row(
    sql`SELECT * FROM ${HOME_CHECK} WHERE project = ${shelf.project} AND draft = ${draft} AND document = ${document}`,
  );
  return row === null
    ? null
    : {
        over: String(row.over),
        notPersonal: json(row.not_personal),
        marked: json(row.marked),
        by: String(row.by_actor) as Actor,
        at: String(row.at) as Instant,
      };
}
function leftIn(shelf: Shelf, draft: string, document: string): readonly Left[] {
  return shelf
    .rows(
      sql`SELECT * FROM ${LEFT_VISIBLE} WHERE project = ${shelf.project} AND draft = ${draft} AND document = ${document} ORDER BY left_id`,
    )
    .flatMap((row): Left[] => {
      const id = String(row.left_id);
      const reason = wordsAt(shelf, id);
      // What a reason was expunged for is covered again until a member says why.
      return reason === null
        ? []
        : [
            {
              id,
              detail: String(row.detail),
              reason,
              by: String(row.by_actor) as Actor,
              at: String(row.at) as Instant,
            },
          ];
    });
}
/** The documents a member looked through for a draft. */
export const lookedThrough = (shelf: Shelf, draft: string): readonly Id<string>[] =>
  shelf
    .rows(
      sql`SELECT document FROM ${HOME_CHECK} WHERE project = ${shelf.project} AND draft = ${draft} ORDER BY document`,
    )
    .map(({ document }) => String(document) as Id<string>);

/** Looks through a document now, or says why it can't be asked. */
export async function homeOf(
  shelf: Shelf,
  ctx: CallContext,
  draft: string,
  document: Id<string>,
): Promise<Home | Unread> {
  const read = await printedDetails(shelf.state.given.contents, ctx, document);
  if (read.ok) return new Home(shelf, draft, document, { printed: read.value, cannot: null });
  if (read.code === "files_unavailable") return "files_unavailable";
  if (read.code === "not_looked_through")
    return new Home(shelf, draft, document, { printed: NOTHING, cannot: plain<never>(read.why) });
  return "not_in_use";
}

// ---- the acts ----

type Answer<T, E extends string = never> = Promise<
  Outcome<T, C.NotInTheCase | "document_not_in_use" | "files_unavailable" | E>
>;

/** The document of a draft's case as it stands, or why it can't be asked of. */
async function found(ctx: CallContext, reached: Reached, document: string): Answer<Home> {
  const { shelf, draft } = reached;
  if (!(await carriedBy(shelf, ctx, draft)).has(document as Id<string>)) return refuse("not_in_the_case");
  const [held] = heldDocuments(shelf.state.given.capturing, ctx, [document as Id<string>]);
  if (held == null) return refuse("not_in_the_case");
  const home = await homeOf(shelf, ctx, draft.draft, document as Id<string>);
  if (home === "files_unavailable") return refuse("files_unavailable");
  return home === "not_in_use" ? refuse("document_not_in_use") : accept(home);
}

/** How the document stands, with the copy that would travel, made now if it was not. */
async function shownOf(ctx: CallContext, home: Home): Promise<C.HomeDetailsShown> {
  const { looked, check, left } = home;
  const places = home.covers() ?? home.coversBy({ notPersonal: [], marked: [] });
  const made =
    places.length === 0 ? null : await coverDocument(home.shelf.state.given.contents, ctx, home.document, places);
  const byDetail = new Map(left.map((one) => [one.detail, one]));
  const stands = (key: string): C.DetailStands => {
    const visible = byDetail.get(key);
    if (visible !== undefined) return { as: "left_visible", reason: visible.reason, by: visible.by, at: visible.at };
    return { as: home.kept?.notPersonal.includes(key) === true ? "not_personal" : "covered" };
  };
  return {
    document: home.document,
    shown: home.shown,
    found: plain<never>(looked.printed.details.map((one) => ({ ...one, inTheCase: stands(one.key) }))),
    marked: home.kept?.marked ?? [],
    unread: plain<never>(looked.printed.unread),
    readsStreets: looked.printed.readsStreets,
    notLookedThrough: looked.cannot,
    checked: check === null ? null : { by: check.by, at: check.at },
    copy: made?.ok === true ? plain<never>(made.value) : null,
    cannot: made === null || made.ok ? null : plain<AsData<CoverUnmade>>(made.why ?? null),
  };
}

export const homeDetailsRun: RunOf<typeof C.homeDetails> = async (state, ctx, args) => {
  const reached = await reach(state, ctx, args, ["session"]);
  if (!reached.ok) return reached;
  const home = await found(ctx, reached.value, args.document);
  return home.ok ? accept(await shownOf(ctx, home.value)) : home;
};

/** Makes the copy in which the places are covered, or says why none can be. */
async function covering(ctx: CallContext, home: Home, places: readonly ToCover[]) {
  if (places.length === 0) return accept(null as CoveredCopy | null);
  const made = await coverDocument(home.shelf.state.given.contents, ctx, home.document, places);
  if (made.ok) return made;
  if (made.code === "files_unavailable") return refuse("files_unavailable");
  return made.code === "cover_refused" ? refuse("cover_refused") : refuse("document_not_in_use");
}

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
// canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
// canon:343836 — A write over a stale base is never silently applied
export const checkHomeDetailsRun: RunOf<typeof C.checkHomeDetails> = async (state, ctx, args) => {
  const reached = await reach(state, ctx, args, HANDS);
  if (!reached.ok) return reached;
  const first = await found(ctx, reached.value, args.document);
  if (!first.ok) return first;
  const home = first.value;
  if (args.shown !== home.shown) return refuse("shown_moved");
  const { details } = home.looked.printed;
  if (args.notPersonal.some((key) => !details.some((one) => one.key === key))) return refuse("detail_unknown");
  const marked = unique(args.marked);
  // What could not be looked through travels as it is, on a member's word, and no copy of it can be made.
  if (home.looked.cannot !== null && marked.length > 0) return refuse("cover_refused");
  const decided = { notPersonal: [...new Set(args.notPersonal)].sort(), marked };
  if (home.isUnplaced(decided)) return refuse("detail_unplaced");
  const made = await covering(ctx, home, home.coversBy(decided));
  if (!made.ok) return made;
  if (args.shown !== home.shown) return refuse("shown_moved");
  const { shelf, draft, document } = home;
  shelf.write(ctx.caller, (tx) => {
    runIn(
      tx,
      sql`DELETE FROM ${HOME_CHECK} WHERE project = ${shelf.project} AND draft = ${draft} AND document = ${document}`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${HOME_CHECK} (project, draft, document, over, not_personal, marked, by_actor, at) VALUES (${shelf.project}, ${draft}, ${document}, ${home.stamp}, ${keyOf(decided.notPersonal)}, ${keyOf(decided.marked)}, ${ctx.caller}, ${state.instant()})`,
    );
  });
  return accept(await shownOf(ctx, home));
};

// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export const leaveVisibleRun: RunOf<typeof C.leaveVisible> = async (state, ctx, args) => {
  const reached = await reach(state, ctx, args, HANDS);
  if (!reached.ok) return reached;
  const first = await found(ctx, reached.value, args.document);
  if (!first.ok) return first;
  const home = first.value;
  if (args.shown !== home.shown) return refuse("shown_moved");
  const reason = args.reason === null ? null : reasonOf(state, args.reason);
  if (args.reason !== null && reason === null) return refuse("text_malformed");
  const detail = "found" in args.detail ? args.detail.found : keyOf(args.detail.marked);
  const what =
    "found" in args.detail
      ? home.looked.printed.details.find(({ key }) => key === detail)?.what
      : args.detail.marked.what;
  if (what === undefined) return refuse("detail_unknown");
  if (what === "phone_number") return refuse("number_stays_covered");
  const { shelf, draft, document } = home;
  const decided: Pick<Check, "notPersonal" | "marked"> = home.kept ?? { notPersonal: [], marked: [] };
  const remaining = home.left.filter((one) => one.detail !== detail);
  if (reason === null) {
    const again = new Set(remaining.map((one) => one.detail));
    const places = home.looked.printed.details
      .filter(({ key }) => !decided.notPersonal.includes(key) && !again.has(key))
      .flatMap(({ what: kind, stands }) =>
        stands.flatMap(({ places: at }) => at.map((place) => ({ what: kind, place }))),
      );
    if (
      home.looked.printed.details.some(
        ({ key, stands }) => key === detail && stands.some(({ places: at }) => at.length === 0),
      )
    )
      return refuse("detail_unplaced");
    const made = await covering(ctx, home, unique([...places, ...decided.marked]));
    if (!made.ok) return made;
  }
  if (args.shown !== home.shown) return refuse("shown_moved");
  shelf.write(ctx.caller, (tx) => {
    for (const { id } of shelf
      .rows(
        sql`SELECT left_id AS id FROM ${LEFT_VISIBLE} WHERE project = ${shelf.project} AND draft = ${draft} AND document = ${document} AND detail = ${detail}`,
      )
      .map((row) => ({ id: String(row.id) }))) {
      runIn(tx, sql`DELETE FROM ${LEFT_VISIBLE} WHERE project = ${shelf.project} AND left_id = ${id}`);
      putWords(tx, shelf, id, null);
    }
    if (reason === null) return;
    const id = `left:${state.draw(16)}`;
    runIn(
      tx,
      sql`INSERT INTO ${LEFT_VISIBLE} (project, left_id, draft, document, detail, by_actor, at) VALUES (${shelf.project}, ${id}, ${draft}, ${document}, ${detail}, ${ctx.caller}, ${state.instant()})`,
    );
    putWords(tx, shelf, id, reason);
  });
  return accept(await shownOf(ctx, home));
};

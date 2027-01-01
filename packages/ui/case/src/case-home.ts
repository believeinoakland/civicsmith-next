// Looking through one document of the case for where a person lives or a telephone number: what was found, which of it is
// nobody's, what was missed, and saving that a member looked.

import { codeWord } from "@civicsmith/edge-words";
import type { HomeDetail } from "@civicsmith/slice-case-facts";
import type { CoverUnmade, ToCover } from "@civicsmith/slice-renditions";
import {
  act,
  called,
  checked,
  field,
  fold,
  form,
  type Given,
  layout,
  list,
  type Phrase,
  press,
  refusal,
  row,
  said,
  state,
  strong,
  subsection,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type CaseView, documentsHeld, draftOf, type Looking, projectOf } from "./case-seen.ts";
import { movedSince } from "./case-writing.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  asked,
  byAndWhen,
  contributes,
  documentAmong,
  formDone,
  formOf,
  isIn,
  isOwner,
  joined,
  line,
  sentences,
  small,
  space,
  told,
  turning,
  unreadSaid,
} from "./parts.ts";

type Shown = Answer<"homeDetails">;
type Place = ToCover["place"];
type Unit = Answer<"readText">["items"][number];
/** A place in a document, which another package answers as plain data. */
type Placed = {
  readonly kind: string;
  readonly ref?: string;
  readonly page?: number;
  readonly sheet?: string;
  readonly cell?: string;
  readonly range?: string;
};
/** What the reader of a file of one table, as a CSV file is, calls its sheet, which the file itself has no name for. */
export const NO_SHEET = "csv";

const DETAILS = ["home_address", "phone_number"] as const satisfies readonly HomeDetail[];
const SIDES = ["left", "top", "right", "bottom"] as const;
const AREA: Readonly<Record<(typeof SIDES)[number], Phrase>> = {
  left: "screen.document.area-left",
  top: "screen.document.area-top",
  right: "screen.document.area-right",
  bottom: "screen.document.area-bottom",
};

const pageSaid = (page: number): View => said({ key: "screen.document.page", values: { page: page + 1 } });
const placed = (extent: unknown): Placed => extent as Placed;
/** Where something stands: cells of a file of one table by theirs, its page, or what the document calls the place. */
export function placedAt(extent: unknown): View {
  const { page, ref, sheet, cell, range } = placed(extent);
  if (sheet === NO_SHEET && range !== undefined)
    return said({ key: "screen.document.cells", values: { cells: range } });
  if (sheet === NO_SHEET && cell !== undefined) return said({ key: "screen.document.cell", values: { cell } });
  return typeof page === "number" ? pageSaid(page) : ref === undefined ? said("screen.document.whole") : called(ref);
}
const markedAt = (place: Place): View => {
  switch (place.at) {
    case "extent":
      return placedAt(place.extent);
    case "page":
      return pageSaid(place.page);
    case "area":
      return line(
        pageSaid(place.page),
        said({ key: "screen.case.home-area", values: { edges: place.box.join(", ") } }),
      );
    default:
      return called(place.field);
  }
};

/** Opens the looking through of one document, in the row where the button stands. */
export function lookThrough(view: CaseView, document: string, from: Looking["from"]): View | null {
  const { memory, remember } = view;
  const isOpen = memory.looking?.document === document && memory.looking.from === from;
  return press({
    key: `home-${from}-${document}`,
    label: isOpen ? "screen.case.home-close" : "screen.case.home-open",
    means: isOpen ? "screen.case.home-close-means" : "screen.case.home-open-means",
    tone: "quiet",
    does: () =>
      remember({
        looking: isOpen
          ? null
          : { ...{ document, from, marks: null, over: null, stood: null, page: null, on: [], missing: null } },
      }),
  });
}

/** What was found, for the member to say which of it is no person's: all of it is covered until they do. */
// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function found(shown: Shown, name: string, may: boolean): View {
  const all = shown.found;
  if (all.length === 0) return layout("note", said("screen.case.home-none"));
  const words = ({ what, words: found_, stands }: Shown["found"][number]): View =>
    line(
      called(found_),
      said(codeWord("case-facts", what)),
      joined(stands.map(({ at }) => placedAt(at))),
      stands.some(({ places }) => places.length > 0) ? null : said("screen.case.home-no-place"),
    );
  return may
    ? field({
        name,
        label: "screen.case.home-nobodys",
        help: ["screen.case.home-nobodys-help", "screen.case.home-nobodys-anew"],
        takes: { any: all.map((one) => ({ value: one.key, words: words(one) })) },
        held: all.filter(({ inTheCase }) => inTheCase.as === "not_personal").map(({ key }) => key),
      })
    : list(all.map((one) => line(words(one), said(codeWord("case-evidence", one.inTheCase.as)))));
}

/** Changes what is being looked through. */
const change = (view: CaseView, looking: Looking, some: Partial<Looking>): void =>
  view.remember({ looking: { ...looking, ...some } });

/** The place a member gives of something that was missed: an area by its four edges, a whole page, or a passage they
 *  chose of those shown. */
function placeGiven(looking: Looking, units: readonly Unit[], of: string, given: Given): Place | null {
  const edges = SIDES.map((side) => given.typed(`${of}-${side}`).trim());
  const page = looking.page ?? 0;
  if (edges.some((edge) => edge !== "")) {
    const box = edges.map(Number);
    const [left = Number.NaN, top = Number.NaN, right = Number.NaN, bottom = Number.NaN] = box;
    const isArea = edges.every((edge) => edge !== "") && right > left && bottom > top && left >= 0 && top >= 0;
    return isArea ? { at: "area", page, box: [left, top, right, bottom] } : null;
  }
  const chosen = given.chosen(`${of}-place`);
  if (chosen === null) return null;
  if (chosen === "page") return { at: "page", page };
  const unit = units[Number(chosen)];
  return unit === undefined ? null : { at: "extent", extent: unit.place };
}

/** What is to be covered besides what was found: what was marked before, until the member changes it; and changing it,
 *  over the document as it stood then. */
const marksOf = (view: CaseView, looking: Looking, { marked, shown }: Shown) => ({
  marks: looking.marks ?? marked,
  marking: (marks: readonly ToCover[]): void =>
    change(view, looking, { marks, over: looking.over ?? shown, stood: looking.stood ?? marked, missing: null }),
});

/** The marks that stand now, less those the member dropped of the ones that stood as they began, and with those they
 *  marked. So one that somebody else dropped meanwhile stays dropped too. */
// canon:343836 — A write over a stale base is never silently applied
export function goingOn(now: readonly ToCover[], stood: readonly ToCover[], own: readonly ToCover[]) {
  const among = (all: readonly ToCover[]) => {
    const there = new Set(all.map((one) => JSON.stringify(one)));
    return (one: ToCover): boolean => there.has(JSON.stringify(one));
  };
  const [isNow, stoodThen, isKept] = [among(now), among(stood), among(own)];
  return [
    ...now.filter((one) => !stoodThen(one) || isKept(one)),
    ...own.filter((one) => !stoodThen(one) && !isNow(one)),
  ];
}

/** Marking something the search missed: going to where it stands, and what is to be covered there. */
function missed(view: CaseView, looking: Looking, shown: Shown): View {
  const { marks, marking } = marksOf(view, looking, shown);
  const of = `${formOf(view, `home-${looking.document}`)}-more-${marks.length}`;
  const go = `${of}-page`;
  const read = asked(view.readings.homeText);
  const all = read.is === "read" ? read.value.items : [];
  const isPassage = ({ place }: Unit): boolean => placed(place).kind !== "pdf-page";
  // A page of a PDF is marked by its area; any other document by a passage of its text.
  const passages = all.filter(isPassage);
  const units = all.filter((one) => isPassage(one) || placed(one.place).page === looking.page);
  const isPaged = passages.length === 0;
  const add = (given: Given): void => {
    const what = DETAILS.find((one) => one === given.chosen(`${of}-what`));
    const place = placeGiven(looking, passages, of, given);
    if (what === undefined || place === null) return change(view, looking, { missing: "screen.case.home-more-needed" });
    marking([...marks, { what, place }]);
  };
  const turnTo = ({ typed }: Given): void => {
    const page = Number(typed(go).trim());
    if (Number.isInteger(page) && page >= 1) change(view, looking, { page: page - 1, on: [], missing: null });
    else change(view, looking, { missing: "screen.case.home-page-needed" });
  };
  if (looking.page === null)
    return layout(
      "acts",
      press({
        label: "screen.case.home-missed",
        means: "screen.case.home-missed-means",
        does: () => change(view, looking, { page: 0, on: [] }),
      }),
    );
  return subsection(
    "screen.case.home-missed",
    form(
      small(said("screen.case.home-missed-say")),
      isPaged
        ? layout(
            "stack",
            layout("small", strong(pageSaid(looking.page))),
            field({ name: go, label: "screen.case.home-page", takes: "number" }),
            layout(
              "acts",
              press({ key: go, label: "screen.case.home-go", means: "screen.case.home-go-means", does: turnTo }),
            ),
          )
        : null,
      unreadSaid(read) ?? (units.length === 0 ? small(said("screen.case.home-no-text")) : null),
      isPaged && units.length > 0
        ? fold("home-words", "screen.document.by-page", list(units.map(({ text }) => called(text))))
        : null,
      field({
        name: `${of}-what`,
        label: "screen.case.home-what",
        takes: { one: DETAILS.map((value) => ({ value, words: said(codeWord("case-facts", value)) })) },
        choices: "plain",
      }),
      field({
        name: `${of}-place`,
        label: "screen.case.home-place",
        takes: {
          one: isPaged
            ? [{ value: "page", words: said("screen.case.home-whole-page") }]
            : passages.map(({ text }, at) => ({ value: String(at), words: called(text) })),
        },
        choices: "plain",
      }),
      turning("home-text", looking.on, read.is === "read" ? read.value.next : null, (on) =>
        change(view, looking, { on }),
      ),
      fold(
        "home-edges",
        "screen.case.home-edges",
        layout(
          "stack",
          small(said("screen.case.home-edges-say")),
          layout("stack", ...SIDES.map((side) => field({ name: `${of}-${side}`, label: AREA[side], takes: "number" }))),
        ),
      ),
      layout(
        "acts",
        press({ label: "screen.document.cover-add", means: "screen.document.cover-add-means", does: add }),
      ),
      looking.missing === null ? null : checked(false, said(looking.missing)),
    ),
  );
}

/** Why no copy can be made in which it is all covered. */
const unmade = (why: CoverUnmade): View =>
  why.by === "redaction"
    ? sentences(
        said(codeWord("redaction", why.rests)),
        why.shownAt.length === 0 ? null : joined(why.shownAt.map(placedAt)),
      )
    : said(why.code === "still_shown" ? codeWord("redaction", why.code) : codeWord("images", why.code));
/** The same, where something wanted of the case says so. */
export const coverUnmade = (why: unknown): View => small(unmade(why as CoverUnmade));

/** Where the copy may still tell what it covers, which stops nothing and is for the owners to look at before they sign. */
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
// canon:8ghvb1 — Undetermined is a first-class answer
function stillSaid(stillShown: NonNullable<Shown["copy"]>["stillShown"]): View | null {
  if (stillShown === null) return small(said("screen.case.home-copy-still-unknown"));
  if (stillShown.length === 0) return null;
  return small(said("screen.case.home-copy-still"), space, joined(stillShown.map(placedAt)));
}

/** What the copy that would travel leaves out besides, and where it may show words nobody could read. */
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
function copySaid(view: CaseView, { copy, cannot }: Shown): View | null {
  if (cannot !== null) return sentences(said("screen.case.home-cannot"), unmade(cannot as unknown as CoverUnmade));
  if (copy === null) return null;
  return layout(
    "stack",
    small(said("screen.case.home-copy"), space, joined(copy.covered.map((one) => said(codeWord("case-facts", one))))),
    copy.leftOut.length === 0
      ? null
      : small(
          said("screen.case.home-copy-left-out"),
          space,
          joined(copy.leftOut.map((one) => said(codeWord("redaction", one)))),
        ),
    copy.unsought.length === 0
      ? null
      : small(
          said("screen.document.copy-unsought"),
          space,
          joined(copy.unsought.map(({ place }) => markedAt(place as Place))),
        ),
    copy.format === "pdf" ? small(said("screen.document.copy-line-ends")) : null,
    copy.followed.length === 0
      ? null
      : small(
          said("screen.case.home-copy-followed"),
          space,
          together(joined(copy.followed.map(({ place }) => markedAt(place as Place))), called(".")),
          space,
          said("screen.case.home-copy-followed-do"),
        ),
    copy.unread.length === 0
      ? null
      : small(said("screen.case.home-copy-unread"), space, joined(copy.unread.map(placedAt))),
    isOwner(view) ? stillSaid(copy.stillShown) : null,
  );
}

type Where = Extract<NonNullable<Shown["publicBy"]>, { readonly by: "member" }>["where"];
const gotAt = (where: Where): string => ("address" in where ? where.address : where.office);
/** Where anybody can get a document, by what was typed: an address goes before an office. */
function whereOf(address: string, office: string): Where | null {
  if (address.trim() !== "") return { address: address.trim() };
  return office.trim() === "" ? null : { office: office.trim() };
}

function lookedAt(view: CaseView, looking: Looking, shown: Shown): View {
  const { marks, marking } = marksOf(view, looking, shown);
  // What is ticked is of this document as it was shown: another's, or what somebody else said since, begins anew.
  const of = `${formOf(view, `home-${looking.document}`)}-found-${shown.shown}`;
  const may = isIn(view) && contributes(view);
  const { checked: before, unread, unheaded, readsStreets, notLookedThrough, holds, publicBy, lists } = shown;
  const isAsked = publicBy?.by !== "record";
  const saidPublic =
    publicBy?.by === "member" ? line(said("screen.case.home-public-said"), called(gotAt(publicBy.where))) : null;
  const { over } = looking;
  return form(
    over === null || over === shown.shown
      ? null
      : movedSince(
          () =>
            change(view, looking, {
              marks: goingOn(shown.marked, looking.stood ?? [], marks),
              ...{ over: shown.shown, stood: shown.marked },
            }),
          "screen.case.home-moved",
        ),
    small(
      before === null
        ? said("screen.case.home-unchecked")
        : sentences(said("screen.case.home-checked"), byAndWhen(before.by, before.at)),
    ),
    // Whoever is asked anew where anybody can get it reads beside the question what was said before.
    publicBy === null
      ? layout("note", said("screen.case.home-say"))
      : saidPublic === null
        ? layout("note", said("screen.case.home-public"))
        : may
          ? null
          : layout("note", saidPublic),
    notLookedThrough === null
      ? null
      : layout("note", said("screen.case.home-not-looked"), space, said(codeWord("redaction", notLookedThrough))),
    readsStreets || notLookedThrough !== null ? null : layout("note", said("screen.case.home-no-streets")),
    holds === null
      ? null
      : layout(
          "stack",
          small(said("screen.case.home-holds")),
          holds.whole ? null : layout("note", said("screen.case.home-holds-part")),
          list(holds.names.map((name) => called(name))),
        ),
    unread.length === 0
      ? null
      : layout(
          "stack",
          small(said("screen.case.home-look-there")),
          list(
            unread.map(({ at, machineRead }) =>
              line(placedAt(at), said(machineRead ? "screen.case.home-machine-read" : "screen.case.home-nobody-read")),
            ),
          ),
        ),
    unheaded.length === 0
      ? null
      : layout("stack", small(said("screen.case.home-unheaded")), list(unheaded.map(({ at }) => placedAt(at)))),
    notLookedThrough === null ? found(shown, of, may) : null,
    marks.length === 0
      ? null
      : subsection(
          "screen.case.home-marked",
          layout(
            "sheet",
            ...marks.map(({ what, place }, at) =>
              row({
                key: `mark-${at}`,
                mark: withIcon("withheld"),
                words: line(said(codeWord("case-facts", what)), markedAt(place)),
                end: may
                  ? press({
                      label: "screen.document.cover-drop",
                      means: "screen.document.cover-drop-means",
                      tone: "quiet",
                      does: () => marking(marks.filter((_, each) => each !== at)),
                    })
                  : null,
              }),
            ),
          ),
        ),
    copySaid(view, shown),
    may && notLookedThrough === null ? missed(view, looking, shown) : null,
    may && isAsked
      ? layout(
          "stack",
          layout("note", said("screen.case.home-not-public")),
          // canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
          field({
            name: `${of}-public-at`,
            label: "screen.case.home-public-at",
            help: "screen.case.home-public-at-help",
            takes: "line",
          }),
          field({
            name: `${of}-public-office`,
            label: "screen.case.home-public-office",
            help: "screen.case.home-public-office-help",
            takes: "line",
          }),
          saidPublic === null ? null : small(saidPublic),
          field({
            name: `${of}-lists`,
            label: "screen.case.home-lists",
            help: "screen.case.home-lists-help",
            takes: {
              one: [
                { value: "yes", words: said("screen.case.home-lists-yes") },
                { value: "no", words: said("screen.case.home-lists-no") },
              ],
            },
            choices: "plain",
          }),
          lists === null
            ? null
            : small(
                sentences(
                  said("screen.case.home-lists-before"),
                  said(lists ? "screen.case.home-lists-before-yes" : "screen.case.home-lists-before-no"),
                ),
              ),
        )
      : null,
    may
      ? layout(
          "acts",
          act(OPS.checkHomeDetails, {
            tone: "primary",
            key: looking.document,
            reason: "none",
            args: ({ ticked, typed, chosen }) =>
              ({
                ...{ project: projectOf(view.address), draft: draftOf(view.address) ?? "" },
                ...{ document: looking.document, shown: looking.over ?? shown.shown },
                notPersonal: notLookedThrough === null ? ticked(of) : [],
                marked: marks,
                publicAt: isAsked ? whereOf(typed(`${of}-public-at`), typed(`${of}-public-office`)) : null,
                lists: isAsked ? ({ yes: true, no: false }[chosen(`${of}-lists`) ?? ""] ?? null) : null,
              }) as unknown as Taken<"checkHomeDetails">,
            ...told(view, OPS.checkHomeDetails),
            then: () => view.remember({ looking: null, ...formDone(view, `home-${looking.document}`) }),
          }),
          // By this it is read anew, where saving was refused because it had changed.
          act(OPS.homeDetails, {
            key: `again-${looking.document}`,
            label: "screen.publish.check-again",
            tone: "quiet",
            reason: "none",
            args: () => ({
              ...{ project: projectOf(view.address), draft: draftOf(view.address) ?? "" },
              document: looking.document,
            }),
          }),
        )
      : null,
  );
}

/** What stands beneath the document that is looked through, in the row where it was opened. */
export function lookingAt(view: CaseView, document: string, from: Looking["from"]): View | null {
  const { looking } = view.memory;
  if (looking === null || looking.document !== document || looking.from !== from) return null;
  const read = asked(view.readings.home);
  return layout(
    "box",
    small(said("screen.case.home-of"), space, documentAmong(documentsHeld(view), document)),
    read.is === "refused"
      ? refusal({ refusal: read.refusal, op: read.op })
      : state(read, (shown) => lookedAt(view, looking, shown)),
  );
}

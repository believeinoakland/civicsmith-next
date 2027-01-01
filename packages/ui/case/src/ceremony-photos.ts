// The photos the case carries: whether a member has looked at each, the areas to cover, and taking a wrong mark off.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseWant, PhotoStands } from "@civicsmith/slice-case-check-forms";
import type { WhereToGet } from "@civicsmith/slice-renditions";
import {
  act,
  called,
  field,
  fileAddress,
  fold,
  form,
  type Given,
  layout,
  list,
  picture,
  press,
  row,
  said,
  section,
  state,
  strong,
  tag,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type CeremonyView, checkedIn, materialNamed, photosIn } from "./ceremony-seen.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  asked,
  contributes,
  courtOver,
  formDone,
  formOf,
  line,
  missing,
  note,
  sentences,
  small,
  told,
  unreadSaid,
} from "./parts.ts";

type Shown = Answer<"photoMarks">;
const SHOWS = ["person", "plate", "home_details", "staff"] as const;
const SIDES = ["left", "top", "right", "bottom"] as const;
const SIDE_WORDS = {
  left: "screen.document.area-left",
  top: "screen.document.area-top",
  right: "screen.document.area-right",
  bottom: "screen.document.area-bottom",
} as const;
const WHOLE = { kind: "document", ref: "the document" } as const;

/** An area as the member typed it, or what is missing; none, where they say that there is nothing to cover, or need say
 *  nothing (`free`): only the question on lists is left of a photo marked before, or nothing of it is covered, since
 *  anybody can get it or it is only named. */
function areasTyped(
  { typed, chosen, ticked }: Given,
  of: string,
  free: boolean,
  isPublic: boolean,
  isCoverable: boolean,
) {
  const sides = SIDES.map((side) => typed(`${of}-${side}`));
  const [shows, reason] = [SHOWS.find((one) => one === chosen(`${of}-shows`)), typed(`${of}-why`).trim()];
  if (ticked(`${of}-nothing`).includes("nothing"))
    return shows === undefined && reason === "" && sides.every((one) => one === "")
      ? []
      : missing("screen.document.area-or-nothing");
  const isEmpty = shows === undefined && reason === "" && sides.every((one) => one === "");
  if (isPublic && !isEmpty) return missing("screen.document.photo-anybody-area");
  if (free && isEmpty) return [];
  if (!isCoverable) return missing("screen.document.photo-nothing-needed");
  if (sides.some((one) => one === "") || shows === undefined) return missing("screen.document.area-needed");
  const [x0, y0, x1, y1] = sides.map(Number) as [number, number, number, number];
  return [{ box: [x0, y0, x1, y1], shows, reason: reason === "" ? null : reason }];
}

/** Where anybody can get the photo, by what was typed: an address goes before an office. */
function whereTyped({ typed }: Given, of: string): WhereToGet | null {
  const [address, office] = [typed(`${of}-public-at`).trim(), typed(`${of}-public-office`).trim()];
  return address !== "" ? { address } : office !== "" ? { office } : null;
}
/** What a mark says of the photo beside its areas. */
const saysOf = ({ lists, publicAt }: Shown["marks"][number]): View | null =>
  publicAt !== null
    ? sentences(
        said("screen.document.photo-gets"),
        called("address" in publicAt ? String(publicAt.address) : String(publicAt.office)),
      )
    : lists === true
      ? said("screen.document.photo-listed")
      : null;

/** One mark: what it covers and why, whose it is, and taking it off, which any member who sees the photo may. */
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
function markRow(view: CeremonyView, one: Shown["marks"][number]): View {
  const { mark, mine, areas, withdrawn } = one;
  return row({
    key: `mark-${mark}`,
    mark: withIcon("withheld"),
    words:
      areas.length === 0
        ? (saysOf(one) ?? said("screen.document.photo-nothing"))
        : list(
            areas.map(({ box, shows, reason }) =>
              line(
                said(codeWord("renditions", shows)),
                called(box.join(" × ")),
                reason === null ? null : written(reason),
              ),
            ),
          ),
    beneath:
      withdrawn !== null
        ? sentences(
            said({ key: "screen.document.photo-withdrawn", values: { member: withdrawn.by } }),
            written(withdrawn.reason),
          )
        : sentences(areas.length === 0 ? null : saysOf(one), mine ? said("screen.document.photo-yours") : null),
    ...(withdrawn === null &&
      contributes(view) && {
        end: act(OPS.withdrawMark, {
          on: mark,
          tone: "quiet",
          args: ({ reason }) => ({ mark, reason }),
          ...told(view, OPS.withdrawMark),
        }),
      }),
  });
}

/** Why nothing is asked of a photo that was public, or what is still to be said of one that was marked before. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
function photoSays({ checked, publicBy, marks, copy }: Shown): View | null {
  // There is something to do where no copy can be made of one that was public, and its row says what.
  if (publicBy?.by === "record" && copy.is === "cannot") return null;
  if (publicBy !== null)
    return note(publicBy.by === "record" ? "screen.document.photo-public" : "screen.document.photo-public-said");
  return checked === "unchecked" && marks.some(({ withdrawn }) => withdrawn === null)
    ? note("screen.document.photo-before")
    : null;
}

/** Why nothing in a photo can be covered, and the way on. */
// canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
const uncoverableSays = (why: NonNullable<Shown["uncoverable"]>): View =>
  layout(
    "note",
    sentences(
      said(codeWord("images", why as Parameters<typeof codeWord<"images">>[1])),
      said("screen.document.photo-other-file"),
      said("screen.document.photo-none-covered"),
    ),
  );

function opened(view: CeremonyView, document: string): View {
  const of = formOf(view, `area-${document}`);
  const read = asked(view.readings.photo);
  // What can't be covered for how it is coded can't be drawn either.
  const isDrawn = read.is !== "read" || read.value.uncoverable !== "unsupported-jpeg-process";
  return layout(
    "stack",
    isDrawn
      ? picture(fileAddress("picture", { document, place: WHOLE }), "screen.document.photo-picture")
      : note("screen.document.photo-not-shown"),
    state(read, (shown) => [
      photoSays(shown),
      // One that is public goes into the case as it is, so nothing is asked of it that can't be done.
      shown.uncoverable === null || shown.publicBy !== null ? null : uncoverableSays(shown.uncoverable),
      shown.publicBy !== null && (shown.copy.is === "made" || shown.copy.is === "cannot")
        ? null
        : small(said(codeWord("renditions.photo-copy-stands.is", shown.copy.is))),
      shown.marks.length > 0
        ? layout("sheet", ...shown.marks.map((one) => markRow(view, one)))
        : shown.publicBy === null
          ? note("screen.document.photo-unmarked")
          : null,
      shown.publicBy === null && shown.checked !== "private_list" && contributes(view)
        ? marking(view, document, of, shown)
        : null,
    ]),
  );
}

/** Marking a photo that wasn't public, and what is asked of it besides. */
function marking(view: CeremonyView, document: string, of: string, shown: Shown): View {
  const { checked, marks, uncoverable } = shown;
  const isCoverable = uncoverable === null;
  const hasMark = marks.some(({ withdrawn }) => withdrawn === null);
  const areaFields = [
    field({
      name: `${of}-shows`,
      label: "screen.document.area-shows",
      takes: { one: SHOWS.map((value) => ({ value, words: said(codeWord("renditions", value)) })) },
      choices: "plain",
    }),
    small(said("screen.document.area-says")),
    layout(
      "columns",
      ...SIDES.map((side) => field({ name: `${of}-${side}`, label: SIDE_WORDS[side], takes: "number" })),
    ),
    field({
      name: `${of}-why`,
      label: "screen.document.area-why",
      help: "screen.document.area-why-help",
      takes: "line",
      ownWords: true,
    }),
  ];
  return form(
    courtOver(view, OPS.markPhoto),
    ...(hasMark
      ? isCoverable
        ? [fold(`photo-more-${document}`, "screen.document.photo-more", layout("stack", ...areaFields))]
        : []
      : [
          ...(isCoverable ? areaFields : []),
          field({
            name: `${of}-nothing`,
            label: isCoverable ? "screen.document.photo-or" : "screen.document.photo-look",
            takes: { any: [{ value: "nothing", words: said("screen.document.photo-nothing-here") }] },
            choices: "plain",
          }),
        ]),
    // canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
    checked !== "unchecked"
      ? null
      : field({
          name: `${of}-lists`,
          label: "screen.document.photo-lists",
          takes: {
            one: [
              { value: "yes", words: said("screen.document.photo-lists-yes") },
              { value: "no", words: said("screen.case.home-lists-no") },
            ],
          },
          choices: "plain",
        }),
    fold(
      `photo-anybody-${document}`,
      "screen.document.photo-anybody",
      layout(
        "stack",
        small(said("screen.document.photo-anybody-say")),
        field({
          name: `${of}-public-at`,
          label: "screen.case.home-public-at",
          help: "screen.case.home-public-at-help",
          takes: "line",
        }),
        field({ name: `${of}-public-office`, label: "screen.case.home-public-office", takes: "line" }),
      ),
    ),
    layout(
      "acts",
      act(OPS.markPhoto, {
        on: document,
        args: (given) => {
          const publicAt = whereTyped(given, of);
          const lists = { yes: true, no: false }[given.chosen(`${of}-lists`) ?? ""] ?? null;
          const free = publicAt !== null || lists === true || (hasMark && checked === "unchecked");
          const areas = areasTyped(given, of, free, publicAt !== null, isCoverable);
          return "missing" in areas ? areas : ({ document, areas, lists, publicAt } as Taken<"markPhoto">);
        },
        ...told(view, OPS.markPhoto),
        then: () => view.remember(formDone(view, `area-${document}`)),
      }),
    ),
  );
}

/** What holds of a photo of which nothing is wanted any more, or that was public. */
const STANDS: Readonly<Record<PhotoStands, () => View | null>> = {
  public: () => said("screen.publish.photo-public"),
  private_list: () => said("screen.publish.photo-named"),
  looked_at: () => tag("screen.publish.photo-looked-at", { as: "good" }),
  unchecked: () => null,
};

/** Which want of a photo stands for each document of the case. */
const wantsOf = (wants: readonly CaseWant[], document: string) =>
  wants.filter(
    (one) =>
      (one.want === "photo_check" || one.want === "copy" || one.want === "other_material") && one.document === document,
  );

// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:wzpvt6 — Every photo in a case that wasn't public is checked by members before signing, and one whose format can't be covered stops the signing
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function photos(view: CeremonyView): View {
  const checked = checkedIn(view);
  const wanted = (checked?.wants ?? []).flatMap((one) => (one.want === "photo_check" ? [String(one.document)] : []));
  const stand = photosIn(view);
  const all = [...new Set([...wanted, ...stand.keys()])];
  const { photo } = view.memory;
  return section(
    "screen.publish.photos",
    layout(
      "stack",
      note("screen.publish.photos-say"),
      unreadSaid(asked(view.readings.check)),
      all.length === 0
        ? checked === null
          ? null
          : note("screen.publish.photos-none")
        : layout(
            "sheet",
            ...all.map((document) => {
              const wants = wantsOf(checked?.wants ?? [], document);
              const stands = stand.get(document) ?? "unchecked";
              return row({
                key: `photo-${document}`,
                mark: withIcon("camera"),
                words: strong(materialNamed(view, document)),
                beneath: line(
                  wants.length === 0 || (stands === "public" && !wants.some(({ want }) => want === "other_material"))
                    ? STANDS[stands]()
                    : null,
                  ...wants.map(({ want }) => said(codeWord("case-checks.want", want))),
                  ...wants.map((one) =>
                    one.want === "other_material"
                      ? sentences(
                          said(codeWord("images", one.why as Parameters<typeof codeWord<"images">>[1])),
                          said("screen.document.photo-other-file"),
                        )
                      : null,
                  ),
                ),
                says: photo === document ? opened(view, document) : null,
                end: press({
                  key: `open-${document}`,
                  label: photo === document ? "screen.publish.photo-close" : "screen.publish.photo-open",
                  means: "screen.publish.photo-open-means",
                  ...(photo !== document && { opens: [OPS.markPhoto] }),
                  does: () => view.remember({ photo: photo === document ? null : document }),
                }),
              });
            }),
          ),
      small(said("screen.publish.photos-moved")),
    ),
    { means: "screen.publish.photos-means" },
  );
}

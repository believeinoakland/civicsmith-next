// The photos the case carries: whether a member has looked at each, the areas to cover, and taking a wrong mark off.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseWant } from "@civicsmith/slice-case-checks";
import type { MarkedArea } from "@civicsmith/slice-renditions";
import {
  act,
  called,
  field,
  fileAddress,
  form,
  type Given,
  layout,
  list,
  type Missing,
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
import { wantedRead } from "./case-seen.ts";
import { type CeremonyView, checkedIn } from "./ceremony-seen.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  asked,
  contributes,
  courtOver,
  documentAmong,
  line,
  missing,
  note,
  sentences,
  small,
  told,
  unreadSaid,
} from "./parts.ts";

const SHOWS = ["person", "plate", "staff"] as const;
const SIDES = ["left", "top", "right", "bottom"] as const;
const SIDE_WORDS = {
  left: "screen.document.area-left",
  top: "screen.document.area-top",
  right: "screen.document.area-right",
  bottom: "screen.document.area-bottom",
} as const;
const WHOLE = { kind: "document", ref: "the document" } as const;

/** An area as the member typed it, or what is missing; none, where they say that there is nothing to cover. */
function areasTyped({ typed, chosen, ticked }: Given, of: string): readonly MarkedArea[] | Missing {
  const sides = SIDES.map((side) => typed(`${of}-${side}`));
  const [shows, reason] = [SHOWS.find((one) => one === chosen(`${of}-shows`)), typed(`${of}-why`).trim()];
  if (ticked(`${of}-nothing`).includes("nothing"))
    return shows === undefined && reason === "" && sides.every((one) => one === "")
      ? []
      : missing("screen.document.area-or-nothing");
  if (sides.some((one) => one === "") || shows === undefined) return missing("screen.document.area-needed");
  const [x0, y0, x1, y1] = sides.map(Number) as [number, number, number, number];
  return [{ box: [x0, y0, x1, y1], shows, reason: reason === "" ? null : reason }];
}

/** One mark: what it covers and why, whose it is, and taking it off, which any member who sees the photo may. */
// canon:v61dms — A wrong mark on a photo is withdrawn with a reason by any member who can see the photo, and never erased
const markRow = (view: CeremonyView, { mark, mine, areas, withdrawn }: Answer<"photoMarks">["marks"][number]): View =>
  row({
    key: `mark-${mark}`,
    mark: withIcon("withheld"),
    words:
      areas.length === 0
        ? said("screen.document.photo-nothing")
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
        : mine
          ? said("screen.document.photo-yours")
          : null,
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

function opened(view: CeremonyView, document: string): View {
  const of = `area-${document}-${view.memory.done}`;
  return layout(
    "stack",
    picture(fileAddress("picture", { document, place: WHOLE }), "screen.document.photo-picture"),
    state(asked(view.readings.photo), ({ marks, copy }) => [
      small(said(codeWord("renditions.photo-copy-stands.is", copy.is))),
      marks.length === 0
        ? note("screen.document.photo-unmarked")
        : layout("sheet", ...marks.map((one) => markRow(view, one))),
    ]),
    !contributes(view)
      ? null
      : form(
          courtOver(view, OPS.markPhoto),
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
          field({
            name: `${of}-nothing`,
            label: "screen.document.photo-or",
            takes: { any: [{ value: "nothing", words: said("screen.document.photo-nothing-here") }] },
            choices: "plain",
          }),
          layout(
            "acts",
            act(OPS.markPhoto, {
              on: document,
              args: (given) => {
                const areas = areasTyped(given, of);
                return "missing" in areas ? areas : ({ document, areas } as Taken<"markPhoto">);
              },
              ...told(view, OPS.markPhoto),
              then: () => view.remember({ done: view.memory.done + 1 }),
            }),
          ),
        ),
  );
}

/** Which want of a photo stands for each document of the case. */
const wantsOf = (wants: readonly CaseWant[], document: string) =>
  wants.filter(
    (one) =>
      (one.want === "photo_check" || one.want === "copy" || one.want === "other_material") && one.document === document,
  );

// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
// canon:wzpvt6 — Every photo a case carries is checked by members before signing, and one whose format can't be covered stops the signing
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function photos(view: CeremonyView): View {
  const checked = checkedIn(view);
  const held = wantedRead(view);
  const wanted = (checked?.wants ?? []).flatMap((one) => (one.want === "photo_check" ? [String(one.document)] : []));
  const pictures = held.flatMap((one) =>
    one.is === "read" && one.value.mediaType?.startsWith("image/") ? [String(one.value.document)] : [],
  );
  const all = [...new Set([...wanted, ...pictures])];
  const isWhole = checked !== null && held.every(({ is }) => is === "read");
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
          : note(isWhole ? "screen.publish.photos-none" : "screen.publish.photos-untold")
        : layout(
            "sheet",
            ...all.map((document) => {
              const wants = wantsOf(checked?.wants ?? [], document);
              return row({
                key: `photo-${document}`,
                mark: withIcon("camera"),
                words: strong(documentAmong(held, document)),
                beneath: line(
                  wants.length > 0
                    ? line(...wants.map(({ want }) => said(codeWord("case-checks.want", want))))
                    : tag("screen.publish.photo-looked-at", { as: "good" }),
                  ...wants.map((one) =>
                    one.want === "other_material"
                      ? said(codeWord("images", one.why as Parameters<typeof codeWord<"images">>[1]))
                      : null,
                  ),
                ),
                says: photo === document ? opened(view, document) : null,
                end: press({
                  key: `open-${document}`,
                  label: photo === document ? "screen.publish.photo-close" : "screen.publish.photo-open",
                  means: "screen.publish.photo-open-means",
                  does: () => view.remember({ photo: photo === document ? null : document }),
                }),
              });
            }),
          ),
      all.length > 0 && !isWhole ? small(said("screen.publish.photos-untold")) : null,
      small(said("screen.publish.photos-moved")),
    ),
    { means: "screen.publish.photos-means" },
  );
}

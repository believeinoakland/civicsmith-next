// A member's own file for a lawyer: what they may see of the things that stayed out of the team's, since these may tell who
// gave the team something. It is read, made, stopped and downloaded by that member alone, and stands on no page that shows
// anything to anybody else, nor does one say that there is one.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  fileAddress,
  layout,
  link,
  moment,
  row,
  said,
  screenAddress,
  section,
  state,
  tag,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import type { HoldView } from "./hold-seen.ts";
import { downloadsShown, partsToTake, stepsSaid, withPassphrase } from "./lawyers-file.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, asked, line, note, small, space, valueOf } from "./parts.ts";

type OwnFile = Answer<"myLawyersFiles">["files"][number];

/** Until when it stands as it does, where that ends by itself. */
function untilSaid({ stands, until }: OwnFile): View | null {
  if (stands === "suspended") return small(said("screen.hold.take-own-suspended"));
  if (until === null) return null;
  const says =
    stands === "offered"
      ? "screen.hold.take-own-until"
      : stands === "waiting"
        ? "screen.hold.take-from"
        : "screen.hold.take-until";
  return small(said(says), space, moment(until));
}

/** One whole: how it stands, making it with a passphrase that this browser draws, downloading it, each download with its
 *  fingerprint and how it is brought to the lawyer by one who has file, passphrase and fingerprint all; and the stop. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
function ownFileShown(view: HoldView, one: OwnFile): View {
  const id = String(one.file);
  const { stands, may, downloads } = one;
  return row({
    key: id,
    words: tag(codeWord("held-copies", stands), { as: stands === "over" ? "plain" : "strong" }),
    beneath: untilSaid(one),
    says: layout(
      "stack",
      note(said(stands === "over" ? "screen.hold.take-own-over" : "screen.hold.take-own-says")),
      one.hold === null
        ? small(said("screen.hold.take-hidden"))
        : layout(
            "links",
            link(screenAddress(AT.hold, { subject: one.hold }), withIcon("hold", said("screen.hold.take-go-hold"))),
          ),
      small(line(said("screen.hold.take-own-told"), moment(one.told))),
      one.made === null ? null : small(line(said("screen.hold.take-own-made"), moment(one.made))),
      !may.make
        ? null
        : withPassphrase(view, id, { op: OPS.makeMyLawyersFile, keep: "screen.hold.take-own-keep" }, (lock) =>
            act(OPS.makeMyLawyersFile, {
              key: id,
              args: (given) => lock.owed(given) ?? { file: id, lock: "" },
              first: lock.put,
              then: lock.forget,
            }),
          ),
      !may.download
        ? null
        : together(
            note(said("screen.hold.take-own-download")),
            partsToTake(downloads, (part) => fileAddress("my_lawyers_file", { file: id, part })),
          ),
      stands === "ready" || downloads.length > 0
        ? together(
            note(said("screen.hold.take-own-hand")),
            downloadsShown(downloads),
            stepsSaid(said("screen.hold.take-own-phone")),
          )
        : null,
      may.stop ? act(OPS.stopMyLawyersFile, { key: id, args: () => ({ file: id }) }) : null,
    ),
  });
}
/** One by itself, as the item about it leads to it. */
export const ownFileAlone = (view: HoldView, one: OwnFile): View => layout("sheet", ownFileShown(view, one));

/** The reader's own files, on the page of every hold; nothing where they have none. That they couldn't be read is said to
 *  any member alike, so that it tells of none. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function ownFiles(view: HoldView): View | null {
  const reading = view.readings.ownFiles;
  if (reading === undefined || reading.is === "waiting" || valueOf(reading)?.files.length === 0) return null;
  return section(
    "screen.hold.take-own",
    state(asked(reading), ({ files }) =>
      layout(
        "stack",
        small(said("screen.hold.take-own-alone")),
        layout("sheet", ...files.map((one) => ownFileShown(view, one))),
      ),
    ),
  );
}

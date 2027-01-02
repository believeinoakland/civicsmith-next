// A file for a lawyer that every member is told of, since nobody else would be but the two who ask and agree: from when to
// when it can be downloaded, and the one stop that each member has. Nothing here says whose acts it came by, or for what.

import { codeWord } from "@civicsmith/edge-words";
import { act, layout, moment, row, said, section, state, tag, type View } from "@civicsmith/ui-shell";
import type { HoldView } from "./hold-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, note, small, space, valueOf } from "./parts.ts";

type ToldFile = Answer<"toldFiles">["files"][number];

const isGoing = ({ stands }: ToldFile): boolean => stands === "agreed" || stands === "open";

function toldFileShown(one: ToldFile): View {
  const { file, from, until, stands, may } = one;
  const going = isGoing(one);
  return row({
    key: file,
    words: tag(codeWord("held-copies", stands), { as: going ? "strong" : "plain" }),
    beneath: !going
      ? null
      : stands === "agreed"
        ? small(said("screen.hold.take-from"), space, moment(from))
        : small(said("screen.hold.take-until"), space, moment(until)),
    says: layout(
      "stack",
      note(said("screen.hold.take-team-says")),
      going && !may.stop ? small(said("screen.hold.take-team-once")) : null,
      may.stop ? act(OPS.stopToldFile, { key: file, args: () => ({ file }) }) : null,
    ),
  });
}
/** One by itself, as the item about it leads to it. */
export const toldFileAlone = (one: ToldFile): View => layout("sheet", toldFileShown(one));

/** Those that go on, on the page of every hold; nothing where there is none. That they couldn't be read is said to any
 *  member alike. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function toldFiles({ readings }: HoldView): View | null {
  const reading = readings.toldFiles;
  if (reading === undefined || reading.is === "waiting" || valueOf(reading)?.files.some(isGoing) === false) return null;
  return section(
    "screen.hold.take-team",
    state(asked(reading), ({ files }) => layout("sheet", ...files.filter(isGoing).map(toldFileShown))),
  );
}

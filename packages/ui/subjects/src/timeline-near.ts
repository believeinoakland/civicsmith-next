// What is recorded already from the document that an event is to be recorded from: listed before anything more is filled in,
// and nothing of it called the same, since only whoever reads both can tell that.

import type { SearchAnswer } from "@civicsmith/slice-find";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { type Ask, layout, linkBeside, look, type Reading, said, together, type ViewPart } from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { isOnePlace, type Named, named, note, timelineOf, UNTOLD } from "./parts.ts";
import { eventSaid, HAPPENED, isEvent } from "./timeline-page.ts";

/** As many as a lane gives at once, since those that cite the very passage come first here, and not as the op has them. */
const LOOKED_THROUGH = 200;
const laneIn = ({ lanes }: SearchAnswer) => lanes.find(({ lane }) => String(lane) === "time");
/** The events found, those that cite the very passage first. */
function foundIn(answer: SearchAnswer, { document, extent }: CitedPassage): readonly string[] {
  const lane = laneIn(answer);
  if (lane === undefined || !lane.searched || lane.of !== "records") return [];
  const cites = ({ found }: (typeof lane.hits)[number]): boolean =>
    found.cites.some((one) => one.document === document && isOnePlace(one.extent, extent));
  return [...lane.hits.filter(cites), ...lane.hits.filter((hit) => !cites(hit))]
    .map(({ found }) => String(found.record))
    .filter(isEvent);
}
const isCut = (answer: SearchAnswer): boolean => {
  const lane = laneIn(answer);
  return answer.unread || lane === undefined || !lane.searched || lane.next !== null || lane.looked !== "whole";
};

/** Asks which events rest on the document of a passage, as far as the member sees them. */
// canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
export const askNear = (passage: CitedPassage): Ask<Named<SearchAnswer>> =>
  named(
    look(OPS.search, {
      ask: {
        query: "type:event",
        within: { in: "documents", documents: [passage.document] },
        only: null,
        lanes: ["time"],
        on: null,
        join: null,
      },
      after: null,
      limit: LOOKED_THROUGH,
    }),
    (answer) => ({ events: foundIn(answer, passage).slice(0, HAPPENED) }),
  );

/** Those events, each leading to its page beside this one, so that what was filled in stays. Where there is none nothing
 *  is said, and that it couldn't be told is. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function nearSaid(reading: Reading<Named<SearchAnswer>> | undefined, passage: CitedPassage): ViewPart {
  if (reading === undefined) return null;
  if (reading.is === "waiting") return note("screen.shell.loading");
  if (reading.is !== "read") return note("screen.timeline.near-unread");
  const { given, names } = reading.value;
  const all = foundIn(given, passage);
  if (all.length === 0) return isCut(given) ? note("screen.timeline.near-unread") : null;
  return together(
    note("screen.timeline.near"),
    ...all.slice(0, HAPPENED).map((id) => {
      const event = names.event(id);
      return layout(
        "links",
        linkBeside(
          timelineOf([id]),
          typeof event !== "string"
            ? eventSaid({ event, names: null })
            : said(event === "unseen" ? "screen.explore.an-event" : UNTOLD[event]),
        ),
      );
    }),
    all.length > HAPPENED || isCut(given) ? note("screen.timeline.near-more") : null,
    note("screen.timeline.near-says"),
  );
}

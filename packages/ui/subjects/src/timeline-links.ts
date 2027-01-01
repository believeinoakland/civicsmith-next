// How events are linked on the Timeline: what is read of their links, and each link told at either of its ends.

import type { RelationRead, Timeline } from "@civicsmith/substrate-time";
import {
  type Ask,
  called,
  look,
  type Reading,
  said,
  state,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { bundled, gapless, gradeByDay, type Named, type Names, named, note, UNTOLD, wordFor } from "./parts.ts";
import {
  eventSaid,
  eventsOn,
  type KnownEvents,
  LINE_MOST,
  type LinksAsked,
  type LinksRead,
  restsOnDocuments,
} from "./timeline-page.ts";

/** The links of the events on a line, with the events at their other ends; and, of one event by itself (`alone`), the
 *  names of the documents that each of its links rests on. */
// canon:wmnd97 — The member links events: this payment was made under that resolution; this reply answers that request
export const askLinks = (line: Ask<Timeline>, events: readonly string[], alone: boolean): Ask<LinksRead> =>
  bundled<Timeline, LinksAsked>(line, (given) => {
    const here = [...new Set([...events, ...eventsOn(given)])].slice(0, LINE_MOST);
    if (here.length === 0) return {};
    return {
      links: named(look(OPS.relationsOfEvents, { events: here }), (links) => ({
        // Those on the line itself are read whole with it.
        events: links.flatMap(({ from, to }) => [from as string, to as string]).filter((id) => !here.includes(id)),
        documents: alone ? restsOnDocuments({ attestations: links.map(({ attestation }) => attestation) }) : [],
      })),
    };
  });

/** An event at the other end of a link: as the line has it, or as it was asked for by itself. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
function otherEnd({ all, untold }: KnownEvents, names: Names, id: string): View {
  const known = all.get(id);
  if (known !== undefined) return eventSaid(known);
  const event = names.event(id);
  if (typeof event !== "string") return eventSaid({ event, names: null });
  return said(UNTOLD[event === "waiting" || untold === "waiting" ? "waiting" : "unread"]);
}

/** A link as it reads at one of its ends: "Authorizes: Signing ..." at the one it goes from; at the other, which event
 *  does that to this one. Nothing is said of which of the two came first. */
// canon:fb5vpr — Lateness and anomalies of sequence are calculations with a denominator from the registry, raised as "Noticed", never as violations
export function linkTold(known: KnownEvents, names: Names, link: RelationRead, at: string): View {
  const kind = said(wordFor("time", link.kind) ?? "screen.timeline.relation");
  return link.from === at
    ? together(kind, called(": "), otherEnd(known, names, link.to))
    : together(otherEnd(known, names, link.from), called(": "), kind, gapless, said("screen.timeline.link-this"));
}

export const linksAt = (links: readonly RelationRead[], event: string): readonly RelationRead[] =>
  links.filter(({ from, to }) => from === event || to === event);

/** The links of one event on the line, each with its grade. That they could not be read is said once, for all. */
export const linksBeneath = (
  reading: Reading<LinksRead> | undefined,
  known: KnownEvents,
  event: string,
): readonly ViewPart[] => {
  const links = reading?.is === "read" ? reading.value.more.links : undefined;
  if (links?.is !== "read") return [];
  const { given, names } = links.value;
  return linksAt(given, event).map((link) =>
    together(linkTold(known, names, link, event), gapless, gradeByDay(link.attestation)),
  );
};

/** What is said where the links of the events on the line could not be read, which is no answer that there is none. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function linksUnread(reading: Reading<LinksRead> | undefined): ViewPart {
  const links = reading?.is === "read" ? reading.value.more.links : undefined;
  return links?.is === "refused" || links?.is === "unreached" ? note("screen.timeline.links-unread") : null;
}

/** The links of one event by itself, once they are read. */
export const linksRead = (
  reading: Reading<LinksRead> | undefined,
  drawn: (links: Named<readonly RelationRead[]>) => ViewPart,
): View =>
  state(reading ?? { is: "waiting" }, ({ more: { links } }) =>
    links === undefined ? null : state(links as Reading<Named<readonly RelationRead[]>>, drawn),
  );

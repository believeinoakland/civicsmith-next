// One event recorded twice: joining another into the one that the page is of, and parting the two again. The op tells of a
// joining only to whoever sees something of both, or once could; so to anybody else nothing here hints that there was one.

import type { EventPutRight } from "@civicsmith/substrate-time";
import {
  act,
  type Choice,
  called,
  field,
  form,
  layout,
  link,
  moment,
  press,
  row,
  said,
  section,
  state,
  subsection,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { chooseWhom } from "./choosing.ts";
import { OPS } from "./ops.ts";
import { after, atTimes, entityNamed, gapless, inLine, type Names, note, pager, timelineOf, UNTOLD } from "./parts.ts";
import { linksAt, linkTold } from "./timeline-links.ts";
import { chooseHappened, eventSaid, knownIn, recorded, restsOn, type TimelineView } from "./timeline-page.ts";

type Joined = EventPutRight["joined"][number];

// ---- joining ----

/** Which of the events of the one chosen is the same as the page's own, which is never among them. */
function chooseSame(view: TimelineView, name: string, own: string): ViewPart {
  const { memory, remember, readings } = view;
  const { turnedSame: turned } = memory;
  if (memory.whom.chosen === null) return null;
  return state(atTimes(readings.happened) ?? { is: "waiting" }, ({ given, names }) => {
    const items = given.items.filter(({ id }) => id !== own);
    const turn = (turnedSame: typeof turned): void => remember({ turnedSame });
    return items.length === 0
      ? together(note("screen.timeline.same-none"), pager("done", turned, given.next, turn))
      : chooseHappened({
          ...{ name, label: "screen.timeline.same-which", help: "screen.timeline.same-help" },
          ...{ events: { given: { ...given, items }, names }, turned, turn },
        });
  });
}

/** The form that joins another event into the one that the page is of, once the member has read what that does and who
 *  will read their reason. The page's own is the one kept, by the id it is read by, so that the address stays good. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function joining(view: TimelineView): ViewPart {
  const { memory, remember, readings } = view;
  const own = atTimes(readings.own);
  if (memory.form !== "same" || own?.is !== "read") return null;
  const { id } = own.value.given;
  const { made, whom, turnedSame } = memory;
  // By whom was chosen and the page of theirs: an event out of sight is never the one sent.
  const name = `same-${made}-${whom.chosen?.id ?? ""}-${after(turnedSame) ?? ""}`;
  return subsection(
    "screen.timeline.same",
    form(
      note("screen.timeline.same-says"),
      chooseWhom({
        key: "whom",
        label: "screen.timeline.same-whose",
        help: "screen.timeline.whose-help",
        stands: whom,
        change: (next) => remember({ whom: next, turnedSame: [] }),
        found: atTimes(readings.whom),
        kinds: null,
        but: null,
      }),
      chooseSame(view, name, id),
      layout(
        "acts",
        act(OPS.mergeEvents, {
          key: id,
          tone: "primary",
          args: ({ chosen, reason }) => {
            const absorb = whom.chosen === null ? null : chosen(name);
            return absorb === null || absorb === ""
              ? { missing: "screen.timeline.same-needed" }
              : { keep: id, absorb, reason };
          },
          then: ({ written: { cascade } }) =>
            remember({ ...recorded(memory), form: "", unmarked: cascade.unreached.length > 0 }),
        }),
      ),
    ),
  );
}

// ---- parting ----

/** What was added since the two were joined, to be ticked where it is the other's: each source by what it rests on, each
 *  link by how it reads here. One that isn't read can be ticked all the same. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function addedSince(view: TimelineView, { attestations, relations }: Joined["since"]): readonly Choice[] {
  const { readings } = view;
  const own = atTimes(readings.own);
  const line = atTimes(readings.links);
  const links = line?.is === "read" ? line.value.more.links : undefined;
  const unread = said("screen.timeline.apart-unread");
  return [
    ...attestations.map((id) => {
      const source = own?.is === "read" ? own.value.given.attestations.find((one) => one.id === id) : undefined;
      return {
        value: String(id),
        words: source === undefined || own?.is !== "read" ? unread : restsOn(source, own.value.names),
      };
    }),
    ...relations.map((id) => {
      const [found] =
        own?.is === "read" && links?.is === "read"
          ? linksAt(links.value.given, own.value.given.id).filter((one) => one.id === id)
          : [];
      return {
        value: String(id),
        words:
          found === undefined || own?.is !== "read" || links?.is !== "read"
            ? unread
            : linkTold(knownIn(view), links.value.names, found, own.value.given.id),
      };
    }),
  ];
}

/** The form that parts one of them from the page's own again, once the member has read what that does and who will read
 *  their reason. Nothing added since is ticked beforehand. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function parting(view: TimelineView, { event, since }: Joined): View {
  const { memory, remember } = view;
  const name = `since-${memory.made}-${event}`;
  const added = addedSince(view, since);
  return form(
    note("screen.timeline.apart-says"),
    added.length === 0 ? null : field({ name, label: "screen.timeline.apart-since", takes: { any: added } }),
    layout(
      "acts",
      act(OPS.partEvents, {
        key: event,
        tone: "primary",
        args: ({ ticked, reason }) => ({ event, theirs: added.length === 0 ? [] : ticked(name), reason }),
        // Of either the member may see nothing any more: the page then says so by itself.
        then: ({ written: { cascade } }) =>
          remember({ ...recorded(memory), form: "", unmarked: cascade.unreached.length > 0 }),
      }),
    ),
  );
}

/** One joined into the page's own: by whom, when and why; by which sources, and who took part by them, where the member
 *  sees any that count still; and the way to part the two. */
function joinedRow(view: TimelineView, one: Joined): View {
  const { memory, remember, readings } = view;
  const own = atTimes(readings.own);
  const { event, by, at, reason } = one;
  const isOpen = memory.form === "apart" && memory.event === event;
  const isItsOwn = (id: string): boolean => one.attestations.some((each) => each === id);
  const stands = own?.is === "read" ? own.value : null;
  const sources = stands?.given.attestations.filter(({ id }) => isItsOwn(id)) ?? [];
  const people = [
    ...new Set(
      stands?.given.participants
        .filter(({ attestation }) => isItsOwn(attestation))
        .map(({ entity }) => String(entity)) ?? [],
    ),
  ];
  return row({
    key: event,
    mark: withIcon("timeline"),
    words: together(said({ key: "screen.timeline.joined-by", values: { member: by } }), gapless, moment(at)),
    beneath: [
      written(reason),
      ...(stands === null ? [] : sources.map((source) => restsOn(source, stands.names))),
      stands === null || people.length === 0
        ? null
        : together(
            said("screen.timeline.who"),
            called(": "),
            ...people.flatMap((id, nth) => [nth === 0 ? null : called(", "), entityNamed(stands.names, id)]),
          ),
      layout(
        "acts",
        press({
          key: `apart-${event}`,
          label: isOpen ? "screen.timeline.close-form" : "screen.timeline.apart",
          means: isOpen ? "screen.timeline.closes-form" : "screen.timeline.opens-form",
          tone: "quiet",
          ...(!isOpen && { opens: [OPS.partEvents] }),
          does: () => remember({ ...recorded(memory), ...(isOpen ? { form: "" } : { form: "apart", event }) }),
        }),
      ),
      isOpen ? parting(view, one) : null,
    ],
  });
}

/** The events joined into the page's own, as far as the member is told of them. That it couldn't be read is said where
 *  what was put right stands. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function joinedOn(view: TimelineView): ViewPart {
  const right = atTimes(view.readings.right);
  if (right?.is !== "read" || right.value.given.joined.length === 0) return null;
  return section(
    "screen.timeline.joined-title",
    layout("sheet", ...right.value.given.joined.map((one) => joinedRow(view, one))),
  );
}

// ---- afterward ----

/** The event that the page's own was parted from, leading to its page, with who parted them, when and why. One that isn't
 *  there for the member is "an event", and its page tells what became of it. */
export function partedFrom({ event, by, at, reason }: EventPutRight["parted"][number], names: Names): View {
  const other = names.event(event);
  return row({
    key: `parted-${event}-${at}`,
    mark: withIcon("timeline"),
    words: link(
      timelineOf([event]),
      typeof other !== "string"
        ? eventSaid({ event: other, names: null })
        : said(other === "unseen" ? "screen.explore.an-event" : UNTOLD[other]),
    ),
    beneath: inLine(
      together(said({ key: "screen.timeline.parted-by", values: { member: by } }), gapless, moment(at)),
      written(reason),
    ),
  });
}

// Litigation hold, as a whole: the holds on what its address names, or one of them; the legal threats that wait for an
// answer; placing a hold; pressure that came outside any action; and what is under way to take locked copies out for a
// lawyer.

import {
  called,
  heading,
  layout,
  link,
  type PathStep,
  type Screen,
  said,
  screenAddress,
  section,
  state,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { joining } from "./from-outside.ts";
import { ownFiles } from "./hold-own-file.ts";
import { placing, withHold } from "./hold-placing.ts";
import { outside, threats } from "./hold-pressure.ts";
import {
  asks,
  EMPTY,
  type Hold,
  type HoldView,
  isHere,
  type Memory,
  type More,
  placeOf,
  projectHere,
  type Reads,
  whichOf,
} from "./hold-seen.ts";
import { holdShown, placeNamed } from "./hold-shown.ts";
import { oneTaking, takingsUnderWay } from "./hold-taking.ts";
import { toldFiles } from "./hold-team-told.ts";
import { AT, asked, isUnread, joined, note, projectNamed, small, space, turning, valueOf, wordsOf } from "./parts.ts";

/** That a hold may stand that the reader isn't shown, which is said whatever they see; and, to an administrator, whom to
 *  ask of one. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const unseen = (placers: readonly string[]): View =>
  layout(
    "stack",
    small(said("screen.hold.unseen")),
    placers.length === 0
      ? null
      : small(said("screen.hold.unseen-by"), space, joined(placers.map((member) => called(member)))),
  );
const listed = (view: HoldView, holds: readonly Hold[], more: More): View =>
  layout("sheet", ...holds.map((one) => holdShown(view, one, more, withHold(view, one, more))));

/** The holds on what the page is about, those that stand first. */
function holdsHere(view: HoldView): View {
  const { memory, readings, remember, address } = view;
  const which = whichOf(address.subject);
  const project = projectHere(view);
  return section(
    "screen.hold.here",
    state(readings.holds, ({ given: { items, next, unseen: placers }, more }) => {
      const here = items.filter((one) => isHere(which, one, project));
      const isPart = next !== null || memory.holdsOn.length > 0;
      const standing = here.filter(({ released }) => released === null);
      return together(
        here.length === 0
          ? note(said(isPart ? "screen.hold.none-here" : "screen.hold.none"))
          : listed(view, [...standing, ...here.filter(({ released }) => released !== null)], more),
        standing.length === 0
          ? null
          : together(note(said("screen.hold.notice-says")), note(said("screen.hold.keep-civicsmith"))),
        unseen(placers.map(String)),
        turning("holds", memory.holdsOn, next, (holdsOn) => remember({ holdsOn })),
      );
    }),
    { means: "screen.hold.here-means" },
  );
}

/** One hold by itself, whether it stands or was released, and the way to all else about what it is on. */
function oneHold(view: HoldView): View {
  const { memory, readings, remember, address } = view;
  const standing = valueOf(readings.releasing);
  const shown = (one: Hold, more: More): View => {
    const { is, id } = placeOf(one.on);
    return together(
      listed(view, [one], more),
      one.released === null ? note(said("screen.hold.notice-says")) : null,
      layout(
        "links",
        link(
          screenAddress(AT.hold, { subject: id }),
          withIcon("hold", said("screen.hold.go-place"), space, placeNamed(view, { is, id }, more)),
        ),
      ),
    );
  };
  if (standing !== null) return shown(standing.given.hold, standing.more);
  return state(readings.holds, ({ given: { items, next }, more }) => {
    const one = items.find(({ hold }) => String(hold) === address.subject);
    return one !== undefined
      ? shown(one, more)
      : together(
          readings.releasing?.is === "waiting"
            ? state(asked(readings.releasing), () => null)
            : note(said(next !== null || memory.holdsOn.length > 0 ? "screen.hold.gone-here" : "screen.hold.gone")),
          turning("holds", memory.holdsOn, next, (holdsOn) => remember({ holdsOn })),
        );
  });
}

/** What the page is about, by its name; or why nothing can be placed on it here. */
function about(view: HoldView): ViewPart {
  const { readings, address } = view;
  const { is, id } = whichOf(address.subject);
  if (is === "all" || is === "hold" || is === "taking") return null;
  if (is === "action" && isUnread(readings.action)) return state(asked(readings.action), () => null);
  const more = (is === "action" ? { [`action:${id}`]: asked(readings.action) } : {}) as More;
  const name = placeNamed(view, { is, id }, more);
  if (is === "case" && projectHere(view) === null)
    return layout(
      "box",
      name,
      note(said(readings.cases.is === "waiting" ? "screen.hold.case-waiting" : "screen.hold.case-untold")),
    );
  return layout("box", name);
}

/** Joining the project first, for whoever is only invited to it. */
function invitedTo(view: HoldView): string | null {
  const project = projectHere(view);
  const mine = valueOf(view.readings.own)?.find((one) => String(one.project) === project);
  return mine?.position === "invited" ? project : null;
}

function path({ address, readings }: HoldView): readonly PathStep[] {
  const { is, id } = whichOf(address.subject);
  const project = projectHere({ address, readings });
  const name = valueOf(readings.own)?.find((one) => String(one.project) === project)?.name;
  const action = is === "action" ? valueOf(asked(readings.action))?.action : undefined;
  return [
    ...(project === null || name === undefined
      ? []
      : [{ words: called(name), to: `/app/project/${encodeURIComponent(project)}` }]),
    ...(action === undefined || id === null
      ? []
      : [{ words: wordsOf(action.name), to: screenAddress(AT.action, { subject: id }) }]),
  ];
}

export const litigationHold: Screen<Reads, Memory> = {
  id: "hold",
  at: AT.hold,
  frame: "working",
  title: "screen.hold.title",
  place: "projects",
  opens: ["litigation_hold", "locked_copies_taking", "own_lawyers_file", "lawyers_file"],
  path,
  memory: EMPTY,
  asks,
  draw: (view) => {
    const head = together(heading("screen.hold.purpose", "screen.hold.title", said("screen.hold.while")), about(view));
    const { is } = whichOf(view.address.subject);
    if (is === "hold") return together(head, oneHold(view));
    if (is === "taking") return together(head, oneTaking(view));
    const invited = invitedTo(view);
    if (invited !== null)
      return together(
        head,
        layout("box", said("screen.hold.join-first"), projectNamed(view.readings.own, invited), joining(invited)),
      );
    return together(
      head,
      takingsUnderWay(view),
      toldFiles(view),
      ownFiles(view),
      holdsHere(view),
      threats(view),
      placing(view),
      outside(view),
    );
  },
};

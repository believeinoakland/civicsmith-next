import {
  called,
  heading,
  layout,
  link,
  paragraph,
  type Screen,
  said,
  screenAddress,
  section,
  state,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { asking, askingOfReply, askingOfSilence } from "./action-asking.ts";
import { changingPart, laws, moving, promises, risk, standsFor } from "./action-changing.ts";
import { letters } from "./action-letters.ts";
import { past, routes } from "./action-past.ts";
import { held, pressure } from "./action-pressure.ts";
import { askedBesides, askingForALook, proposalsUntold, proposed } from "./action-proposed.ts";
import { asksForRecords } from "./action-recording.ts";
import { basisMoved, carries, labelsHere, restsOn, says, stands } from "./action-says.ts";
import {
  type Action,
  type ActionView,
  asks,
  type Clock,
  EMPTY,
  type Memory,
  mayHere,
  type Reads,
} from "./action-seen.ts";
import { dates } from "./action-when.ts";
import { fromOutside } from "./from-outside.ts";
import { AT, isUnread, line, note, projectNamed, toCounsel, valueOf, wordsOf } from "./parts.ts";
import { addresseeSaid, clockSaid, kindSaid, subjectsOf } from "./shown.ts";

const actionIn = ({ readings }: Pick<ActionView, "readings">): Action | null =>
  valueOf(readings.whole)?.given.action ?? null;

/** A date that passed with nothing recorded and that isn't the team's own to keep. */
const isSilent = ({ stands: how, owedBy, replied }: Clock): boolean =>
  how === "overdue" && owedBy !== "us" && replied === null;

/** Why somebody who reads it can't act on it: they take no part in its project, or may not contribute. */
function onlyReads(view: ActionView, action: Action): View | null {
  const { me, readings } = view;
  const { project } = action;
  if (me === null || mayHere(view, action)) return null;
  if (!me.capabilities.includes("contribute")) return note(said("screen.action.read-only"));
  if (readings.own.is === "waiting") return null;
  return layout(
    "box",
    said(isUnread(readings.own) ? "screen.action.part-unread" : "screen.action.not-in-project"),
    project === null ? null : projectNamed(readings.own, String(project)),
  );
}

/** The ways on from it that are screens of their own: its text, and the lawyer. */
// canon:372vkk — The three risk tiers and what Civicsmith prepares at each
const waysOn = (view: ActionView, action: Action): View | null => {
  const isOver = action.state === "resolved" || action.state === "abandoned";
  if (isOver || !mayHere(view, action)) return null;
  return action.tier.governs === "not_without_counsel"
    ? together(
        note(said("screen.action.counsel-first")),
        layout("acts", toCounsel(String(action.action), { as: "button" })),
      )
    : layout(
        "acts",
        link(
          screenAddress(asksForRecords(view, action) === true ? AT.requestRecords : AT.startAndSend, {
            subject: String(action.action),
          }),
          withIcon("next", said("screen.start-action.go-prepare")),
          { as: "button" },
        ),
      );
};

function shown(view: ActionView, action: Action): View {
  const { memory, readings } = view;
  const labels = labelsHere(view);
  const known = [...(action.next === null ? [] : [action.next]), ...(valueOf(readings.clocks)?.items ?? [])];
  const may = mayHere(view, action);
  const isLate = known.some(isSilent);
  const hasReply = known.some(({ replied }) => replied !== null);
  return together(
    heading(
      "screen.action.purpose",
      { thing: wordsOf(action.name), card: [wordsOf(action.name), kindSaid(action)] },
      subjectsOf(action.to).length === 0 && action.to.is === "undetermined"
        ? together(kindSaid(action), called(" · "), addresseeSaid(action.to, labels))
        : line(kindSaid(action), together(said("screen.action.to"), called(" "), addresseeSaid(action.to, labels))),
    ),
    basisMoved(action),
    onlyReads(view, action),
    stands(action),
    action.next === null ? null : layout("box", paragraph(clockSaid(view, action.next))),
    isLate && may ? layout("box", askingOfSilence(view, action)) : null,
    hasReply && may ? layout("box", askingOfReply()) : null,
    held(view, action),
    waysOn(view, action),
    section("screen.action.about", layout("stack", says(view, action), may ? changingPart(view, action) : null)),
    letters(view, action),
    pressure(view, action),
    proposed(view, action, "layout"),
    dates(view, action),
    proposed(view, action, "clock"),
    restsOn(view, action),
    carries(view, action),
    laws(view, action, proposed(view, action, "laws")),
    routes(view, action),
    risk(view, action, proposed(view, action, "tier")),
    proposed(view, action, "seeks"),
    proposalsUntold(view),
    standsFor(view, action),
    promises(view, action),
    moving(view, action),
    may && !isLate ? section("screen.action.ask-open", asking(view, action, null)) : null,
    askingForALook(view, action),
    askedBesides(view, action),
    past(view, action),
  );
}

export const action: Screen<Reads, Memory> = {
  id: "action",
  at: AT.action,
  frame: "working",
  title: "screen.action.title",
  place: "projects",
  opens: ["action"],
  named: (view) => {
    const one = actionIn(view);
    return one === null ? null : wordsOf(one.name);
  },
  path: (view) => {
    const project = actionIn(view)?.project ?? null;
    const name = valueOf(view.readings.own)?.find((one) => one.project === project)?.name;
    return [
      ...(project === null || name === undefined
        ? []
        : [{ words: called(name), to: `/app/project/${encodeURIComponent(String(project))}` }]),
      {
        words: said("screen.actions.title"),
        to: screenAddress(AT.actions, { subject: project === null ? null : String(project) }),
      },
    ];
  },
  memory: EMPTY,
  asks,
  draw: (view) => {
    const { whole } = view.readings;
    if (whole.is === "read") return shown(view, whole.value.given.action);
    const outside = whole.is === "refused" ? fromOutside(view, view.address.subject ?? "") : null;
    return together(heading("screen.action.purpose", "screen.action.title"), outside ?? state(whole, () => null));
  },
};

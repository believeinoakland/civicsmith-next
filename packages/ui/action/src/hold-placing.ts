// Litigation hold: placing one, on what and for what; and releasing one, after what that lets go is shown.

import { codeWord } from "@civicsmith/edge-words";
import type { HoldOnAsked } from "@civicsmith/slice-litigation-holds";
import {
  act,
  field,
  form,
  layout,
  link,
  list,
  press,
  said,
  screenAddress,
  section,
  state,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { keyOf, originOf } from "./hold-pressure.ts";
import {
  formOf,
  type Hold,
  type HoldView,
  isNowhere,
  type More,
  moreOf,
  nowSent,
  type Pressure,
  projectHere,
  whichOf,
} from "./hold-seen.ts";
import { cameSaid, placeCalled } from "./hold-shown.ts";
import { takingOut } from "./hold-taking.ts";
import { disputeAsked, disputeFrom, telling } from "./hold-told.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  asked,
  byAndWhen,
  choicesOf,
  courtBefore,
  isUnread,
  line,
  note,
  small,
  space,
  valueOf,
  worded,
} from "./parts.ts";

/** Everything at hand that may prompt a hold, each once: the threats that wait, and all other pressure on this page. */
const prompts = ({ readings }: HoldView): readonly Pressure[] => {
  const all = [...(valueOf(readings.threats)?.given.items ?? []), ...(valueOf(readings.pressure)?.given.items ?? [])];
  return all.filter((one, nth) => all.findIndex((other) => keyOf(other) === keyOf(one)) === nth);
};

type Place = { readonly is: "action" | "case" | "project"; readonly id: string; readonly on: HoldOnAsked };
const inProject = (project: unknown): readonly Place[] =>
  project === null ? [] : [{ is: "project", id: String(project), on: { project: String(project) } }];
const inCase = (id: string, project: unknown): readonly Place[] =>
  project === null ? [] : [{ is: "case", id, on: { case: id, project: String(project) } }];
/** What a hold can be put on here: what the page is about, with its project; and where what prompts it came. On the page
 *  of no one thing, each project of the reader's besides. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
function placesFor(view: HoldView, from: Pressure | undefined): readonly Place[] {
  const { is, id } = whichOf(view.address.subject);
  const project = projectHere(view);
  const came = from?.came;
  const ofAction = (action: string): Place => ({ is: "action", id: action, on: { action } });
  const all = [
    ...(is === "action" ? [ofAction(id)] : is === "case" ? inCase(id, project) : []),
    ...inProject(project),
    ...(came === undefined
      ? []
      : "entry" in came
        ? [ofAction(String(came.action))]
        : "filing" in came
          ? inCase(String(came.case), from?.project ?? null)
          : []),
    ...inProject(from?.project ?? null),
    ...(is === "all"
      ? (valueOf(view.readings.own) ?? [])
          .filter(({ position }) => position === "owner" || position === "joined")
          .flatMap((one) => inProject(one.project))
      : []),
  ];
  return all.filter((one, nth) => all.findIndex((other) => other.id === one.id) === nth);
}
const NONE = "none";

/** That a hold is refused to whoever sees its project through a published case alone, where the reader takes no part in
 *  it: no answer tells whether they do. */
const onlyReading = ({ readings }: HoldView, project: string | null): View | null =>
  project === null || readings.own.is !== "read" || readings.own.value.some((one) => String(one.project) === project)
    ? null
    : small(said("screen.hold.only-reading"));

/** Placing a hold: what it is for, which may be nothing recorded, what it is put on, and why. */
// canon:7vkb7r — Litigation hold
export function placing(view: HoldView): View | null {
  const { memory, readings, remember, me } = view;
  if (me?.active !== true || isNowhere(view)) return null;
  const of = formOf(view, "hold");
  const all = prompts(view);
  const from = all.find((one) => keyOf(one) === memory.from);
  const places = placesFor(view, from);
  const on = places.find(({ id }) => id === memory.on);
  const isPart = [readings.threats, readings.pressure].some((one) => valueOf(one)?.given.next != null);
  const pressed = choicesOf([readings.threats, isPart], [readings.pressure, false]);
  const named: More = { ...moreOf(readings.pressure), ...moreOf(readings.threats) };
  const { action } = readings;
  const more: More = action === undefined ? named : { ...named, [`action:${view.address.subject}`]: asked(action) };
  const before = courtBefore(readings.court, OPS.placeHold.name);
  return section(
    "screen.hold.place",
    form(
      field({
        name: `${of}-for`,
        label: "screen.hold.for",
        help: "screen.hold.for-help",
        takes: {
          one: [
            ...all.map((one) => ({
              value: keyOf(one),
              words: line(
                cameSaid(view, one.came, more, placeCalled),
                said(codeWord("docket.pressure-kind", one.kind)),
                byAndWhen(one),
              ),
            })),
            { value: NONE, words: said("screen.hold.for-none") },
          ],
        },
        choices: "plain",
        atOnce: {
          stands: from === undefined && memory.from !== NONE ? "" : memory.from,
          choose: (one) => remember({ from: one }),
        },
      }),
      pressed.beside,
      places.length === 0
        ? note(said(isUnread(action) || isUnread(readings.own) ? "screen.hold.on-unread" : "screen.hold.on-none"))
        : field({
            name: `${of}-on`,
            label: "screen.hold.on",
            help: "screen.hold.on-help",
            takes: {
              one: places.map(({ is, id }) => ({
                value: id,
                words: together(said(`screen.hold.on-${is}`), space, placeCalled(view, { is, id }, more)),
              })),
            },
            choices: "plain",
            atOnce: { stands: on?.id ?? "", choose: (id) => remember({ on: id }) },
          }),
      places.length === 0 ? null : small(said("screen.hold.on-documents")),
      disputeAsked(of, readings.members, [String(me.member)]),
      note(said("screen.hold.place-says")),
      onlyReading(view, projectHere(view)),
      before.note,
      act(OPS.placeHold, {
        tone: "primary",
        args: (given) => {
          const { reason } = given;
          if (from === undefined && memory.from !== NONE) return { missing: "screen.hold.for-needed" };
          if (on === undefined) return { missing: "screen.hold.on-needed" };
          const told = disputeFrom(of, given);
          if ("missing" in told) return told;
          return { ...told, on: on.on, why: worded(reason), from: from === undefined ? null : originOf(from) };
        },
        ...before.after,
        then: () => remember({ ...nowSent(view, "hold"), from: "", on: "" }),
      }),
    ),
    { means: "screen.hold.place-means" },
  );
}

/** What can be done with a hold: its notice, and releasing it, which is offered once what that lets go was read; and what
 *  its dispute is about with who was told, and who took its locked copies out for a lawyer, which both stay to be read
 *  once it is released. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export function withHold(view: HoldView, { hold, on, released }: Hold, more: More): View | null {
  const { memory, readings, remember, me } = view;
  if (me?.active !== true) return null;
  const id = String(hold);
  if (released !== null) return layout("stack", telling(view, id, false), takingOut(view, id, false));
  const before = courtBefore(readings.court, OPS.releaseLitigationHold.name);
  const isOpen = memory.releasing === id;
  const project = "project" in on ? on.project : valueOf(more[`action:${on.action}`])?.action.project;
  return layout(
    "stack",
    layout(
      "acts",
      link(screenAddress(AT.holdNotice, { subject: id }), withIcon("hold", said("screen.hold.to-notice")), {
        as: "button",
      }),
      press({
        key: `release-${id}`,
        label: isOpen ? "screen.hold.release-not" : "screen.hold.release",
        means: isOpen ? "screen.hold.release-not-means" : "screen.hold.release-means",
        tone: "quiet",
        does: () => remember({ releasing: isOpen ? null : id }),
      }),
    ),
    telling(view, id, true),
    takingOut(view, id, true),
    !isOpen
      ? null
      : state(asked(readings.releasing), ({ given: { frees, hold: told } }) =>
          told.hold !== hold
            ? null
            : form(
                frees.length === 0
                  ? note(said("screen.hold.frees-none"))
                  : together(
                      note(said("screen.hold.frees")),
                      list(frees.map((one) => said(codeWord("litigation-holds", one)))),
                    ),
                small(said("screen.hold.frees-unseen")),
                note(said("screen.hold.take-release")),
                onlyReading(view, project == null ? null : String(project)),
                before.note,
                act(OPS.releaseLitigationHold, {
                  key: id,
                  reason: "asked",
                  args: ({ reason }) => ({ hold: id, why: worded(reason) }),
                  ...before.after,
                  then: () => remember({ releasing: null }),
                }),
              ),
        ),
  );
}

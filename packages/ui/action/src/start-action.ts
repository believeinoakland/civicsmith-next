import {
  act,
  called,
  field,
  form,
  heading,
  layout,
  link,
  type Phrase,
  type Screen,
  said,
  screenAddress,
  section,
  state,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { joining } from "./from-outside.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, courtBefore, mayAct, note, projectNamed, space, valueOf } from "./parts.ts";
import { tierSaid } from "./shown.ts";
import { chosenKind, lacking, ofKind, whatItAsks } from "./start-asks.ts";
import { datesBefore, judged } from "./start-judged.ts";
import { carries, restsOn } from "./start-rests.ts";
import {
  asks,
  EMPTY,
  isRecords,
  type Memory,
  projectOf,
  type Reads,
  type StartView,
  standingIn,
  statesOf,
} from "./start-seen.ts";
import { started } from "./started.ts";
import { whomTo } from "./whom.ts";

/** The way to a records request, which has steps of its own. */
const toRecords = (view: StartView): View =>
  together(
    note(said("screen.start-action.records-own")),
    layout(
      "acts",
      link(
        screenAddress(AT.requestRecords, { subject: projectOf(view) }),
        withIcon("add", said("screen.start-action.request-records")),
        { as: "button" },
      ),
    ),
  );

function starting(view: StartView): View {
  const { memory, readings, remember } = view;
  const before = courtBefore(readings.court, OPS.createAction.name);
  const chosen = chosenKind(view);
  return together(
    section("screen.start-action.whom", whomTo(view)),
    whatItAsks(view),
    section(
      "screen.start-action.careful",
      layout(
        "stack",
        chosen === undefined
          ? null
          : together(said("screen.start-action.careful-kind"), space, tierSaid(chosen.tier, "profile")),
        note(said("screen.start-action.careful-says")),
      ),
    ),
    restsOn(view),
    carries(view),
    datesBefore(view),
    judged(view),
    note(said("screen.start-action.templates")),
    before.note,
    form(
      act(OPS.createAction, {
        label: "screen.start-action.start",
        tone: "primary",
        args: (given) => {
          const missing = lacking(view, given.typed);
          if (missing !== null) return { missing };
          const states = statesOf(view, given);
          if (states === null) return { missing: "screen.start-action.whom-needed" };
          // Of what stands in the fields unchanged since it was asked, what it would be refused for is known already.
          const told = valueOf(readings.judged)?.given.refusedFor ?? [];
          return told.length > 0 && JSON.stringify(states) === JSON.stringify(statesOf(view))
            ? { missing: "screen.start-action.refused-now" }
            : states;
        },
        ...before.after,
        then: ({ written: { action } }) => remember({ ...EMPTY, started: String(action.action) }),
      }),
    ),
  );
}

/** In which project it is started, or none. One its reader takes no part in is said to be so, and nothing is offered. */
export function inWhich(
  view: StartView,
  /** What is said to somebody only invited, with joining, where the page offers that. */
  joins: Phrase | null = null,
): { readonly shown: View | null; readonly may: boolean } {
  const { address, memory, readings, remember } = view;
  const { own } = readings;
  if (!mayAct(view.me, own, null)) return { shown: layout("box", said("screen.add.cannot")), may: false };
  const isIn = (one: Answer<"ownProjects">[number]): boolean =>
    (one.position === "owner" || one.position === "joined") && one.active !== false;
  if (address.subject !== null) {
    const standing = standingIn(view);
    if (standing === undefined) return { shown: state(own, () => null), may: false };
    if (standing !== null && isIn(standing)) return { shown: null, may: true };
    const why =
      standing === null
        ? "screen.start-action.not-in-project"
        : standing.active === false
          ? "screen.start-action.project-closed"
          : "screen.start-action.only-invited";
    return {
      shown:
        joins !== null && standing?.position === "invited"
          ? layout("box", said(joins), space, projectNamed(own, address.subject), joining(address.subject))
          : layout("box", said(why), projectNamed(own, address.subject)),
      may: false,
    };
  }
  return {
    may: true,
    shown: state(own, (all) =>
      field({
        name: "project",
        label: "screen.start-action.project",
        help: "screen.start-action.project-help",
        takes: {
          one: [
            { value: "", words: said("screen.start-action.project-none") },
            ...all.filter(isIn).map(({ project, name }) => ({ value: String(project), words: called(name) })),
          ],
        },
        choices: "menu",
        atOnce: {
          stands: memory.project ?? "",
          choose: (project) => remember({ project: project || null, follows: "", rests: [] }),
        },
      }),
    ),
  };
}

export const startAction: Screen<Reads, Memory> = {
  id: "start-action",
  at: AT.start,
  frame: "working",
  title: "screen.start-action.title",
  place: "projects",
  path: ({ address, readings }) =>
    address.subject === null
      ? []
      : [
          {
            words: called(
              valueOf(readings.own)?.find(({ project }) => String(project) === address.subject)?.name ?? "…",
            ),
            to: `/app/project/${encodeURIComponent(address.subject)}`,
          },
        ],
  memory: EMPTY,
  asks,
  draw: (view) => {
    const { memory } = view;
    const project = inWhich(view);
    const chosen = chosenKind(view);
    const isRequest = chosen !== undefined && isRecords(chosen);
    return together(
      heading("screen.start-action.purpose", "screen.start-action.title", said("screen.start-action.says")),
      memory.started !== null
        ? started(view)
        : together(
            project.shown,
            !project.may
              ? null
              : together(
                  ofKind(view),
                  toRecords(view),
                  isRequest ? note(said("screen.start-action.is-records")) : memory.kind === "" ? null : starting(view),
                ),
          ),
    );
  },
};

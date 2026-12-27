// Request records, before one is started: which office holds the records, by its role; what is wanted; what the places'
// rules say of such a request there, with the laws and how long they leave; and starting it.

import {
  type Ask,
  act,
  field,
  form,
  layout,
  link,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { AT, courtBefore, note, small, valueOf } from "./parts.ts";
import type { OptionMemory } from "./send-option.ts";
import { kindSaid } from "./shown.ts";
import { inWhich } from "./start-action.ts";
import { isOwed, kindTold, lacking } from "./start-asks.ts";
import { datesBefore, judged } from "./start-judged.ts";
import {
  asks as asksOfStart,
  EMPTY,
  isRecords,
  type Memory,
  projectOf,
  type Reads as StartReads,
  type StartView,
  statesOf,
} from "./start-seen.ts";
import { textField, whomTo } from "./whom.ts";

/** What the member said so far of a request that isn't started: nothing until they do. */
export type StartMemory = OptionMemory;
/** What is read for one that rests on nothing yet, as it is started. */
type Asked = Omit<StartReads, "evidence" | "determined" | "successes" | "held" | "earlier">;
export type RequestStart = ScreenView<StartReads, StartMemory>;

/** The product's own kind, by which what the rules would give is asked until the member says another. */
const OWN_KIND = "records_request";
/** What the request states so far. It asks, and claims nothing: whether its text says that a rule was broken is changed on
 *  the action. */
// canon:v54d2e — Outward acts are classed by what their text does, and asking, seeking evidence and enforcing the team's own request are never held back
const keptOf = (start: StartMemory["start"], kind: string): Memory => ({
  ...EMPTY,
  ...start,
  ...{ kind, claims: false, texts: { ...start.texts, claims: "no" } },
});

type Kind = Answer<"actionKinds">["kinds"][number];
/** The kinds by which records are asked for, and the one that this request is: the only one there is, or the one chosen. */
function kindsHere({ readings, memory }: RequestStart): { readonly all: readonly Kind[]; readonly at: string } {
  const all = (valueOf(readings.kinds)?.kinds ?? []).filter(isRecords);
  const only = all.length === 1 ? String(all[0]?.kind) : "";
  return { all, at: memory.start.kind || only };
}

/** What a request rests on is said on its own page, so what the project has to rest on isn't asked. */
const UNASKED: readonly string[] = ["evidence", "determined", "successes", "held", "earlier"];
export function askStart(
  address: RequestStart["address"],
  { start }: StartMemory,
  now: () => number,
): { readonly [K in keyof Asked]: Ask<Asked[K]> } {
  const all = asksOfStart(address, keptOf(start, start.kind || OWN_KIND), null, null, now);
  return Object.fromEntries(Object.entries(all).filter(([name]) => !UNASKED.includes(name))) as {
    readonly [K in keyof Asked]: Ask<Asked[K]>;
  };
}

/** Which kind of request it is, where the places know several, such as one for each body whose records law differs; and
 *  what their rules say of it for the office chosen. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
function whichKind(start: StartView, all: readonly Kind[]): View {
  const { memory, remember } = start;
  const chosen = all.find(({ kind }) => String(kind) === memory.kind);
  return together(
    all.length < 2
      ? null
      : field({
          name: "kind",
          label: "screen.request.kind",
          help: "screen.request.kind-help",
          takes: { one: all.map(({ kind }) => ({ value: String(kind), words: kindSaid(kind) })) },
          choices: "plain",
          atOnce: { stands: memory.kind, choose: (kind) => remember({ kind }) },
        }),
    chosen === undefined
      ? null
      : together(
          kindTold(chosen),
          memory.whom === "office" && memory.to !== null && chosen.laws.length === 0
            ? layout("box", said("screen.request.laws-untold"))
            : null,
          memory.whom === "office" && memory.to !== null && chosen.venue === null
            ? small(said("screen.request.venue-none"))
            : null,
        ),
  );
}

/** That the rules give more than one time, where they do, since a faster answer is had only by a request made for it. */
export const severalTimes = (dates: readonly { readonly states: { readonly owedBy: string } }[]): View | null =>
  dates.filter(({ states }) => states.owedBy === "them").length < 2 ? null : note(said("screen.request.faster"));

/** The way to an action of any other kind. */
const otherKind = (start: StartView): View =>
  layout(
    "stack",
    small(said("screen.request.other")),
    layout(
      "links",
      link(screenAddress(AT.start, { subject: projectOf(start) }), withIcon("add", said("screen.request.other-go"))),
    ),
  );

function starting(view: RequestStart, start: StartView, all: readonly Kind[]): View {
  const { readings, remember } = view;
  const before = courtBefore(readings.court, OPS.createAction.name);
  const told = valueOf(readings.judged)?.given;
  return together(
    section("screen.request.office", whomTo(start, ["office", "undetermined"])),
    section(
      "screen.request.wanted",
      layout(
        "stack",
        textField(start, "asks", "screen.request.wanted-line", { takes: "lines", help: "screen.request.wanted-help" }),
        textField(start, "name", "screen.start-action.name", { help: "screen.request.name-help" }),
        isOwed(start, "screen.request.owed-help"),
      ),
    ),
    section("screen.request.rules", layout("stack", note(said("screen.request.rules-says")), whichKind(start, all))),
    start.memory.kind === "" ? null : together(datesBefore(start), severalTimes(told?.dates ?? []), judged(start)),
    small(said("screen.request.claims-nothing")),
    before.note,
    form(
      act(OPS.createAction, {
        label: "screen.request.start",
        tone: "primary",
        args: (given) => {
          if (start.memory.kind === "") return { missing: "screen.request.kind-needed" };
          if (start.memory.whom !== "" && given.typed("asks").trim() === "")
            return { missing: "screen.request.wanted-needed" };
          const missing = lacking(start, given.typed);
          if (missing !== null) return { missing };
          const states = statesOf(start, given);
          if (states === null) return { missing: "screen.start-action.whom-needed" };
          return (told?.refusedFor ?? []).length > 0 && JSON.stringify(states) === JSON.stringify(statesOf(start))
            ? { missing: "screen.start-action.refused-now" }
            : states;
        },
        ...before.after,
        then: ({ written: { action } }) => {
          remember({ start: {} });
          view.go(screenAddress(AT.requestRecords, { subject: String(action.action) }));
        },
      }),
    ),
  );
}

/** A request that isn't started: in which project, or none, and its steps as far as starting it. */
// canon:ktjrgt — Request records
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export function startingRequest(view: RequestStart): View {
  const { memory, readings, remember } = view;
  const { all, at } = kindsHere(view);
  const start: StartView = {
    ...(view as unknown as StartView),
    memory: keptOf(memory.start, at),
    // What was asked by the product's own kind is told of no other, and of none while the member hasn't said which.
    readings: (at === "" ? { ...readings, judged: undefined } : readings) as StartView["readings"],
    remember: (some) => remember({ start: { ...memory.start, ...some } }),
  };
  const project = inWhich(start, "screen.request.join-first");
  return together(
    project.shown,
    !project.may
      ? null
      : together(
          otherKind(start),
          state(readings.kinds, () =>
            all.length === 0 ? layout("box", said("screen.request.no-kind")) : starting(view, start, all),
          ),
        ),
  );
}

// What the assistant, or a member, is asked to read in one document of acts that used a power, and what is proposed of
// them. Each proposal is told whole, apart from what is stated, and is then taken up as it is or with the member's
// changes, or set aside.

import { codeWord } from "@civicsmith/edge-words";
import type { Page } from "@civicsmith/substrate-entities";
import type { PowerUse } from "@civicsmith/substrate-obligations";
import type { StatementProposal } from "@civicsmith/substrate-office-acts";
import {
  type Ask,
  act,
  called,
  explained,
  facts,
  field,
  fold,
  form,
  type Given,
  layout,
  link,
  look,
  machineWork,
  moment,
  press,
  said,
  section,
  state,
  together,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import { projectsOf } from "./calculation-asking.ts";
import { chooseSource } from "./choosing.ts";
import { OPS } from "./ops.ts";
import {
  after,
  atTimes,
  gapless,
  inLine,
  inOrder,
  menu,
  type Named,
  type Names,
  named,
  note,
  pager,
  passageNamed,
  type Turned,
  timelineOf,
  UNTOLD,
} from "./parts.ts";
import {
  cleared,
  type DecidedOn,
  type Held,
  linkedIn,
  type PowerView,
  statementFields,
  statementGiven,
  type UsesRead,
} from "./power-page.ts";
import { saidIn } from "./power-said.ts";
import { eventSaid } from "./timeline-page.ts";

// ---- asking for it ----

/** The acts of this page of the list that can be shown, which alone are offered. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function shownIn({ given, names, beside: [acts] }: UsesRead): readonly { use: PowerUse; words: View }[] {
  if (acts?.is !== "read") return [];
  const { acts: said_ } = acts.value.given;
  return linkedIn(given).flatMap((use, nth) => {
    const event = names.event(use.event);
    if (event === "unseen" || (said_[nth] ?? null) === null) return [];
    const words = typeof event === "string" ? said(UNTOLD[event]) : eventSaid({ event, names: null });
    return [{ use, words }];
  });
}

/** Asking what one document says of the acts ticked, for a project or for none. Nothing is chosen for the member. */
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
// canon:25zm7h — Extraction of facts is targeted, never a sweep of every reading
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
export function asking(view: PowerView, power: string, acts: ReturnType<typeof shownIn>): View {
  const { memory, remember, readings } = view;
  // By the page of the list too: an act out of sight is never one that is sent.
  const [which, project] = [`ask-acts-${memory.turned.length}-${memory.made}`, `ask-project-${memory.made}`];
  const projects = atTimes(readings.projects);
  const mine = projects?.is === "read" ? projectsOf(projects.value) : [];
  return form(
    note("screen.power.ask-says"),
    field({
      name: which,
      label: "screen.power.ask-acts",
      help: "screen.power.ask-acts-help",
      takes: { any: acts.map(({ use, words }) => ({ value: use.event, words })) },
      choices: "plain",
    }),
    chooseSource({
      key: "source",
      label: "screen.power.ask-document",
      stands: memory.source,
      change: (source) => remember({ source }),
      found: atTimes(readings.source),
    }),
    note("screen.power.ask-document-help"),
    projects?.is === "refused" || projects?.is === "unreached" ? note("screen.calculation.projects-unread") : null,
    mine.length === 0
      ? null
      : menu(
          project,
          "screen.power.ask-project",
          [{ value: "", words: said("screen.power.ask-project-none") }, ...mine],
          "screen.power.ask-project-help",
        ),
    layout(
      "acts",
      act(OPS.askForOfficeActs, {
        key: "ask",
        tone: "primary",
        args: ({ ticked, chosen }) => {
          const events = ticked(which);
          const document = memory.source.chosen?.passage.document;
          if (events.length === 0) return { missing: "screen.power.ask-acts-needed" };
          if (document === undefined) return { missing: "screen.power.ask-document-needed" };
          return {
            project: chosen(project) || null,
            document,
            acts: events.map((event) => ({ power, event })) as never,
          };
        },
        then: () => remember(cleared(memory)),
      }),
    ),
  );
}

// ---- what is proposed ----

const PROPOSALS = 10;
const eventOf = ({ act: of }: StatementProposal): string | null => ("event" in of ? of.event : null);
/** A page of what is proposed of the acts of a power, the oldest first, with the names of what it and those decided on here
 *  tell of. */
export const askProposed = (power: string, turned: Turned, decided: readonly DecidedOn[]): Ask<Named<Page<Held>>> =>
  named(
    look(OPS.openOfficeActsProposals, { request: null, after: after(turned), limit: PROPOSALS, of: power }),
    ({ items }) => {
      const all = [...items, ...decided.map(({ held }) => held)].map(({ proposal }) => proposal);
      return {
        events: all.map(eventOf).filter((one) => one !== null),
        documents: all.map(({ cites }) => cites.document),
      };
    },
  );

const howOf = ({ memory }: PowerView, { id }: Held): DecidedOn["how"] | null =>
  memory.decided.find(({ held }) => held.id === id)?.how ?? null;
/** This one as decided here. A form that stands open on another stays, with what was typed. */
const decidedAs = ({ memory }: PowerView, held: Held, how: DecidedOn["how"]) => ({
  ...(memory.changing === held.id && cleared(memory)),
  decided: [...memory.decided, { held, how }],
});

/** What is proposed, whole: the act, the part and what is said of it, the words, whose they are and where, and why. */
function whole(names: Names, proposal: StatementProposal): readonly ViewPart[] {
  const { says, said: whose, words, cites, why } = proposal;
  const event = eventOf(proposal);
  const known = event === null ? "unseen" : names.event(event);
  return [
    event === null || known === "unseen"
      ? said("screen.power.cant-show")
      : link(
          timelineOf([event]),
          typeof known === "string" ? said(UNTOLD[known]) : eventSaid({ event: known, names: null }),
        ),
    facts([
      [
        codeWord("office-acts", says.part),
        together(
          saidIn(says),
          layout("passage", written(words)),
          layout("note", inLine(said(codeWord("office-acts", whose)), passageNamed(names, cites))),
        ),
      ],
      ["screen.power.proposed-why", explained(why)],
    ]),
  ];
}

/** Taking one up, as it stands (`changed` is `null`) or by what the member makes of it. One left as it was is taken up as
 *  proposed; its act, its part and why it was proposed are never changed. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
function takingUp(
  view: PowerView,
  held: Held,
  changed: ((given: Given) => ReturnType<typeof statementGiven>) | null,
): View {
  const { id, proposal } = held;
  const isDone = howOf(view, held) !== null;
  return act(OPS.acceptOfficeActsProposal, {
    key: changed === null ? id : `changed-${id}`,
    label: changed === null ? "screen.power.take-up" : "screen.power.take-up-changed",
    ...(changed !== null && { tone: "primary" }),
    args: (given) => {
      if (isDone) return { missing: "screen.power.proposal-decided" };
      const made = changed === null ? proposal : changed(given);
      if ("missing" in made) return made;
      const content = { ...proposal, ...made };
      const isSame = inOrder(content) === inOrder(proposal);
      return {
        proposal: id,
        taken: isSame ? { uptake: "as_proposed" } : { uptake: "edited", content },
      } as never;
    },
    then: () => view.remember(decidedAs(view, held, changed === null ? "taken" : "changed")),
  });
}

/** The form in which one is changed before it is taken up. */
function changing(view: PowerView, held: Held): View {
  const { proposal } = held;
  const { part } = proposal.says;
  const at = (name: string): string => `${name} ${held.id} ${view.memory.made}`;
  return form(
    statementFields(view, at, part, proposal),
    layout(
      "acts",
      takingUp(view, held, (given) => statementGiven(view, given, at, part, proposal)),
    ),
  );
}

/** Setting one aside, with why where the member wants to say. */
function settingAside(view: PowerView, held: Held): View {
  const { id } = held;
  const isDone = howOf(view, held) !== null;
  const why = `aside-${id}`;
  return form(
    isDone
      ? null
      : field({
          name: why,
          label: "screen.power.aside-why",
          help: "screen.power.aside-help",
          takes: "line",
          ownWords: true,
        }),
    layout(
      "acts",
      act(OPS.setAsideOfficeActsProposal, {
        key: id,
        reason: "own",
        args: ({ typed }) =>
          isDone
            ? { missing: "screen.power.proposal-decided" }
            : ({ proposal: id, reason: typed(why).trim() || null } as never),
        then: () => view.remember(decidedAs(view, held, "aside")),
      }),
    ),
  );
}

/** One proposal, and what the member can do with it; once decided here, the act that they did, for its receipt. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function proposedRow(view: PowerView, names: Names, held: Held): View {
  const { memory, remember } = view;
  const { id, by, machine, at: when, proposal } = held;
  const how = howOf(view, held);
  const isOpen = how === null && memory.changing === id;
  const body = [
    ...whole(names, proposal),
    how === "aside"
      ? null
      : layout(
          "acts",
          how === "changed" ? null : takingUp(view, held, null),
          // Once taken up with changes, the act stays for its receipt, and its form goes.
          how === "changed" ? takingUp(view, held, () => ({ missing: "screen.power.proposal-decided" })) : null,
          how !== null || !view.offers(OPS.acceptOfficeActsProposal)
            ? null
            : press({
                key: `change-${id}`,
                label: isOpen ? "screen.power.change-close" : "screen.power.change",
                means: isOpen ? "screen.power.change-close-means" : "screen.power.change-means",
                tone: "quiet",
                // The part is remembered for what is read for it: of a waiver's end, the zone.
                does: () =>
                  remember({
                    ...cleared(memory),
                    form: "",
                    ...(!isOpen && { changing: id, part: proposal.says.part }),
                  }),
              }),
        ),
    isOpen ? changing(view, held) : null,
    (how !== null && how !== "aside") || !view.offers(OPS.setAsideOfficeActsProposal)
      ? null
      : fold(`aside-${id}`, "screen.power.aside", settingAside(view, held)),
  ];
  const on = together(said("screen.power.proposed-on"), gapless, moment(when));
  return machine ? machineWork(on, ...body) : layout("box", ...body, layout("small", inLine(on, called(by))));
}

/** What is proposed of this power's acts, apart from what is stated of them: an act on another page of the list has its
 *  proposal here all the same. Nothing is drawn where nothing waits, nor is it said how many do. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function proposedOn(view: PowerView): ViewPart {
  const { readings, memory, remember } = view;
  const read = atTimes(readings.proposed) ?? { is: "waiting" };
  const isNone = read.is === "read" && read.value.given.items.length === 0;
  if (isNone && memory.decided.length === 0 && memory.turnedProposed.length === 0) return null;
  return section(
    "screen.power.proposed",
    state(read, ({ given: { items, next }, names }) => {
      const listed = new Set(items.map(({ id }) => id));
      const all = [...items, ...memory.decided.map(({ held }) => held).filter(({ id }) => !listed.has(id))];
      return together(
        note("screen.power.proposed-says"),
        ...all.sort((one, other) => one.at.localeCompare(other.at)).map((held) => proposedRow(view, names, held)),
        pager("proposed", memory.turnedProposed, next, (turnedProposed) =>
          remember({ ...cleared(memory), form: "", decided: [], turnedProposed }),
        ),
      );
    }),
  );
}

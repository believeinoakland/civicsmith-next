// Project: what it stands on besides its questions: what the team has at stake in it, the lens in force, the aspirations
// it holds, the kinds of work it does and its bar, as its owners set them; and the ways on from it.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  expunged,
  field,
  fold,
  form,
  layout,
  link,
  type Phrase,
  paragraph,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { AT, byAndWhen, CALCULATION, courtBefore, courtBeforeAny, line, orNull, space } from "./parts.ts";
import { removingWords } from "./project-removing.ts";
import { from, isIn, isOwner, type ProjectView, projectOf } from "./project-seen.ts";

// ---- what is at stake ----

/** The most characters of a stake (`Stake` of `kernel/authority`). */
const STAKE_MAX = 1_000;

// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export const stake = (view: ProjectView): View => {
  const project = projectOf(view.address);
  const before = courtBefore(view.readings.court, OPS.declareStake.name);
  return section(
    "screen.project.stake",
    together(
      state(view.readings.team, ({ identity: { stake: teams } }) =>
        teams === null
          ? layout("note", said("screen.project.stake-team-none"))
          : layout("stack", layout("small", said("screen.project.stake-team")), paragraph(written(teams.says))),
      ),
      state(view.readings.marks, ({ stake: own, history }) => {
        const all = history.flatMap((one) => (one.kind === "stake" ? [one] : []));
        const last = all.at(-1);
        return together(
          own === null
            ? layout("note", said("screen.project.stake-none"))
            : layout("stack", layout("small", said("screen.project.stake-own")), paragraph(written(own))),
          last === undefined ? null : layout("small", byAndWhen(last)),
          last === undefined ? null : removingWords(view, last.words),
          all.length < 2
            ? null
            : fold(
                "stakes",
                { key: "screen.project.stake-earlier", values: { count: all.length - 1 } },
                layout(
                  "sheet",
                  ...all
                    .slice(0, -1)
                    .reverse()
                    .map((one) =>
                      row({
                        key: one.at,
                        words:
                          one.words === "expunged"
                            ? expunged
                            : one.stake === null
                              ? said("screen.objective.under-none")
                              : written(one.stake),
                        beneath: byAndWhen(one),
                        says: removingWords(view, one.words),
                      }),
                    ),
                ),
              ),
          isIn(view)
            ? form(
                field({
                  name: "stake",
                  label: "screen.project.stake-field",
                  help: "screen.project.stake-help",
                  takes: "line",
                  most: STAKE_MAX,
                  ownWords: true,
                  ...(own !== null && { starts: own }),
                }),
                before.note,
                layout(
                  "acts",
                  act(OPS.declareStake, {
                    on: project,
                    label: "screen.project.stake-save",
                    args: ({ typed }) => ({ project, stake: orNull(typed("stake")) }),
                    ...before.after,
                  }),
                ),
              )
            : null,
        );
      }),
    ),
    { means: "screen.project.stake-means" },
  );
};

// ---- the lens, and the aspirations ----

/** The lens in force for the project, by the sets it is made of. */
// canon:q84dy1 — With nothing adopted, "no manifest was in force", never an empty lens
const lens = (view: ProjectView): View =>
  subsection(
    "screen.project.lens",
    state(view.readings.lens, ({ lens: now, total }) =>
      now.inForce === null
        ? undetermined(said("screen.bias.words-gone"))
        : now.inForce
          ? together(
              layout("small", said({ key: "screen.project.lens-statements", values: { count: total } })),
              layout(
                "sheet",
                ...now.sets.map((set) =>
                  row({
                    key: set.set,
                    words: strong(called(set.title)),
                    beneath: line(
                      said(set.level === "team" ? "screen.project.aspiration-teams" : "screen.project.aspiration-own"),
                      byAndWhen(set),
                    ),
                  }),
                ),
              ),
            )
          : layout("note", said("screen.project.lens-none")),
    ),
    layout("links", link(from("bias", projectOf(view.address)), said("screen.project.open-bias"))),
  );

type Held = Answer<"aspirations">;
type Aspiration = Held["items"][number];

/** What a member wrote of an aspiration, or that it was removed for good. */
export const kept = ({ words }: Aspiration["statement"]): View => (words === null ? expunged : written(words));

/** Whose an aspiration is. */
export const WHOSE: Readonly<Record<Aspiration["scope"]["of"], Phrase>> = {
  team: "screen.project.aspiration-teams",
  project: "screen.project.aspiration-own",
  member: "screen.project.aspiration-yours",
};

/** Departing from one of the team's, or holding it again, with why. What a court can reach is told once above the list. */
export const departing = (
  project: string,
  aspiration: string,
  departs: boolean,
  court: Parameters<typeof courtBefore>[0],
): View =>
  act(OPS.departFromAspiration, {
    key: `${departs ? "depart" : "hold"}-${aspiration}`,
    label: departs ? "screen.project.depart" : "screen.project.hold-again",
    tone: "quiet",
    args: ({ reason }) => ({ project, aspiration, departs, reason: { words: reason, drafted: null } }),
    ...courtBefore(court, OPS.departFromAspiration.name).after,
  });

/** What the project works toward: the team's, less those it departs from, its own and the reader's. They order nothing
 *  here. */
// canon:h0msnz — An aspiration is scoped to the team, a project or a member
// canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
// canon:vzyb13 — Aspirations set priority and never filter evidence
export const aspirationsHeld = (view: ProjectView): View => {
  const project = projectOf(view.address);
  const { court } = view.readings;
  return subsection(
    "screen.project.aspirations",
    state(view.readings.aspirations, ({ items, departures, next }) =>
      together(
        isIn(view) && (departures.length > 0 || items.some(({ scope }) => scope.of === "team"))
          ? courtBeforeAny(court, OPS.departFromAspiration.name)
          : null,
        items.length === 0 && departures.length === 0
          ? layout("note", said("screen.project.aspirations-none"))
          : layout(
              "sheet",
              ...items.map(({ aspiration, scope, statement, ...one }) =>
                row({
                  key: aspiration,
                  words: kept(statement),
                  beneath: line(said(WHOSE[scope.of]), byAndWhen(one)),
                  end: scope.of === "team" && isIn(view) ? departing(project, aspiration, true, court) : null,
                }),
              ),
              ...departures.map(({ aspiration: { aspiration, statement }, why, ...one }) =>
                row({
                  key: aspiration,
                  words: kept(statement),
                  beneath: line(tag("screen.project.departed", { as: "attention" }), byAndWhen(one)),
                  says: kept(why),
                  end: isIn(view) ? departing(project, aspiration, false, court) : null,
                }),
              ),
            ),
        next === null ? null : layout("small", said("screen.project.newest-alone")),
        layout("small", said("screen.project.aspirations-never")),
      ),
    ),
  );
};

export const outlook = (view: ProjectView): View =>
  section("screen.project.outlook", together(lens(view), aspirationsHeld(view)), {
    means: "screen.project.outlook-means",
  });

// ---- the ways on ----

/** What else the team keeps for this project, each at an address that leads back to it, and then what stands on pages of
 *  the team's. A timeline is of whom the objective is about: while it names nobody that the reader can see, that is said. */
// canon:ncvm6t — The member opens the timeline for a project, person, proceeding or contract
export const ways = (view: ProjectView): View => {
  const project = projectOf(view.address);
  const { work } = view.readings;
  const about = work.is === "read" ? (work.value.objective?.scope.about ?? []) : [];
  const isUntold = about.length === 0;
  const way = (to: string, icon: Parameters<typeof withIcon>[0], words: Phrase): View =>
    link(to, withIcon(icon, said(words)));
  return section(
    "screen.project.work",
    together(
      layout(
        "links",
        isUntold
          ? null
          : way(
              `/app/timeline/${about.map((one) => encodeURIComponent(one)).join(",")}`,
              "timeline",
              "screen.timeline.title",
            ),
        way(from("money", project), "money", "screen.money.title"),
        way(from("registers", project), "document", "screen.registers.title"),
        way(from("leads", project), "hint", "screen.leads.title"),
        way(CALCULATION, "finding", "screen.project.calculations"),
        way("/app/proceeding", "status", "screen.project.proceedings"),
        way("/app/standard", "standard", "screen.project.standards"),
      ),
      work.is === "read" && isUntold
        ? layout(
            "small",
            said("screen.project.timeline-needs"),
            space,
            link(screenAddress(AT.objective, { subject: project }), said("screen.project.open-objective")),
          )
        : null,
    ),
    { means: "screen.project.work-means" },
  );
};

// ---- its settings ----

const NO_LETTER = "none";
const CAPTURE = ["A", "B", "C"] as const;
const CONNECTION = [...CAPTURE, "D"] as const;
/** The bar two choices make, `null` where neither asks for a letter. */
function barAsked(capture: string, connection: string) {
  const [one, other] = [CAPTURE.find((each) => each === capture), CONNECTION.find((each) => each === connection)];
  if (one !== undefined) return { capture: one, connection: other ?? null };
  return other === undefined ? null : { capture: null, connection: other };
}
const letters = (axis: "capture" | "connection", all: readonly string[]): View =>
  field({
    name: `bar-${axis}`,
    label: axis === "capture" ? "screen.team.bar-capture" : "screen.team.bar-connection",
    takes: {
      one: [
        ...all.map((letter) => ({ value: letter, words: called(letter) })),
        { value: NO_LETTER, words: said("screen.team.bar-axis-none") },
      ],
    },
    choices: "menu",
  });

// canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
export const barSetting = (view: ProjectView): View => {
  const project = projectOf(view.address);
  const before = courtBefore(view.readings.court, OPS.declareBar.name);
  return subsection(
    "screen.project.bar-title",
    layout("small", said("screen.project.bar-holds")),
    state(view.readings.bar, ({ bar, last, teamDefault }) =>
      form(
        letters("capture", CAPTURE),
        letters("connection", CONNECTION),
        before.note,
        layout(
          "acts",
          act(OPS.declareBar, {
            key: "set",
            args: ({ chosen, reason }) => {
              const [capture, connection] = [chosen("bar-capture"), chosen("bar-connection")];
              if (capture === null || connection === null) return { missing: "screen.team.bar-needed" };
              const bar = barAsked(capture, connection);
              return bar === null
                ? { missing: "screen.project.bar-letter-needed" }
                : { project, bar, reason, was: last };
            },
            ...before.after,
          }),
          bar !== null || teamDefault === null || teamDefault === "undetermined"
            ? null
            : act(OPS.declareBar, {
                key: "usual",
                label: "screen.project.bar-take-usual",
                tone: "quiet",
                args: ({ reason }) => ({ project, bar: teamDefault, reason, was: last }),
                ...before.after,
              }),
          bar === null
            ? null
            : act(OPS.declareBar, {
                key: "none",
                label: "screen.project.bar-withdraw",
                tone: "quiet",
                args: ({ reason }) => ({ project, bar: null, reason, was: last }),
                ...before.after,
              }),
        ),
      ),
    ),
  );
};

const KINDS = ["reporting", "fixing", "legal", "oversight", "other"] as const;

/** The kinds of work the project does, which an owner declares. */
// canon:1fheh6 — A project's declared kind of work shapes what the assistant suggests and nothing else
export const kindsOfWork = (view: ProjectView): View => {
  const project = projectOf(view.address);
  return subsection(
    "screen.project.kinds",
    state(view.readings.marks, ({ kinds }) =>
      together(
        kinds.length === 0
          ? layout("note", said("screen.project.kinds-none"))
          : layout("small", line(...kinds.map((kind) => said(codeWord("authority", kind))))),
        isOwner(view)
          ? form(
              field({
                name: "kinds",
                label: "screen.project.kinds-field",
                help: "screen.project.kinds-help",
                takes: { any: KINDS.map((kind) => ({ value: kind, words: said(codeWord("authority", kind)) })) },
                choices: "plain",
                held: kinds,
              }),
              layout(
                "acts",
                act(OPS.declareKindsOfWork, {
                  on: project,
                  label: "screen.project.kinds-save",
                  args: ({ ticked }) => ({ project, kinds: KINDS.filter((kind) => ticked("kinds").includes(kind)) }),
                }),
              ),
            )
          : null,
      ),
    ),
  );
};

// What a plan points out of itself, what it started, what the profiles set beside its legal options, its one line of time,
// where it stands, and its history.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  day,
  fold,
  gap,
  layout,
  link,
  list,
  moment,
  type Phrase,
  press,
  type Reading,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { dueInLine, whoseDay } from "./clocks.ts";
import type { Answer } from "./ops.ts";
import { asked, byWhom, joined, kindSaid, line, matterAt, small, space, untold, valueIn, wordsOf } from "./parts.ts";
import { matterById, matterNamed, pursuitSaid, standsSaid } from "./plan-matters.ts";
import { tierSaid, whomSaid } from "./plan-options.ts";
import { oneOf, someWithheld, turning } from "./plan-parts.ts";
import {
  actionIn,
  actionsOn,
  type Known,
  namedByHistory,
  type Phase,
  type PlanView,
  type Memory as Remembered,
} from "./plan-seen.ts";
import { basisSaid as proposedBasis } from "./plan-suggested.ts";
import { ruleOf } from "./standing.ts";
import { dutyNamed, normNamed, questionNamed, type Things, thingsOf } from "./things.ts";

// ---- what the plan names of itself ----

export const optionNamed = ({ plan }: Known, id: string): View => {
  const one = plan.options.find(({ option }) => String(option) === id);
  return one === undefined ? said("screen.plan.an-option") : wordsOf(one.summary);
};
export const scenarioNamed = ({ plan }: Known, id: string): View => {
  const one = plan.scenarios.find(({ scenario }) => String(scenario) === id);
  return one === undefined ? said("screen.plan.a-scenario") : wordsOf(one.name);
};
/** A phase by its place among those of its scenario and its name. */
export const phaseOf = (all: readonly Pick<Phase, "key" | "name">[], key: string): View => {
  const nth = all.findIndex((phase) => String(phase.key) === key);
  const one = all[nth];
  return one === undefined
    ? said("screen.plan.a-phase")
    : joined([said({ key: "screen.plan.phase-nth", values: { nth: nth + 1 } }), wordsOf(one.name)], ": ");
};
const phasesIn = ({ plan }: Known, id: string): readonly Phase[] =>
  plan.scenarios.find(({ scenario }) => String(scenario) === id)?.phases ?? [];
const phaseNamed = (known: Known, scenario: string, key: string): View =>
  line(scenarioNamed(known, scenario), phaseOf(phasesIn(known, scenario), key));
/** What a phase's start hangs on, in words; `things`, by which the duty it may wait for was read. */
// canon:7px9v2 — Details of the action plan from its draft design: dispositions, one active plan per focus, two kinds of time, branches, flags
export function startsSaid(
  view: PlanView,
  known: Known,
  phases: readonly Pick<Phase, "key" | "name">[],
  starts: Phase["starts"],
  things: Things,
): View {
  if (starts === null) return together(said("screen.plan.starts-on"), space, gap("withheld"));
  const other = (words: Phrase, key: unknown): View => together(said(words), space, phaseOf(phases, String(key)));
  switch (starts.on) {
    case "start":
      return said("screen.plan.starts-with");
    case "after":
      return other("screen.plan.starts-after", starts.phase);
    case "judged":
      return other(starts.met ? "screen.plan.starts-met" : "screen.plan.starts-not-met", starts.phase);
    case "matter": {
      const { matter, reaches } = starts;
      const isPlain = reaches === "acting" || reaches === "stopped" || reaches === "fixed" || reaches === "ended";
      return joined(
        [
          said("screen.plan.starts-matter"),
          matterById(view, known, String(matter)),
          said(isPlain ? codeWord("plans", reaches) : codeWord("escalation", reaches)),
        ],
        " · ",
      );
    }
    case "occurrence":
      return joined(
        [
          said(starts.occurrence === null ? "screen.plan.starts-duty" : "screen.plan.starts-duty-once"),
          dutyNamed(things, String(starts.obligation)),
          said(codeWord("obligations", starts.state)),
        ],
        " · ",
      );
  }
}
/** An action by its name, which leads to its page; one that isn't read is told by its kind alone. */
function actionNamed(view: PlanView, id: string): View {
  const read = valueIn(actionIn(view, id));
  const name = read === null ? said("screen.plan.an-action") : wordsOf({ gone: "expunged", ...read.action.name });
  return thing({ kind: "action", id, name, card: [name, said("screen.action.card")] });
}

// ---- what it points out ----

/** The checks, in words: each informs, and refuses nothing, and leads to what it is about. */
// canon:mfsxfm — Action plan
// canon:dj0mga — Every plan is checked for a branch that answers a hostile response
export function checksShown({ remember }: PlanView, known: Known): View | null {
  const { checks } = known.plan;
  if (checks.length === 0) return null;
  const showing = (key: string, means: Phrase, to: Partial<Remembered>): View =>
    press({ key: `check-${key}`, label: "screen.plan.check-show", means, tone: "quiet", does: () => remember(to) });
  return layout(
    "box",
    withIcon("status", strong(said({ key: "screen.plan.checks", values: { count: checks.length } }))),
    list(
      checks.map((one) =>
        together(
          "option" in one
            ? optionNamed(known, String(one.option))
            : "phase" in one
              ? phaseNamed(known, String(one.scenario), String(one.phase))
              : scenarioNamed(known, String(one.scenario)),
          called(": "),
          one.stands === "undetermined"
            ? together(undetermined(said("screen.plan.check-untold")), space, said(codeWord("plans", one.check)))
            : said(codeWord("plans", one.check)),
          space,
          "option" in one
            ? showing(`${one.check}-${one.option}`, "screen.plan.check-show-means", {
                alone: String(one.option),
                litPhase: null,
              })
            : showing(
                `${one.check}-${one.scenario}${"phase" in one ? `-${one.phase}` : ""}`,
                "screen.plan.check-scenario-means",
                {
                  ...{ scenario: String(one.scenario), alone: null },
                  // A scenario as a whole is shown from its first phase on.
                  litPhase: "phase" in one ? String(one.phase) : String(phasesIn(known, String(one.scenario))[0]?.key),
                },
              ),
        ),
      ),
    ),
    small(said("screen.plan.checks-says")),
  );
}

/** The steps that the profile's guide gives next after a reply, in its order, which ranks nothing. They stand until a member
 *  records a review. */
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
export function routesShown({ plan: { marks } }: Known): View | null {
  const all = marks.flatMap((one) => (one.marks === "next_routes" ? [one] : []));
  if (all.length === 0) return null;
  return layout(
    "box",
    ...all.map(({ routes, at }) =>
      layout(
        "stack",
        strong(said(codeWord("plans", "next_routes"))),
        list(routes.map((route) => called(route))),
        small(byWhom(null, at), said("screen.plan.routes-until")),
      ),
    ),
  );
}

// ---- what the profiles hold of legal steps ----

/** What the profiles list, as facts: where a legal step is brought, and who may help with one. Nobody is recommended. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export function legalShown(reading: Reading<Answer<"legalBeside">>): View | null {
  if (reading.is === "read" && reading.value.legal === null) return null;
  // Whether anything stands beside them turns on there being a legal option, which the page shows.
  if (reading.is === "waiting") return null;
  return section(
    "screen.plan.legal",
    state(reading, ({ legal }) =>
      legal === null
        ? null
        : layout(
            "stack",
            small(said("screen.plan.legal-beside")),
            legal.venues.length === 0
              ? null
              : fold(
                  "venues",
                  "screen.plan.venues",
                  layout(
                    "sheet",
                    ...legal.venues.map((one, nth) =>
                      row({
                        key: `venue-${nth}`,
                        words: "name" in one ? strong(called(one.name)) : undetermined(called(one.undetermined)),
                        beneath: line(
                          kindSaid({ kind: one.kind, label: null }),
                          one.citation === null ? null : called(one.citation),
                          one.bodies === null ? null : called(one.bodies.join(", ")),
                        ),
                        says: small("how" in one ? called(one.how) : null, readAt(one.basis)),
                      }),
                    ),
                  ),
                ),
            legal.organizations.length === 0
              ? null
              : fold(
                  "legal-organizations",
                  "screen.plan.organizations",
                  layout(
                    "sheet",
                    ...legal.organizations.map((one, nth) =>
                      row({
                        key: `organization-${nth}`,
                        words: strong(called(one.name)),
                        beneath: line(
                          one.evaluates.length === 0 ? null : called(one.evaluates.join(", ")),
                          one.defends === true ? said("screen.plan.defends") : null,
                          one.defends === false ? said("screen.plan.defends-not") : null,
                          one.defends === null ? said("screen.plan.defends-untold") : null,
                        ),
                        says: small(
                          joined(one.contacts.map(({ how, value }) => called(`${how} ${value}`))),
                          readAt(one.basis),
                        ),
                      }),
                    ),
                  ),
                ),
          ),
    ),
  );
}
/** When and where a profile's entry was read, as the profile says it. */
const readAt = (basis: string): View =>
  basis === "NOT_YET_REREAD"
    ? said("screen.subject.current-not-reread")
    : said({ key: "screen.subject.current-told", values: { basis } });

// ---- what was started ----

/** What the plan started: each option's action with how it stands and its next date, and each matter's escalation with its
 *  stage. */
// canon:99rc80 — How the parts of Action connect
export function startedShown(view: PlanView, known: Known): View {
  const { plan } = known;
  const started = plan.options.flatMap(({ action, option }) =>
    action === null ? [] : [{ action: String(action), option: String(option) }],
  );
  const pursued = plan.about.filter(({ escalation }) => escalation !== null);
  return section(
    "screen.plan.started",
    layout(
      "stack",
      started.length + pursued.length === 0
        ? plan.withheld
          ? someWithheld(true)
          : small(said("screen.plan.started-none"))
        : layout(
            "sheet",
            ...started.map(({ action, option }) => {
              const reading = actionIn(view, action);
              const one = valueIn(reading)?.action ?? null;
              const next = one?.next ?? null;
              return row({
                key: action,
                words: strong(actionNamed(view, action)),
                end:
                  one === null
                    ? null
                    : one.move === "nobody"
                      ? tag(codeWord("action", one.resolution ?? one.state), { as: "plain" })
                      : tag(one.move === "ours" ? "screen.action.our-move" : "screen.action.their-move", {
                          as: one.move === "ours" ? "strong" : "faint",
                        }),
                beneath: line(
                  one === null ? untold(reading) : kindSaid(one),
                  together(said("screen.plan.from-option"), space, optionNamed(known, option)),
                ),
                says:
                  next === null
                    ? null
                    : small(
                        line(
                          wordsOf({ gone: "expunged", ...next.says }),
                          next.due === null ? gap("withheld") : dueInLine(next.due),
                          said(codeWord("action-dates", next.stands)),
                        ),
                      ),
              });
            }),
            ...pursued.map((one) =>
              row({
                key: `pursued-${one.matter}`,
                words: matterNamed(view, known, one),
                end:
                  one.escalation === null
                    ? null
                    : link(matterAt(String(one.escalation.escalation)), said("screen.plan.escalation")),
                beneath: one.escalation === null ? null : pursuitSaid(one.escalation),
              }),
            ),
          ),
    ),
  );
}

/** What a date comes to, in one line, and beneath it, in sentences of its own, that its day isn't in the words cited for it. */
// canon:8ghvb1 — Undetermined is a first-class answer
const withUnfound = (told: View, unfound: View | null): View =>
  unfound === null ? told : layout("stack", told, small(unfound));

// ---- its line of time ----

type Moment = Answer<"planTimeline">["items"][number];
/** What happened, or is still to come, by the letters and dates of the actions it names. */
function momentSaid(view: PlanView, known: Known, { is }: Moment): View {
  const ofLine = valueIn(asked(view.readings.line));
  if ("review" in is) return said("screen.plan.line-review");
  if ("phase" in is)
    return together(
      said(is.at === "start" ? "screen.plan.line-phase" : "screen.plan.line-checkpoint"),
      space,
      phaseNamed(known, String(is.scenario), String(is.phase)),
    );
  if ("escalation" in is) {
    return joined(
      [
        link(matterAt(String(is.escalation)), said("screen.plan.escalation")),
        said(codeWord("plan-replies.plan-moment.did", is.did)),
        said(codeWord("escalation", is.stage)),
        is.ending === null ? null : said(codeWord("escalation", is.ending)),
      ],
      " · ",
    );
  }
  const action = String(is.action);
  const named = actionNamed(view, action);
  if ("did" in is) return line(named, said(codeWord("plan-replies.plan-moment.did", is.did)));
  const nth = ofLine === null ? -1 : actionsOn(ofLine.given).indexOf(action);
  const [letters, dates] = ofLine === null || nth < 0 ? [] : [ofLine.each[2 * nth], ofLine.each[2 * nth + 1]];
  if ("entry" in is) {
    const items = (valueIn(letters) as Answer<"correspondence"> | null)?.items;
    const letter = items?.find(({ entry }) => String(entry) === String(is.entry));
    return line(named, said(letter === undefined ? "screen.plan.line-letter" : codeWord("action-keeping", letter.is)));
  }
  const clock = (valueIn(dates) as Answer<"clocks"> | null)?.items.find(
    (one) => String(one.clock) === String(is.clock),
  );
  if (clock === undefined) return line(named, said("screen.plan.line-date"));
  const { whose, unfound } = whoseDay(clock);
  return withUnfound(line(named, wordsOf({ gone: "expunged", ...clock.says }), whose), unfound);
}

/** Whether an option that may still be started has dates of its own: they stand at the option, and no line of time holds
 *  them until its action is started. */
const hasDatesApart = ({ plan: { options } }: Known): boolean =>
  options.some(
    ({ action, dates, disposition }) =>
      action === null && dates.length > 0 && disposition !== "declined" && disposition !== "done",
  );
/** One line of time: what is still ahead, soonest first; or everything, oldest first. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export function lineOfTime(view: PlanView, known: Known): View {
  const { memory, readings, remember } = view;
  return section(
    "screen.plan.line",
    layout(
      "stack",
      oneOf({
        ...{ name: "line", label: "screen.plan.line-shows", means: "screen.plan.line-means" },
        all: [
          ["ahead", "screen.plan.line-ahead"],
          ["all", "screen.plan.line-all"],
        ] as const,
        stands: memory.aheadOnly ? "ahead" : "all",
        choose: (value) => remember({ aheadOnly: value === "ahead", lineOn: [] }),
      }),
      state(asked(readings.line), ({ given: { items, next, unread, withheld } }) =>
        layout(
          "stack",
          items.length === 0
            ? withheld || unread
              ? null
              : small(said(memory.aheadOnly ? "screen.plan.line-ahead-none" : "screen.plan.line-none"))
            : layout(
                "sheet",
                ...items.map((one, nth) =>
                  row({
                    key: `line-${nth}`,
                    words: momentSaid(view, known, one),
                    end: one.when === null ? null : day(one.when),
                    beneath: line(
                      one.when === null ? undetermined(said("screen.plan.day-untold")) : null,
                      one.ahead && !memory.aheadOnly ? said("screen.plan.line-to-come") : null,
                    ),
                  }),
                ),
              ),
          hasDatesApart(known) ? small(said("screen.plan.line-not-started")) : null,
          unread ? small(said("screen.plan.line-unread")) : null,
          someWithheld(withheld),
          turning("line", memory.lineOn, next, (lineOn) => remember({ lineOn })),
        ),
      ),
    ),
  );
}

// ---- where it stands ----

type Stands = Answer<"whereItStands">;
/** Where the plan stands, or stood as it was closed: every wait with its basis, and what holds, was declined or set aside. */
// canon:pdvwdd — No ending is rated, and a matter's progress is a plain state
export function standingShown(view: PlanView, known: Known, stands: Stands): View {
  const { matters, waits, checkpoints, holds, declined, aside, escalations, watches, withheld, asOf } = stands;
  const part = (title: Phrase, all: readonly View[]): View | null =>
    all.length === 0 ? null : subsection(title, list(all));
  return layout(
    "stack",
    small(said("screen.plan.as-of"), moment(asOf)),
    part(
      "screen.plan.matters",
      matters.map(({ matter, stands: is }) => line(matterById(view, known, String(matter)), standsSaid(is))),
    ),
    part(
      "screen.plan.waits",
      waits.map((wait) => {
        const { action, due } = wait;
        const { whose, unfound } = whoseDay(wait);
        const at = due === null ? gap("withheld") : dueInLine(due);
        return withUnfound(line(actionNamed(view, String(action)), at, whose), unfound);
      }),
    ),
    part(
      "screen.plan.checkpoints",
      checkpoints.map(({ scenario, phase, day: on }) =>
        line(
          phaseNamed(known, String(scenario), String(phase)),
          on === null ? undetermined(said("screen.plan.day-untold")) : day(on),
        ),
      ),
    ),
    subsection(
      "screen.plan.holds",
      holds === null
        ? small(undetermined(said("screen.plan.holds-unread")))
        : holds.length === 0
          ? null
          : list(
              holds.map((id) => {
                const name = said("screen.plan.a-hold");
                return thing({ kind: "litigation_hold", id: String(id), name, card: [name] });
              }),
            ),
      small(said("screen.plan.other-holds")),
    ),
    part(
      "screen.plan.declined",
      declined.map((id) => {
        const why = known.plan.options.find(({ option }) => String(option) === String(id))?.decided?.why ?? null;
        return line(optionNamed(known, String(id)), why === null ? null : wordsOf(why));
      }),
    ),
    part(
      "screen.plan.set-aside",
      aside.map((id) => {
        const why = known.plan.scenarios.find(({ scenario }) => String(scenario) === String(id))?.aside?.why ?? null;
        return line(scenarioNamed(known, String(id)), why === null ? null : wordsOf(why));
      }),
    ),
    part(
      "screen.plan.escalations",
      escalations.map((one) => link(matterAt(String(one.escalation)), pursuitSaid(one))),
    ),
    watches === null
      ? small(undetermined(said("screen.plan.watches-unread")))
      : part(
          "screen.plan.watches",
          watches.map(({ until }) =>
            until === null ? said("screen.plan.watch") : together(said("screen.plan.watch-until"), space, day(until)),
          ),
        ),
    someWithheld(withheld),
  );
}
/** Where it stands now, once a member asks; of a closed plan, as it stood then. */
export const whereNow = (view: PlanView, known: Known): View =>
  known.plan.closing !== null
    ? section("screen.plan.closing", standingShown(view, known, known.plan.closing), {
        means: "screen.plan.closing-means",
      })
    : section(
        "screen.plan.standing",
        view.memory.standing
          ? state(asked(view.readings.standing), (stands) => standingShown(view, known, stands))
          : layout(
              "acts",
              press({
                key: "standing",
                label: "screen.plan.standing-show",
                means: "screen.plan.standing-means",
                does: () => view.remember({ standing: true }),
              }),
            ),
      );

// ---- its rhythm ----

/** How often a plan is reviewed, by the rules that this screen sets; any other is told as it is written. */
export const RHYTHMS = [
  ["FREQ=WEEKLY", "screen.plan.rhythm-week"],
  ["FREQ=WEEKLY;INTERVAL=2", "screen.plan.rhythm-two-weeks"],
  ["FREQ=MONTHLY", "screen.plan.rhythm-month"],
  ["FREQ=MONTHLY;INTERVAL=3", "screen.plan.rhythm-three-months"],
] as const satisfies readonly (readonly [rule: string, words: Phrase])[];
export const rhythmSaid = ({ rule, from }: { readonly rule: string; readonly from: string }): View => {
  const words = RHYTHMS.find(([one]) => one === rule)?.[1];
  return together(
    words === undefined ? called(rule) : said(words),
    space,
    said("screen.plan.rhythm-from"),
    space,
    day(from),
  );
};

// ---- its history ----

type Deed = Answer<"planHistory">["items"][number];
const onSaid = (view: PlanView, known: Known, on: string): View | null =>
  on.startsWith("MATTER")
    ? matterById(view, known, on)
    : on.startsWith("OPTION")
      ? optionNamed(known, on)
      : on.startsWith("SCEN")
        ? scenarioNamed(known, on)
        : actionNamed(view, on);
/** What a matter was about by its ids, which its own page tells more of. */
function aboutSaid(things: Things, about: AboutPut): View {
  if (about === null) return gap("withheld");
  if ("question" in about) return questionNamed(things, String(about.question));
  const name = said("screen.plan.an-act");
  return joined(
    [thing({ kind: "determination", id: String(about.determination), name, card: [name] }), ruleOf(things, about)],
    " · ",
  );
}
/** What an act put in the place of what stood, each part a line, so that what stood before is read at the act that put it there. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
type AboutPut = Extract<NonNullable<Deed["put"]>, { readonly was: unknown }>["was"];
type OptionPut = Extract<NonNullable<Deed["put"]>, { readonly option: unknown }>["option"];
/** Whom an option was to address as it was written then. Where none is told, it may be withheld, and nothing is said. */
const whomPut = (things: Things, to: OptionPut["to"]): View | null =>
  to === null
    ? null
    : together(
        said("screen.action.goes-to"),
        called(": "),
        whomSaid(things, { to: to.is === "office" ? { ...to, heldBy: null } : to, withheld: false }),
      );
function putSaid(view: PlanView, known: Known, things: Things, { did, on, put }: Deed): readonly (View | null)[] {
  if (put === null) return [];
  if ("title" in put) return [wordsOf(put.title)];
  if ("wants" in put) return [put.wants === null ? said("screen.plan.wants-none") : wordsOf(put.wants)];
  if ("infraction" in put) return [said(put.infraction ? "screen.plan.infraction-is" : "screen.plan.infraction-not")];
  if ("as" in put) return [said(codeWord("plans.disposition", put.as))];
  if ("lookAgain" in put)
    return [put.lookAgain === null ? null : together(said("screen.plan.look-again"), space, day(put.lookAgain))];
  if ("met" in put)
    return [
      line(
        phaseOf(phasesIn(known, String(on)), String(put.phase)),
        said(put.met ? "screen.plan.judged-met" : "screen.plan.judged-not"),
      ),
    ];
  if ("option" in put)
    return [
      line(wordsOf(put.option.summary), said(codeWord("plans", put.option.category))),
      put.option.detail === null ? null : wordsOf(put.option.detail),
      whomPut(things, put.option.to),
      put.option.serves.length === 0
        ? null
        : together(
            said("screen.plan.serves"),
            called(": "),
            joined(put.option.serves.map((id) => matterById(view, known, String(id)))),
          ),
      put.option.category === "legal"
        ? together(said("screen.action.tier"), called(": "), tierSaid(put.option.tier))
        : null,
      put.option.takesUp === null
        ? null
        : together(said("screen.plan.takes-up"), space, said(codeWord("plans", put.option.takesUp))),
      put.option.lobbies === null
        ? null
        : together(
            said("screen.plan.restores"),
            called(": "),
            put.option.lobbies.restores === null
              ? gap("withheld")
              : normNamed(things, String(put.option.lobbies.restores)),
          ),
      ...put.option.dates.map(({ says, basis }) =>
        together(wordsOf(says), called(": "), basis === null ? gap("withheld") : proposedBasis(basis)),
      ),
    ];
  if ("name" in put)
    return [
      wordsOf(put.name),
      ...put.phases.map((phase) =>
        line(
          phaseOf(put.phases, String(phase.key)),
          ...phase.options.map((option) => optionNamed(known, String(option))),
          startsSaid(view, known, put.phases, phase.starts, things),
          phase.answersHostile ? said("screen.plan.answers-hostile") : null,
          phase.checkpoint === null
            ? null
            : said({ key: "screen.plan.checkpoint-after", values: { count: phase.checkpoint.afterDays } }),
          phase.checkpoint === null ? null : wordsOf(phase.checkpoint.condition),
        ),
      ),
    ];
  if ("rhythm" in put) return [put.rhythm === null ? said("screen.plan.rhythm-none") : rhythmSaid(put.rhythm)];
  // One added was about nothing before; what a matter is about now is told beside the act.
  return did === "matter_added" ? [] : [together(said("screen.plan.was-about"), space, aboutSaid(things, put.was))];
}
/** An act on the plan, with what it concerns, what it put there, and why; `things`, by which what it names was read. */
export const deedRow = (view: PlanView, known: Known, things: Things, one: Deed): View => {
  const { act: id, did, on, by, at, wrote } = one;
  return row({
    key: String(id),
    words: line(
      strong(said(codeWord("plans.plan-act.did", did))),
      on === null ? null : onSaid(view, known, String(on)),
    ),
    beneath: byWhom(by === null ? null : String(by), at),
    says: layout(
      "stack",
      ...putSaid(view, known, things, one).map((told) => (told === null ? null : small(told))),
      wrote === null ? null : small(wordsOf(wrote)),
    ),
  });
};
/** Every act on the plan, oldest first, or its decisions alone, once a member asks. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export function historyShown(view: PlanView, known: Known): View {
  const { memory, readings, remember } = view;
  const { history } = memory;
  if (history === null)
    return section(
      "screen.plan.history",
      layout(
        "acts",
        press({
          key: "history",
          label: "screen.plan.history-show",
          means: "screen.plan.history-means",
          does: () => remember({ history: { decisions: false, on: [] } }),
        }),
      ),
    );
  return section(
    "screen.plan.history",
    layout(
      "stack",
      oneOf({
        ...{ name: "history", label: "screen.plan.line-shows", means: "screen.plan.line-means" },
        all: [
          ["all", "screen.plan.history-all"],
          ["decisions", "screen.plan.history-decisions"],
        ] as const,
        stands: history.decisions ? "decisions" : "all",
        choose: (value) => remember({ history: { decisions: value === "decisions", on: [] } }),
      }),
      state(asked(readings.history), (read) => {
        const { items, next, withheld } = read.given;
        const things = thingsOf(read, namedByHistory);
        return layout(
          "stack",
          items.length === 0
            ? withheld
              ? null
              : small(said("screen.plan.history-none"))
            : layout("sheet", ...items.map((one) => deedRow(view, known, things, one))),
          someWithheld(withheld),
          turning("history", history.on, next, (to) => remember({ history: { ...history, on: to } })),
        );
      }),
    ),
  );
}
/** The kinds of work the project declares, which shape what the assistant suggests, and nothing else. */
// canon:1fheh6 — A project's declared kind of work shapes what the assistant suggests and nothing else
export const kindsOfWork = ({ plan: { kindsOfWork: kinds } }: Pick<Known, "plan">): View | null =>
  kinds.length === 0
    ? null
    : small(said("screen.plan.kinds-of-work"), joined(kinds.map((kind) => said(codeWord("authority", kind)))));

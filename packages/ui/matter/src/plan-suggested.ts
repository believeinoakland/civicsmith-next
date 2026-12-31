// What was proposed for a plan and is no option of it: the assistant's under its fixed disclosure, a colleague's as theirs;
// each whole, to be taken up as it stands or with changes, or set aside; and asking for options, which goes to a member first.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  askedHere,
  called,
  explained,
  field,
  fold,
  form,
  type Given,
  layout,
  list,
  type Missing,
  machineWork,
  moment,
  origin,
  press,
  row,
  said,
  section,
  setAside,
  state,
  strong,
  tag,
  thing,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { dateShown } from "./dates.ts";
import { OPS, type Taken } from "./ops.ts";
import { asked, byWhom, courtBefore, isQuestion, joined, line, lineApart, small, space, whenOf } from "./parts.ts";
import { WORDS } from "./plan-dates.ts";
import { matterById, matterPlain, supportSaid } from "./plan-matters.ts";
import { tierSaid } from "./plan-options.ts";
import { disclosed, mayPlan, missing, reasonOf, someWithheld } from "./plan-parts.ts";
import { removingProposal } from "./plan-removing.ts";
import { type Known, namedBySuggested, type PlanView, type Suggested } from "./plan-seen.ts";
import { entityNamed, normNamed, questionNamed, type Things, thingsOf } from "./things.ts";

type Proposal = NonNullable<Suggested["states"]>;
type Basis = Proposal["states"]["dates"][number]["basis"];
type Content = Extract<Taken<"adoptOption">["taken"], { readonly uptake: "edited" }>["content"];

// ---- one proposal, whole ----

/** Whom it would address. A proposal that names nobody yet leaves why to whoever takes it up. */
function whomSaid(things: Things, to: Proposal["states"]["to"]): View {
  if (to === null) return said("screen.plan.to-nobody");
  switch (to.is) {
    case "office":
      return entityNamed(things, String(to.office));
    case "press":
      return joined([
        written(to.role),
        entityNamed(things, String(to.outlet)),
        to.name === null ? null : written(to.name),
      ]);
    case "organization":
    case "civic_team":
      return joined([written(to.role), entityNamed(things, String(to.of))]);
    case "audience":
      return written(to.described.words);
    case "undetermined":
      return said("screen.start-action.whom-not-yet");
  }
}
/** A day as a proposal gives it, with its place's zone or without. */
const dayOf = (at: string | Parameters<typeof whenOf>[0]): View =>
  typeof at === "string" ? dateShown(at.slice(0, 10)) : whenOf(at);
/** Why a proposed date would be due, and the day it states or is counted from. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
export function basisSaid(basis: Basis): View {
  switch (basis.basis) {
    case "dependency":
      return together(
        said(WORDS.dependency[0]),
        typeof basis.lead === "number"
          ? together(space, said({ key: "screen.plan.lead-days", values: { count: basis.lead } }))
          : null,
      );
    case "window":
      return together(said(WORDS.window[0]), called(": "), dayOf(basis.date));
    case "commitment":
      return together(
        said(WORDS["statedBy" in basis && basis.statedBy !== undefined ? basis.statedBy : "commitment"][0]),
        called(": "),
        dayOf(basis.date),
      );
    case "other_side":
      return together(said("screen.action.by-them"), called(": "), dayOf(basis.date));
    case "rule": {
      const from = "at" in basis.anchor ? dayOf(basis.anchor.at) : said("screen.due-date.from-event");
      return "rule" in basis
        ? together(
            said("screen.action.by-rule"),
            space,
            called(basis.rule.replaceAll("_", " ")),
            called(". "),
            said("screen.action.counted-from"),
            space,
            from,
          )
        : together(said(WORDS.law[0]), called(": "), from);
    }
  }
}
/** Something it was reasoned from, by its kind where its name isn't told here. */
function fromSaid(things: Things, id: string): View {
  if (isQuestion(id)) return questionNamed(things, id);
  if (id.startsWith("STD-")) return normNamed(things, id);
  if (id.startsWith("PLAN-") || id.startsWith("DETR-")) {
    const isPlan = id.startsWith("PLAN-");
    const name = said(isPlan ? "screen.plan.an-earlier-plan" : "screen.plan.an-act");
    return thing({ kind: isPlan ? "plan" : "determination", id, name, card: [name] });
  }
  return said("screen.plan.a-consequence");
}
/** All that a proposal states, so that nobody takes up what they haven't read. */
function whole(view: PlanView, known: Known, things: Things, key: string, { states, why, from }: Proposal): View {
  const { detail, category, serves, to, dates, tier, lobbies, takesUp } = states;
  const matters = serves.map((id) => {
    const one = known.plan.about.find(({ matter }) => String(matter) === String(id));
    return line(matterById(view, known, String(id)), one === undefined ? null : supportSaid(one.support));
  });
  return layout(
    "stack",
    detail === null ? null : written(detail),
    small(strong(said("screen.plan.suggested-why")), explained(why)),
    small(
      line(
        said(codeWord("plans", category)),
        together(said("screen.action.goes-to"), called(": "), whomSaid(things, to)),
        category === "legal" ? together(said("screen.action.tier"), called(": "), tierSaid(tier)) : null,
        takesUp === null ? null : together(said("screen.plan.takes-up"), space, said(codeWord("plans", takesUp))),
        lobbies === null
          ? null
          : together(
              said("screen.plan.restores"),
              called(": "),
              lobbies.restores === null ? said("screen.question.a-rule") : normNamed(things, String(lobbies.restores)),
            ),
      ),
    ),
    small(strong(said("screen.plan.serves"))),
    list(matters),
    dates.length === 0
      ? null
      : list(dates.map(({ says, basis }) => together(written(says), called(": "), basisSaid(basis)))),
    fold(`from-${key}`, "screen.plan.suggested-from", list(from.map((id) => fromSaid(things, String(id))))),
  );
}

// ---- taking it up, or setting it aside ----

/** The reasons that a proposal leaves to whoever takes it up: fields that stand empty, and what they come to. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
function reasonsLeft(key: string, { states: { to, dates } }: Proposal) {
  const [nobody, before] = [`nobody-${key}`, (nth: number): string => `before-${key}-${nth}`];
  const isNobody = to?.is === "undetermined";
  const isBefore = (nth: number): boolean => dates[nth]?.basis.basis === "dependency";
  const shown = together(
    !isNobody
      ? null
      : together(
          small(together(said("screen.plan.whom"), called(": "), said("screen.start-action.whom-not-yet"))),
          field({ name: nobody, label: "screen.start-action.whom-why", takes: "lines", most: 2_000, ownWords: true }),
        ),
    ...dates.flatMap(({ says }, nth) =>
      !isBefore(nth)
        ? []
        : [
            small(written(says)),
            field({
              ...{ name: before(nth), label: "screen.due-date.why", takes: "lines", most: 2_000, ownWords: true },
            }),
          ],
    ),
  );
  const given = ({ typed }: Given): Taken<"adoptOption">["reasons"] | Missing => {
    const nobodyYet = isNobody ? reasonOf(typed(nobody)) : null;
    if (isNobody && nobodyYet === null) return missing("screen.plan.whom-why-needed");
    const all = dates.map((_, nth) => (isBefore(nth) ? reasonOf(typed(before(nth))) : null));
    return all.some((why, nth) => isBefore(nth) && why === null)
      ? missing("screen.due-date.why-needed")
      : { nobodyYet, dates: all };
  };
  return { shown, given };
}

/** Taking a proposal up: as it stands, or with its words changed or written anew, which only the member can say; and, of one
 *  that is held, setting it aside. */
// canon:peqeqq — A suggestion is kept apart and labeled as the machine's, and becomes an option only when a member adopts it
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function deciding(view: PlanView, known: Known, { proposal, states: given, became }: Suggested): View | null {
  if (given === null) return null;
  const key = String(proposal);
  const { court } = view.readings;
  const [taking, leaving] = [
    courtBefore(court, OPS.adoptOption.name),
    courtBefore(court, OPS.setOptionProposalAside.name),
  ];
  const reasons = reasonsLeft(key, given);
  const of = (part: string): string => `take-${key}-${part}`;
  const { states } = given;
  const changed = ({ typed, ticked }: Given): Content | Missing => {
    const [summary, detail, serves] = [typed(of("summary")).trim(), typed(of("detail")).trim(), ticked(of("serves"))];
    if (summary === "") return missing("screen.plan.summary-needed");
    if (serves.length === 0) return missing("screen.plan.serves-needed");
    return { ...given, states: { ...states, summary, detail: detail === "" ? null : detail, serves } } as Content;
  };
  const isClosed = known.plan.state === "closed";
  return form(
    taking.note ?? leaving.note,
    isClosed ? null : reasons.shown,
    isClosed
      ? null
      : act(OPS.adoptOption, {
          key,
          args: (all) => {
            const why = reasons.given(all);
            return "missing" in why ? why : { proposal: key, taken: { uptake: "as_proposed" }, reasons: why };
          },
          ...taking.after,
        }),
    isClosed
      ? null
      : fold(
          `changed-${key}`,
          "screen.action.taking",
          layout(
            "stack",
            small(said("screen.plan.taking-says")),
            field({
              ...{ name: of("summary"), label: "screen.plan.summary", takes: "line", most: 200, ownWords: true },
              starts: states.summary,
            }),
            field({
              ...{ name: of("detail"), label: "screen.plan.detail-more", takes: "lines", most: 8_000, ownWords: true },
              starts: states.detail ?? "",
            }),
            field({
              ...{ name: of("serves"), label: "screen.plan.serves", choices: "plain", held: states.serves.map(String) },
              takes: {
                any: known.plan.about.map((one) => ({
                  value: String(one.matter),
                  words: matterPlain(view, known, one),
                })),
              },
            }),
            field({
              ...{ name: of("own"), label: "screen.question.own-words" },
              takes: { any: [{ value: "own", words: said("screen.question.own-words-yes") }] },
            }),
            act(OPS.adoptOption, {
              ...{ key: `${key}-changed`, label: "screen.action.taking-take" },
              args: (all) => {
                const content = changed(all);
                if ("missing" in content) return content;
                if (JSON.stringify(content) === JSON.stringify(given)) return missing("screen.send.nothing-changed");
                const why = reasons.given(all);
                if ("missing" in why) return why;
                const uptake = all.ticked(of("own")).length > 0 ? ("own_words" as const) : ("edited" as const);
                return { proposal: key, taken: { uptake, content }, reasons: why };
              },
              ...taking.after,
            }),
          ),
        ),
    became !== null
      ? null
      : fold(
          `aside-${key}`,
          "screen.action.set-aside",
          form(
            field({
              ...{ name: `aside-${key}`, label: "screen.action.set-aside-why", help: "screen.action.blank-none" },
              ...{ takes: "lines", most: 2_000, ownWords: true },
            }),
            act(OPS.setOptionProposalAside, {
              key,
              args: ({ typed }) => ({ proposal: key, reason: typed(`aside-${key}`).trim() || null }),
              ...leaving.after,
            }),
          ),
        ),
  );
}

// ---- as they are listed ----

/** One that is held, or was taken up: that one is an option now, and stands here in a line. */
function proposal(view: PlanView, known: Known, things: Things, one: Suggested, may: boolean): View {
  const { states, machine, by, at, became, taken } = one;
  const key = String(one.proposal);
  const isTaken = became !== null && became !== "set_aside";
  const words = states === null ? said("screen.plan.suggested-gone") : written(states.states.summary);
  const body = layout(
    "stack",
    lineApart(strong(words), isTaken ? tag("screen.plan.suggested-taken", { as: "good" }) : null),
    isTaken
      ? taken === undefined
        ? null
        : small(said("screen.plan.adopted-by"), byWhom(String(taken.by), taken.at))
      : states === null
        ? null
        : whole(view, known, things, key, states),
    machine ? disclosed(one) : null,
    isTaken || !may ? null : deciding(view, known, one),
    may && !isTaken && states !== null ? removingProposal(view, key) : null,
  );
  return machine
    ? machineWork(line(said("screen.plan.suggested-machine"), moment(at)), body)
    : layout("box", small(said("screen.plan.suggested-member"), byWhom(String(by), at)), body);
}

/** Those set aside, apart, each still to be taken up. */
function asideHere(view: PlanView, known: Known, things: Things, all: readonly Suggested[], may: boolean): View | null {
  return setAside(
    "suggested",
    all.map((one) => {
      const { states, machine, aside, taken } = one;
      const key = String(one.proposal);
      const isTaken = one.became !== "set_aside";
      // Of one taken up since, why it had been set aside is all that is left here to remove, where that is told.
      const isLeft = (states !== null && !isTaken) || aside?.reason != null;
      return {
        key,
        ...(machine && { mark: origin({ by: "machine" }) }),
        words: states === null ? said("screen.plan.suggested-gone") : written(states.states.summary),
        by: aside === undefined ? null : { who: called(String(aside.by)), at: aside.at },
        reason: aside?.reason ?? null,
        says: together(
          states === null ? null : whole(view, known, things, key, states),
          machine ? disclosed(one) : small(said("screen.plan.suggested-member"), byWhom(String(one.by), one.at)),
          may && isLeft ? removingProposal(view, key) : null,
        ),
        ...(taken !== undefined && { taken: { by: called(String(taken.by)), at: taken.at } }),
        act: isTaken || !may ? null : deciding(view, known, one),
      };
    }),
  );
}

/** What was proposed, in the order it was sent, none cut off: that order alone tells which is strongest. */
// canon:yk45f5 — The planning run lists every option it proposes, with no cut-off
// canon:ne30sk — Relevance is published as an order, never as a score
// canon:1fheh6 — A project's declared kind of work shapes what the assistant suggests and nothing else
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
export function suggestedShown(view: PlanView, known: Known, mayAct: boolean): View {
  const { memory, readings, remember } = view;
  const { plan } = known;
  const { kindsOfWork: kinds } = plan;
  // Setting aside and removing stay open once the plan is closed.
  const may = mayPlan(view, plan.project === null ? null : String(plan.project));
  const before = courtBefore(readings.court, OPS.askForOptions.name);
  const besides = askedHere(view, ["plan_options", "plan_options_reply"]);
  return section(
    "screen.plan.suggestions",
    layout(
      "stack",
      small(
        said("screen.plan.suggestions-says"),
        kinds.length === 0
          ? null
          : together(
              said("screen.plan.suggested-for"),
              space,
              joined(kinds.map((kind) => said(codeWord("authority", kind)))),
            ),
      ),
      state(asked(readings.suggested), (read) => {
        const { proposals, runs, withheld } = read.given;
        const things = thingsOf(read, namedBySuggested);
        const isAside = ({ became, aside }: Suggested): boolean => became === "set_aside" || aside !== undefined;
        const here = proposals.filter((one) => !isAside(one));
        return layout(
          "stack",
          proposals.length === 0 && !withheld ? small(said("screen.plan.suggestions-none")) : null,
          ...here.map((one) => proposal(view, known, things, one, may)),
          asideHere(view, known, things, proposals.filter(isAside), may),
          someWithheld(withheld),
          runs.length < 2 && memory.run === null
            ? null
            : fold(
                "runs",
                "screen.plan.runs",
                layout(
                  "sheet",
                  ...runs.map(({ run, at }, nth) => {
                    const id = String(run);
                    return row({
                      key: id,
                      words: moment(at),
                      end: press({
                        ...{ key: `run-${id}`, label: "screen.plan.run-show", means: "screen.plan.run-show-means" },
                        ...{ tone: "quiet", on: memory.run === null ? nth === 0 : memory.run === id },
                        // The latest is shown with what members proposed.
                        does: () => remember({ run: nth === 0 ? null : id }),
                      }),
                    });
                  }),
                ),
              ),
        );
      }),
      !mayAct || !view.offers(OPS.askForOptions)
        ? null
        : form(before.note, act(OPS.askForOptions, { args: () => ({ plan: String(plan.plan) }), ...before.after })),
      besides,
    ),
  );
}

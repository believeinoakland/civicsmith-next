// What the team does about it: whether it was escalated, declined or neither; opening an escalation or saying why not; and
// the escalation, stage by stage, with the replies that wait, who did what, and the ways to wait, stop and go on. Only a
// member moves it.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  expunged,
  fold,
  layout,
  link,
  list,
  moment,
  origin,
  type Phrase,
  row,
  said,
  section,
  steps,
  strong,
  subsection,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { actingShown, judgingShown } from "./acting.ts";
import { clockShown } from "./clocks.ts";
import { endedShown, endingShown, pursuedShown } from "./ending.ts";
import { type Known, type MatterView, pursuitOn } from "./matter-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import {
  asked,
  asText,
  byWhom,
  courtBefore,
  joined,
  kindSaid,
  line,
  lineApart,
  matterAt,
  member,
  small,
  space,
  untold,
  valueIn,
  wentFrom,
  wordsOf,
} from "./parts.ts";
import { removingFromPursuit } from "./pursued-removing.ts";
import type { BeforeIt, Escalation, Whether } from "./pursued-seen.ts";
import { isWithheld } from "./rule-seen.ts";
import { ruleOf } from "./standing.ts";

const STAGES = [
  "documentation",
  "notification",
  "clock",
  "response_evaluation",
  "legal_tools",
  "sustained_attention",
  "political_accountability",
] as const satisfies readonly Escalation["stage"][];
type Change = Extract<Taken<"changePursuit">["change"], string>;

type Actions = ReturnType<typeof pursuitOn>["actions"];
/** An action by its name, which leads to its own page; of one that isn't read, that it is an action. */
const actionNamed = (actions: Actions, id: string): View => {
  const read = actions.find(({ action }) => String(action) === id);
  const name =
    read === undefined
      ? said("screen.matter.an-action")
      : read.name.words === null
        ? expunged
        : written(read.name.words);
  return thing({
    kind: "action",
    id,
    name,
    card: [name, ...(read === undefined ? [] : [kindSaid({ kind: String(read.kind), label: read.label })])],
  });
};

// ---- the stages ----

/** The seven stages, those it came to and the one it stands at. */
// canon:q91sqq — The seven stages, and what the protocol shows at any stage
const stagesShown = ({ stage, reached }: Escalation): View =>
  steps(
    STAGES.map((one) => ({
      word: codeWord("escalation", one),
      stands: one === stage ? "here" : reached.some(({ is }) => is === one) ? "done" : "ahead",
    })),
  );

type Edge = Escalation["edges"][number];
const metBySaid = (by: Edge["by"]): View =>
  joined(
    [
      ...new Set(
        by.map((one) =>
          "determination" in one
            ? "screen.matter.met-by-evidence"
            : "entry" in one
              ? "screen.matter.met-by-letter"
              : "clock" in one
                ? "screen.matter.met-by-date"
                : "screen.matter.met-by-judgment",
        ),
      ),
    ].map((word) => said(word as Phrase)),
    "; ",
  );
/** One stage that it may go to: proposed, with what met it, since when and each time it was held back; or what it lacks. */
// canon:nrznn4 — A met trigger proposes the next stage, and a member advances or declines it with a reason; the protocol never advances itself
function edgeShown(view: MatterView, { escalation, seen }: Escalation, edge: Edge, mayAct: boolean): View {
  const { to, met, by, lacks, days, proposed, declined, removed } = edge;
  const court = courtBefore(view.readings.court, "answer_stage");
  const answer = (did: "advance" | "decline", label: Phrase): View =>
    act(OPS.answerStage, {
      key: `${did} ${to}`,
      label,
      ...(did === "decline" && { tone: "quiet" as const }),
      ...court.after,
      args: ({ reason }) => ({
        escalation: String(escalation),
        seen: asText(seen),
        answer: did,
        to,
        reason: { words: reason, drafted: null },
      }),
    });
  return layout(
    "box",
    lineApart(
      strong(said(codeWord("escalation", to))),
      said(proposed ? "screen.matter.stage-proposed" : met ? "screen.matter.stage-met" : "screen.matter.stage-lacks"),
      !met
        ? null
        : days === null
          ? undetermined(said("screen.queue.stage-since-untold"))
          : said({ key: "screen.queue.stage-days", values: { count: days } }),
    ),
    by.length === 0 ? null : small(metBySaid(by)),
    lacks.length === 0 ? null : list(lacks.map((code) => said(codeWord("escalation", code)))),
    ...declined.map(({ by: who, at, why }) =>
      small(together(said("screen.matter.held-back-by"), space, byWhom(String(who), at)), wordsOf(why)),
    ),
    wentFrom(view, removed),
    proposed && mayAct
      ? together(
          court.note,
          layout(
            "acts",
            answer("advance", "screen.queue.stage-advance"),
            answer("decline", "screen.matter.stage-hold"),
          ),
        )
      : null,
  );
}

// ---- what was attached and judged ----

/** The actions attached, each at its stage with its dates, which are that stage's only timeline. */
// canon:vgb53y — A stage's timeline is the clock entries on its attached actions, each with its basis; a stage with none says so
function attachedShown(view: MatterView, { attached, context }: Escalation, known: Known): View | null {
  if (attached.length + context.length === 0) return null;
  const { actions } = pursuitOn(view);
  const kindOf = (id: string): View | null => {
    const read = actions.find(({ action }) => String(action) === id);
    return read === undefined ? null : kindSaid({ kind: String(read.kind), label: read.label });
  };
  return subsection(
    "screen.matter.its-actions",
    ...attached.map(({ action, stage, by, at, why, purpose, norms, office, states, dates }) =>
      layout(
        "box",
        lineApart(
          strong(actionNamed(actions, String(action))),
          kindOf(String(action)),
          said(codeWord("escalation", stage)),
        ),
        purpose === null
          ? null
          : lineApart(said(codeWord("escalation", purpose)), ...norms.map((one) => ruleOf(known.things, one))),
        office?.is === false ? small(said("screen.matter.office-not")) : null,
        office?.is === "undetermined" ? small(undetermined(said("screen.matter.office-untold"))) : null,
        states.length === 0 ? null : small(said("screen.matter.carries-statement")),
        dates.length === 0 ? small(said("screen.matter.no-dates")) : list(dates.map((one) => clockShown(view, one))),
        small(together(said("screen.matter.attached-by"), space, byWhom(String(by), at)), wordsOf(why)),
      ),
    ),
    context.length === 0
      ? null
      : small(said("screen.matter.beside-it"), joined(context.map((id) => actionNamed(actions, String(id))))),
  );
}
/** What members found of the office's replies, and how many wait to be judged. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
const repliesShown = ({ evaluations, unjudged }: Escalation): View | null =>
  evaluations.length + unjudged.length === 0
    ? null
    : subsection(
        "screen.matter.its-replies",
        unjudged.length === 0
          ? null
          : strong(said({ key: "screen.matter.replies-wait", values: { count: unjudged.length } })),
        evaluations.length === 0
          ? null
          : layout(
              "sheet",
              ...evaluations.map(({ found, responses, inForce, by, at, why }, nth) =>
                row({
                  key: `found-${nth}`,
                  words: line(
                    strong(said(codeWord("escalation", found))),
                    inForce ? said("screen.matter.in-force-now") : null,
                  ),
                  beneath: line(
                    byWhom(String(by), at),
                    responses.length === 0
                      ? null
                      : said({ key: "screen.matter.replies-judged", values: { count: responses.length } }),
                  ),
                  says: wordsOf(why),
                }),
              ),
            ),
      );

/** What was done to it, the newest first. */
// canon:maxbp9 — Nothing the machine writes moves an escalation, and every escalation act is kept with who, when and why, never edited
function historyShown(view: MatterView): View | null {
  const reading = pursuitOn(view).history;
  if (reading.is !== "read") return small(untold(reading));
  const { items, next } = reading.value;
  return fold(
    "escalation-history",
    "screen.matter.its-history",
    together(
      layout(
        "sheet",
        ...items.map(({ act: id, did, stages, by, at, why, withheld }) =>
          row({
            key: String(id),
            words: line(
              strong(said(codeWord("escalation.escalation-act.did", did))),
              stages === null ? null : said(codeWord("escalation", stages.to)),
            ),
            beneath: byWhom(String(by), at),
            says: together(
              why === null ? null : wordsOf(why),
              withheld ? small(said("screen.projects.some-withheld")) : null,
            ),
          }),
        ),
      ),
      next === null ? null : small(said("screen.matter.history-more")),
    ),
  );
}

// ---- the escalation as a whole ----

const CHANGES: Readonly<Record<Escalation["state"], readonly Change[]>> = {
  open: ["suspend", "stop"],
  suspended: ["resume", "stop"],
  stopped: ["reopen"],
  ended: [],
};
/** Whether another escalation stands in the way of reopening one: it is open or paused, or it ended on the determination
 *  that stands. */
const isBarred = (view: MatterView, { determination }: Escalation): boolean =>
  pursuitOn(view).others.some(
    ({ state: stands, determination: on }) =>
      stands === "open" || stands === "suspended" || (stands === "ended" && on === determination),
  );
/** The ways to wait, go on, stop and reopen, as it stands. Reopening is offered to nobody from whom how a rule reads is
 *  withheld, since it would be refused, whatever that rule reads; nor while another escalation bars it. */
// canon:23xnnv — A member may suspend an escalation with a reason and resume it at the same stage; its clocks keep running
// canon:sp6zyd — A stopped escalation may be reopened by a member, with a reason, at the stage where it stopped
function changing(view: MatterView, one: Escalation): View | null {
  const { escalation, state: stands, seen, breach } = one;
  const all = CHANGES[stands].filter((change) => change !== "reopen" || (breach !== null && !isBarred(view, one)));
  if (all.length === 0) return null;
  const court = courtBefore(view.readings.court, "change_pursuit");
  const isOn = stands === "open" || stands === "suspended";
  return together(
    court.note,
    layout(
      "acts",
      ...all.map((change) =>
        act(OPS.changePursuit, {
          key: change,
          label: `screen.matter.pursuit-${change}`,
          ...(change === "stop" && { tone: "quiet" as const }),
          ...court.after,
          args: ({ reason }) => ({
            escalation: String(escalation),
            seen: asText(seen),
            change,
            reason: { words: reason, drafted: null },
          }),
        }),
      ),
      isOn ? act(OPS.takeUpEscalation, { tone: "quiet", args: () => ({ escalation: String(escalation) }) }) : null,
    ),
  );
}

/** Why nothing can be done here to whoever isn't told how each rule reads: since the act's event was withdrawn for them, or
 *  since something is withheld, whatever it reads. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const cantPursue = ({ judged: { act } }: Known): View =>
  layout(
    "note",
    said(act.withdrawn === true ? "screen.matter.escalation-withdrawn" : "screen.matter.escalation-withheld"),
  );
function escalationShown(view: MatterView, known: Known, escalation: Escalation, takesPart: boolean): View {
  const { state: stands, stageSince, breach, edges, by, at, why, with: whose, removed, withheld } = escalation;
  const [isOpen, isEnded] = [stands === "open", stands === "ended"];
  const isOn = isOpen || stands === "suspended";
  const { things } = pursuitOn(view);
  return layout(
    "stack",
    stagesShown(escalation),
    lineApart(
      strong(said(`screen.matter.escalation-${stands}`)),
      isEnded ? null : together(said("screen.matter.stage-since"), space, moment(stageSince)),
    ),
    isEnded ? endedShown(known, escalation) : null,
    small(together(said("screen.matter.opened-by"), space, byWhom(String(by), at)), wordsOf(why)),
    !isOn
      ? null
      : small(
          whose === null
            ? said("screen.matter.with-nobody")
            : together(said("screen.matter.with"), space, member(String(whose))),
        ),
    withheld && known.judged.act.withdrawn !== true ? small(said("screen.projects.some-withheld")) : null,
    breach === null && !isEnded ? cantPursue(known) : null,
    wentFrom(view, removed),
    escalation.exit.norms.length === 0
      ? null
      : subsection("screen.matter.pursues", pursuedShown(view, known, escalation)),
    !isOpen
      ? null
      : breach === "none_shown"
        ? layout("note", said("screen.matter.no-stage-proposed"))
        : breach === null || edges.length === 0
          ? null
          : subsection(
              "screen.matter.next-stage",
              ...edges.map((edge) => edgeShown(view, escalation, edge, takesPart)),
            ),
    attachedShown(view, escalation, known),
    isOn && takesPart ? actingShown(view, escalation, things) : null,
    repliesShown(escalation),
    isOn && takesPart ? judgingShown(view, escalation) : null,
    isOn ? endingShown(view, escalation, takesPart) : null,
    takesPart ? changing(view, escalation) : null,
    historyShown(view),
  );
}

// ---- opening one, or saying why not ----

/** What the record holds that a member may draw on for their reason. It offers no reason, and says whose work it is. */
// canon:wd1f1s — Opening an escalation takes the member's reason in their own words; the system may show what the record holds, and never offers the reason
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function factsShown(view: MatterView, known: Known, { facts }: BeforeIt): View | null {
  if (facts === null) return null;
  const { norms, actions, consequences, cures, removed, withheld } = facts;
  return layout(
    "stack",
    lineApart(origin({ by: "machine" }), strong(said("screen.matter.record-holds"))),
    list([
      together(said("screen.matter.holds-rules"), space, joined(norms.map((one) => ruleOf(known.things, one)))),
      said({ key: "screen.matter.holds-harm", values: { count: consequences.length } }),
      said({ key: "screen.matter.holds-cures", values: { count: cures.length } }),
      said({ key: "screen.matter.holds-actions", values: { count: actions.length } }),
    ]),
    wentFrom(view, removed),
    withheld ? small(said("screen.projects.some-withheld")) : null,
  );
}
/** Opening one and declining to, both while nothing would refuse them. What refuses is told where it is something
 *  withheld, in one sentence whatever the rule reads; else the page shows it already. */
// canon:7bv7sp — An escalation is opened by a member, never the machine, and is refused without a live noncompliant determination
// canon:299cvm — A member may record why the team is not pursuing a live noncompliant determination now
function openingShown(view: MatterView, known: Known): View | null {
  const reading = asked(view.readings.before);
  if (reading.is !== "read") return small(untold(reading));
  const refused = reading.value.refusedFor.map(String);
  if (refused.includes("breach_withheld")) return cantPursue(known);
  if (refused.length > 0) return null;
  const { determination } = known.judged;
  const [court, declining] = [
    courtBefore(view.readings.court, "open_escalation"),
    courtBefore(view.readings.court, "decline_to_escalate"),
  ];
  const args = ({ reason }: { readonly reason: string }) => ({
    determination: String(determination),
    reason: { words: reason, drafted: null },
  });
  return layout(
    "stack",
    factsShown(view, known, reading.value),
    court.note ?? declining.note,
    layout(
      "acts",
      act(OPS.openEscalation, { ...court.after, args }),
      act(OPS.declineToEscalate, { tone: "quiet", ...declining.after, args }),
    ),
  );
}
/** Each time a member said why it isn't pursued, the latest first. */
const declinesShown = ({ declines }: Whether): View | null =>
  declines.length === 0
    ? null
    : layout(
        "sheet",
        ...declines.map(({ by, at, why }) =>
          row({
            key: String(why.act),
            words: together(said("screen.matter.declined-by"), space, byWhom(String(by), at)),
            says: wordsOf(why),
          }),
        ),
      );

/** The whole part: nothing where nobody escalated or declined, and no rule reads to the caller that it wasn't followed. */
// canon:cyhzyr — Matter
export function whatTheTeamDoes(view: MatterView, known: Known, takesPart: boolean): View | null {
  const { is, others } = pursuitOn(view);
  const whether = asked(view.readings.whether);
  const told = valueIn(whether);
  const escalation = valueIn(is)?.escalation ?? null;
  const isOver = escalation === null || escalation.state === "ended" || escalation.state === "stopped";
  const opening = takesPart && isOver ? openingShown(view, known) : null;
  const isAsked = known.judged.norms.some((one) => !isWithheld(one) && one.reads === "not_followed");
  if (escalation === null && opening === null && !isAsked && (told === null || told.stands === "neither"))
    return is.is === "refused" || is.is === "unreached" ? section("screen.matter.team-does", small(untold(is))) : null;
  return section(
    "screen.matter.team-does",
    layout(
      "stack",
      told === null
        ? small(untold(whether))
        : small(strong(said(codeWord("escalation.whether-escalated.stands", told.stands)))),
      escalation === null && (is.is === "refused" || is.is === "unreached") ? small(untold(is)) : null,
      escalation === null ? null : escalationShown(view, known, escalation, takesPart),
      told === null ? null : declinesShown(told),
      opening,
      others.length === 0
        ? null
        : small(
            said("screen.matter.other-escalations"),
            joined(others.map((one) => link(matterAt(String(one.escalation)), said("screen.matter.see-escalation")))),
          ),
      takesPart ? removingFromPursuit(view, told, escalation) : null,
    ),
  );
}

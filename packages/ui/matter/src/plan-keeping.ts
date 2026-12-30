// Keeping a plan going: how often it is looked over, a review that opens with what changed since the last, and what members
// wrote in it: comments, status reports and past reviews.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  day,
  field,
  fold,
  form,
  layout,
  type Phrase,
  press,
  row,
  said,
  section,
  state,
  tag,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { OPS, type Taken } from "./ops.ts";
import { asked, byWhom, courtBefore, line, small, space, wordsOf } from "./parts.ts";
import { deedRow, optionNamed, RHYTHMS, rhythmSaid, scenarioNamed } from "./plan-going.ts";
import { matterById, matterPlain } from "./plan-matters.ts";
import { changing, isMe, missing, oneOf, someWithheld, turning, whyField, withWhom, worded } from "./plan-parts.ts";
import { type Known, type Note, namedByHistory, type PlanView } from "./plan-seen.ts";
import { thingsOf } from "./things.ts";

// ---- reviews ----

/** How often the plan is looked over, the next day of it and whose that is; and setting it. */
function rhythmShown(view: PlanView, { plan }: Known, mayAct: boolean): View {
  const { rhythm } = plan;
  const taking = courtBefore(view.readings.court, OPS.takeUpItem.name);
  return layout(
    "stack",
    rhythm === null
      ? small(said("screen.plan.rhythm-none"))
      : small(
          line(
            rhythmSaid(rhythm),
            rhythm.next === null ? null : together(said("screen.plan.review-next"), space, day(rhythm.next)),
            rhythm.with === null ? said("screen.plan.nobody-took") : withWhom("screen.plan.goes-to-whom", rhythm.with),
          ),
        ),
    !mayAct
      ? null
      : fold(
          "rhythm",
          "screen.plan.rhythm-set",
          form(
            field({
              ...{ name: "rhythm", label: "screen.plan.rhythm-which", choices: "plain" },
              takes: {
                one: [
                  ...RHYTHMS.map(([value, words]) => ({ value, words: said(words) })),
                  { value: "none", words: said("screen.plan.rhythm-none") },
                ],
              },
            }),
            field({ name: "rhythm-from", label: "screen.plan.rhythm-first", takes: "day" }),
            whyField("why-rhythm"),
            changing(view, plan, {
              ...{ key: "rhythm", label: "screen.plan.rhythm-set", why: "why-rhythm" },
              change: ({ chosen, typed }) => {
                const [says, from] = [chosen("rhythm"), typed("rhythm-from")];
                if (says === "none") return { set: "rhythm", rhythm: null };
                const rule = RHYTHMS.find(([one]) => one === says)?.[0];
                if (rule === undefined) return missing("screen.plan.rhythm-needed");
                return from === ""
                  ? missing("screen.plan.rhythm-first-needed")
                  : { set: "rhythm", rhythm: { rule, from } };
              },
            }),
          ),
        ),
    !mayAct || rhythm === null || isMe(view.me, rhythm.with)
      ? null
      : act(OPS.takeUpItem, {
          ...{ key: "reviews", label: "screen.plan.reviews-take-up", tone: "quiet" },
          args: () => ({ plan: String(plan.plan), item: { reviews: true as const }, by: null }),
          ...taking.after,
        }),
  );
}

/** Looking the plan over: what changed since the last review, and what the members decide now. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
function looking(view: PlanView, known: Known): View {
  const { memory, readings, remember } = view;
  const { plan } = known;
  const { since } = memory;
  if (since === null)
    return layout(
      "acts",
      press({
        ...{ key: "review", label: "screen.plan.review-begin", means: "screen.plan.review-begin-means" },
        does: () => remember({ since: [] }),
      }),
    );
  const before = courtBefore(readings.court, OPS.recordReview.name);
  return layout(
    "box",
    state(asked(readings.since), ({ given, each }) => {
      const last = given.items[0];
      return layout(
        "stack",
        last === undefined
          ? small(said("screen.plan.review-first"))
          : small(said("screen.plan.review-since"), byWhom(String(last.by), last.at)),
        state(asked(each[0]), (read) => {
          const { items, next, withheld } = read.given;
          const things = thingsOf(read, namedByHistory);
          return layout(
            "stack",
            items.length === 0
              ? withheld
                ? null
                : small(said("screen.plan.review-nothing"))
              : layout("sheet", ...items.map((one) => deedRow(view, known, things, one))),
            someWithheld(withheld),
            turning("since", since, next, (to) => remember({ since: to })),
          );
        }),
      );
    }),
    form(
      field({
        ...{ name: "review", label: "screen.plan.review-decided", takes: "lines", most: 8_000, ownWords: true },
        help: "screen.plan.review-decided-help",
      }),
      before.note,
      act(OPS.recordReview, {
        args: ({ typed }) =>
          typed("review").trim() === ""
            ? missing("screen.plan.review-needed")
            : { plan: String(plan.plan), seen: String(plan.seen), decided: worded(typed("review"), null) },
        ...before.after,
        then: () => remember({ since: null }),
      }),
      press({
        ...{
          key: "review-none",
          label: "screen.plan.form-close",
          means: "screen.plan.form-close-means",
          tone: "quiet",
        },
        does: () => remember({ since: null }),
      }),
    ),
  );
}
export const reviewsShown = (view: PlanView, known: Known, mayAct: boolean): View =>
  section(
    "screen.plan.reviews",
    layout("stack", rhythmShown(view, known, mayAct), mayAct ? looking(view, known) : null),
    { means: "screen.plan.reviews-means" },
  );

// ---- what members wrote ----

const KINDS = [
  ["comment", "screen.plan.notes-comments"],
  ["report", "screen.plan.notes-reports"],
  ["review", "screen.plan.notes-reviews"],
] as const satisfies readonly (readonly [Note["is"], Phrase])[];
const NONE = {
  comment: "screen.plan.comments-none",
  report: "screen.plan.reports-none",
  review: "screen.plan.reviews-none",
} as const satisfies Readonly<Record<Note["is"], Phrase>>;

const onSaid = (view: PlanView, known: Known, on: string): View =>
  on.startsWith("OPTION")
    ? optionNamed(known, on)
    : on.startsWith("SCEN")
      ? scenarioNamed(known, on)
      : matterById(view, known, on);

/** Writing a comment, on the plan or on one thing of it. */
// canon:vgdj5n — Notes and comments inside a plan are never published
function commenting(view: PlanView, known: Known): View {
  const { plan } = known;
  const before = courtBefore(view.readings.court, OPS.commentOnPlan.name);
  const things: readonly { readonly on: Taken<"commentOnPlan">["on"]; readonly words: View }[] = [
    { on: null, words: said("screen.plan.comment-whole") },
    ...plan.about.map((one) => ({ on: { matter: String(one.matter) }, words: matterPlain(view, known, one) })),
    ...plan.options.map(({ option, summary }) => ({ on: { option: String(option) }, words: wordsOf(summary) })),
    ...plan.scenarios.map(({ scenario, name }) => ({ on: { scenario: String(scenario) }, words: wordsOf(name) })),
  ];
  return form(
    field({ name: "comment", label: "screen.plan.comment", takes: "lines", most: 2_000, ownWords: true }),
    field({
      ...{ name: "comment-on", label: "screen.plan.comment-on", choices: "menu" },
      takes: { one: things.map(({ on, words }) => ({ value: JSON.stringify(on), words })) },
    }),
    before.note,
    act(OPS.commentOnPlan, {
      args: ({ typed, chosen }) => {
        const on = things.find((one) => JSON.stringify(one.on) === chosen("comment-on"));
        if (typed("comment").trim() === "") return missing("screen.plan.comment-needed");
        return on === undefined
          ? missing("screen.plan.comment-on-needed")
          : { plan: String(plan.plan), on: on.on, says: worded(typed("comment"), null) };
      },
      ...before.after,
    }),
  );
}
/** Keeping a status report, which nobody has to write. */
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
function reporting(view: PlanView, { plan }: Known): View {
  const before = courtBefore(view.readings.court, OPS.saveReport.name);
  return form(
    small(said("screen.plan.report-says")),
    field({ name: "report", label: "screen.plan.report", takes: "lines", most: 8_000, ownWords: true }),
    before.note,
    act(OPS.saveReport, {
      args: ({ typed }) =>
        typed("report").trim() === ""
          ? missing("screen.plan.report-needed")
          : { plan: String(plan.plan), says: worded(typed("report"), null) },
      ...before.after,
    }),
  );
}

export function notesShown(view: PlanView, known: Known, mayAct: boolean): View {
  const { memory, readings, remember } = view;
  const { is, on: turned } = memory.notes;
  return section(
    "screen.plan.notes",
    layout(
      "stack",
      small(said("screen.plan.notes-says")),
      oneOf({
        ...{ name: "notes", label: "screen.plan.line-shows", means: "screen.plan.line-means", all: KINDS, stands: is },
        choose: (value) => remember({ notes: { is: value, on: [] } }),
      }),
      state(asked(readings.notes), ({ items, next, withheld }) =>
        layout(
          "stack",
          items.length === 0
            ? withheld
              ? null
              : small(said(turned.length > 0 ? "screen.plan.notes-no-more" : NONE[is]))
            : layout(
                "sheet",
                ...items.map((one) =>
                  row({
                    key: String(one.says.act),
                    words: wordsOf(one.says),
                    end: tag(codeWord("plans", one.is), { as: "plain" }),
                    beneath: line(
                      byWhom(String(one.by), one.at),
                      one.on === null
                        ? null
                        : together(said("screen.plan.comment-about"), space, onSaid(view, known, String(one.on))),
                    ),
                  }),
                ),
              ),
          someWithheld(withheld),
          turning("notes", turned, next, (on) => remember({ notes: { is, on } })),
        ),
      ),
      !mayAct || is === "review" ? null : is === "comment" ? commenting(view, known) : reporting(view, known),
    ),
  );
}

// Project: what its members told it: status reports, drafted from the record and kept as a member's own account, and what
// members recall, by the interview, a note they share or a claim that somebody can look for. None of it is evidence.

import { codeWord } from "@civicsmith/edge-words";
import type { InterviewQuestion } from "@civicsmith/slice-project-journal";
import {
  act,
  called,
  field,
  fold,
  form,
  layout,
  link,
  moment,
  press,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { nowNaming, whomIn } from "./naming.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  asked,
  byAndWhen,
  choicesOf,
  courtBefore,
  joined,
  line,
  noneOf,
  orNull,
  sentences,
  space,
  turning,
  wordsOf,
} from "./parts.ts";
import { from, isIn, type ProjectView, projectOf, questionKnown } from "./project-seen.ts";
import { keyOf, recordNamed } from "./project-work.ts";

// ---- status reports ----

type Report = Answer<"reports">["items"][number];
const WHOLE = "whole";

/** What a report can rest on: what the record itself holds, and none of the project's own dates and steps. */
const canRest = (id: string): boolean => /^(INFO|INQ|OBS|ENT)-/.test(id);

/** The draft worked out from the record since the last report, and the member's own account beside it. */
// canon:cqyjbf — The system computes progress and the gaps, and drafts status reports and the case's account
// canon:8c4vng — A status report is never published, carries no figures about individual members, and is never required on a schedule
function drafting(view: ProjectView, { question, corrects }: NonNullable<ProjectView["memory"]["drafting"]>): View {
  const { readings, remember } = view;
  const project = projectOf(view.address);
  const drawn = readings.drawn.is === "read" ? readings.drawn.value.items : [];
  const draft = asked(readings.draft);
  const before = courtBefore(readings.court, OPS.keepReport.name);
  const named = (id: string): View => recordNamed(view, draft.is === "read" ? draft.value.each : [], id);
  const about = [
    ...new Set(draft.is === "read" ? draft.value.given.lines.items.map((one) => String(one.about)) : []),
  ].filter(canRest);
  return form(
    corrects !== null
      ? layout("note", said("screen.project.report-corrects"))
      : field({
          name: "report-of",
          label: "screen.projects.name",
          takes: {
            one: [
              { value: WHOLE, words: said("screen.project.report-whole") },
              ...drawn
                .filter((one) => one.state !== "left")
                .map((one) => ({ value: String(one.question), words: questionKnown(view, one.question) })),
            ],
          },
          choices: "menu",
          atOnce: {
            stands: question ?? WHOLE,
            choose: (value) => remember({ drafting: { question: value === WHOLE ? null : value, corrects } }),
          },
        }),
    corrects !== null
      ? null
      : choicesOf([readings.drawn, readings.drawn.is === "read" && readings.drawn.value.next !== null]).beside,
    state(draft, ({ given: { since, progress, lines } }) =>
      together(
        layout(
          "small",
          line(
            since === null
              ? said("screen.project.report-from-start")
              : sentences(said("screen.project.report-since"), moment(since)),
            said(codeWord("projects", progress)),
          ),
        ),
        lines.items.length === 0
          ? layout("note", said("screen.project.report-nothing"))
          : layout(
              "sheet",
              ...lines.items.map((one, at) =>
                row({
                  key: `${one.says}-${at}`,
                  words: said(codeWord("projects.report-line.says", one.says)),
                  beneath: line(
                    named(String(one.about)),
                    one.at === null ? null : byAndWhen({ by: one.by, at: one.at }),
                  ),
                }),
              ),
            ),
        lines.next === null ? null : layout("small", said("screen.project.since-more")),
        lines.withheld ? layout("small", said("screen.projects.some-withheld")) : null,
      ),
    ),
    field({
      name: "report",
      label: "screen.project.report-words",
      help: "screen.project.report-words-help",
      takes: "lines",
      most: 100_000,
      ownWords: true,
    }),
    about.length === 0
      ? null
      : field({
          name: "report-rests",
          label: "screen.project.report-rests",
          takes: { any: about.map((id) => ({ value: id, words: named(id) })) },
          choices: "plain",
        }),
    before.note,
    layout(
      "acts",
      act(OPS.keepReport, {
        tone: "primary",
        reason: "none",
        args: ({ typed, ticked }) => {
          const words = typed("report").trim();
          return words === ""
            ? { missing: "screen.project.report-needed" }
            : {
                ...{ project, question, corrects, text: { words, drafted: null } },
                rests: about.filter((id) => ticked("report-rests").includes(id)),
              };
        },
        ...before.after,
        then: () => remember({ drafting: null }),
      }),
      press({
        label: "screen.project.report-not",
        means: "screen.project.report-not-means",
        tone: "quiet",
        does: () => remember({ drafting: null }),
      }),
    ),
  );
}

const reportRow = (
  view: ProjectView,
  each: Parameters<typeof recordNamed>[1],
  { report, question, text, rests, withheld, correctedBy, ...one }: Report,
): View =>
  row({
    key: report,
    mark: withIcon("document"),
    words: question === null ? strong(said("screen.project.report-whole")) : questionKnown(view, question),
    beneath: line(
      byAndWhen(one),
      one.corrects === null ? null : said("screen.project.report-corrects"),
      correctedBy.length === 0 ? null : tag("screen.project.report-corrected"),
    ),
    says: together(
      wordsOf(text),
      rests.length === 0
        ? null
        : layout(
            "small",
            sentences(
              said("screen.project.report-rested"),
              joined(
                rests.map(({ record, gone }) =>
                  gone ? said("screen.project.selected-gone") : recordNamed(view, each, String(record)),
                ),
              ),
            ),
          ),
      withheld ? layout("small", said("screen.project.rests-on-unseen")) : null,
      isIn(view) && one.by === view.me?.member
        ? press({
            key: `correct-${report}`,
            label: "screen.project.report-correct",
            means: "screen.project.report-correct-means",
            tone: "quiet",
            does: () => view.remember({ drafting: { question, corrects: report } }),
          })
        : null,
    ),
  });

// canon:e2q1k0 — Status report
const reports = (view: ProjectView): View => {
  const { memory, readings, remember } = view;
  return subsection(
    "screen.project.reports",
    state(readings.reports, ({ given: { items, next, withheld }, each }) =>
      together(
        items.length === 0
          ? noneOf("screen.project.reports-none", withheld)
          : layout("sheet", ...items.map((one) => reportRow(view, each, one))),
        withheld ? layout("small", said("screen.projects.some-withheld")) : null,
        turning("reports", memory.reportsOn, next, (reportsOn) => remember({ reportsOn })),
      ),
    ),
    !isIn(view)
      ? null
      : memory.drafting === null
        ? layout(
            "acts",
            press({
              label: "screen.project.report-draft",
              means: "screen.project.report-draft-means",
              does: () => remember({ drafting: { question: null, corrects: null } }),
            }),
          )
        : drafting(view, memory.drafting),
  );
};

// ---- what members recall ----

type Account = Answer<"accounts">["items"][number];
type Claim = Extract<Account, { readonly claim: unknown }>;

const ASKED: readonly InterviewQuestion[] = [
  "what_happened",
  "which_body_and_where",
  "since_when",
  "what_was_promised",
  "what_you_have",
  "what_you_want",
];

/** A field of words that may name somebody: who is named is asked as the member stops typing. */
const naming = ({ memory, remember }: ProjectView, of: string, name: string) => ({
  name,
  ownWords: true as const,
  paused: (words: string) => remember({ naming: nowNaming(memory.naming, of, name, words) }),
});

/** The way to where a member records what they saw or heard themself, which is evidence as what they recall isn't. */
// canon:9xnnhg — What a member saw or heard firsthand may be recorded as testimony
const sawIt = (project: string): View => link(from("add", project), said("screen.project.record-what-you-saw"));

/** The interview by hand, on one page: the questions the assistant would ask, and no others. */
// canon:1kymdt — The intake interview asks the same questions with or without the assistant
function interviewing(view: ProjectView): View {
  const { readings, remember } = view;
  const project = projectOf(view.address);
  const [before, whom] = [courtBefore(readings.court, OPS.keepInterview.name), whomIn(view, "interview")];
  return fold(
    "interview",
    "screen.project.interview",
    form(
      layout("note", said("screen.project.interview-says")),
      ...ASKED.map((one) =>
        field({
          ...naming(view, "interview", `interview-${one}`),
          label: codeWord("project-journal", one),
          takes: "lines",
          most: 20_000,
        }),
      ),
      whom.shown,
      before.note,
      act(OPS.keepInterview, {
        tone: "primary",
        reason: "none",
        args: (given) => {
          const answers = ASKED.flatMap((to) => {
            const words = given.typed(`interview-${to}`).trim();
            return words === "" ? [] : [{ to, answer: { words, drafted: null } }];
          });
          return answers.length === 0
            ? { missing: "screen.project.interview-needed" }
            : {
                ...{ project, answers, step: null, corrects: null },
                acknowledged: whom.meant(given),
              };
        },
        ...before.after,
        ...whom.onRefused,
        then: () => remember({ naming: null }),
      }),
    ),
  );
}

/** The first words of a note, by which its writer knows it in a list. */
const FIRST = 80;
const opening = (text: string): string => (text.length > FIRST ? `${text.slice(0, FIRST)}…` : text);

/** Sharing one of the reader's own notes, whole and as it is now. */
// canon:2nbsas — A private note shared with a project is narrative: never evidence, never published, and withdrawable
function sharing(view: ProjectView): View {
  const { memory, readings, remember } = view;
  const project = projectOf(view.address);
  const [before, whom] = [courtBefore(readings.court, OPS.shareNote.name), whomIn(view, "note")];
  if (memory.sharing === null)
    return layout(
      "acts",
      press({
        label: "screen.project.share",
        means: "screen.project.share-means",
        does: () => remember({ sharing: "" }),
      }),
    );
  return state(asked(readings.notes), ({ items }) => {
    const note = items.find((one) => one.note === memory.sharing) ?? null;
    if (items.length === 0) return layout("note", said("screen.project.share-none"));
    return form(
      field({
        name: "share",
        label: "screen.project.share-which",
        takes: { one: items.map((one) => ({ value: one.note, words: called(opening(one.text)) })) },
        choices: "menu",
        atOnce: {
          stands: memory.sharing ?? "",
          choose: (sharing) => {
            const text = items.find((one) => one.note === sharing)?.text ?? "";
            remember({ sharing, naming: nowNaming(null, "note", "text", text) });
          },
        },
      }),
      note === null ? null : layout("box", written(note.text)),
      whom.shown,
      before.note,
      act(OPS.shareNote, {
        reason: "none",
        args: (given) =>
          note === null
            ? { missing: "screen.project.share-needed" }
            : { project, note: note.note, acknowledged: whom.meant(given) },
        ...before.after,
        ...whom.onRefused,
        then: () => remember({ sharing: null, naming: null }),
      }),
    );
  });
}

const NONE = "none";

/** Keeping a claim as something to find, in the member's words, or quoted from what somebody recalled here. */
// canon:4395sy — A claim in the narrative becomes something to find, shown until then as the member recalls it
function claiming(view: ProjectView, all: readonly Account[]): View {
  const project = projectOf(view.address);
  const [before, whom] = [courtBefore(view.readings.court, OPS.recordClaim.name), whomIn(view, "claim")];
  const told = all.flatMap((one) =>
    "claim" in one || one.withdrawn !== null
      ? []
      : [
          "interview" in one
            ? { id: String(one.interview), by: one.by, kind: "interview" as const }
            : { id: String(one.note), by: one.by, kind: "shared_note" as const },
        ],
  );
  return fold(
    "claim",
    "screen.project.claim",
    form(
      field({
        ...naming(view, "claim", "claim"),
        label: "screen.project.claim-words",
        help: "screen.project.claim-words-help",
        takes: "lines",
        most: 20_000,
      }),
      told.length === 0
        ? null
        : field({
            name: "claim-from",
            label: "screen.project.claim-from",
            help: "screen.project.claim-from-help",
            takes: {
              one: [
                { value: NONE, words: said("screen.project.claim-from-none") },
                ...told.map(({ id, by, kind }) => ({
                  value: id,
                  words: line(
                    said(codeWord("projects", kind)),
                    said({ key: "screen.project.by", values: { member: by } }),
                  ),
                })),
              ],
            },
            choices: "menu",
          }),
      whom.shown,
      before.note,
      act(OPS.recordClaim, {
        reason: "none",
        args: (given) => {
          const [words, from] = [orNull(given.typed("claim")), given.chosen("claim-from")];
          return words === null
            ? { missing: "screen.project.claim-needed" }
            : {
                ...{ project, text: { words, drafted: null }, body: null },
                from: from === NONE ? null : from,
                acknowledged: whom.meant(given),
              };
        },
        ...before.after,
        ...whom.onRefused,
        then: () => view.remember({ naming: null }),
      }),
    ),
  );
}

/** Tying to a claim a step taken to find it, or what was found: something the project selected; or that it is not found
 *  after all. */
function tying(view: ProjectView, { claim, stands }: Claim): View {
  const project = projectOf(view.address);
  const { steps, selection } = view.readings;
  const work = steps.is === "read" ? steps.value.items : [];
  const chosen = selection.is === "read" ? selection.value.given.items : [];
  const [each, name] = [selection.is === "read" ? selection.value.each : [], `tie-${claim}`];
  const read = choicesOf(
    [steps, steps.is === "read" && steps.value.next !== null],
    [selection, view.memory.selectedOn.length > 0 || (selection.is === "read" && selection.value.given.next !== null)],
  );
  // By what it is and not by its place, since the list may change under a choice already made.
  const valueOf = (one: (typeof chosen)[number]["selected"]): string => `found ${keyOf(one)}`;
  const choices = [
    ...work.map(({ step }) => ({ value: `step ${step}`, words: recordNamed(view, each, String(step)) })),
    ...chosen.flatMap(({ selected, gone }) => {
      const isPiece = "piece" in selected;
      const named = recordNamed(view, each, String(isPiece ? selected.piece.document : selected.record));
      return gone
        ? []
        : [
            {
              value: valueOf(selected),
              words: sentences(
                said("screen.project.claim-found"),
                named,
                isPiece ? said("screen.project.a-passage") : null,
              ),
            },
          ];
    }),
    ...(stands.is === "found" ? [{ value: NONE, words: said("screen.project.claim-not-found") }] : []),
  ];
  return fold(
    name,
    "screen.project.claim-tie",
    choices.length === 0
      ? (read.instead ?? layout("note", said("screen.project.claim-tie-nothing")))
      : form(
          field({
            name,
            label: "screen.project.claim-tie-what",
            help: "screen.project.claim-tie-help",
            takes: { one: choices },
            choices: "menu",
          }),
          read.beside,
          act(OPS.tieToClaim, {
            key: claim,
            reason: "none",
            args: (given) => {
              const value = given.chosen(name);
              if (value === NONE) return { project, claim, tie: { found: null } };
              const step = work.find((one) => value === `step ${one.step}`)?.step;
              if (step !== undefined) return { project, claim, tie: { step } };
              const found = chosen.find(({ selected, gone }) => !gone && value === valueOf(selected))?.selected;
              return found === undefined
                ? { missing: "screen.project.claim-tie-needed" }
                : { project, claim, tie: { found } };
            },
          }),
        ),
  );
}

/** How a claim stands: as the member recalls it, with whether anyone looked, or with what was found. */
function claimStands(view: ProjectView, { stands, steps, withheld }: Claim): View {
  const { selection } = view.readings;
  const each = selection.is === "read" ? selection.value.each : [];
  return together(
    layout(
      "small",
      line(
        tag(codeWord("project-journal", stands.is), { as: stands.is === "found" ? "good" : "plain" }),
        stands.is === "as_recalled"
          ? said(codeWord("project-journal", stands.looked))
          : stands.found === null
            ? null
            : recordNamed(
                view,
                each,
                String("piece" in stands.found ? stands.found.piece.document : stands.found.record),
              ),
        stands.is === "found" ? byAndWhen(stands) : null,
      ),
    ),
    ...steps.map(({ step, state: how }) =>
      layout("small", line(recordNamed(view, each, String(step)), said(codeWord("steps", how)))),
    ),
    withheld ? layout("small", said("screen.projects.some-withheld")) : null,
  );
}

function accountRow(view: ProjectView, one: Account): View {
  const project = projectOf(view.address);
  const [id, kind] =
    "claim" in one
      ? ([String(one.claim), "claim"] as const)
      : "interview" in one
        ? ([String(one.interview), "interview"] as const)
        : ([String(one.note), "shared_note"] as const);
  const isLive = one.withdrawn === null;
  return row({
    key: id,
    mark: withIcon(kind === "claim" ? "hint" : "document"),
    words: strong(said(codeWord("projects", kind))),
    beneath: line(
      byAndWhen(one),
      "is" in one ? said(codeWord("project-journal", one.is)) : null,
      one.withdrawn === null
        ? null
        : line(
            said({ key: "screen.project.taken-back", values: { member: one.withdrawn.by } }),
            moment(one.withdrawn.at),
          ),
    ),
    says: together(
      !isLive
        ? null
        : "answers" in one
          ? together(
              ...one.answers.map(({ to, answer }) =>
                layout("small", sentences(strong(said(codeWord("project-journal", to))), wordsOf(answer))),
              ),
            )
          : wordsOf(one.text),
      "answers" in one && isLive && isIn(view) && one.by === view.me?.member
        ? layout("small", said("screen.project.saw-yourself"), space, sawIt(project))
        : null,
      "claim" in one && isLive ? claimStands(view, one) : null,
      "claim" in one && isLive && isIn(view) ? tying(view, one) : null,
      isLive && isIn(view) && one.by === view.me?.member
        ? act(OPS.withdrawAccount, { key: id, tone: "quiet", reason: "none", args: () => ({ project, account: id }) })
        : null,
    ),
  });
}

// canon:t21bmk — What a member recalls of what others said or did is narrative, kept in the member's words and never evidence
// canon:11mkkm — The record says a private note was shared and withdrawn, and a note naming a person in no public role brings a warning
const recalled = (view: ProjectView): View => {
  const { memory, readings, remember } = view;
  return subsection(
    "screen.project.recalled",
    layout("small", said("screen.project.recalled-is")),
    state(readings.accounts, ({ items, next, withheld }) =>
      together(
        items.length === 0
          ? noneOf("screen.project.recalled-none", withheld)
          : layout("sheet", ...items.map((one) => accountRow(view, one))),
        withheld ? layout("small", said("screen.projects.some-withheld")) : null,
        turning("accounts", memory.accountsOn, next, (accountsOn) => remember({ accountsOn })),
        isIn(view) ? together(interviewing(view), claiming(view, items), sharing(view)) : null,
      ),
    ),
  );
};

export const told = (view: ProjectView): View =>
  section("screen.project.told", together(reports(view), recalled(view)), { means: "screen.project.told-means" });

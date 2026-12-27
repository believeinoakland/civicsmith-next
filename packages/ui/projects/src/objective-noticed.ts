// Objective: what the system noticed and proposes to this project, for its members to take into the objective, to make a
// question, to leave for later or to set aside.

import { codeWord } from "@civicsmith/edge-words";
import type { NoticedFinding } from "@civicsmith/slice-understanding";
import {
  act,
  called,
  field,
  fold,
  form,
  gap,
  grade,
  hint,
  layout,
  list,
  type Phrase,
  press,
  row,
  said,
  section,
  state,
  strong,
  tag,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { nowNaming, whomIn } from "./naming.ts";
import { labelsIn, type ObjectiveView } from "./objective-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  asked,
  byAndWhen,
  courtBefore,
  courtBeforeAny,
  joined,
  line,
  orNull,
  space,
  subjectAmong,
  turning,
  wentFrom,
  worded,
} from "./parts.ts";
import { kept } from "./project-ground.ts";
import { isIn, projectOf } from "./project-seen.ts";
import { recordNamed } from "./project-work.ts";

type Labels = Answer<"labelsOf">;

type Checked = Pick<NoticedFinding, "source" | "check">;
/** What kind of check found it. */
const from = ({ source }: Checked): View =>
  typeof source === "string" ? said(codeWord("understanding", source)) : said("screen.objective.other-check");
/** What it is called: by its check, but for something overdue, whose check is the obligation itself, by its id. */
const titled = (one: Checked): View => (one.source === "overdue_obligation" ? from(one) : called(one.check));

/** How it was worked out, and how often the like is a false alarm. */
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
const how = ({ source, derivation, denominator, falseAlarms }: NoticedFinding): View =>
  line(
    // The day of something overdue is told by a code of its owner's, and the check's name has said the rest.
    source === "overdue_obligation" || source === "interest_check" ? null : called(derivation),
    denominator === null ? null : together(said("screen.objective.out-of"), space, called(denominator)),
    falseAlarms === null ? null : together(said("screen.objective.false-alarms"), space, called(falseAlarms)),
  );

/** Its grade, on the scale its check gave; nothing of one that carries none. */
// canon:a3vyxk — A finding nobody asked for is first-class, and arrives as a proposal with its grade and basis
const gradeOf = ({ grade: given }: NoticedFinding): View | null =>
  given === null
    ? null
    : given.letter === null
      ? gap("unrated")
      : grade({ scale: given.scale, letter: given.letter } as Parameters<typeof grade>[0]);

/** What goes by a name here; anything else it rests on is an entry with none. */
const isNamed = (id: string): boolean => /^(INFO|INQ|OBS|ENT|STEP)-/.test(id);
/** How many of the things it was worked out from are named. */
const BASIS_MOST = 20;
/** What it was worked out from, once the member asks: each by what it is, with the way to those that open. */
function basis(view: ObjectiveView, finding: NoticedFinding): View | null {
  const { memory, readings, remember } = view;
  const ids = [...new Set(finding.instances.flatMap(({ rests }) => rests.map(String)))];
  if (ids.length === 0) return null;
  const key = String(finding.finding);
  const isOpen = memory.resting?.finding === key;
  return together(
    press({
      key: `basis-${key}`,
      label: isOpen ? "screen.objective.basis-hide" : "screen.objective.basis-show",
      means: "screen.objective.basis-means",
      tone: "quiet",
      does: () => remember({ resting: isOpen ? null : { finding: key, ids: ids.slice(0, BASIS_MOST) } }),
    }),
    !isOpen
      ? null
      : state(asked(readings.resting), ({ each }) =>
          together(
            list(
              ids
                .slice(0, BASIS_MOST)
                .map((id) => (isNamed(id) ? recordNamed(view, each, id) : said("screen.objective.other-entry"))),
            ),
            ids.length > BASIS_MOST || finding.more ? layout("small", said("screen.objective.more-than-shown")) : null,
          ),
        ),
  );
}
/** What it is about, as many as are named here. */
const NAMED = 5;
const about = (finding: NoticedFinding, names: Labels): View | null => {
  const ids = [...new Set(finding.instances.flatMap(({ subject }) => (subject === null ? [] : [String(subject)])))];
  return ids.length === 0
    ? null
    : joined([
        ...ids.slice(0, NAMED).map((id) => subjectAmong(names, id)),
        ids.length > NAMED || finding.more ? said("screen.objective.and-more") : null,
      ]);
};

/** Making a question of it, in the member's own words. */
// canon:19phqh — Discovery loop
function asking(view: ObjectiveView, finding: NoticedFinding): View {
  const { memory, readings, remember } = view;
  const [key, of] = [String(finding.finding), `ask-${finding.finding}`];
  const [before, whom] = [courtBefore(readings.court, OPS.askOfNoticed.name), whomIn(view, of)];
  const subjects = [
    ...new Set(finding.instances.flatMap(({ subject }) => (subject === null ? [] : [String(subject)]))),
  ].filter((id) => id.startsWith("ENT-"));
  return fold(
    of,
    "screen.objective.make-question",
    form(
      field({
        name: of,
        label: "screen.project.ask-words",
        help: ["screen.project.ask-help", "screen.project.ask-who-sees"],
        takes: "line",
        ownWords: true,
        paused: (words) => remember({ naming: nowNaming(memory.naming, of, "words", words, subjects) }),
      }),
      whom.shown,
      before.note,
      layout(
        "acts",
        act(OPS.askOfNoticed, {
          key,
          reason: "none",
          args: (given) => {
            const words = orNull(given.typed(of));
            return words === null
              ? { missing: "screen.project.ask-needed" }
              : {
                  finding: key,
                  words: worded(words),
                  about: subjects.map((entity) => ({ entity })),
                  project: projectOf(view.address),
                  acknowledged: whom.meant(given),
                };
          },
          ...before.after,
          ...whom.onRefused,
          then: () => remember({ naming: null }),
        }),
      ),
    ),
  );
}

/** What a project's member may decide on it: nothing becomes evidence by any of it. */
// canon:xby15b — Only a member adopts, defers or sets aside a proposed finding; a machine may open a question from it
// canon:bwp4zd — Setting a finding aside is recorded with its reason
function deciding(view: ObjectiveView, finding: NoticedFinding): View {
  const key = String(finding.finding);
  const now = finding.decision?.foundSince === false ? finding.decision.did : null;
  const decide = (did: "adopted" | "deferred" | "set_aside", label: Phrase): View | null =>
    now === did
      ? null
      : act(OPS.decideNoticed, {
          key: `${did}-${key}`,
          label,
          ...(did !== "adopted" && { tone: "quiet" as const }),
          reason: did === "adopted" ? "none" : "asked",
          args: ({ reason }) => ({
            finding: key,
            project: projectOf(view.address),
            decide: did,
            reason: did === "adopted" ? null : worded(reason),
          }),
          ...courtBefore(view.readings.court, OPS.decideNoticed.name).after,
        });
  return layout(
    "acts",
    decide("adopted", "screen.objective.adopt"),
    decide("deferred", "screen.objective.defer"),
    decide("set_aside", "screen.objective.dismiss"),
  );
}

const findingRow = (view: ObjectiveView, finding: NoticedFinding, names: Labels): View =>
  row({
    key: finding.finding,
    words: together(strong(titled(finding)), space, hint(how(finding)), space, gradeOf(finding)),
    beneath: line(finding.source === "overdue_obligation" ? null : from(finding), about(finding, names)),
    says: together(
      finding.decision === null
        ? null
        : layout(
            "small",
            line(
              tag(codeWord("understanding", finding.decision.did)),
              byAndWhen(finding.decision),
              finding.decision.foundSince ? said("screen.objective.found-since") : null,
            ),
            finding.decision.why === null ? null : [space, kept(finding.decision.why)],
          ),
      wentFrom(
        view,
        finding.instances.flatMap(({ removed }) => removed),
      ),
      basis(view, finding),
      deciding(view, finding),
      asking(view, finding),
    ),
  });

// canon:srb8az — A finding that cuts against a goal takes the same path, with the same prominence, as one that supports it
export function proposals(view: ObjectiveView): View | null {
  if (!isIn(view)) return null;
  const { memory, readings, remember } = view;
  const { gaps } = readings;
  const adopted = gaps.is === "read" ? gaps.value.given.adopted : null;
  const isTold = readings.noticed.is === "read" && readings.noticed.value.given.items.length > 0;
  return section(
    "screen.objective.proposals",
    together(
      state(readings.noticed, ({ given: { items, next, unread } }) =>
        together(
          items.length === 0 ? null : courtBeforeAny(readings.court, OPS.decideNoticed.name),
          unread.length > 0 ? layout("note", said("screen.objective.proposals-unread")) : null,
          items.length > 0
            ? layout("sheet", ...items.map((one) => findingRow(view, one, labelsIn(readings.noticed))))
            : unread.length > 0
              ? null
              : layout("note", said("screen.objective.proposals-none")),
          turning("noticed", memory.noticedOn, next, (noticedOn) => remember({ noticedOn })),
        ),
      ),
      adopted === null || adopted.findings.length === 0
        ? null
        : layout(
            "stack",
            strong(said("screen.objective.adopted")),
            layout(
              "sheet",
              ...adopted.findings.map((one) =>
                row({ key: one.finding, words: titled(one), beneath: byAndWhen(one.decision) }),
              ),
            ),
            adopted.more ? layout("small", said("screen.project.newest-alone")) : null,
          ),
      memory.decidedOn === null
        ? layout(
            "acts",
            press({
              label: "screen.objective.decided-show",
              means: "screen.objective.decided-means",
              tone: "quiet",
              does: () => remember({ decidedOn: [] }),
            }),
          )
        : state(asked(readings.decided), ({ given: { items, next } }) =>
            together(
              // Told once: above what waits, or here where nothing does.
              isTold || items.length === 0 ? null : courtBeforeAny(readings.court, OPS.decideNoticed.name),
              items.length === 0
                ? layout("small", said("screen.objective.decided-none"))
                : layout("sheet", ...items.map((one) => findingRow(view, one, labelsIn(asked(readings.decided))))),
              turning("decided", memory.decidedOn ?? [], next, (decidedOn) => remember({ decidedOn })),
            ),
          ),
    ),
    { means: "screen.objective.proposals-means" },
  );
}

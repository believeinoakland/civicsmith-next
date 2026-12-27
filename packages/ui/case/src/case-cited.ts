// What the case cites through its findings: each thing they rest on, the copy it is pinned to and the words quoted, with
// taking one off its finding and putting one back.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  field,
  layout,
  press,
  row,
  said,
  section,
  state,
  strong,
  tag,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { legNamed } from "./case-citing.ts";
import {
  type CaseView,
  chosenOf,
  type Draft,
  evidenceOf,
  FINDINGS,
  findingHere,
  type Leg,
  mayWrite,
  type Question,
  targetOf,
} from "./case-seen.ts";
import { OPS } from "./ops.ts";
import { asked, byAndWhen, courtOver, formDone, formOf, isUnread, line, missing, small, told } from "./parts.ts";

/** The most characters shown of the words a leg quotes. */
const QUOTED = 240;
const quoted = (words: string): View => {
  const plain = words.replace(/\s+/g, " ").trim();
  return written(`“${plain.length > QUOTED ? `${plain.slice(0, QUOTED)}…` : plain}”`);
};

/** A leg as the evidence of the copy states it, where that can be told for certain: the one leg of its finding that rests
 *  on the same thing in the same role. */
function statedLeg(view: CaseView, { question }: Question, leg: Leg) {
  const same = JSON.stringify(leg.target);
  const all = evidenceOf(view)?.chain?.find(({ inquiry }) => inquiry === question)?.legs ?? [];
  const alike = all.filter(({ target, role }) => role === leg.role && JSON.stringify(target) === same);
  return alike.length === 1 ? (alike[0] ?? null) : null;
}

/** Which copy of a document a leg is pinned to: a passage of one; a copy with no passage of it; or that this can't be
 *  told, which is never filled in by a guess. */
// canon:wjr8wm — Every reference is pinned to the capture it was made against
function pinned(view: CaseView, question: Question, leg: Leg): readonly (View | null)[] {
  if (targetOf(leg).kind !== "content") return [];
  const stated = statedLeg(view, question, leg);
  if (stated === null || !("version" in stated)) return [small(said("screen.case.pin-not-drawn"))];
  if (stated.version === "undetermined") return [undetermined(said("screen.case.version-undetermined"))];
  return stated.passages.length === 0
    ? [tag("screen.case.pinned-copy", { means: "screen.case.pinned-copy-means" })]
    : [
        tag("screen.case.pinned", { means: "screen.case.pinned-means" }),
        ...stated.passages.map((one) => quoted(one.quoted)),
      ];
}

function legRow(view: CaseView, draft: Draft, question: Question, leg: Leg): View {
  const [pin, ...quotes] = pinned(view, question, leg);
  // A published question keeps what it rests on, and one that was divided is worked on no more.
  const isFixed = question.publishedIn.length > 0 || question.state === "divided";
  return row({
    key: leg.leg,
    mark: withIcon("finding"),
    words: strong(legNamed(view, leg)),
    beneath: line(
      said(codeWord("basis", leg.role)),
      leg.by.by === "member" ? byAndWhen(leg.by.member, leg.at) : said("screen.case.cited-by-machine"),
      leg.hunch ? tag("screen.document.a-hunch", { as: "attention" }) : null,
      pin ?? null,
    ),
    says: layout(
      "stack",
      ...quotes,
      leg.wordsWider ? small(said("screen.documents.words-wider")) : null,
      leg.readInPart ? small(said("screen.case.read-in-part")) : null,
      ...leg.conditions.map(({ what }) => small(said(codeWord("question-reading", what)))),
    ),
    end:
      !mayWrite(view, draft) || isFixed
        ? null
        : act(OPS.withdrawLeg, {
            key: leg.leg,
            label: "screen.case.remove-citation",
            icon: "sever",
            args: ({ reason }) => ({ question: question.question, leg: leg.leg, reason }),
            ...told(view, OPS.withdrawLeg),
          }),
  });
}

/** What was taken off a finding lately, each to be cited again in the role the member says. */
// canon:1zq178 — A retired object is not citable by any path
function takenOff(view: CaseView, draft: Draft, question: Question): View | null {
  const { memory, remember } = view;
  const isOpen = memory.removedOf === question.question;
  const opens = layout(
    "acts",
    press({
      key: `removed-${question.question}`,
      label: isOpen ? "screen.case.removed-close" : "screen.case.removed-show",
      means: "screen.case.removed-means",
      tone: "quiet",
      does: () => remember({ removedOf: isOpen ? null : question.question }),
    }),
  );
  if (!isOpen) return opens;
  return layout(
    "stack",
    opens,
    state(asked(view.readings.history), ({ given: { items, next } }) => {
      const live = new Set<string>(question.basis.legs.map(({ leg }) => leg));
      const gone = [
        ...new Map(
          items.flatMap((one) =>
            one.did === "leg_withdrawn" && one.leg !== null && one.target !== null && !live.has(one.leg)
              ? [[one.leg as string, one] as const]
              : [],
          ),
        ).values(),
      ];
      const more = next === null ? null : small(said("screen.case.removed-more"));
      if (gone.length === 0) return [layout("note", said("screen.case.removed-none")), more];
      return [
        mayWrite(view, draft) ? courtOver(view, OPS.restoreLeg) : null,
        layout(
          "sheet",
          ...gone.map((one) => {
            const of = formOf(view, `restore-${one.leg}`);
            return row({
              key: `gone-${one.leg}`,
              mark: withIcon("sever"),
              words: legNamed(view, { target: one.target } as unknown as Leg),
              beneath: line(said("screen.case.removed"), byAndWhen(one.by, one.at)),
              says: layout(
                "stack",
                one.reason === null ? null : written(`“${one.reason}”`),
                !mayWrite(view, draft)
                  ? null
                  : field({
                      name: of,
                      label: "screen.document.cite-role",
                      takes: {
                        one: (["supports", "cuts_against"] as const).map((role) => ({
                          value: role,
                          words: said(codeWord("basis", role)),
                        })),
                      },
                      choices: "plain",
                    }),
                !mayWrite(view, draft)
                  ? null
                  : layout(
                      "acts",
                      act(OPS.restoreLeg, {
                        key: of,
                        label: "screen.case.reinstate",
                        args: ({ chosen, ticked, reason }) => {
                          const role = chosen(of);
                          return role !== "supports" && role !== "cuts_against"
                            ? missing("screen.document.cite-role-needed")
                            : {
                                question: question.question,
                                leg: one.leg ?? "",
                                role,
                                limited: ticked(`${of}-limited`).length > 0,
                                reason,
                              };
                        },
                        refused: ({ code }) => {
                          if (code === "target_limited") remember({ limited: [...memory.limited, one.leg ?? ""] });
                        },
                        ...told(view, OPS.restoreLeg),
                        then: () => remember(formDone(view, `restore-${one.leg}`)),
                      }),
                    ),
                memory.limited.includes(one.leg ?? "")
                  ? field({
                      name: `${of}-limited`,
                      label: "screen.document.limited-cite",
                      takes: { any: [{ value: "yes", words: said("screen.document.limited-cite-yes") }] },
                    })
                  : null,
              ),
            });
          }),
        ),
        more,
      ];
    }),
  );
}

export function cited(view: CaseView, draft: Draft): View | null {
  const chosen = chosenOf(draft);
  if (chosen.length === 0) return null;
  return section(
    "screen.case.cited",
    layout(
      "stack",
      layout("note", said("screen.case.cited-say")),
      mayWrite(view, draft) ? courtOver(view, OPS.withdrawLeg) : null,
      state(asked(view.readings.questions), ({ each }) =>
        each.map((one, at) => {
          const id = chosen[at] ?? "";
          return layout(
            "stack",
            strong(findingHere(view, id)),
            isUnread(one) || one.is === "waiting"
              ? state(one, () => null)
              : one.is !== "read"
                ? null
                : layout(
                    "stack",
                    one.value.given.basis.legs.length === 0
                      ? layout("note", said("screen.case.cited-none"))
                      : layout(
                          "sheet",
                          ...one.value.given.basis.legs.map((leg) => legRow(view, draft, one.value.given, leg)),
                        ),
                    one.value.given.basis.withheld ? small(said("screen.projects.some-withheld")) : null,
                    one.value.given.publishedIn.length > 0 ? small(said("screen.case.cited-published")) : null,
                    takenOff(view, draft, one.value.given),
                  ),
          );
        }),
      ),
      chosen.length > FINDINGS ? small(said({ key: "screen.case.cited-more", values: { count: FINDINGS } })) : null,
    ),
    { means: "screen.case.cited-means" },
  );
}

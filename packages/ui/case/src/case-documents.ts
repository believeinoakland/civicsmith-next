// The documents a case carries: that they are opened to the whole team once it is published, asking again for what
// confirms them, how each travels, and what of one was left out of the case and can be put back.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  layout,
  press,
  row,
  said,
  section,
  thing,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { lookingAt, lookThrough } from "./case-home.ts";
import { knowsNow } from "./case-mending.ts";
import { undrawn } from "./case-record.ts";
import {
  type CaseView,
  type Draft,
  documentHere,
  draftOf,
  evidenceOf,
  isOpenTo,
  mayWrite,
  projectOf,
} from "./case-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, isOwner, joined, line, materialCalled, sentences, small, told, valueIn } from "./parts.ts";
import { ruleCalled, statedHere } from "./rules-stated.ts";
import { holdsSaid } from "./unseen-held.ts";

/** What of a document is left out of the case, or put back. */
type LeavesOut = Answer<"leaveOutOfCase">["what"];
/** Leaving out of the case what would tell the hour an unnamed source's material came in, or putting it back. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const leavingOut = (view: CaseView, document: string, what: LeavesOut, leftOut: boolean): View =>
  act(OPS.leaveOutOfCase, {
    key: `${leftOut}-${what}-${document}`,
    ...(!leftOut && { label: "screen.case.reinstate" as const }),
    reason: "none",
    args: () => ({ project: projectOf(view.address), draft: draftOf(view.address) ?? "", document, what, leftOut }),
    ...told(view, OPS.leaveOutOfCase),
  });

/** Asks again for whatever could confirm how the documents were captured, a few at a time. `key` tells it from another
 *  on this page. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export function readying(view: CaseView, key: string): View {
  const { memory, remember } = view;
  const next = memory.ready?.next ?? null;
  return act(OPS.readyEvidence, {
    key,
    ...(next !== null && { label: "screen.case.ready-on" as const }),
    reason: "none",
    args: () => ({ project: projectOf(view.address), draft: draftOf(view.address) ?? "", after: next }),
    ...told(view, OPS.readyEvidence),
    then: ({ written }) =>
      remember({
        ready: {
          ...written,
          made: [...(next === null ? [] : (memory.ready?.made ?? [])), ...written.made],
          withheld: written.withheld || (next !== null && memory.ready?.withheld === true),
        },
      }),
  });
}

/** What came of asking, document by document. */
function readied(view: CaseView): View | null {
  const { ready } = view.memory;
  if (ready === null) return null;
  return layout(
    "stack",
    ready.made.length === 0
      ? layout("note", said("screen.case.ready-none"))
      : layout(
          "sheet",
          ...ready.made.map(({ document, lacking, waits }) =>
            row({
              key: `ready-${document}`,
              mark: withIcon(lacking.length === 0 ? "accepted" : "clock"),
              words: documentHere(view, document),
              beneath: line(
                lacking.length === 0
                  ? said("screen.case.ready-whole")
                  : together(
                      said("screen.case.ready-lacking"),
                      called(" "),
                      joined(lacking.map((one) => said(codeWord("case-evidence", one)))),
                    ),
                waits ? said("screen.case.ready-waits") : null,
              ),
            }),
          ),
        ),
    ready.withheld ? small(said("screen.case.ready-withheld")) : null,
    ready.next === null ? null : small(said("screen.case.ready-more")),
  );
}

type RuleOf = ReturnType<typeof statedHere>[number]["rule"];
/** Every document by whose fingerprint what is stated of a rule was worked out; none for a rule of which no outcome is
 *  stated. */
function documentsOf(rule: RuleOf): ReadonlySet<string> {
  const found = new Set<string>();
  const gather = (value: unknown): void => {
    if (typeof value !== "object" || value === null) return;
    for (const [name, one] of Object.entries(value))
      if (name === "document" && typeof one === "string") found.add(one);
      else gather(one);
  };
  if (!("none" in rule)) gather([rule.answers, rule.by, rule.heldIn]);
  return found;
}
/** Which of the rules that the case states rest on a document; and, for an owner alone, that nothing else brings it. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
function restedOn(
  stated: ReturnType<typeof statedHere>,
  undone: readonly RuleOf[],
  sha256: string,
  isAlone: boolean,
): View | null {
  const its = stated.filter(({ rule }) => documentsOf(rule).has(sha256));
  return its.length === 0 && undone.length === 0 && !isAlone
    ? null
    : small(
        sentences(
          undone.length === 0
            ? null
            : together(
                said("screen.case.document-undoing"),
                called(" "),
                joined(
                  undone.map((rule) => ruleCalled(rule.citedAs, rule.portion)),
                  "; ",
                ),
                called("."),
              ),
          its.length === 0
            ? undone.length > 0
              ? null
              : said("screen.case.document-of-rules")
            : together(
                said("screen.case.document-of-rule"),
                called(" "),
                joined(
                  its.map(({ rule }) => ruleCalled(rule.citedAs, rule.portion)),
                  "; ",
                ),
                called("."),
              ),
          isAlone ? said("screen.case.document-of-rules-alone") : null,
        ),
      );
}

/** The rules not followed by an act that a document shows undone, as the case states that. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
function undoneBy(view: CaseView, sha256: string): readonly RuleOf[] {
  const { outcomes, determinations } = evidenceOf(view) ?? {};
  return (outcomes ?? []).flatMap((one) => {
    if (one.is !== "undone" || one.shows.passage.document !== sha256) return [];
    const rule = determinations?.[one.breach.determination]?.rules?.[one.breach.norm];
    return rule === undefined ? [] : [rule];
  });
}

type Travels = NonNullable<NonNullable<ReturnType<typeof evidenceOf>>["materials"]>[number]["travels"];
/** What the copy that the case carries of a document holds and no page of it shows, once a member asks for it. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
function holding(view: CaseView, document: string, travels: Travels): View | null {
  if (travels.as !== "cleaned_copy" && travels.as !== "covered_copy") return null;
  const { copy } = travels;
  const { memory, remember, readings } = view;
  if (memory.holding?.document === document && memory.holding.copy === copy) return holdsSaid(asked(readings.holds));
  return layout(
    "acts",
    press({
      key: `holds-${document}`,
      label: "screen.case.holds-open",
      means: "screen.case.holds-open-means",
      tone: "quiet",
      does: () => remember({ holding: { document, copy } }),
    }),
  );
}

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
export function documents(view: CaseView, draft: Draft): View {
  const all = evidenceOf(view)?.materials ?? null;
  const may = mayWrite(view, draft);
  const notices = isOwner(view) ? (valueIn(asked(view.readings.check))?.given.notices ?? []) : [];
  const left = notices.flatMap((one) => (one.notice === "left_out" ? [one] : []));
  const brought = new Set(
    notices.flatMap((one) => (one.notice === "brought_by_rules" ? one.documents.map(String) : [])),
  );
  const stated = statedHere(view, draft);
  return section(
    "screen.case.documents",
    layout(
      "stack",
      layout("note", said("screen.case.documents-opened")),
      all === null
        ? undrawn(view)
        : all.length === 0
          ? layout("note", said("screen.case.documents-none"))
          : layout(
              "sheet",
              ...all.map((one) => {
                const { document, is, travels } = one;
                const name = materialCalled(one);
                const isText = is === "document" || is === "member_document";
                return row({
                  key: `carried-${document}`,
                  mark: withIcon(is === "photo" ? "camera" : is === "observation" ? "testimony" : "document"),
                  words:
                    is === "observation"
                      ? thing({
                          ...{ kind: "observation", id: document, name: said("screen.find.kind-observation") },
                          card: [said("screen.find.kind-observation")],
                        })
                      : thing({
                          kind: "document",
                          id: document,
                          name,
                          card: [name, said("screen.intake.document-card")],
                        }),
                  beneath: line(
                    said(codeWord("case-facts", travels.as)),
                    travels.as === "photo_copy"
                      ? said(travels.covered ? "screen.published.photo-covered" : "screen.published.photo-as-taken")
                      : null,
                    travels.as === "whole" && travels.container != null ? said("screen.published.archive-goes") : null,
                    travels.as === "cleaned_copy" && !travels.nothingToClean
                      ? said("screen.case.cleaned-without")
                      : null,
                    travels.as === "cleaned_copy" ? said("screen.case.cleaned-may-hold") : null,
                  ),
                  says: layout(
                    "stack",
                    restedOn(stated, undoneBy(view, one.sha256), one.sha256, brought.has(document)),
                    knowsNow(view, draft, one),
                    isText ? lookingAt(view, document, "documents") : null,
                    holding(view, document, travels),
                  ),
                  end: isText && may ? lookThrough(view, document, "documents") : null,
                });
              }),
            ),
      may ? layout("acts", readying(view, "documents")) : null,
      readied(view),
      left.length === 0
        ? null
        : layout(
            "sheet",
            ...left.map(({ document, what }) =>
              row({
                key: `left-${what}-${document}`,
                mark: withIcon("sever"),
                words: documentHere(view, document),
                beneath: sentences(said("screen.case.left-out"), said(codeWord("case-evidence", what))),
                says: small(said(codeWord("case-checks.notice", "left_out"))),
                end: isOpenTo(view, draft) ? leavingOut(view, document, what, false) : null,
              }),
            ),
          ),
    ),
    { means: "screen.case.documents-means" },
  );
}

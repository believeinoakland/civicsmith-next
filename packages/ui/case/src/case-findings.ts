// The findings of a draft: what each is to the case, how strong it is beside the project's bar as this case counts it,
// and choosing them.

import { codeWord } from "@civicsmith/edge-words";
import type { FindingRole } from "@civicsmith/slice-case-document";
import {
  act,
  field,
  form,
  gap,
  layout,
  row,
  said,
  section,
  strong,
  tag,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type CaseView, type Draft, draftOf, evidenceOf, findingHere, mayWrite, projectOf } from "./case-seen.ts";
import { saving, writtenBy } from "./case-writing.ts";
import { OPS } from "./ops.ts";
import {
  AXES,
  asked,
  choicesOf,
  formOf,
  isOwner,
  isUnread,
  line,
  missing,
  pairOf,
  questionNamed,
  roleField,
  small,
  told,
  valueIn,
} from "./parts.ts";

type Finding = NonNullable<Draft["parts"]["findings"]["words"]>[number];
/** The findings as they are given back, one the reader may not see by its place's key alone. */
const back = (all: readonly Finding[]) =>
  all.map(({ key, question, role }) => (typeof question === "string" ? { question, role } : { key, role }));

/** How a finding stands beside the bar: for an owner as the case would be signed now, for anybody else by the evidence
 *  drawn into the draft's copy. */
// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
function pairFor(view: CaseView, question: string, role: FindingRole): View | null {
  const { check, copy } = view.readings;
  const checked = isOwner(view) ? valueIn(check)?.given : undefined;
  if (checked !== undefined) {
    const one = checked.findings.find(({ finding }) => finding === question);
    return one === undefined
      ? small(undetermined(said("screen.case.strength-not-drawn")))
      : pairOf({ role, strength: one.strength, bar: checked.bar, below: one.below });
  }
  const read = asked(copy);
  if (read.is === "waiting" || (isOwner(view) && check?.is === "waiting")) return null;
  if (isUnread(read)) return small(undetermined(said("screen.case.strength-unread")));
  const facts = evidenceOf(view);
  const key = facts?.chain?.find(({ inquiry }) => inquiry === question)?.key;
  const one = facts?.findings?.find((each) => each.key === key);
  if (one === undefined || read.is !== "read") return small(undetermined(said("screen.case.strength-not-drawn")));
  const { missing: held } = read.value.copy;
  const below = held.missing.flatMap((each) =>
    each.check === "finding_below_bar" && each.finding === key && each.axis !== null ? [each.axis] : [],
  );
  const isKnown = held.judged === "whole" && facts?.bar !== undefined;
  return pairOf({
    role,
    strength: one.strength,
    bar: facts?.bar ?? null,
    below: isKnown || below.length > 0 ? AXES.filter((axis) => below.includes(axis)) : null,
  });
}

/** Choosing a question of the project's. One the project hasn't concluded may be chosen, and says so. */
function choosing(view: CaseView, draft: Draft, all: readonly Finding[]): View {
  const { stances } = view.readings;
  const read = asked(stances);
  const name = formOf(view, "finding");
  const there = new Set(all.map(({ question }) => (typeof question === "string" ? question : "")));
  const offered = (valueIn(stances)?.items ?? []).filter(({ question }) => !there.has(question));
  const told = choicesOf([read, valueIn(stances)?.next != null || valueIn(stances)?.withheld === true]);
  if (offered.length === 0)
    return (
      told.instead ??
      layout("note", said(there.size > 0 ? "screen.case.findings-all" : "screen.case.findings-no-questions"))
    );
  return form(
    field({
      name,
      label: "screen.case.finding-one",
      help: "screen.case.finding-add-help",
      takes: {
        one: offered.map(({ question, words, state: stands }) => ({
          value: question,
          words: line(
            questionNamed(question, words),
            stands === "concluded" ? null : said("screen.case.not-concluded"),
          ),
        })),
      },
      choices: "plain",
    }),
    told.beside,
    roleField(`${name}-role`),
    layout(
      "acts",
      saving(view, {
        ...{
          part: "findings",
          over: draft.parts.findings.stamp,
          key: name,
          form: "finding",
          label: "screen.case.finding-add",
        },
        words: ({ chosen }) => {
          const [question, role] = [chosen(name), chosen(`${name}-role`)];
          return question === null
            ? missing("screen.case.finding-needed")
            : role === null
              ? missing("screen.case.role-needed")
              : [...back(all), { question, role }];
        },
      }),
    ),
  );
}

/** Whether the evidence stands in the draft's copy, and drawing it again. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
export function drawn(view: CaseView, draft: Draft): View | null {
  const copy = valueIn(asked(view.readings.copy))?.copy;
  if (copy === undefined) return null;
  const { drawn: stands } = copy;
  const isWhole = stands.drawn && stands.moved.length === 0 && copy.absent.length === 0;
  const again = mayWrite(view, draft)
    ? layout(
        "acts",
        act(OPS.drawCopy, {
          ...(isWhole && { tone: "quiet" as const }),
          reason: "none",
          args: () => ({ project: projectOf(view.address), draft: draftOf(view.address) ?? "" }),
          ...told(view, OPS.drawCopy),
        }),
      )
    : null;
  return layout(
    "stack",
    !stands.drawn
      ? layout("note", said(codeWord("review-copies", stands.why)))
      : stands.moved.length > 0
        ? layout("note", said("screen.case.drawn-moved"))
        : null,
    copy.absent.length > 0 ? layout("note", said("screen.case.drawn-absent")) : null,
    again,
  );
}

// canon:enk06k — Only a concluded finding may be a member of a case
// canon:jy8w2s — A case has at least one load-bearing finding
export function findings(view: CaseView, draft: Draft): View {
  const part = draft.parts.findings;
  const all = part.words ?? [];
  const may = mayWrite(view, draft);
  const { stances } = view.readings;
  const changed = (words: readonly unknown[]) => () => (words.length === 0 ? null : words);
  return section(
    "screen.case.findings",
    layout(
      "stack",
      layout("note", said("screen.case.findings-say")),
      all.length === 0 && part.removed === null ? layout("note", said("screen.case.findings-none")) : null,
      all.length > 0 && !all.some(({ role }) => role === "relied_on")
        ? layout("note", said(codeWord("case-judging", "no_relied_on_finding")))
        : null,
      all.length === 0
        ? null
        : layout(
            "sheet",
            ...all.map((one, at) => {
              const { question, role, key } = one;
              const seen = typeof question === "string" ? question : null;
              const other: FindingRole = role === "relied_on" ? "supporting" : "relied_on";
              const others = back(all);
              const stands = valueIn(stances)?.items.find((each) => each.question === seen);
              const over = part.stamp;
              return row({
                key,
                mark: withIcon("finding"),
                words: seen === null ? gap("withheld") : strong(findingHere(view, seen)),
                beneath: line(
                  tag(codeWord("case-document", role), { as: role === "relied_on" ? "strong" : "faint" }),
                  seen === null || stands === undefined || stands.state === "concluded"
                    ? null
                    : tag("screen.case.not-concluded", { as: "attention" }),
                  stands?.lookAgain === true ? tag("screen.case.look-again", { as: "attention" }) : null,
                ),
                says: seen === null ? small(said("screen.case.finding-unseen")) : pairFor(view, seen, role),
                end: may
                  ? layout(
                      "acts",
                      saving(view, {
                        ...{ part: "findings", over, key: `role-${key}`, tone: "quiet" },
                        label: other === "relied_on" ? "screen.case.make-relied-on" : "screen.case.make-supporting",
                        words: changed(others.map((each, place) => (place === at ? { ...each, role: other } : each))),
                      }),
                      saving(view, {
                        ...{ part: "findings", over, key: `out-${key}`, tone: "quiet", label: "screen.case.take-out" },
                        words: changed(others.filter((_, place) => place !== at)),
                      }),
                    )
                  : null,
              });
            }),
          ),
      all.length > 0 ? small(said("screen.case.no-strength")) : null,
      writtenBy(part),
      drawn(view, draft),
      may ? choosing(view, draft, all) : null,
    ),
    { means: "screen.case.findings-means" },
  );
}

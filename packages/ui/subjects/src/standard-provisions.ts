// The provisions of a rule on its page: entering one, by its number as the rule prints it and the passage that holds it;
// those that were withdrawn, with who did, when and why, and entering one of them again as it was; and, of a policy, what
// overrides a provision of it, with the form to record one.

import type { NormRead } from "@civicsmith/substrate-norm-binding";
import type { Norm } from "@civicsmith/substrate-norms";
import {
  act,
  field,
  fold,
  form,
  layout,
  link,
  type Missing,
  moment,
  type Reading,
  row,
  said,
  subsection,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  atTimes,
  ELSEWHERE,
  gapless,
  inLine,
  menu,
  menuAtOnce,
  type Named,
  type Names,
  note,
  passageNamed,
  placed,
} from "./parts.ts";
import {
  asWithdrawal,
  type Bundled,
  eventNamed,
  normIn,
  provision,
  recordedBy,
  type StandardView,
  sent,
} from "./standard-page.ts";
import { eventIn, lawIn, provisionNamed, sourceIn, whomIn } from "./standard-parts.ts";

/** Entering a provision: its number, the passage that holds it, looked for in the rule's own text alone, and whether that
 *  says what somebody has to do. It can't be changed afterward, only withdrawn, which is said first. */
// canon:xhmky6 — Portion, of an instrument
// canon:fgppdq — A portion's passage must be part of the norm's held text
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function enteringProvision(view: StandardView, { id, held }: Norm): View {
  const { memory, remember } = view;
  const at = (name: string): string => `portion-${name}-${memory.made.portion}`;
  const documents = held.state === "text" ? [...new Set(held.text.map(({ document }) => document))] : [];
  return form(
    note("screen.standard.portion-says"),
    field({
      name: at("path"),
      label: "screen.standard.portion-path",
      help: "screen.standard.portion-path-help",
      takes: "line",
    }),
    sourceIn(view, "portion", "screen.standard.portion-passage", {
      documents,
      help: "screen.standard.portion-passage-help",
    }),
    menu(
      at("requires"),
      "screen.standard.portion-requires",
      [
        { value: "yes", words: said("screen.standard.portion-requires-yes") },
        { value: "no", words: said("screen.standard.portion-requires-no") },
      ],
      "screen.standard.portion-requires-help",
    ),
    layout(
      "acts",
      act(OPS.holdPortion, {
        label: "screen.standard.record-portion",
        tone: "primary",
        args: ({ typed, chosen }) => {
          const [path, requires] = [typed(at("path")).trim(), chosen(at("requires"))];
          const source = memory.source.portion.chosen;
          if (path === "") return { missing: "screen.standard.portion-path-needed" };
          if (source === null) return { missing: "screen.subject.source-needed" };
          if (!requires) return { missing: "screen.standard.portion-requires-needed" };
          return { norm: id, path, passage: source.passage, requires: requires === "yes" ? [source.passage] : [] };
        },
        then: () => remember(sent(memory, "portion")),
      }),
    ),
  );
}

/** What withdrawing a provision does, once for all that are listed. */
export const withdrawingSays = ({ portions }: NormRead): ViewPart =>
  portions.length === 0 ? null : note("screen.standard.portion-withdraw-says");

/** The provisions that were withdrawn, for a member alone, each as it was entered, with who withdrew it, when and why. While
 *  none stands under its number, the last that was withdrawn there can be entered again as it was, and as nothing else. */
// canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
export function provisionsWithdrawn({
  given: { norm, portions, withdrawnPortions: gone = [] },
  names,
}: Named<NormRead>): ViewPart {
  if (gone.length === 0) return null;
  const isLast = (path: string, id: string): boolean => gone.findLast((one) => one.path === path)?.id === id;
  const mayReturn = (path: string, id: string): boolean =>
    isLast(path, id) && !portions.some((one) => one.path === path);
  return subsection(
    "screen.standard.portions-withdrawn",
    together(
      note("screen.standard.portions-withdrawn-says"),
      link(ELSEWHERE.standards, said("screen.standard.portion-correct")),
      layout(
        "sheet",
        ...gone.map(({ id, path, passage, requires, placeUndetermined, withdrawn }) =>
          row({
            key: id,
            mark: withIcon("standard"),
            words: provision(path),
            end: mayReturn(path, id)
              ? act(OPS.holdPortion, {
                  key: `again-${id}`,
                  label: "screen.standard.portion-again",
                  tone: "quiet",
                  args: () => ({ norm: norm.id, path, passage, requires }),
                })
              : null,
            beneath: [
              passageNamed(names, placed(passage, placeUndetermined)),
              withdrawn === undefined
                ? null
                : together(
                    said({ key: "screen.standard.portion-withdrawn-by", values: { member: withdrawn.by } }),
                    gapless,
                    moment(withdrawn.at),
                  ),
              withdrawn === undefined ? null : written(withdrawn.reason),
            ],
          }),
        ),
      ),
    ),
  );
}

/** The kinds of rule of which one may override a provision of another. */
// canon:nx4h7x — A portion may override another policy's portion until an event, and an undated event leaves the answer undetermined
const POLICIES: readonly Norm["kind"][] = ["policy", "commitment"];

/** What overrides a provision of the rule, each with what ends it; and, of a policy, the form to record one. It stands on
 *  the page of the rule that is overridden, where whoever goes by that rule looks. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export function overridesOn(
  view: StandardView,
  { given: { norm, portions, overrides }, names }: Named<NormRead>,
): ViewPart {
  const isPolicy = POLICIES.includes(norm.kind);
  if (!isPolicy && overrides.length === 0) return null;
  const cited = atTimes(view.readings.cited) as Reading<Bundled> | undefined;
  const { made } = view.memory;
  return subsection(
    "screen.standard.overrides",
    together(
      overrides.length === 0
        ? note("screen.standard.overrides-none")
        : layout("sheet", ...overrides.map((one) => overrideRow(one, names, cited))),
      isPolicy && portions.length === 0 ? note("screen.standard.override-no-part") : null,
      isPolicy && portions.length > 0
        ? fold(`override-${made.override}`, "screen.standard.record-override", overriding(view, norm, portions))
        : null,
    ),
  );
}
const overrideRow = (
  { id, by, target, until, cites, author, at, reason, placeUndetermined }: NormRead["overrides"][number],
  names: Names,
  cited: Reading<Bundled> | undefined,
): View =>
  row({
    key: id,
    mark: withIcon("connection"),
    words: inLine(
      provision(target.path),
      together(said("screen.standard.overridden-by"), gapless, normIn(cited, by.norm)),
      provision(by.path),
    ),
    end: act(OPS.withdrawNormFact, asWithdrawal(id)),
    beneath: [
      "event" in until
        ? together(said("screen.standard.until-event-is"), gapless, eventNamed(names, until.event))
        : "revision" in until
          ? said("screen.standard.until-version-is")
          : null,
      passageNamed(names, placed(cites, placeUndetermined)),
      recordedBy(author, at),
      written(reason),
    ],
  });

/** Recording that a provision of another policy overrides one of this one, until something happens or that policy has a
 *  later version. Both provisions are named; the one that overrides is cited by the passage it was entered with. */
// canon:nx4h7x — A portion may override another policy's portion until an event, and an undated event leaves the answer undetermined
function overriding(view: StandardView, norm: Norm, portions: NormRead["portions"]): View {
  const { memory, remember, readings } = view;
  const at = (name: string): string => `override-${name}-${memory.made.override}`;
  // By who took part in it: what happened to one is never taken for another's.
  const event = at(`event-${memory.whom.override.chosen?.id ?? ""}`);
  const provisionOf = provisionNamed(view, "override", {
    label: "screen.standard.override-part",
    passage: "screen.standard.part-passage",
    first: "screen.standard.override-enter-first",
  });
  const until = (
    chosen: string | null | undefined,
  ): Missing | { readonly event: string } | { readonly revision: true } => {
    if (memory.until === "version") return { revision: true };
    if (memory.until === "") return { missing: "screen.standard.until-needed" };
    return chosen ? { event: chosen } : { missing: "screen.standard.until-event-needed" };
  };
  return form(
    menu(
      at("target"),
      "screen.standard.override-target",
      portions.map(({ path }) => ({ value: path, words: together(provision(path)) })),
    ),
    lawIn(view, "override", "screen.standard.override-by", "screen.standard.override-by-help", POLICIES, norm.id),
    provisionOf.fields,
    menuAtOnce(
      at("until"),
      "screen.standard.until",
      [
        { value: "event", words: said("screen.standard.until-event") },
        { value: "version", words: said("screen.standard.until-version") },
      ],
      memory.until,
      (value) => remember({ until: value }),
      "screen.standard.until-help",
    ),
    memory.until === "event"
      ? whomIn(view, "override", "screen.standard.until-whom", "screen.standard.until-whom-help")
      : null,
    memory.until === "event" && memory.whom.override.chosen !== null
      ? eventIn(event, "screen.standard.until-what", atTimes(readings.ends))
      : null,
    layout(
      "acts",
      act(OPS.recordOverride, {
        label: "screen.standard.record-override",
        tone: "primary",
        args: ({ chosen, reason }) => {
          const [target, law] = [chosen(at("target")), memory.law.override.chosen];
          if (!target) return { missing: "screen.standard.override-target-needed" };
          if (law === null) return { missing: "screen.standard.law-needed" };
          const by = provisionOf.given();
          if ("missing" in by) return by;
          const lasts = until(memory.until === "event" ? chosen(event) : null);
          if ("missing" in lasts) return lasts;
          return {
            by: { norm: law.id, path: by.path },
            target: { norm: norm.id, path: target },
            until: lasts,
            cites: by.cites,
            reason,
          };
        },
        then: () => remember(sent(memory, "override")),
      }),
    ),
  );
}

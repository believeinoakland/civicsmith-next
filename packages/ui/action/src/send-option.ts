// Start and send, for an option of a plan that wasn't started: what its action will say before anything runs, which the
// member completes; what would stop it, with the ways on; and starting it.

import { codeWord } from "@civicsmith/edge-words";
import type { Addressee } from "@civicsmith/slice-action";
import {
  type Ask,
  act,
  called,
  facts,
  field,
  form,
  layout,
  link,
  look,
  type Missing,
  moment,
  type Phrase,
  press,
  type Reading,
  type RefusalShown,
  refreshed,
  refusal,
  row,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type DueTold, dueInLine } from "./due.ts";
import { joining } from "./from-outside.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  asked,
  type Bundle,
  bundled,
  courtBefore,
  type Labels,
  line,
  mayAct,
  maybe,
  note,
  projectNamed,
  small,
  space,
  valueOf,
  wentFrom,
  withheldSaid,
  wordedOrNone,
  wordsOf,
} from "./parts.ts";
import { addresseeSaid, subjectsOf, tierSaid } from "./shown.ts";
import { chosenKind, lacking, ofKind, whatItAsks } from "./start-asks.ts";
import { datesBefore, judged } from "./start-judged.ts";
import { carries, restsOn } from "./start-rests.ts";
import {
  asks as asksOfStart,
  EMPTY,
  type Memory as Kept,
  type Rest,
  type Reads as StartReads,
  type StartView,
  statesOf,
} from "./start-seen.ts";
import { apartHere, askApart } from "./told-apart.ts";
import { whomTo } from "./whom.ts";

type Told = Answer<"beforeStartingOption">;
type Plan = Answer<"readActionPlan">["plan"];
type Option = Plan["options"][number];
type To = Told["states"]["to"];
type Named = {
  readonly labels?: Labels;
  readonly [question: `question:${string}`]: Answer<"readQuestion">;
  readonly [document: `document:${string}`]: Answer<"heldDocument">;
  readonly [determination: `determination:${string}`]: Bundle<Answer<"readDetermination">, { readonly labels: Labels }>;
  readonly [success: `success:${string}`]: Answer<"readSuccess">;
};
export type OptionRead = Bundle<
  Answer<"readActionPlan">,
  { readonly option: Bundle<Told, StartReads & Named>; readonly own: Answer<"ownProjects"> }
>;
/** What the member said beside what the option states: nothing until they do. */
export type OptionMemory = { readonly start: Partial<Kept> };
export type OptionView = Pick<ScreenView<object, OptionMemory>, "me" | "memory" | "remember" | "go" | "liking"> & {
  readonly readings: { readonly option: Reading<OptionRead> | undefined };
  readonly address: StartView["address"];
};
const missing = (key: Phrase): Missing => ({ missing: key });

type Known = { readonly [K in keyof Named]: Reading<Named[K]> };
/** What something the option rests on is called, or nothing where that isn't read: a determination by the office whose act
 *  it judges. */
function nameIn(more: Known, kind: Rest["kind"], id: string): string {
  switch (kind) {
    case "question":
      return valueOf(maybe(more[`question:${id}`]))?.words ?? "";
    case "document": {
      const held = valueOf(maybe(more[`document:${id}`]));
      return held?.name?.trim() || held?.address || held?.uncaptured || "";
    }
    case "determination": {
      const told = valueOf(maybe(more[`determination:${id}`]));
      const office = String(told?.given.determination.act.office);
      return valueOf(told?.more.labels)?.find((one) => String(one.id) === office)?.label ?? "";
    }
    case "success":
      return valueOf(maybe(more[`success:${id}`]))?.success.says.words ?? "";
  }
}
const restsOf = (told: Told): readonly Rest[] =>
  told.states.rests.map(({ on, as }) => {
    const [kind, id] = Object.entries(on)[0] as [Rest["kind"], string];
    return { kind, id: String(id), name: "", as };
  });
const REST_ASKS = {
  question: (question: string) => look(OPS.readQuestion, { question }),
  document: (document: string) => look(OPS.heldDocument, { document }),
  determination: (determination: string) =>
    bundled(look(OPS.readDetermination, { determination }), (told) => ({
      labels: look(OPS.labelsOf, { ids: [String(told.determination.act.office)] }),
    })),
  success: (success: string) => look(OPS.readSuccess, { success }),
};
/** What the action states so far: what the option gives, with what the member said in its place. */
function keptOf(told: Told, start: Partial<Kept>, more?: Known): Kept {
  const kept = { ...EMPTY, rests: restsOf(told), states: told.states.states ?? [], ...start };
  return more === undefined
    ? kept
    : { ...kept, rests: kept.rests.map((one) => ({ ...one, name: one.name || nameIn(more, one.kind, one.id) })) };
}
/** Whom it speaks to, as the option has it, while the member chose nobody else. */
const optionsTo = ({ states }: Told, { whom }: Partial<Kept>): To | null => (whom === undefined ? states.to : null);

export function askOption(
  plan: string,
  option: string,
  { start }: OptionMemory,
  me: unknown,
  now: () => number,
): Ask<OptionRead> {
  return bundled(refreshed(look(OPS.readActionPlan, { plan })), (read) => ({
    own: look(OPS.ownProjects, {}),
    option: bundled(refreshed(look(OPS.beforeStartingOption, { plan, option })), (told) => {
      const kept = keptOf(told, start);
      const project = String(read.plan.project);
      const to = read.plan.options.find((one) => String(one.option) === option)?.to ?? null;
      const named = to === null ? [] : subjectsOf(to as Addressee);
      return {
        ...asksOfStart({ subject: project, within: null, secret: null }, kept, me, null, now, optionsTo(told, start)),
        ...(named.length > 0 && { labels: look(OPS.labelsOf, { ids: named }) }),
        // The first is whom it speaks to; whoever holds an office isn't named here.
        ...askApart(
          named.slice(0, 1).map((id) => ({ id })),
          now,
        ),
        ...Object.fromEntries(kept.rests.map(({ kind, id }) => [`${kind}:${id}`, REST_ASKS[kind](id)])),
      } as { readonly [K in keyof (StartReads & Named)]: Ask<(StartReads & Named)[K]> };
    }),
  })) as Ask<OptionRead>;
}

/** The plan and the option it is of, by name. */
export function optionHead(plan: Plan, option: Option): View {
  const title = wordsOf(plan.title);
  return line(
    thing({ kind: "plan", id: String(plan.plan), name: title, card: [title, said("screen.action.a-plan")] }),
    said(codeWord("plans", option.category)),
  );
}

const START = { name: OPS.startOption.name, owner: "@civicsmith/slice-plans" } as unknown as NonNullable<
  RefusalShown["op"]
>;
/** Whom the option speaks to, or why that is not told. */
const optionsWhom = ({ to }: Option, { states }: Told, labels: Reading<Labels> | undefined): View =>
  to !== null
    ? addresseeSaid(to as Addressee, labels)
    : states.to.is === "undetermined"
      ? undetermined(written(states.to.why.words))
      : withheldSaid();
/** What the option says already, which its action takes with it. */
function optionSays(option: Option, told: Told, labels: Reading<Labels> | undefined): View {
  const { support, decided, detail, tier } = option;
  const lines: (readonly [Phrase, View])[] = [
    ["screen.send.option", wordsOf(option.summary)],
    ...(detail === null ? [] : [["screen.send.option-detail", wordsOf(detail)] as const]),
    ["screen.action.goes-to", optionsWhom(option, told, labels)],
    ["screen.send.support", said(codeWord("plans", support))],
    ...(tier === null ? [] : [["screen.action.tier", tierSaid(tier)] as const]),
    ...(decided === null
      ? []
      : [
          [
            "screen.send.option-decided",
            together(
              called(String(decided.by)),
              called(" · "),
              moment(decided.at),
              decided.why === null ? null : together(space, wordsOf(decided.why)),
            ),
          ] as const,
        ]),
  ];
  return facts(lines);
}

/** The dates it hangs on, each of which is put on the action once that is started. */
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
const optionDates = (option: Option): View | null =>
  option.dates.length === 0
    ? null
    : section(
        "screen.send.option-dates",
        layout(
          "stack",
          note(said("screen.send.option-dates-says")),
          layout(
            "sheet",
            ...option.dates.map(({ date, says, due }) =>
              row({
                key: date,
                words: wordsOf(says),
                beneath: due === null ? withheldSaid() : dueInLine(due as DueTold),
              }),
            ),
          ),
        ),
      );

/** The codes that another page answers: what the plan itself would refuse. That nobody has begun to document the matter
 *  asks for a reason here and stops nothing. */
// canon:r366w0 — Documenting is first and the default, never a gate, and a member who takes another step first records why
const isAsking = (code: string): boolean => code === "documenting_not_begun";

function starting(view: OptionView, plan: Plan, option: Option, given: Bundle<Told, StartReads & Named>): View {
  const { given: told, more } = given;
  const { memory, remember } = view;
  const isTheirs = memory.start.whom === undefined;
  const start: StartView = {
    ...(view as unknown as StartView),
    address: { subject: String(plan.project), within: null, secret: null },
    memory: keptOf(told, memory.start, more),
    readings: more as StartView["readings"],
    remember: (some) => remember({ start: { ...memory.start, ...some } }),
  };
  const before = courtBefore(more.court, OPS.startOption.name);
  const chosen = chosenKind(start);
  const stops = told.refusedFor.filter((code) => !isAsking(code));
  const wantsWhy = told.refusedFor.some(isAsking);
  if (stops.length > 0)
    return layout(
      "stack",
      strong(said("screen.start-action.judged-refused")),
      ...stops.map((code) => refusal({ refusal: { code }, op: START })),
      layout(
        "links",
        option.action === null
          ? link(`/app/action-plan/${encodeURIComponent(String(plan.plan))}`, said("screen.send.go-plan"))
          : link(
              screenAddress(AT.startAndSend, { subject: String(option.action) }),
              withIcon("next", said("screen.start-action.go-prepare")),
            ),
      ),
    );
  return together(
    ofKind(start),
    section(
      "screen.start-action.whom",
      isTheirs
        ? layout(
            "acts",
            optionsWhom(option, told, maybe(more.labels)),
            ...(option.to === null ? [] : subjectsOf(option.to as Addressee).slice(0, 1)).map((id) =>
              apartHere(more, id),
            ),
            press({
              key: "whom",
              label: "screen.send.whom-else",
              means: "screen.send.whom-else-means",
              tone: "quiet",
              does: () => remember({ start: { ...memory.start, whom: "" } }),
            }),
          )
        : whomTo(start),
    ),
    whatItAsks(start),
    chosen === undefined
      ? null
      : small(said("screen.start-action.careful-kind"), space, tierSaid(chosen.tier, "profile")),
    restsOn(start),
    carries(start),
    optionDates(option),
    datesBefore(start),
    judged(start),
    form(
      !wantsWhy
        ? null
        : together(
            layout("box", said("screen.send.why-first-says")),
            field({
              name: "why-first",
              label: "screen.send.why-first",
              takes: "lines",
              most: 2_000,
              ownWords: true,
            }),
          ),
      before.note,
      act(OPS.startOption, {
        label: "screen.start-action.start",
        tone: "primary",
        args: (all) => {
          const lacks = lacking(start, all.typed, isTheirs);
          if (lacks !== null) return missing(lacks);
          const whole = statesOf(start, all, optionsTo(told, memory.start));
          if (whole === null) return missing("screen.start-action.whom-needed");
          const why = all.typed("why-first").trim();
          if (wantsWhy && why === "") return missing("screen.send.why-first-needed");
          const refused = valueOf(maybe(more.judged))?.given.refusedFor ?? [];
          const isAsJudged =
            JSON.stringify(whole) === JSON.stringify(statesOf(start, undefined, optionsTo(told, memory.start)));
          if (refused.length > 0 && isAsJudged) return missing("screen.start-action.refused-now");
          const { project: _, ...states } = whole;
          return {
            ...{ plan: String(plan.plan), seen: plan.seen, option: String(option.option), states },
            whyFirst: wantsWhy ? wordedOrNone(why) : null,
          };
        },
        ...before.after,
        then: ({ written: { action } }) => {
          remember({ start: {} });
          view.go(screenAddress(AT.startAndSend, { subject: String(action) }));
        },
      }),
    ),
  );
}

/** An option of a plan, before anything runs. */
// canon:xqks2a — Start and send
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
export const startingOption = (view: OptionView): View =>
  state(asked(view.readings.option), ({ given: { plan }, more: { option: before, own } }) => {
    const option = plan.options.find((one) => String(one.option) === view.address.within);
    if (option === undefined) return layout("box", said("screen.send.option-gone"));
    const { project } = plan;
    const told = valueOf(before);
    return together(
      section(
        "screen.send.will-say",
        layout(
          "stack",
          small(optionHead(plan, option)),
          option.withheld || told?.given.withheld === true ? layout("box", said("screen.send.some-withheld")) : null,
          told === null ? null : optionSays(option, told.given, maybe(told.more.labels)),
          wentFrom(view, plan.removed),
        ),
      ),
      state(own, () =>
        mayAct(view.me, own, String(project))
          ? state(before, (all) => starting(view, plan, option, all))
          : layout(
              "box",
              together(said("screen.send.join-first"), space, projectNamed(own, String(project))),
              valueOf(own)?.find((one) => one.project === project)?.position === "invited"
                ? joining(String(project))
                : null,
            ),
      ),
    );
  });

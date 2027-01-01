// The options of a plan: each with its kind, whom it would address, the matters it serves, its dates with their basis, what
// the team decided and why, and what it needs prepared; and deciding on those a member picks.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  day,
  explained,
  facts,
  field,
  fold,
  form,
  gap,
  layout,
  link,
  lit,
  origin,
  type Phrase,
  press,
  type RowParts,
  row,
  rows,
  said,
  section,
  strong,
  tag,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { dueInLine, lastDayOf, whoseDay } from "./clocks.ts";
import { OPS } from "./ops.ts";
import { byWhom, courtBefore, isIn, joined, line, sentences, small, space, wordsOf } from "./parts.ts";
import { matterById } from "./plan-matters.ts";
import { disclosed, isMe, missing, oneOf, reasonOf, someWithheld, todayAt, withWhom, worded } from "./plan-parts.ts";
import type { Known, Option, OptionDate, PlanView, Sorted } from "./plan-seen.ts";
import { beginOption, rewriteOption, writingForm } from "./plan-writing.ts";
import { entityNamed, normNamed, type Things } from "./things.ts";

// ---- one option, in its parts ----

/** Whom an option would address: a role in a body, never a person by themself. */
// canon:01a54q — An action is addressed to a role, never to a private individual
export function whomSaid(things: Things, { to, withheld }: Pick<Option, "to" | "withheld">): View {
  if (to === null) return withheld ? said("screen.plan.to-untold") : said("screen.plan.to-nobody");
  switch (to.is) {
    case "office":
      return line(
        entityNamed(things, String(to.office)),
        to.heldBy === null
          ? null
          : together(said("screen.action.held-by"), space, entityNamed(things, String(to.heldBy))),
      );
    case "press":
      return joined([
        wordsOf(to.role),
        entityNamed(things, String(to.outlet)),
        to.name === null ? null : wordsOf(to.name),
      ]);
    case "organization":
    case "civic_team":
      return joined([wordsOf(to.role), entityNamed(things, String(to.of))]);
    case "audience":
      return wordsOf(to.described);
    case "undetermined":
      return undetermined(wordsOf(to.why));
  }
}

/** How much harm a wrong filing could do, written out: one that nobody stated is undetermined, and never the least. */
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export const tierSaid = (tier: Option["tier"]): View =>
  tier === null || tier === "undetermined"
    ? undetermined(said("screen.plan.tier-nobody"))
    : said(codeWord("case-facts", tier));

/** The first and the last day that a date may fall on, `null` where none can be told. */
function daysOfDate({ due }: OptionDate): readonly string[] {
  if (due === null || !("due" in due)) return [];
  const all = typeof due.due === "object" && "candidates" in due.due ? due.due.candidates : [due.due];
  return all.map((one) =>
    (typeof one === "string" ? one : String((one as { readonly value: unknown }).value)).slice(0, 10),
  );
}
/** A date it hangs on: what is due, when, and where that comes from, or that its day isn't in the words cited for it; that
 *  the law it rests on ended first; and that it is
 *  the same as one on the clock of its action, where it is then followed. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
export function dateSaid(date: OptionDate): View {
  const { says, basis, due, sourceEnded, onClock } = date;
  const isOwn = basis?.basis === "window";
  const { whose, unfound } = whoseDay(date);
  return together(
    wordsOf(says),
    called(": "),
    due === null ? gap("withheld") : dueInLine(due),
    small(
      due !== null && isOwn ? said("screen.plan.date-own") : whose,
      unfound,
      basis?.basis === "dependency" ? explained(basis.why) : null,
      sourceEnded === null ? null : together(lastDayOf(sourceEnded), space, day(sourceEnded.lastDay)),
      onClock === null ? null : said("screen.plan.date-on-clock"),
    ),
  );
}

/** The reader's own reminder of a date: asking for one, for another day, or for none. It is offered to whoever takes part in
 *  the project, since it ends as they leave it, and one whom a published case alone let in is refused it. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:xenz0n — One date gives one reminder
function reminding(view: PlanView, { plan }: Known, { option, disposition }: Option, one: OptionDate): View | null {
  const { date, reminder, onClock, sourceEnded } = one;
  const { project, state } = plan;
  const takesPart = project === null || isIn(view.readings.own, String(project));
  const mayAsk =
    takesPart && disposition === "chosen" && state !== "closed" && onClock === null && sourceEnded === null;
  if (view.me?.active !== true || (!mayAsk && reminder === null)) return null;
  const key = `remind-${date}`;
  const asks = { plan: String(plan.plan), option: String(option), date };
  return layout(
    "stack",
    reminder === null
      ? null
      : small(
          said(reminder <= todayAt(view) ? "screen.action.reminder-came" : "screen.action.reminder-set"),
          day(reminder),
        ),
    fold(
      key,
      "screen.action.remind",
      form(
        small(said("screen.action.remind-says")),
        !mayAsk ? null : field({ name: key, label: "screen.action.remind-on", takes: "day" }),
        !mayAsk
          ? null
          : act(OPS.remindMeOfOption, {
              key,
              label: reminder === null ? "screen.action.remind" : "screen.action.remind-again",
              args: ({ typed }) =>
                typed(key) === "" ? missing("screen.due-date.day-needed") : { ...asks, on: typed(key) },
            }),
        reminder === null
          ? null
          : act(OPS.remindMeOfOption, {
              key: `${key}-none`,
              label: "screen.action.remind-no-more",
              tone: "quiet",
              args: () => ({ ...asks, on: null }),
            }),
      ),
    ),
  );
}

/** Where an option came from. One adopted from the assistant's says so for as long as the plan is read, with the run and
 *  the version of the instructions it was told. */
// canon:ar4tyb — The machine's disclosure stays on a suggestion and the option adopted from it, never on the actions or filings that follow
function cameFrom({ origin: from, by, at }: Option): View {
  if (from.from === "member")
    return line(
      byWhom(String(by), at),
      from.adopted === null ? null : said("screen.plan.from-colleague"),
      from.adopted === null ? null : said(codeWord("plans", from.adopted.uptake)),
    );
  const { uptake, adoptedBy, adoptedAt } = from;
  return layout(
    "stack",
    origin({ by: "machine" }),
    disclosed(from),
    small(said("screen.plan.adopted-by"), byWhom(String(adoptedBy), adoptedAt), said(codeWord("plans", uptake))),
  );
}

/** What it needs prepared: each item with who took it up and by when; taking one up, for oneself alone, with a day of one's
 *  own; and how it stands. */
// canon:149fhq — Any member who can see an item may take it up by one act, which routes its to-dos to them
// canon:nvzgn2 — The plan holds no costs, assignees or hours; it is not a project-management system
function prepared(view: PlanView, { plan }: Known, { option, preparation }: Option, mayAct: boolean): View | null {
  if (preparation.length === 0 && !mayAct) return null;
  const id = String(option);
  const at = { plan: String(plan.plan) };
  const { court } = view.readings;
  const before = courtBefore(court, OPS.prepareOption.name);
  const taking = courtBefore(court, OPS.takeUpItem.name);
  return layout(
    "stack",
    strong(said("screen.plan.needs")),
    preparation.length === 0
      ? small(said("screen.plan.needs-none"))
      : layout(
          "sheet",
          ...preparation.map(({ item, says, with: whose, stands }) => {
            const key = String(item);
            const to = (next: typeof stands, label: Phrase): View =>
              act(OPS.prepareOption, {
                ...{ key: `${key}-${next}`, label, tone: "quiet" },
                args: () => ({ ...at, item: key, stands: next }),
              });
            return row({
              key,
              words: wordsOf(says),
              end: tag(codeWord("plans.preparation.stands", stands), { as: stands === "done" ? "good" : "plain" }),
              beneath:
                whose === null
                  ? stands === "wanted"
                    ? said("screen.plan.nobody-took")
                    : null
                  : line(
                      withWhom("screen.plan.taken-by", whose.member),
                      whose.by === null ? null : together(said("screen.plan.own-day"), space, day(whose.by)),
                    ),
              says: !mayAct
                ? null
                : stands !== "wanted"
                  ? layout("acts", to("wanted", "screen.plan.needs-again"))
                  : form(
                      field({
                        ...{ name: `by-${key}`, label: "screen.plan.own-day-is", help: "screen.plan.own-day-help" },
                        takes: "day",
                      }),
                      act(OPS.takeUpItem, {
                        key,
                        label: isMe(view.me, whose?.member) ? "screen.plan.set-own-day" : "screen.plan.take-up",
                        args: ({ typed }) => ({
                          ...at,
                          item: { preparation: key },
                          by: typed(`by-${key}`) === "" ? null : typed(`by-${key}`),
                        }),
                        ...taking.after,
                      }),
                      to("done", "screen.plan.needs-done"),
                      to("dropped", "screen.plan.needs-dropped"),
                    ),
            });
          }),
        ),
    !mayAct
      ? null
      : fold(
          `needs-${id}`,
          "screen.plan.needs-add",
          form(
            field({ name: `needs-${id}`, label: "screen.plan.needs-what", takes: "line", most: 2_000, ownWords: true }),
            before.note,
            act(OPS.prepareOption, {
              key: `needs-${id}`,
              args: ({ typed }) =>
                typed(`needs-${id}`).trim() === ""
                  ? missing("screen.plan.needs-needed")
                  : { ...at, option: id, says: worded(typed(`needs-${id}`), null) },
              ...before.after,
            }),
          ),
        ),
  );
}

/** What stands open in an option: all it states and what came of it. */
function whole(view: PlanView, known: Known, one: Option, mayAct: boolean): View {
  const { things } = known;
  const { detail, serves, tier, lobbies, takesUp, category, support, decided, action, dates, withheld } = one;
  return layout(
    "stack",
    facts([
      ...(detail === null ? [] : [["screen.plan.detail", wordsOf(detail)] as const]),
      ["screen.action.goes-to", whomSaid(things, one)],
      [
        "screen.plan.serves",
        serves.length === 0
          ? withheld
            ? gap("withheld")
            : said("screen.plan.serves-none")
          : layout("stack", ...serves.map((id) => matterById(view, known, String(id)))),
      ],
      [
        "screen.plan.support",
        support === "undetermined"
          ? undetermined(said("screen.plan.support-untold"))
          : said(codeWord("plans", support)),
      ],
      ...(category === "legal" ? [["screen.action.tier", tierSaid(tier)] as const] : []),
      ...(takesUp === null ? [] : [["screen.plan.takes-up", said(codeWord("plans", takesUp))] as const]),
      ...(lobbies === null
        ? []
        : [
            [
              "screen.plan.restores",
              lobbies.restores === null ? gap("withheld") : normNamed(things, String(lobbies.restores)),
            ] as const,
          ]),
      ...(decided === null
        ? []
        : [
            [
              "screen.plan.decided",
              sentences(byWhom(String(decided.by), decided.at), decided.why === null ? null : wordsOf(decided.why)),
            ] as const,
          ]),
      ["screen.plan.came-from", cameFrom(one)],
    ]),
    dates.length === 0
      ? small(said("screen.plan.dates-none"))
      : layout(
          "sheet",
          ...dates.map((date) =>
            row({ key: date.date, words: dateSaid(date), says: reminding(view, known, one, date) }),
          ),
        ),
    someWithheld(withheld),
    prepared(view, known, one, mayAct),
    // While a form is open it isn't opened for another, which would take the place of what was typed.
    !mayAct || action !== null || view.memory.writing !== null ? null : rewriteOption(view, known, one),
  );
}

/** The way to begin an option's action, where nothing runs before the member confirms it there; or to the action it
 *  started. */
// canon:99rc80 — How the parts of Action connect
const startsAt = ({ plan }: Known, { option, disposition, to, action }: Option, mayAct: boolean): View | null =>
  action !== null
    ? link(`/app/action/${encodeURIComponent(String(action))}`, said("screen.plan.go-action"))
    : mayAct && disposition === "chosen" && to !== null
      ? link(
          `/app/start-and-send/${encodeURIComponent(String(plan.plan))}/${encodeURIComponent(String(option))}`,
          said("screen.plan.start"),
          { as: "button" },
        )
      : null;

const TAGS = { open: "plain", chosen: "good", declined: "plain", done: "good", blocked: "attention" } as const;
function optionRow(view: PlanView, known: Known, one: Option, mayAct: boolean): RowParts & { readonly key: string } {
  const { option, summary, category, disposition, decided, dates, marks, support, origin: from } = one;
  const id = String(option);
  return {
    key: id,
    words: strong(wordsOf(summary)),
    end: together(
      tag(codeWord("plans.disposition", disposition), { as: TAGS[disposition] }),
      space,
      startsAt(known, one, mayAct),
    ),
    beneath: line(
      said(codeWord("plans", category)),
      support === "hypothetical" ? said("screen.plan.hypothetical") : null,
      from.from === "assistant" ? origin({ by: "machine" }) : null,
      ...dates.map((date) => dateSaid(date)),
    ),
    says: layout(
      "stack",
      // Whatever was decided keeps who, when and why in sight, a declined one too.
      decided === null || disposition === "open"
        ? null
        : small(byWhom(String(decided.by), decided.at), decided.why === null ? null : wordsOf(decided.why)),
      ...marks.map(({ marks: is, at }) =>
        small(said(codeWord("plans", is)), byWhom(null, at), said("screen.plan.mark-until")),
      ),
      fold(`option-${id}`, "screen.plan.option-whole", whole(view, known, one, mayAct)),
    ),
  };
}

// ---- in an order ----

const SORTS = [
  ["category", "screen.plan.sort-category"],
  ["first-date", "screen.plan.sort-first"],
  ["last-date", "screen.plan.sort-last"],
  ["matter", "screen.plan.sort-matter"],
  ["disposition", "screen.plan.sort-disposition"],
] as const satisfies readonly (readonly [Sorted, Phrase])[];
const CATEGORIES: readonly Option["category"][] = [
  "mitigation",
  "legal",
  "awareness",
  "journalistic",
  "grassroots",
  "other",
];
const DISPOSITIONS: readonly Option["disposition"][] = ["chosen", "open", "blocked", "done", "declined"];
const LATE = "9999";
/** The options in the order asked for; those alike in it stay as the plan has them, and one with no day comes last. */
export function inOrder({ plan }: Known, sorted: Sorted): readonly Option[] {
  const place = (one: Option): string => {
    const days = one.dates.flatMap(daysOfDate).sort();
    const nth = plan.about.findIndex(({ matter }) => one.serves.map(String).includes(String(matter)));
    switch (sorted) {
      case "category":
        return String(CATEGORIES.indexOf(one.category));
      case "first-date":
        return days[0] ?? LATE;
      case "last-date":
        return days.at(-1) ?? LATE;
      case "matter":
        return nth < 0 ? LATE : String(nth).padStart(3, "0");
      case "disposition":
        return String(DISPOSITIONS.indexOf(one.disposition));
    }
  };
  return plan.options
    .map((one) => ({ one, at: place(one) }))
    .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0))
    .map(({ one }) => one);
}

// ---- deciding ----

const PICKED = "options";
const DECISIONS = [
  ["chosen", "screen.plan.do-choose"],
  ["declined", "screen.plan.do-decline"],
  ["done", "screen.plan.do-done"],
  ["blocked", "screen.plan.do-block"],
  ["open", "screen.plan.do-undecide"],
] as const satisfies readonly (readonly [Option["disposition"], Phrase])[];
/** Deciding on those picked, all or none. Declining and blocking need why; choosing may set the days on which the member
 *  asks to be reminded, which stand empty until they give one. */
// canon:wksh9p — An option left unticked is undecided, and declining one is an act with a reason
// canon:6yerxn — A member takes every act that commits the team
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
function deciding(view: PlanView, { plan }: Known, picked: readonly string[]): View {
  const before = courtBefore(view.readings.court, OPS.decideOptions.name);
  const dated = plan.options
    .filter(({ option }) => picked.includes(String(option)))
    .flatMap(({ option, dates }) =>
      dates
        .filter(({ onClock, sourceEnded }) => onClock === null && sourceEnded === null)
        .map(({ date, says }) => ({ option: String(option), date, says, name: `on-${option}-${date}` })),
    );
  return layout(
    "stack",
    field({
      ...{ name: "decide-why", label: "screen.plan.decide-why", help: "screen.plan.decide-why-help" },
      ...{ takes: "lines", most: 2_000, ownWords: true },
    }),
    dated.length === 0
      ? null
      : fold(
          "decide-remind",
          "screen.plan.decide-remind",
          layout(
            "stack",
            small(said("screen.plan.decide-remind-says")),
            ...dated.map(({ name, says }) =>
              layout("stack", small(wordsOf(says)), field({ name, label: "screen.action.remind-on", takes: "day" })),
            ),
          ),
        ),
    before.note,
    layout(
      "acts",
      ...DECISIONS.map(([as, label]) =>
        act(OPS.decideOptions, {
          ...{ key: as, label, reason: "own" as const },
          ...(as === "chosen" ? { tone: "primary" as const } : { tone: "quiet" as const }),
          args: ({ typed }) => {
            const why = reasonOf(typed("decide-why"));
            if (why === null && (as === "declined" || as === "blocked"))
              return missing("screen.plan.decide-why-needed");
            const remind = dated.flatMap(({ option, date, name }) =>
              typed(name) === "" ? [] : [{ option, date, on: typed(name) }],
            );
            if (as !== "chosen" && remind.length > 0) return missing("screen.plan.remind-only-chosen");
            return {
              ...{ plan: String(plan.plan), seen: String(plan.seen), options: picked, as, why },
              remind,
            };
          },
          ...before.after,
        }),
      ),
    ),
  );
}

// canon:mfsxfm — Action plan
export function optionsShown(view: PlanView, known: Known, mayAct: boolean): View {
  const { memory, remember } = view;
  const { plan } = known;
  const alone = plan.options.find(({ option }) => String(option) === memory.alone);
  const all = inOrder(known, memory.sorted);
  return section(
    "screen.plan.options",
    layout(
      "stack",
      alone !== undefined
        ? layout(
            "stack",
            layout("sheet", lit(row(optionRow(view, known, alone, mayAct)), { brings: "keyboard" })),
            layout(
              "acts",
              press({
                key: "every-option",
                label: "screen.plan.every-option",
                means: "screen.plan.every-option-means",
                tone: "quiet",
                does: () => remember({ alone: null }),
              }),
            ),
          )
        : layout(
            "stack",
            all.length < 2
              ? null
              : oneOf({
                  ...{ name: "sort", label: "screen.plan.sort", means: "screen.plan.sort-means", all: SORTS },
                  stands: memory.sorted,
                  choose: (sorted) => remember({ sorted }),
                }),
            all.length === 0
              ? plan.withheld
                ? someWithheld(true)
                : small(said("screen.plan.options-none"))
              : mayAct
                ? rows({
                    name: PICKED,
                    rows: all.map((one) => ({ ...optionRow(view, known, one, mayAct), pick: wordsOf(one.summary) })),
                    hold: { acts: (picked) => deciding(view, known, picked) },
                  })
                : layout("sheet", ...all.map((one) => row(optionRow(view, known, one, mayAct)))),
          ),
      small(said("screen.plan.options-says")),
      !mayAct
        ? null
        : memory.writing === null
          ? layout(
              "acts",
              press({
                key: "new-option",
                label: "screen.plan.option-add",
                means: "screen.plan.option-add-means",
                icon: "add",
                does: () => beginOption(view, {}),
              }),
            )
          : writingForm(view, known),
    ),
    { means: "screen.plan.options-means" },
  );
}

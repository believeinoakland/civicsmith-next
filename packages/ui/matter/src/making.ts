// Setting an act beside rules: the act and whose it was, what it rests on, and the rules, each with whether Civicsmith has
// a list of questions for it and what the evidence shows already. No outcome is asked, nor how two things sit. The same
// form records one in the place of another. Facts an earlier determination or a machine's comparison holds are taken over;
// a reason and a note never are.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  askedHere,
  called,
  field,
  fold,
  form,
  type Given,
  gap,
  layout,
  link,
  type Missing,
  type Phrase,
  paragraph,
  press,
  type Reading,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { pickedRows, withPicked } from "./cause.ts";
import { choosingPiece, chosenRow, lookingFor, offeredRows } from "./choosing.ts";
import { chosenRests, restsOn } from "./making-rests.ts";
import {
  answersAsked,
  emptyRow,
  type Making,
  namedByEvents,
  namedByRules,
  type Picked,
  projectIn,
  type RowMade,
  type RuleMade,
  WHOLE,
} from "./making-seen.ts";
import { judgedOn, type MatterView, wording } from "./matter-seen.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  AT,
  asked,
  asText,
  choicesOf,
  choosingAtOnce,
  courtBefore,
  line,
  matterAt,
  small,
  space,
  valueIn,
} from "./parts.ts";
import { isWithheld, partOf } from "./rule-seen.ts";
import { otherDays, outcomeWord } from "./standing.ts";
import { numbersOf, partKey, thingsOf, whenIt, whichEvent } from "./things.ts";
import { besideChosen, besideFound } from "./told-apart.ts";

const FORM = "making";
const missing = (what: Phrase): Missing => ({ missing: what });
type Asked = Taken<"beginDetermination">;
type Remake = (change: Partial<Making>) => void;

const remakeOf =
  (view: MatterView, making: Making): Remake =>
  (change) =>
    view.remember({ making: { ...making, ...change } });

// ---- the act ----

/** The office whose duty it was, told from another of its name as it is chosen and once it is; an event it took part in; and
 *  what shows that the act was done. */
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:c4nwjv — A determination names one act and one or more norms, with one of five outcomes for each norm
function theAct(view: MatterView, making: Making, remake: Remake): View {
  const { office, event, shownBy, looking, inPlaceOf } = making;
  const isFixed = inPlaceOf !== null;
  return section(
    "screen.matter.the-act",
    layout(
      "stack",
      office === null ? null : strong(said("screen.matter.whose-duty")),
      office !== null
        ? isFixed
          ? layout("sheet", row({ words: office.shown, beneath: besideChosen(view.readings.officeApart) }))
          : chosenRow(
              "office",
              office.shown,
              () => remake({ office: null, event: null }),
              besideChosen(view.readings.officeApart),
            )
        : lookingFor({
            slot: "office",
            label: "screen.matter.look-office",
            looking,
            look: (next) => remake({ looking: next }),
            found: view.readings.bodies,
            all: (found) => {
              const beside = besideFound(found);
              return {
                offered: found.items.map((one) => ({
                  key: String(one.id),
                  shown: strong(called(one.label)),
                  says: beside(one),
                  take: () => remake({ office: { id: String(one.id), shown: called(one.label) }, looking: null }),
                })),
                isWhole: found.next === null,
              };
            },
          }),
      office === null
        ? null
        : event !== null
          ? together(
              strong(said("screen.matter.which-event")),
              isFixed
                ? layout("sheet", row({ words: event.shown }))
                : chosenRow("event", event.shown, () => remake({ event: null })),
            )
          : itsEvents(view, office.id, remake),
      shownBy.length === 0 ? null : strong(said("screen.matter.act-shown-by")),
      pickedRows("act", shownBy, (all) => remake({ shownBy: all })),
      choosingPiece(view, making, remake, {
        slot: "act",
        label: "screen.matter.look-shows",
        take: (piece) => ({ shownBy: withPicked(shownBy, piece) }),
      }),
    ),
  );
}
/** The events the record holds of an office, one of which is the act. An act is recorded on the timeline first. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
function itsEvents(view: MatterView, office: string, remake: Remake): View {
  return layout(
    "stack",
    strong(said("screen.matter.which-event")),
    state(asked(view.readings.events), (all) => {
      const { items, next } = all.given;
      const things = thingsOf(all, namedByEvents);
      const labels = things.read("labels");
      const numbers = (id: string): readonly string[] => {
        const read = things.read("numbered", id);
        return read.is === "read" ? numbersOf(read.value) : [];
      };
      return together(
        items.length === 0
          ? small(said("screen.matter.no-event"))
          : offeredRows(
              "event",
              items.map((event) => {
                const which = whichEvent(event, labels.is === "read" ? labels.value : null, office, numbers);
                const shown = line(which, whenIt(event));
                return {
                  key: String(event.id),
                  shown: strong(which),
                  says: whenIt(event),
                  take: () => remake({ event: { id: String(event.id), shown } }),
                };
              }),
            ),
        next === null ? null : small(said("screen.find.look-more")),
      );
    }),
    layout(
      "links",
      link(screenAddress(AT.timeline, { subject: office }), withIcon("timeline", said("screen.matter.record-event"))),
    ),
  );
}

// ---- the rules ----

/** Looking for a rule the team holds. One whose text isn't held measures nothing. */
// canon:7fzqj5 — A cited or not-found entry is never a measure, and its in-force answer is undetermined
function anotherRule(view: MatterView, making: Making, remake: Remake): View {
  const { looking, rules, next: count } = making;
  return lookingFor({
    slot: "rule",
    label: rules.length === 0 ? "screen.matter.look-rule" : "screen.matter.look-rule-more",
    looking,
    look: (next) => remake({ looking: next }),
    found: view.readings.rules,
    all: ({ items, next }) => ({
      offered: items.map((norm) => {
        const shown = called(asText(norm.citation));
        const { held } = norm;
        return {
          key: String(norm.id),
          shown: strong(shown),
          says:
            held.state !== "text"
              ? said("screen.matter.rule-no-text")
              : norm.supersededBy === null
                ? null
                : said("screen.matter.rule-superseded"),
          take:
            held.state !== "text"
              ? null
              : () =>
                  remake({
                    looking: null,
                    next: count + 1,
                    rules: [
                      ...rules,
                      {
                        key: `r${count}`,
                        norm: String(norm.id),
                        shown,
                        texts: [...new Set(held.text.map(({ document }) => String(document)))],
                        portion: null,
                        rows: [],
                        found: [],
                      },
                    ],
                  }),
        };
      }),
      isWhole: next === null,
    }),
  });
}

/** What an answer that isn't asked for yet reads as. */
const loadingNow = { is: "waiting" } as const;
type Now = Answer<"readNormAnswers">["norm"];
/** What was read of the rules chosen: their names, and what the evidence shows of each and the act. */
const readOfRules = (view: MatterView, making: Making) => {
  const parts = asked(view.readings.parts);
  const things =
    parts.is === "read" ? thingsOf(parts.value, namedByRules(making, projectIn(view.address, making))) : null;
  return { parts, things };
};
const answersOf = (view: MatterView, making: Making, rule: RuleMade): Reading<Now> | null => {
  const asks = answersAsked(making, projectIn(view.address, making), rule);
  const { parts, things } = readOfRules(view, making);
  if (asks === null) return null;
  return things === null
    ? parts.is === "read"
      ? loadingNow
      : parts
    : things.read("answers", partKey({ norm: asks.norm, portion: asks.portion }));
};
const shownNow = (view: MatterView, making: Making, rule: RuleMade): Now | null =>
  valueIn(answersOf(view, making, rule) ?? undefined);
/** Why a rule may not be set beside this act, as the record shows it: it wasn't in force that day, or another overrode the
 *  part that is meant. The norm's own answer doesn't tell whether that one binds the office, on which it turns, so the
 *  program tells of that once it is asked. */
const notThen = (now: Now | null): Phrase | null =>
  now?.inForce?.answer === "not_in_force"
    ? "screen.matter.not-in-force-then"
    : now?.inForce?.answer === "overridden"
      ? "screen.matter.overridden-then"
      : null;

/** What is known of a rule and the act before anything is recorded: whether there is a list for it, or why not; how it
 *  reads, where something was laid for the same act already; that it didn't apply that day, when it can't be named; and what
 *  a comparison found for its questions. In the place of one whose finding fell nothing says how it reads: while that is
 *  so, what the documents show stands on the page alone, in its own layer. */
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
function knownAlready(
  view: MatterView,
  making: Making,
  { found }: RuleMade,
  reading: Reading<Now> | null,
): View | null {
  const { things } = readOfRules(view, making);
  if (reading === null) return null;
  const hasFallen = valueIn(judgedOn(view))?.judged.standing.is === "undetermined";
  return state(reading, (now) => {
    const { shows, list: by, reads, answers } = now;
    const none = "none" in shows ? shows.none : null;
    const why = notThen(now);
    const isLaid = answers.some(({ laid }) => laid.length > 0);
    return layout(
      "stack",
      why === null ? null : layout("note", said(why)),
      by !== null
        ? small(said({ key: "screen.matter.has-list", values: { title: by.title } }))
        : none === null || none === "withheld"
          ? null
          : small(said(codeWord("norm-answers", none))),
      isWithheld(now)
        ? gap("withheld")
        : !isLaid || reads === null || hasFallen
          ? null
          : together(
              paragraph(said("screen.matter.reads-now"), space, outcomeWord(reads, partOf(now))),
              things === null ? null : otherDays(things, making.event?.id ?? null, now),
            ),
      ...answers.flatMap(({ question, asks }) => {
        const its = found.filter((one) => one.question === question);
        return its.length === 0
          ? []
          : [together(strong(called(asks)), layout("stack", ...its.map(({ shown }) => shown)))];
      }),
      found.length === 0 ? null : small(said("screen.matter.found-says")),
    );
  });
}

/** One rule: the part of it that is meant; what is known of it already; and, where there is no list for it, its words
 *  beside what was done. */
// canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
function oneRule(view: MatterView, making: Making, remake: Remake, rule: RuleMade): View {
  const change = (to: Partial<RuleMade>): void =>
    remake({ rules: making.rules.map((one) => (one.key === rule.key ? { ...one, ...to } : one)) });
  const { parts, things } = readOfRules(view, making);
  const read = things === null ? (parts.is === "read" ? loadingNow : parts) : things.read("norm", rule.norm);
  const isMeant = rule.portion !== null || !hasParts(view, making, rule.norm);
  const known = isMeant ? answersOf(view, making, rule) : null;
  const hasNoList = valueIn(known ?? undefined)?.list === null;
  const paths = [...new Set((valueIn(read)?.portions ?? []).map(({ path }) => String(path)))];
  return section(
    { thing: rule.shown },
    layout(
      "stack",
      paths.length === 0
        ? choicesOf([read, false]).instead
        : choosingAtOnce({
            name: `portion-${rule.key}`,
            label: "screen.matter.which-part",
            all: [
              { value: WHOLE, words: said("screen.matter.whole-rule") },
              ...paths.map((path) => ({
                value: path,
                words: said({ key: "screen.standard.provision", values: { path } }),
              })),
            ],
            stands: rule.portion,
            choose: (portion) => change({ portion }),
            ...(paths.length > 4 && { menu: true as const }),
          }),
      knownAlready(view, making, rule, known),
      ...rule.rows.map((one) =>
        oneRow(view, making, remake, rule, one, (to) =>
          change({ rows: rule.rows.map((other) => (other.key === one.key ? { ...other, ...to } : other)) }),
        ),
      ),
      !hasNoList
        ? null
        : layout(
            "acts",
            press({
              key: `row-${rule.key}`,
              label: rule.rows.length === 0 ? "screen.matter.set-beside-done" : "screen.matter.compare-more",
              means: "screen.matter.compare-more-means",
              does: () =>
                remake({
                  next: making.next + 1,
                  rules: making.rules.map((one) =>
                    one.key === rule.key
                      ? { ...one, rows: [...one.rows, emptyRow(`${rule.key}-${making.next}`)] }
                      : one,
                  ),
                }),
            }),
          ),
      layout(
        "acts",
        press({
          key: `drop-${rule.key}`,
          label: "screen.matter.drop-rule",
          means: "screen.matter.drop-rule-means",
          tone: "quiet",
          does: () => remake({ rules: making.rules.filter(({ key }) => key !== rule.key) }),
        }),
      ),
    ),
  );
}
function oneRow(
  view: MatterView,
  making: Making,
  remake: Remake,
  rule: RuleMade,
  one: RowMade,
  change: (to: Partial<RowMade>) => void,
): View {
  const withRow = (to: Partial<RowMade>): Partial<Making> => ({
    rules: making.rules.map((other) =>
      other.key === rule.key
        ? { ...other, rows: other.rows.map((each) => (each.key === one.key ? { ...each, ...to } : each)) }
        : other,
    ),
  });
  const sides = making.side === null ? null : valueIn(view.readings.sides);
  const nearBy = (side: "requires" | "did", words: Phrase) => {
    const document = sides?.[side].document?.id;
    return document === undefined ? [] : [{ document: String(document), words }];
  };
  return subsection(
    "screen.matter.what-is-compared",
    layout(
      "stack",
      one.requires !== null
        ? together(
            strong(said("screen.matter.asks")),
            chosenRow(`req-${one.key}`, one.requires.shown, () => change({ requires: null })),
          )
        : choosingPiece(view, making, remake, {
            slot: `req-${one.key}`,
            label: "screen.matter.look-asks",
            near: [
              ...rule.texts.map((document) => ({ document, words: "screen.matter.in-its-text" as const })),
              ...nearBy("requires", "screen.matter.in-the-side"),
            ],
            take: (requires) => withRow({ requires }),
          }),
      choosingAtOnce({
        name: `how-${one.key}`,
        label: "screen.matter.did-shown",
        all: [
          { value: "piece", words: said("screen.matter.did-by-piece") },
          { value: "calculation", words: said("screen.matter.did-by-count") },
          { value: "none", words: said("screen.matter.did-unshown") },
        ],
        stands: one.how,
        choose: (value) =>
          change({ how: value === "piece" || value === "calculation" || value === "none" ? value : null }),
      }),
      one.how !== "piece"
        ? null
        : one.did !== null
          ? together(
              strong(said("screen.matter.did")),
              chosenRow(`did-${one.key}`, one.did.shown, () => change({ did: null })),
            )
          : choosingPiece(view, making, remake, {
              slot: `did-${one.key}`,
              label: "screen.matter.look-did",
              near: nearBy("did", "screen.matter.in-the-side"),
              take: (did) => withRow({ did }),
            }),
      one.how === "calculation" ? counted(view, one, change) : null,
      field({ name: `note-${one.key}`, label: "screen.matter.row-note", takes: "lines", ownWords: true, most: 500 }),
      layout(
        "acts",
        press({
          key: `drop-${one.key}`,
          label: "screen.matter.drop-row",
          means: "screen.matter.take-out-means",
          tone: "quiet",
          does: () =>
            remake({
              rules: making.rules.map((other) =>
                other.key === rule.key ? { ...other, rows: other.rows.filter(({ key }) => key !== one.key) } : other,
              ),
            }),
        }),
      ),
    ),
  );
}
/** What was done over many acts, by a calculation that says out of how many. */
function counted(view: MatterView, one: RowMade, change: (to: Partial<RowMade>) => void): View {
  const reading = asked(view.readings.calculations);
  const all = valueIn(reading)?.items ?? [];
  const { beside, instead } = choicesOf([reading, (valueIn(reading)?.next ?? null) !== null]);
  return all.length === 0
    ? (instead ?? small(said("screen.matter.no-calculation")))
    : together(
        choosingAtOnce({
          name: `calculation-${one.key}`,
          label: "screen.matter.which-calculation",
          help: "screen.matter.which-calculation-help",
          all: all.map(({ id, question }) => ({ value: String(id), words: called(question) })),
          stands: one.calculation,
          choose: (calculation) => change({ calculation }),
          menu: true,
        }),
        beside,
      );
}

// ---- what is given ----

/** Everything the form gives, or the first thing that is missing of it. */
function given(view: MatterView, making: Making, from: Given): Omit<Asked, "project"> | Missing {
  const { office, event, shownBy, rules, comparison } = making;
  if (office === null) return missing("screen.matter.office-needed");
  if (event === null) return missing("screen.matter.event-needed");
  if (shownBy.length === 0) return missing("screen.matter.shown-needed");
  const findings = chosenRests(view, from);
  if (findings.length === 0) return missing("screen.matter.finding-needed");
  if (rules.length === 0) return missing("screen.matter.rule-needed");
  const norms = rules.map((rule) => ruleGiven(view, making, rule, from));
  const lacks = norms.find((one) => "missing" in one);
  if (lacks !== undefined && "missing" in lacks) return lacks;
  return {
    act: { event: event.id, office: office.id, shownBy: shownBy.map(bare) },
    findings,
    norms: norms as Asked["norms"],
    cause: null,
    comparison,
  };
}
const bare = ({ document, address }: Picked) => ({ document, address });
function ruleGiven(view: MatterView, making: Making, rule: RuleMade, from: Given): Asked["norms"][number] | Missing {
  const { norm, portion, rows } = rule;
  if (portion === null && hasParts(view, making, norm)) return missing("screen.matter.part-needed");
  if (shownNow(view, making, rule)?.inForce?.answer === "not_in_force") return missing("screen.matter.not-then-needed");
  const all = rows.map((one): Asked["norms"][number]["rows"][number] | Missing => {
    if (one.requires === null) return missing("screen.matter.asks-needed");
    if (
      one.how === null ||
      (one.how === "piece" && one.did === null) ||
      (one.how === "calculation" && one.calculation === null)
    )
      return missing("screen.matter.did-needed");
    return {
      requires: bare(one.requires),
      did:
        one.how === "piece" && one.did !== null
          ? { piece: bare(one.did) }
          : one.how === "calculation" && one.calculation !== null
            ? { calculation: one.calculation }
            : null,
      note: wording(from, `note-${one.key}`),
    };
  });
  const lacks = all.find((one) => "missing" in one);
  if (lacks !== undefined && "missing" in lacks) return lacks;
  return {
    norm,
    portion: portion === null || portion === WHOLE ? null : portion,
    rows: all as Asked["norms"][number]["rows"],
  };
}
/** Whether a rule has parts of which one could be meant, so that the member says which. */
const hasParts = (view: MatterView, making: Making, norm: string): boolean =>
  (valueIn(readOfRules(view, making).things?.read("norm", norm))?.portions.length ?? 0) > 0;

// ---- the form ----

/** The whole form, for a project the member takes part in, and beneath it what was asked about the act: that has fields and
 *  acts of its own, in which Enter must not send the determination. */
export const makingForm = (view: MatterView, making: Making, project: string): View =>
  together(theForm(view, making, project), askedHere(view, ["comparison"]));
function theForm(view: MatterView, making: Making, project: string): View {
  const remake = remakeOf(view, making);
  const { rules, inPlaceOf } = making;
  const op = inPlaceOf === null ? "begin_determination" : "supersede_determination";
  const court = courtBefore(view.readings.court, op);
  const shared = {
    tone: "primary" as const,
    ...court.after,
    then: ({ written: { determination } }: { readonly written: { readonly determination: unknown } }): void => {
      view.remember({ making: null });
      view.go(matterAt(String(determination)));
    },
  };
  return form(
    theAct(view, making, remake),
    restsOn(view, making),
    section(
      "screen.matter.the-rules",
      layout("stack", layout("note", said("screen.matter.never-one-verdict")), anotherRule(view, making, remake)),
    ),
    ...rules.map((rule) => oneRule(view, making, remake, rule)),
    small(said("screen.matter.never-edited"), said("screen.matter.no-significance")),
    court.note,
    layout(
      "acts",
      inPlaceOf === null
        ? act(OPS.beginDetermination, {
            key: FORM,
            reason: "none",
            ...shared,
            args: (from) => {
              const all = given(view, making, from);
              return "missing" in all ? all : { project, ...all };
            },
          })
        : act(OPS.supersede, {
            key: FORM,
            ...shared,
            args: (from) => {
              const by = given(view, making, from);
              return "missing" in by
                ? by
                : { determination: inPlaceOf, by, reason: { words: from.reason, drafted: null } };
            },
          }),
      inPlaceOf === null
        ? null
        : press({
            key: "leave",
            label: "screen.matter.leave-form",
            means: "screen.matter.leave-form-means",
            tone: "quiet",
            does: () => view.remember({ making: null }),
          }),
    ),
    askTheAssistant(view, making, project),
  );
}

/** Having the act compared with the rules chosen, which is asked of the member who asks: they do it, or start the
 *  assistant on it. It says no outcome. */
// canon:dwfzth — An AI's comparison of an act against a norm settles nothing: that the norm was broken or followed is only a proposal
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
function askTheAssistant(view: MatterView, { event, office, rules }: Making, project: string): View | null {
  if (event === null || office === null || rules.length === 0 || !view.offers(OPS.askForComparison)) return null;
  return fold(
    "ask-comparison",
    "screen.matter.have-compared",
    layout(
      "stack",
      small(said("screen.matter.have-compared-says")),
      act(OPS.askForComparison, {
        reason: "none",
        args: () => ({
          project,
          event: event.id,
          office: office.id,
          norms: rules.map(({ norm, portion }) => ({
            norm,
            portion: portion === null || portion === WHOLE ? null : portion,
          })),
        }),
      }),
    ),
  );
}

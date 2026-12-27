// Making a determination: the act and whose it was, what it rests on, each rule it is judged against with an outcome of its
// own, and why it fell short, where that is shown. The same form records one in the place of another. Facts an earlier
// determination or a machine's comparison holds are taken over; an outcome and a reason never are.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  fold,
  form,
  type Given,
  layout,
  link,
  type Missing,
  type Phrase,
  press,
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
  written,
} from "@civicsmith/ui-shell";
import { choosingPiece, chosenRow, lookingFor, offeredRows, type Remake } from "./choosing.ts";
import { chosenRests, restsOn } from "./making-rests.ts";
import { emptyRow, type Making, namedByNames, type Picked, type RowMade, type RuleMade, WHOLE } from "./making-seen.ts";
import type { MatterView } from "./matter-seen.ts";
import { wording } from "./matter-seen.ts";
import { nowNaming, whomIn } from "./naming.ts";
import { OPS, type Taken } from "./ops.ts";
import { AT, asked, asText, choicesOf, choosingAtOnce, courtBefore, line, matterAt, small, valueIn } from "./parts.ts";
import { thingsOf, whenIt } from "./things.ts";

const FORM = "making";
const missing = (what: Phrase): Missing => ({ missing: what });
type Asked = Taken<"determine">;

const remakeOf =
  (view: MatterView, making: Making): Remake =>
  (change) =>
    view.remember({ making: { ...making, ...change } });

// ---- the act ----

/** The office whose duty is judged, an event it took part in, and what shows that the act was done. */
// canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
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
          ? layout("sheet", row({ words: office.shown }))
          : chosenRow("office", office.shown, () => remake({ office: null, event: null }))
        : lookingFor({
            slot: "office",
            label: "screen.matter.look-office",
            looking,
            look: (next) => remake({ looking: next }),
            found: view.readings.bodies,
            all: ({ items, next }) => ({
              offered: items.map(({ id, label, kind }) => ({
                key: String(id),
                shown: strong(called(label)),
                says: said(codeWord("entities", kind)),
                take: () => remake({ office: { id: String(id), shown: called(label) }, looking: null }),
              })),
              isWhole: next === null,
            }),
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
      pieces("act", shownBy, (all) => remake({ shownBy: all })),
      choosingPiece(view, making, remake, {
        slot: "act",
        label: "screen.matter.look-shows",
        take: (piece) => ({ shownBy: [...shownBy, piece] }),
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
    state(asked(view.readings.events), ({ items, next }) =>
      together(
        items.length === 0
          ? small(said("screen.matter.no-event"))
          : offeredRows(
              "event",
              items.map((event) => {
                const shown = line(said(codeWord("time", event.kind)), whenIt(event));
                return {
                  key: String(event.id),
                  shown: strong(said(codeWord("time", event.kind))),
                  says: whenIt(event),
                  take: () => remake({ event: { id: String(event.id), shown } }),
                };
              }),
            ),
        next === null ? null : small(said("screen.find.look-more")),
      ),
    ),
    layout(
      "links",
      link(screenAddress(AT.timeline, { subject: office }), withIcon("timeline", said("screen.matter.record-event"))),
    ),
  );
}
/** The passages chosen so far, each to be taken out again. */
const pieces = (slot: string, all: readonly Picked[], keep: (all: readonly Picked[]) => void): View | null =>
  all.length === 0
    ? null
    : layout(
        "sheet",
        ...all.map((one) =>
          row({
            key: `${slot}-${one.document}-${one.address}`,
            words: one.shown,
            end: press({
              key: `out-${slot}-${one.address}`,
              label: "screen.matter.take-out",
              means: "screen.matter.take-out-means",
              tone: "quiet",
              does: () => keep(all.filter((other) => other !== one)),
            }),
          }),
        ),
      );

// ---- the rules ----

const OUTCOMES = ["compliant", "noncompliant", "unclear"] as const;
const READINGS = ["aligns", "diverges", "open"] as const;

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
                        rows: [emptyRow(`r${count}-0`)],
                        outcome: null,
                      },
                    ],
                  }),
        };
      }),
      isWhole: next === null,
    }),
  });
}

/** One rule: the part of it that is meant, what it asks beside what was done, and the outcome against it. */
// canon:n6hchy — Reaching a determination: a machine comparison, a member's outcome per norm
function oneRule(view: MatterView, making: Making, remake: Remake, rule: RuleMade): View {
  const change = (to: Partial<RuleMade>): void =>
    remake({ rules: making.rules.map((one) => (one.key === rule.key ? { ...one, ...to } : one)) });
  const parts = asked(view.readings.parts);
  const read = parts.is === "read" ? thingsOf(parts.value, namedByNames).read("norm", rule.norm) : parts;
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
      ...rule.rows.map((one, at) =>
        oneRow(view, making, remake, rule, one, at, (to) =>
          change({ rows: rule.rows.map((other) => (other.key === one.key ? { ...other, ...to } : other)) }),
        ),
      ),
      layout(
        "acts",
        press({
          key: `row-${rule.key}`,
          label: "screen.matter.compare-more",
          means: "screen.matter.compare-more-means",
          does: () =>
            remake({
              next: making.next + 1,
              rules: making.rules.map((one) =>
                one.key === rule.key ? { ...one, rows: [...one.rows, emptyRow(`${rule.key}-${making.next}`)] } : one,
              ),
            }),
        }),
      ),
      choosingAtOnce({
        name: `outcome-${rule.key}`,
        label: "screen.matter.outcome",
        help: "screen.matter.outcome-help",
        all: OUTCOMES.map((value) => ({ value, words: said(codeWord("determinations", value)) })),
        stands: rule.outcome,
        choose: (value) => change({ outcome: OUTCOMES.find((one) => one === value) ?? null }),
      }),
      rule.outcome === "unclear" ? leftOpen(view, rule) : null,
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
  at: number,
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
      field({
        name: `reading-${one.key}`,
        label: "screen.matter.how-they-sit",
        takes: { one: READINGS.map((value) => ({ value, words: said(codeWord("determinations", value)) })) },
        choices: "plain",
      }),
      field({ name: `note-${one.key}`, label: "screen.matter.row-note", takes: "lines", ownWords: true, most: 500 }),
      at === 0
        ? null
        : layout(
            "acts",
            press({
              key: `drop-${one.key}`,
              label: "screen.matter.drop-row",
              means: "screen.matter.take-out-means",
              tone: "quiet",
              does: () =>
                remake({
                  rules: making.rules.map((other) =>
                    other.key === rule.key
                      ? { ...other, rows: other.rows.filter(({ key }) => key !== one.key) }
                      : other,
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
/** The questions an unclear outcome leaves open: those the project has open, or one asked by this very act. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
function leftOpen(view: MatterView, rule: RuleMade): View {
  const reading = asked(view.readings.questions);
  const open = (valueIn(reading)?.items ?? []).filter(({ state: is }) => is === "open");
  const { beside, instead } = choicesOf([reading, (valueIn(reading)?.next ?? null) !== null]);
  const name = `ask-${rule.key}`;
  return layout(
    "stack",
    open.length === 0
      ? instead
      : field({
          name: `open-${rule.key}`,
          label: "screen.matter.left-open",
          takes: { any: open.map(({ question, words }) => ({ value: String(question), words: written(words) })) },
        }),
    open.length === 0 ? null : beside,
    field({
      name,
      label: "screen.matter.ask-new",
      help: "screen.matter.ask-new-help",
      takes: "lines",
      ownWords: true,
      most: 500,
      paused: (words) => view.remember({ naming: nowNaming(view.memory.naming, FORM, name, words) }),
    }),
  );
}

// ---- what is given ----

/** Everything the form gives, or the first thing that is missing of it. */
function given(view: MatterView, making: Making, from: Given): Omit<Asked, "project"> | Missing {
  const { office, event, shownBy, rules, comparison } = making;
  if (office === null) return missing("screen.matter.office-needed");
  if (event === null) return missing("screen.matter.event-needed");
  if (shownBy.length === 0) return missing("screen.matter.shown-needed");
  const findings = chosenRests(view, making, from);
  if (findings.length === 0) return missing("screen.matter.finding-needed");
  if (rules.length === 0) return missing("screen.matter.rule-needed");
  const norms = rules.map((rule) => normGiven(view, rule, from));
  const lacks = norms.find((one) => "missing" in one);
  if (lacks !== undefined && "missing" in lacks) return lacks;
  const cause = wording(from, "cause");
  const isBroken = rules.some(({ outcome }) => outcome === "noncompliant");
  if (isBroken && cause !== null && making.causeBy.length === 0) return missing("screen.matter.cause-shown-needed");
  return {
    act: { event: event.id, office: office.id, shownBy: shownBy.map(bare) },
    findings,
    norms: norms as Asked["norms"],
    cause:
      isBroken && cause !== null
        ? { says: cause, shownBy: making.causeBy.map((piece) => ({ piece: bare(piece) })) }
        : null,
    comparison,
  };
}
const bare = ({ document, address }: Picked) => ({ document, address });
function normGiven(view: MatterView, rule: RuleMade, from: Given): Asked["norms"][number] | Missing {
  const { norm, portion, outcome, rows } = rule;
  if (outcome === null) return missing("screen.matter.outcome-needed");
  const all = rows.map((one): Asked["norms"][number]["rows"][number] | Missing => {
    const reading = READINGS.find((is) => is === from.chosen(`reading-${one.key}`));
    if (one.requires === null) return missing("screen.matter.asks-needed");
    if (
      one.how === null ||
      (one.how === "piece" && one.did === null) ||
      (one.how === "calculation" && one.calculation === null)
    )
      return missing("screen.matter.did-needed");
    if (reading === undefined) return missing("screen.matter.reading-needed");
    return {
      requires: bare(one.requires),
      did:
        one.how === "piece" && one.did !== null
          ? { piece: bare(one.did) }
          : one.how === "calculation" && one.calculation !== null
            ? { calculation: one.calculation }
            : null,
      reading,
      note: wording(from, `note-${one.key}`),
    };
  });
  const lacks = all.find((one) => "missing" in one);
  if (lacks !== undefined && "missing" in lacks) return lacks;
  if (portion === null && hasParts(view, norm)) return missing("screen.matter.part-needed");
  const asks = outcome === "unclear" ? wording(from, `ask-${rule.key}`) : null;
  const questions =
    outcome !== "unclear"
      ? []
      : [
          ...from.ticked(`open-${rule.key}`).map((question) => ({ question })),
          ...(asks === null ? [] : [{ ask: asks, acknowledged: whomIn(view, FORM).meant(from) }]),
        ];
  if (outcome === "unclear" && questions.length === 0) return missing("screen.matter.question-needed");
  return {
    norm,
    portion: portion === null || portion === WHOLE ? null : portion,
    outcome,
    rows: all as Asked["norms"][number]["rows"],
    questions,
  };
}
/** Whether a rule has parts of which one could be meant, so that the member says which. */
const hasParts = ({ readings }: MatterView, norm: string): boolean => {
  const parts = valueIn(readings.parts);
  return parts !== null && (valueIn(thingsOf(parts, namedByNames).read("norm", norm))?.portions.length ?? 0) > 0;
};

// ---- the form ----

/** The whole form, for a project the member takes part in. */
export function makingForm(view: MatterView, making: Making, project: string): View {
  const remake = remakeOf(view, making);
  const { rules, causeBy, inPlaceOf } = making;
  const op = inPlaceOf === null ? "determine" : "supersede_determination";
  const court = courtBefore(view.readings.court, op);
  const whom = whomIn(view, FORM);
  const isBroken = rules.some(({ outcome }) => outcome === "noncompliant");
  const shared = {
    tone: "primary" as const,
    ...court.after,
    ...whom.onRefused,
    then: ({ written: { determination } }: { readonly written: { readonly determination: unknown } }): void => {
      view.remember({ making: null, naming: null });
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
    !isBroken
      ? null
      : section(
          "screen.matter.why-it-fell-short",
          layout(
            "stack",
            layout("note", said("screen.matter.cause-only-shown")),
            field({ name: "cause", label: "screen.matter.cause", takes: "lines", ownWords: true, most: 2000 }),
            pieces("cause", causeBy, (all) => remake({ causeBy: all })),
            choosingPiece(view, making, remake, {
              slot: "cause",
              label: "screen.matter.look-cause",
              take: (piece) => ({ causeBy: [...causeBy, piece] }),
            }),
          ),
        ),
    whom.shown,
    small(said("screen.matter.never-edited")),
    small(said("screen.matter.no-significance")),
    court.note,
    layout(
      "acts",
      inPlaceOf === null
        ? act(OPS.determine, {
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
            does: () => view.remember({ making: null, naming: null }),
          }),
    ),
    askTheAssistant(view, making, project),
  );
}

/** Having the act set beside the rules chosen, which is asked of the member who asks: they do it, or start the
 *  assistant on it. It says no outcome. */
// canon:dwfzth — A machine comparison of an act against a norm never yields a breach, a verdict or a determination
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

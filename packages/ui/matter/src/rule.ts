// One rule beside the act: Civicsmith's statement whole, or why there is none; what is missing; the questions it turns
// on; its own words, and what was done beside them; whether it was in force and whom it binds; what it read before; and
// how it was worked out.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  changed,
  day,
  facts,
  fold,
  layout,
  list,
  moment,
  type Phrase,
  paragraph,
  row,
  said,
  section,
  strong,
  thing,
  together,
  turnedAway,
  undetermined,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { besideDone } from "./again.ts";
import { daysSaid, type Of, whyWord } from "./answer-shown.ts";
import { askingForm, askingPress } from "./asking.ts";
import { dateShown, fromUntil } from "./dates.ts";
import { editionSays } from "./edition-says.ts";
import { figureText } from "./figures.ts";
import { missingPlace, questionPlace } from "./laying-seen.ts";
import { hasMoved, type Judged, type Known, type MatterView } from "./matter-seen.ts";
import type { Answer } from "./ops.ts";
import {
  asText,
  byWhom,
  firstOf,
  joined,
  line,
  sentences,
  small,
  space,
  theRest,
  untold,
  wentFrom,
  wordsOf,
} from "./parts.ts";
import { questionForm, questionShown, waitsIn, waysToLay } from "./question.ts";
import { hadKey, isWithheld, type Rule, ruleKey, workedOut } from "./rule-seen.ts";
import { otherDays, outcomeOf, outcomeWord, ruleOf, untoldOf } from "./standing.ts";
import { isTelling } from "./telling-seen.ts";
import {
  documentNamed,
  entityNamed,
  itsWords,
  normNamed,
  pieceShown,
  plain,
  questionNamed,
  type Things,
  whenIt,
  whichEvent,
} from "./things.ts";

type Row = Rule["rows"][number];
type NotStated = Extract<Rule["shows"], { readonly none: unknown }>["none"];
type Undetermined = Extract<NonNullable<ReturnType<typeof workedOut>>["worked"]["states"], { is: "undetermined" }>;
type Missing = Undetermined["missing"][number];

// ---- whether it applied, and what was done ----

/** Whether a rule was in force on the day of the act, and why. An undetermined answer says its reason, and what is
 *  withheld says so. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
// canon:z17m3g — "In force on this date?" has four answers, each with its reason
function forceOf(things: Things, act: Judged["act"], { norm, portion, inForce }: Rule): View {
  if (inForce === null) return untoldOf(act);
  const { answer, reason } = inForce;
  const names = (ids: readonly unknown[]): View => joined(ids.map((id) => normNamed(things, String(id))));
  const because = ((): View => {
    if ("covered" in reason) {
      const { start, end } = reason.covered;
      const bound = (one: typeof start): View | null =>
        !one.stated ? null : "date" in one ? dateShown(asText(one.date.value)) : said("screen.matter.day-of-an-event");
      return fromUntil(bound(start), bound(end));
    }
    if ("knownThrough" in reason) return said("screen.matter.known-through");
    if ("excludedBy" in reason)
      return said(reason.excludedBy === "start" ? "screen.standard.before-start" : "screen.standard.after-end");
    if ("overriddenBy" in reason)
      return together(said("screen.standard.overridden-by"), space, names([reason.overriddenBy.norm]));
    if ("boundNotStated" in reason && reason.lastKnown !== undefined)
      return together(said("screen.standard.last-known"), space, dateShown(asText(reason.lastKnown.on)));
    if ("boundNotStated" in reason)
      return said(reason.boundNotStated === "start" ? "screen.standard.start-untold" : "screen.standard.end-untold");
    if ("eventUndated" in reason) return said("screen.standard.event-undated");
    if ("movedBy" in reason)
      return line(
        together(said("screen.standard.moved-elsewhere"), space, names([norm])),
        said("screen.standard.moved-text"),
        portion === null ? null : said("screen.standard.moved-provision"),
      );
    if ("partChanged" in reason) return line(said("screen.standard.part-changed"), said("screen.standard.part-text"));
    if ("takenBackBy" in reason) return said("screen.standard.taken-back");
    if ("versionsCover" in reason)
      return together(said("screen.standard.versions-cover"), space, names(reason.versionsCover));
    // One that goes by an event lost to the member, whose day can't be told, and no other version, is unsettled by that.
    const own = things.read("norm", String(norm));
    if (
      "noVersionDecides" in reason &&
      reason.noVersionDecides.every((one) => String(one) === String(norm)) &&
      own.is === "read" &&
      [own.value.norm.period.start, own.value.norm.period.end].some((one) => !one.stated && one.withdrawn === true)
    )
      return said("screen.standard.event-undated");
    if ("noVersionDecides" in reason)
      return together(said("screen.standard.no-version"), space, names(reason.noVersionDecides));
    if ("provisionWithdrawn" in reason) return said("screen.standard.provision-withdrawn");
    if ("textNotHeld" in reason) return said("screen.standard.text-not-held");
    return together(said("screen.standard.past-current"), space, dateShown(asText(reason.pastCurrentThrough)));
  })();
  return answer === "undetermined"
    ? undetermined(because)
    : line(said(codeWord("norms.in-force-answer.answer", answer)), because);
}
/** What had reversed or amended something that a rule goes by, and was withdrawn as recorded by mistake, so that the rule
 *  reads as before it: each event once, by what it was, which leads to its page, where who withdrew it can bring it back.
 *  It is told to whoever could see it, as the rule's own page tells it. */
// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function undoneOf(things: Things, { norm, inForce }: Rule): View | null {
  const read = inForce === null ? null : things.read("undone", String(norm));
  if (read?.is !== "read") return null;
  const all = new Map(
    read.value.each.flatMap((one) =>
      one.is === "read" ? one.value.undone.map((by) => [String(by.was.id), by] as const) : [],
    ),
  );
  if (all.size === 0) return null;
  return together(
    small(said("screen.standard.undone-withdrawn")),
    layout(
      "sheet",
      ...[...all].map(([id, { was, by, at }]) => {
        const name = line(whichEvent(was, null), whenIt(was));
        return row({
          key: `undone-${id}`,
          words: thing({ kind: "event", id, name, card: [name] }),
          beneath: byWhom(String(by), at),
        });
      }),
    ),
  );
}
type InForce = Extract<
  Answer<"occurrencesOf">["occurrences"][number]["derivation"]["sourceInForce"],
  { readonly answer: unknown }
>["answer"];
/** Why it can't be told whether what a duty rests on was in force, in a few words: `forceOf` says it longer and draws
 *  links, which can't stand in a list to choose from. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const whyUntold = (reason: InForce["reason"]): Phrase =>
  "boundNotStated" in reason
    ? reason.boundNotStated === "start"
      ? "screen.standard.start-untold"
      : "screen.standard.end-untold"
    : "movedBy" in reason
      ? "screen.due-date.source-moved"
      : "partChanged" in reason
        ? "screen.due-date.source-changed-in-part"
        : "overriddenBy" in reason
          ? "screen.due-date.source-displaced"
          : "takenBackBy" in reason
            ? "screen.due-date.source-taken-back"
            : "screen.due-date.force-untold";
/** Whether it binds the office. One that it is recorded as outside of doesn't. One that is only compared with says that a member's declaration alone makes it so, which
 *  doesn't settle whether it binds. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
const bindsOf = (things: Things, act: Judged["act"], norm: string, binds: Rule["binds"]): View =>
  binds === null
    ? untoldOf(act)
    : binds.answer === "undetermined"
      ? undetermined(said(codeWord("norm-binding", binds.why)))
      : binds.answer === "binds"
        ? said("screen.matter.binds")
        : binds.restsOn.some((one) => "outside" in one)
          ? said("screen.matter.outside")
          : line(said("screen.matter.compared-only"), ...declaredBy(things, norm, binds.restsOn));
/** Who declared it a benchmark, and when. */
function declaredBy(things: Things, norm: string, restsOn: NonNullable<Rule["binds"]>["restsOn"]): readonly View[] {
  const read = things.read("norm", norm);
  const ids = restsOn.flatMap((one) => ("benchmark" in one ? [String(one.benchmark)] : []));
  return read.is !== "read"
    ? []
    : read.value.whom.benchmarks
        .filter(({ id }) => ids.includes(String(id)))
        .map(({ by, at }) => byWhom(String(by), at));
}

/** That a calculation counts a figure which wasn't found as entered in the words cited for it: its result then rests on what
 *  a member entered, and is never told as the record's. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export const calculationUnfound = ({ countsUnfound }: { readonly countsUnfound?: true }): View | null =>
  countsUnfound === true ? said("screen.calculation.counts-unfound") : null;

/** What was done, on one row: a passage; what a calculation came to and out of how many, with what stands behind it; or
 *  that the record doesn't show it. */
// canon:rq3rct — Measuring conduct against a norm
export function didShown(things: Things, did: Row["did"]): View {
  if (did === null) return undetermined(said("screen.matter.because-unshown"));
  if ("piece" in did)
    return pieceShown(things, { document: String(did.piece.document), address: String(did.piece.address) });
  const { calculation, value, outOf, chosen, standings, stale } = did;
  const unfound = calculationUnfound(did);
  const lead = thing({
    kind: "calculation",
    id: String(calculation),
    name: said("screen.matter.a-calculation"),
    card: [said("screen.matter.a-calculation")],
  });
  return layout(
    "stack",
    value === null || outOf === null
      ? together(lead, space, undetermined(said("screen.money.unread")))
      : line(together(valueShown(value), space, said("screen.matter.out-of"), space, valueShown(outOf)), lead),
    small(
      stale === true
        ? changed(codeWord("determinations", "stale"))
        : stale === null
          ? undetermined(said("screen.matter.stale-untold"))
          : null,
      chosen === null ? null : said("screen.matter.figures-chosen"),
      standings === null || standings.length === 0
        ? null
        : together(
            said("screen.matter.figures-stand"),
            space,
            joined(standings.map((one) => said(codeWord("calc.standing", one)))),
          ),
    ),
    unfound === null ? null : small(unfound),
  );
}
type Value = NonNullable<Extract<Row["did"], { readonly value: unknown }>["value"]>;
/** What a calculation came to, or why it came to nothing. */
export function valueShown(value: Value): View {
  if ("figure" in value) return called(figureText(value.figure));
  if ("undetermined" in value) return undetermined(said(codeWord("calc", value.undetermined.why)));
  return "comparison" in value
    ? said(codeWord("analysis", value.comparison))
    : said({ key: "screen.calculation.rows", values: { count: value.rows } });
}
/** Its words beside what was done, by rows. Nobody says how the two sit. */
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
const rowShown = (view: MatterView, things: Things, { requires, did, note, removed }: Row): View =>
  layout(
    "box",
    strong(said("screen.matter.asks")),
    pieceShown(things, plain(requires)),
    strong(said("screen.matter.did")),
    didShown(things, did),
    note === null ? null : small(together(said("screen.matter.note"), space, wordsOf(note))),
    wentFrom(view, removed),
  );
function rowsShown(view: MatterView, things: Things, one: Rule): View | null {
  if (one.rows.length === 0) return null;
  const all = layout("stack", ...one.rows.map((each) => rowShown(view, things, each)));
  return one.list === null
    ? together(strong(said("screen.matter.beside-done")), all)
    : fold(`rows ${ruleKey(one)}`, "screen.matter.beside-done", all);
}

// ---- what is stated ----

/** Civicsmith's statement, whole and as it was given. Where it can't be had though there is an outcome, that is said, and
 *  no outcome with it. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export const stated = ({ says }: Rule): View =>
  says === null
    ? turnedAway(said("screen.matter.says-unread"))
    : layout("box", strong(said("screen.matter.states")), paragraph(called(says)));

/** Why no outcome is stated, and what a member can do about it. */
function noneStated(
  { judged: { act }, things }: Known,
  one: Rule,
  none: Exclude<NotStated, "withheld">,
  beside: ViewPart,
): View {
  const rule = normNamed(things, String(one.norm));
  const reason = one.inForce?.reason;
  const todo: Readonly<Record<typeof none, ViewPart>> = {
    no_list: beside,
    other_wording: paragraph(sentences(said("screen.matter.mend-wording"), rule)),
    other_citation: paragraph(sentences(said("screen.matter.mend-citation"), rule)),
    other_body: paragraph(sentences(said("screen.matter.mend-body"), entityNamed(things, String(act.office)))),
    words_unread: paragraph(said("screen.matter.mend-unread")),
    overridden:
      reason !== undefined && "overriddenBy" in reason
        ? paragraph(said("screen.standard.overridden-by"), space, normNamed(things, String(reason.overriddenBy.norm)))
        : null,
  };
  return layout("stack", paragraph(strong(said(codeWord("norm-answers", none)))), todo[none]);
}

/** What the outcome would need, as a rule's page names it. */
function needed(one: Rule, needs: Missing["needs"]): View {
  if (typeof needs === "string") return said(`screen.matter.missing-${needs}`);
  if ("question" in needs) {
    const asks = one.answers.find(({ question }) => question === needs.question)?.asks;
    return asks === undefined ? said("screen.matter.a-question") : called(asks);
  }
  const law = one.list?.laws.find((each) => each.law === needs.law)?.citation ?? needs.law;
  return said({ key: "screen.matter.missing-law", values: { law } });
}
const isSame = (one: Missing["needs"], other: Missing["needs"]): boolean =>
  JSON.stringify(one) === JSON.stringify(other);
/** What a member may do about one thing that is missing, and the form of it that is open there: bring something to its
 *  question, look through the record, or ask for it. One that no document answers has none: nobody answers it. */
function mended(
  view: MatterView,
  known: Known,
  one: Rule,
  needs: Missing["needs"],
): { readonly ways: View | null; readonly form: View | null } {
  const question =
    typeof needs === "string" || !("question" in needs)
      ? null
      : (one.answers.find((each) => each.question === needs.question) ?? null);
  if (question !== null && (question.form.takes === "judgment" || question.form.takes === "open"))
    return { ways: null, form: null };
  const place = missingPlace(one, needs);
  const of: Of | null = question === null ? null : { view, known, rule: one, question, mayAct: true };
  const asks = askingPress(view, known, one, needs);
  const { open } = view.memory;
  const ways = [...(of === null ? [] : waysToLay(of, place)), ...(asks === null ? [] : [asks])];
  return {
    ways: ways.length === 0 ? null : layout("acts", ...ways),
    form:
      of !== null && open?.does !== "ask"
        ? questionForm(of, place)
        : asks !== null && open?.does === "ask" && open.place === place
          ? askingForm(view, open, needed(one, needs))
          : null,
  };
}
/** The form that a member opened at something that is missing no more, or of which that isn't told to them any more: it
 *  stays until they send or close it. */
function formLeft(view: MatterView, known: Known, one: Rule, missing: readonly Missing[]): View | null {
  const { open } = view.memory;
  if (open === null || isTelling(open)) return null;
  const needs: Missing["needs"] = open.does === "ask" ? open.needs : { question: open.question };
  const isOfOne = open.place === missingPlace(one, needs) && !missing.some((each) => isSame(each.needs, needs));
  return isOfOne ? mended(view, known, one, needs).form : null;
}
/** The form that is open for a rule, wherever on it the member opened it. */
const formOpen = (view: MatterView, known: Known, one: Rule): View | null =>
  formLeft(view, known, one, []) ??
  one.answers
    .map((question) => questionForm({ view, known, rule: one, question, mayAct: true }, questionPlace(one, question)))
    .find((form) => form !== null) ??
  null;
/** Each thing that is missing: what, why, for which days, and what would tell; the team's question for it; and what a
 *  member may do about it. */
// canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
function missingShown(view: MatterView, known: Known, one: Rule, mayAct: boolean): View | null {
  const { things } = known;
  const states = workedOut(one)?.worked.states;
  const all = states?.is === "undetermined" ? states.missing : [];
  const left = mayAct ? formLeft(view, known, one, all) : null;
  if (all.length === 0) return left;
  return together(
    strong(said("screen.matter.missing")),
    // Each in a sheet of its own, so that the form of one stands beneath it.
    ...all.flatMap(({ needs, why, days, calls }, nth) => {
      const asked = one.asked.filter((each) => isSame(each.needs, needs));
      const question =
        typeof needs === "string" || !("question" in needs)
          ? null
          : (one.answers.find((each) => each.question === needs.question) ?? null);
      const { ways, form } = mayAct ? mended(view, known, one, needs) : { ways: null, form: null };
      const wanted = row({
        key: `missing-${nth}`,
        words: strong(needed(one, needs)),
        beneath: why.length === 0 ? null : line(...why.map((code) => said(whyWord(code, question)))),
        says: layout(
          "stack",
          days.length === 0 ? null : paragraph(said("screen.matter.missing-days"), space, daysSaid(days)),
          calls.length === 0
            ? null
            : paragraph(said("screen.matter.would-tell"), space, joined(calls.map(called), "; ")),
          asked.length === 0
            ? null
            : paragraph(
                said("screen.matter.asked-for-it"),
                space,
                joined(asked.map(({ question }) => questionNamed(things, String(question)))),
              ),
          ways,
        ),
      });
      return [layout("sheet", wanted), form];
    }),
    left,
  );
}

// ---- how it was worked out ----

/** By which list, where each law's words were read, and how far each record reaches. */
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
function workedOutBy(one: Rule): View | null {
  const { list: by } = one;
  if (by === null) return null;
  const shows = workedOut(one);
  return fold(
    `by-list ${ruleKey(one)}`,
    "screen.matter.by-list",
    layout(
      "stack",
      paragraph(
        said(
          shows === null
            ? { key: "screen.matter.by-list-named", values: { title: by.title } }
            : { key: "screen.matter.by-list-says", values: { title: by.title, version: shows.by.version } },
        ),
      ),
      list(
        [by, ...by.laws].map(({ title, citation, basis }) =>
          line(called(title), called(citation), said({ key: "screen.matter.list-read", values: { basis } })),
        ),
      ),
      shows === null || shows.reaches.length === 0
        ? null
        : list(
            shows.reaches.map(({ record, to }) =>
              together(called(record), called(" – "), said("screen.matter.reaches"), space, day(to)),
            ),
          ),
    ),
  );
}

/** That an office is part of the body whose list this is, though no end of that is recorded. */
function stillPartOf(things: Things, id: string): View {
  const read = things.read("line", id);
  if (read.is !== "read") return small(said("screen.matter.still-part-unread"), untold(read));
  const {
    given,
    each: [labels = { is: "waiting" }],
  } = read.value;
  const bodyNamed = (entity: string): View => {
    const label = labels.is === "read" ? (labels.value.find((one) => String(one.id) === entity)?.label ?? null) : null;
    const name = label === null ? said("screen.matter.somebody") : called(label);
    return thing({ kind: "entity", id: entity, name, card: [name, said("screen.matter.entity-card")] });
  };
  return small(
    "entity" in given.from ? bodyNamed(String(given.from.entity)) : null,
    said("screen.matter.still-part"),
    together(bodyNamed(String(given.to.entity)), called(".")),
    said("screen.matter.still-part-record"),
  );
}

// ---- what it read before ----

/** Each outcome it had, from when to when, and what changed it. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
function hadShown(view: MatterView, things: Things, one: Rule): View | null {
  const { had, answers } = one;
  if (isWithheld(one) || had.length === 0) return null;
  const key = hadKey(one);
  return fold(
    `had ${ruleKey(one)}`,
    "screen.matter.outcomes-had",
    layout(
      "stack",
      layout(
        "sheet",
        ...firstOf(had, key, view.memory.whole).map(({ outcome, part, from, until, moved, by }, nth) =>
          row({
            key: `had-${nth}`,
            words: line(
              outcome === null ? strong(said("screen.matter.none-stated")) : outcomeWord(outcome, part, true),
              together(moment(from), called(" – "), moment(until)),
            ),
            beneath: said(codeWord("norm-answers", moved)),
            says:
              by.length === 0
                ? null
                : list(
                    by.map(({ question, documents }) =>
                      line(
                        called(answers.find((each) => each.question === question)?.asks ?? question),
                        ...documents.map((document) => documentNamed(things, String(document))),
                      ),
                    ),
                  ),
          }),
        ),
      ),
      theRest(had, key, view),
    ),
  );
}

// ---- the rule ----

/** One rule, whatever it reads; `mayAct`, whether the reader may bring something to its questions, leave something out, ask
 *  for what is missing, or set its words beside what was done. */
// canon:cyhzyr — Matter
// canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
// canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
export function ruleShown(view: MatterView, known: Known, one: Rule, mayAct: boolean): View {
  const { judged, things } = known;
  const { shows, inForce, binds, answers, withheld, removedSince } = one;
  const none = "none" in shows ? shows.none : null;
  // While a finding fell what the documents show folds: a form that is open stands beneath that layer, and not in it.
  const isLayered = judged.standing.is === "undetermined" && none !== "withheld";
  const within = isLayered ? { ...view, memory: { ...view.memory, open: null } } : view;
  const evidence = layout(
    "stack",
    none === null
      ? together(stated(one), one.says === null ? null : otherDays(things, judged.act.event, one))
      : none === "withheld"
        ? null
        : noneStated(known, one, none, mayAct ? layout("acts", besideDone(view, known)) : null),
    none === "withheld" ? null : editionSays(view, one),
    withheld && none !== "withheld" ? small(said("screen.matter.more-withheld")) : null,
    missingShown(within, known, one, mayAct),
    answers.length === 0 ? null : strong(said("screen.matter.questions")),
    ...answers.map((question) => questionShown({ view: within, known, rule: one, question, mayAct })),
    workedOutBy(one),
  );
  const words = itsWords(things, {
    norm: String(one.norm),
    portion: one.portion === null ? null : String(one.portion),
  });
  return section(
    { thing: ruleOf(things, one) },
    layout(
      "stack",
      one.list === null ? null : small(called(one.list.title)),
      facts([["screen.matter.outcome-is", outcomeOf(judged, one)]]),
      hasMoved(view, judged, one) ? small(changed("screen.matter.changed-while-open")) : null,
      isLayered
        ? together(
            // What waits in it for the reader, whom a To-do led here, is said outside what folds.
            answers.some((question) => waitsIn({ view, known, rule: one, question, mayAct }))
              ? paragraph(strong(said("screen.matter.handed-wanted")))
              : null,
            fold(`meanwhile ${ruleKey(one)}`, "screen.matter.meanwhile", evidence),
            mayAct ? formOpen(view, known, one) : null,
          )
        : evidence,
      one.list === null
        ? together(strong(said("screen.matter.its-words")), words)
        : fold(`words ${ruleKey(one)}`, "screen.matter.its-words", words),
      rowsShown(view, things, one),
      facts([
        ["screen.matter.in-force-then", forceOf(things, judged.act, one)],
        ["screen.matter.whom-it-binds", bindsOf(things, judged.act, String(one.norm), binds)],
      ]),
      undoneOf(things, one),
      wentFrom(view, [...(inForce?.removed ?? []), ...(binds?.removed ?? [])]),
      ...(workedOut(one)?.stillPartOf ?? []).map((id) => stillPartOf(things, String(id))),
      one.changed ? small(changed("screen.matter.rule-changed")) : null,
      (removedSince ?? 0) === 0
        ? null
        : small(said({ key: "screen.matter.gone-since", values: { count: removedSince ?? 0 } })),
      hadShown(view, things, one),
    ),
  );
}

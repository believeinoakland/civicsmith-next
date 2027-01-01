// What a member does with one thing cited: removes it, puts it back, changes what it carries, clears it as a hunch, looks
// for a narrower part of it or a newer copy that holds it, and applies a statement of declared bias to it.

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
  origin,
  type Phrase,
  press,
  quiet,
  type Reading,
  row,
  said,
  section,
  sideBySide,
  state,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { courtOver, isLive, isWorked, knowingly, mayDo, told, typedIn } from "./acting.ts";
import { LETTERS, letterField, letterIn, roleField, roleIn } from "./citing.ts";
import { type Answer, OPS, type Takes } from "./ops.ts";
import {
  asked,
  byWhom,
  documentFor,
  documentName,
  isObservation,
  line,
  sentences,
  space,
  untold,
  valueIn,
  valueOf,
} from "./parts.ts";
import {
  copiesRead,
  isUntaken,
  placeIn,
  type Question,
  type QuestionView,
  removedKnown,
  type Shown,
  takenBack,
} from "./seen.ts";
import { ungraded } from "./strength.ts";
import { keyOf, type Leg, placeOf, quotedWhole, saidOf, type Told, targetOf, toldOf, wordsOf } from "./targets.ts";

const missing = (what: Phrase): Missing => ({ missing: what });
type In = Takes<"narrowLeg">["where"];
type Bears = NonNullable<NonNullable<Answer<"statementsBearing">>["legs"][number]["bearing"]>[number];

// ---- removing, and putting back ----

/** The button at a row's end that takes a thing off the answer. Another team's finding is taken back the same way. */
// canon:bc7et1 — A member opens a question, and cites and withdraws its legs
export function removing(view: QuestionView, question: Question, shown: Shown, leg: Leg): View | null {
  if (!isLive(shown) || !isWorked(question)) return null;
  return act(OPS.withdrawLeg, {
    key: leg.leg,
    label: leg.target.kind === "imported_finding" ? "screen.question.take-back" : "screen.question.remove",
    icon: "sever",
    args: ({ reason }) => ({ question: question.question, leg: leg.leg, reason }),
    ...told(view, OPS.withdrawLeg),
  });
}

/** What was taken off the answer lately, each to be cited again. It is read once the member asks for it. */
// canon:1zq178 — A retired object is not citable by any path
export function putBack(view: QuestionView, question: Question): View | null {
  const { memory, readings, remember } = view;
  const acts = valueIn(readings.history);
  const held = new Set<string>(question.basis.legs.map(({ leg }) => leg));
  if (acts === null) return null;
  const gone = [...new Map(takenBack(acts).map((leg) => [leg.leg as string, leg] as const)).values()].filter(
    ({ leg }) => !held.has(leg),
  );
  if (gone.length === 0 || !isWorked(question)) return null;
  const id = question.question;
  if (!memory.removed)
    return layout(
      "acts",
      press({
        label: { key: "screen.question.see-removed", values: { count: gone.length } },
        means: "screen.question.see-removed-means",
        tone: "quiet",
        does: () => remember({ removed: true }),
      }),
    );
  return section(
    "screen.question.removed",
    state(asked(readings.removed), (removed) => [
      courtOver(view, OPS.restoreLeg),
      layout(
        "sheet",
        ...gone.map((leg) => {
          const { words, from } = saidOf(leg, removedKnown(removed), id);
          const last = removed.given.items.find((one) => one.did === "leg_withdrawn" && one.leg === leg.leg);
          const key = `restore-${leg.leg}`;
          const role = `${key}-role-${memory.done}`;
          const known = knowingly(view, key);
          return row({
            key,
            words,
            beneath: [
              line(...from),
              last === undefined
                ? null
                : line(
                    together(said("screen.question.removed-by"), space, byWhom(last.by, last.at)),
                    last.reason === null ? null : written(`“${last.reason}”`),
                  ),
            ],
            says: mayDo(view, OPS.restoreLeg)
              ? layout(
                  "stack",
                  roleField(role),
                  known.box,
                  layout(
                    "acts",
                    act(OPS.restoreLeg, {
                      key,
                      label: "screen.question.reinstate",
                      args: (given) => {
                        const bears = roleIn(given, role);
                        return bears === null
                          ? missing("screen.document.cite-role-needed")
                          : {
                              question: id,
                              leg: leg.leg,
                              role: bears,
                              limited: known.said(given),
                              reason: given.reason,
                            };
                      },
                      refused: known.refused,
                      ...told(view, OPS.restoreLeg),
                      then: () => remember({ done: memory.done + 1 }),
                    }),
                  ),
                )
              : null,
          });
        }),
      ),
    ]),
    { means: "screen.question.removed-means" },
  );
}

// ---- changing what it is said to carry ----

const OTHER = { supports: "cuts_against", cuts_against: "supports" } as const;
/** No grade of a member's own, said as a choice, so that one stated can be taken back. */
const NONE = "none";

/** Moving it to the other side, a grade stated or taken back, holding it as a hunch, and its note. Everything not touched
 *  stays as it is. */
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
function changing(view: QuestionView, question: Question, leg: Leg): View {
  const { memory, remember } = view;
  const of = (name: string): string => `change-${name}-${leg.leg}-${memory.done}`;
  const stated = (given: Given, axis: "capture" | "connection") =>
    given.chosen(of(axis)) === NONE ? null : (letterIn(given, of(axis)) ?? leg.stated[axis]);
  const letter = (axis: "capture" | "connection"): View =>
    leg.stated[axis] === null
      ? letterField(of(axis), axis, ungraded(leg, axis))
      : field({
          name: of(axis),
          label: `screen.question.state-${axis}`,
          help: [`screen.question.state-${axis}-help`, ...ungraded(leg, axis)],
          takes: {
            one: [
              ...LETTERS.map((one) => ({ value: one, words: called(one) })),
              { value: NONE, words: said("screen.question.state-none") },
            ],
          },
          choices: "menu",
        });
  return form(
    field({
      name: of("side"),
      label: "screen.question.side",
      takes: {
        any: [
          {
            value: "move",
            words: said(leg.role === "supports" ? "screen.question.move-against" : "screen.question.move-supports"),
          },
        ],
      },
    }),
    ...(leg.hunch
      ? []
      : [
          letter("capture"),
          letter("connection"),
          field({
            name: of("hunch"),
            label: "screen.question.as-hunch",
            help: "screen.question.as-hunch-help",
            takes: { any: [{ value: "yes", words: said("screen.question.as-hunch-yes") }] },
          }),
        ]),
    field({
      name: of("note"),
      label: "screen.document.cite-note",
      help: "screen.question.note-help",
      takes: "lines",
      ownWords: true,
      starts: leg.note ?? "",
    }),
    layout(
      "acts",
      act(OPS.changeLeg, {
        key: `change-${leg.leg}`,
        label: "screen.question.change",
        args: (given) => {
          const isMoved = given.ticked(of("side")).length > 0;
          const hunch = leg.hunch || given.ticked(of("hunch")).length > 0;
          const note = typedIn(given, of("note"));
          const letters = hunch
            ? { capture: null, connection: null }
            : { capture: stated(given, "capture"), connection: stated(given, "connection") };
          const isSame =
            !isMoved &&
            hunch === leg.hunch &&
            note === (leg.note?.trim() || null) &&
            letters.capture === leg.stated.capture &&
            letters.connection === leg.stated.connection;
          if (isSame) return missing("screen.question.change-needed");
          const isReworded = note !== (leg.note?.trim() || null);
          return {
            question: question.question,
            leg: leg.leg,
            was: leg.at,
            role: isMoved ? OTHER[leg.role] : leg.role,
            stated: letters,
            hunch,
            note,
            drafted:
              leg.drafted === null || note === null
                ? null
                : { ...leg.drafted, edited: leg.drafted.edited || isReworded },
            reason: given.reason,
          };
        },
        ...told(view, OPS.changeLeg),
        then: () => remember({ done: memory.done + 1 }),
      }),
    ),
  );
}

/** Clearing a hunch: that the record now shows what it supposed, or that the answer holds without it. */
// canon:crekvg — Clearing a hunch means the case still holds without it
// canon:z69r1c — Once cleared, a leg that leaned on a hunch has a real grade or none
function clearing(view: QuestionView, question: Question, leg: Leg): View {
  const name = `clear-${leg.leg}`;
  const ways = ["evidenced", "holds_without"] as const;
  return form(
    field({
      name,
      label: "screen.question.clear-how",
      takes: {
        one: [
          { value: "evidenced", words: said("screen.question.clear-evidenced") },
          { value: "holds_without", words: said("screen.question.clear-without") },
        ],
      },
      choices: "plain",
    }),
    layout(
      "acts",
      act(OPS.clearHunch, {
        key: name,
        args: ({ chosen, reason }) => {
          const how = ways.find((one) => one === chosen(name));
          return how === undefined
            ? missing("screen.question.clear-how-needed")
            : { question: question.question, seen: question.seen, leg: leg.leg, how, reason };
        },
        ...told(view, OPS.clearHunch),
      }),
    ),
  );
}

// ---- a narrower part, and a newer copy ----

/** Where an act on a passage writes: the question as it stands now; or, since a reading that was written never changes,
 *  another beside it, by the name and description the member gives. */
// canon:rc826r — Narrowing is a member's act that writes a new version of the basis, one leg narrower
function writtenIn(view: QuestionView, shown: Shown, key: string, limited: (given: Given) => boolean) {
  const { version } = shown;
  const of = (part: string): string => `${key}-${part}-${view.memory.done}`;
  return {
    fields:
      version === null
        ? null
        : layout(
            "stack",
            layout("small", said("screen.question.writes-beside")),
            field({ name: of("name"), label: "screen.question.beside-name", takes: "line" }),
            field({ name: of("is"), label: "screen.question.beside-is", takes: "lines", ownWords: true }),
          ),
    where: (given: Given): In | Missing => {
      if (version === null) return { in: "live" };
      const name = typedIn(given, of("name"));
      const description = typedIn(given, of("is"));
      return name === null || description === null
        ? missing("screen.question.beside-needed")
        : { in: "version", version, name, description, limited: limited(given) };
    },
  } as const;
}

const WHY = {
  mention: "screen.question.part-mention",
  marked_by_assistant: "screen.question.part-assistant",
  marked_by_member: "screen.question.part-member",
} as const satisfies Record<Answer<"narrowerParts">["parts"][number]["because"], Phrase>;

/** The parts inside a cited passage that the record points at, each to be cited in its place. */
// canon:fjkdhm — The machine may propose candidate passages for narrowing, and never narrows
// canon:k73qpv — Narrow
function insideOf(view: QuestionView, question: Question, shown: Shown, leg: Leg): View {
  const { readings, memory, remember } = view;
  const key = `narrow-${leg.leg}`;
  const known = knowingly(view, key);
  const written_ = writtenIn(view, shown, key, known.said);
  return state(asked(readings.inside), ({ parts, truncated, textRead }) =>
    parts.length === 0
      ? layout(
          "small",
          textRead ? said("screen.question.parts-none") : undetermined(said("screen.question.parts-unread")),
        )
      : [
          layout("small", said("screen.question.parts-says")),
          written_.fields,
          known.box,
          layout(
            "sheet",
            ...parts.map(({ place, words, because, readInPart, wordsWider, useLimit }) =>
              row({
                key: valueOf(key, place),
                mark: origin({ by: "search" }),
                words: words === null ? said("screen.question.words-members-only") : quotedWhole(words),
                beneath: line(placeOf(place), said(WHY[because])),
                says: layout(
                  "stack",
                  wordsWider ? layout("small", said("screen.document.words-wider")) : null,
                  readInPart ? layout("small", said(codeWord("content", "read_in_part"))) : null,
                  useLimit === null
                    ? null
                    : layout(
                        "small",
                        said("screen.document.use-limit"),
                        space,
                        called(`${useLimit.law}: `),
                        written(useLimit.words),
                      ),
                ),
                end: act(OPS.narrowLeg, {
                  key: valueOf(key, place),
                  label: "screen.question.narrow-to",
                  args: (given) => {
                    const where = written_.where(given);
                    return "missing" in where
                      ? where
                      : {
                          question: question.question,
                          leg: leg.leg,
                          where,
                          place: place as unknown as Takes<"narrowLeg">["place"],
                          limited: known.said(given),
                        };
                  },
                  refused: known.refused,
                  ...told(view, OPS.narrowLeg),
                  then: ({ written: { version } }) => remember({ ...after(view, version), done: memory.done + 1 }),
                }),
              }),
            ),
          ),
          truncated ? layout("small", said("screen.question.parts-more")) : null,
        ],
  );
}
/** What is shown once a passage was narrowed or moved: the version written beside, where one was. */
const after = ({ memory }: QuestionView, version: string | null) => ({
  doing: null,
  ...(version !== null && { reading: { version } }),
  limited: memory.limited,
});

type Survives = Answer<"newerCopiesNoticed">[number]["survives"];
/** Whether words are read: not while they are asked for, and `false` once it is known that this member can't read them
 *  here, or not all of them. */
function isRead(reading: Reading<Told>): boolean | null {
  if (reading.is === "waiting") return null;
  if (reading.is !== "read") return false;
  const told = reading.value;
  if (told.of === "content") return told.content.text.words !== null;
  return told.of === "words" && told.read.items.length > 0 && told.read.membersOnly !== true;
}
/** The words that were read, whole, with what is to be known of them; or why there are none to show. */
function wordsRead(reading: Reading<Told>): View {
  if (reading.is !== "read") return untold(reading);
  const told = reading.value;
  if (told.of === "content") return together(wordsOf(told.content, quotedWhole), knownOfWords([told.content]));
  if (told.of !== "words") return untold({ is: "unreached" });
  const { items } = told.read;
  return together(quotedWhole(items.map(({ text }) => text).join(" ")), knownOfWords(items));
}
const knownOfWords = (parts: readonly { readonly hidden: boolean; readonly machineRead: boolean }[]): View =>
  layout(
    "small",
    parts.some(({ hidden }) => hidden) ? said("screen.document.hidden") : null,
    parts.some(({ machineRead }) => machineRead)
      ? origin({ by: "machine", facts: said("screen.document.machine-read") })
      : null,
  );
/** The words cited and those of a newer copy, side by side, whole and with nothing marked: a mark that missed one figure
 *  would mislead. `null` where the copy has them as they stood, or nothing like them, or that can't be told. */
// canon:6g50yn — The member decides on newer versions of what they cited: adopt or keep
function bothShown(shown: Shown, leg: Leg, words: Reading<Told> | null): View | null {
  if (words === null) return null;
  const cited = shown.known(keyOf(targetOf(leg)));
  return layout(
    "stack",
    sideBySide([
      { name: "screen.document.compared-cited", value: wordsRead(cited) },
      { name: "screen.document.compared-newer", value: wordsRead(words), says: said("screen.subject.words-begin") },
    ]),
    isRead(cited) === false || isRead(words) === false ? layout("note", said("screen.document.compared-unread")) : null,
  );
}

/** Where a passage stands in a newer copy, `undefined` where it isn't found there or that can't be told. */
const standsAt = (leg: Leg, shown: Shown, survives: Survives) => {
  if (survives === null) return undefined;
  if (survives.grade === "A") {
    const place = toldOf(shown.known, keyOf(targetOf(leg)), "content")?.content.place;
    return place?.kind === "document" ? null : place;
  }
  return survives.grade === "B" || survives.grade === "C" ? survives.at : undefined;
};

/** Whether newer copies of its document hold a passage, asked for by the member at the citation; and moving the citation
 *  to one, or keeping the copy cited. */
// canon:6qe22n — The answer is asked for on demand by a member at the citation, never when a page is drawn
// canon:x3v5c1 — The member adopts or keeps; either act closes the notice, and a machine may do neither
// canon:mvv1h5 — The relation between a cited passage and a newer capture is graded A, B, C, not found or undetermined
function newerOf(view: QuestionView, question: Question, shown: Shown, leg: Leg): View {
  const { readings, memory, remember } = view;
  const id = question.question;
  const key = `newer-${leg.leg}`;
  const known = knowingly(view, key);
  const written_ = writtenIn(view, shown, key, known.said);
  const { kind, document: itsOwn } = { document: null, ...targetOf(leg) };
  const notices = valueIn(readings.noticed);
  const isUnread = readings.noticed?.is === "refused" || readings.noticed?.is === "unreached";
  const noticed = notices?.given.map(({ document }) => document as string) ?? [];
  return state(asked(readings.newer), ({ given: { historyRead, newer, more }, each }) => {
    // A notice may be of a copy beyond those compared, or of the document cited itself, read again since.
    const beyond = copiesRead(notices?.given ?? [], notices?.each ?? []).filter(
      ({ document }) => !newer.some((one) => one.document === document),
    );
    const copies = [...copiesRead(newer, each), ...beyond];
    return [
      newer.length > 0
        ? null
        : layout(
            "small",
            historyRead ? said("screen.document.newer-none") : undetermined(said("screen.document.newer-untold")),
          ),
      copies.length === 0 ? null : together(written_.fields, known.box),
      copies.length === 0
        ? null
        : layout(
            "sheet",
            ...copies.map(({ document, survives, held, words }) => {
              const place = standsAt(leg, shown, survives);
              const why = `keep-${key}-${document}`;
              return row({
                key: `${key}-${document}`,
                words: line(
                  strong(held?.of === "document" ? documentName(held.held) : said("screen.document.a-document")),
                  kind === "content" && document === itsOwn ? said("screen.question.own-read-again") : null,
                ),
                beneath:
                  survives === null
                    ? undetermined(said("screen.question.not-compared"))
                    : survives.grade === "undetermined"
                      ? undetermined(said(codeWord("content", survives.why)))
                      : line(
                          said(codeWord("content", survives.grade)),
                          survives.grade === "C"
                            ? said({
                                key: "screen.question.likeness",
                                values: { percent: Math.floor(survives.likeness * 100) },
                              })
                            : null,
                          survives.grade === "B" || survives.grade === "C" ? placeOf(survives.at) : null,
                          survives.grade === "C" ? said("screen.document.compared-alike") : null,
                        ),
                says: layout(
                  "stack",
                  bothShown(shown, leg, words),
                  placeIn({ survives }) === null
                    ? null
                    : layout(
                        "links",
                        link(documentFor(document, id), withIcon("capture", said("screen.question.find-in-copy"))),
                      ),
                  place === undefined
                    ? layout(
                        "links",
                        link(documentFor(document, id), withIcon("capture", said("screen.question.find-in-copy"))),
                      )
                    : layout(
                        "acts",
                        act(OPS.adoptNewerCopy, {
                          key: `${key}-${document}`,
                          label: "screen.question.adopt",
                          args: (given) => {
                            const where = written_.where(given);
                            return "missing" in where
                              ? where
                              : {
                                  question: id,
                                  leg: leg.leg,
                                  where,
                                  document,
                                  place: place as unknown as Takes<"adoptNewerCopy">["place"],
                                  limited: known.said(given),
                                };
                          },
                          refused: known.refused,
                          ...told(view, OPS.adoptNewerCopy),
                          then: ({ written: { version } }) =>
                            remember({ ...after(view, version), done: memory.done + 1 }),
                        }),
                      ),
                  noticed.includes(document) && mayDo(view, OPS.keepCited)
                    ? together(
                        field({ name: why, label: "screen.question.keep-why", takes: "line" }),
                        layout(
                          "acts",
                          act(OPS.keepCited, {
                            key: `${key}-${document}`,
                            args: (given) => ({ question: id, leg: leg.leg, document, reason: typedIn(given, why) }),
                            ...told(view, OPS.keepCited),
                            then: () => remember({ doing: null }),
                          }),
                        ),
                      )
                    : null,
                ),
              });
            }),
          ),
      more ? layout("small", said("screen.document.newer-more")) : null,
      isUnread
        ? layout("small", said("screen.question.notices-unread"), space, untold(asked<unknown>(readings.noticed)))
        : null,
    ];
  });
}

/** What a member can look into of a passage, each opened by a press and shown beneath it. */
function lookingInto(view: QuestionView, question: Question, shown: Shown, leg: Leg): View | null {
  const target = targetOf(leg);
  // Nothing is written from a suggestion that nobody has taken up.
  if (target.kind !== "content" || (shown.account !== null && isUntaken(shown.account))) return null;
  const { memory, remember } = view;
  const { version } = shown;
  const open = memory.doing?.leg === leg.leg && memory.doing.version === version ? memory.doing.what : null;
  const look = (what: "inside" | "newer"): View =>
    press({
      key: `${what}-${leg.leg}`,
      label: `screen.question.look-${what}`,
      means: `screen.question.look-${what}-means`,
      tone: "quiet",
      on: open === what,
      does: () =>
        remember({
          doing:
            open === what ? null : { leg: leg.leg, version, what, document: target.document, address: target.address },
        }),
    });
  return layout(
    "stack",
    layout("acts", look("inside"), isObservation(target.document) ? null : look("newer")),
    open === "inside" ? insideOf(view, question, shown, leg) : null,
    open === "newer" ? newerOf(view, question, shown, leg) : null,
  );
}

// ---- what declared bias bears on it ----

const text = (value: { readonly charAt: unknown }): string => value as unknown as string;

/** Whether a statement was recorded with the leg already. */
const appliedTo = (leg: Leg, { statement }: Bears) =>
  leg.applied.find((one) => one.statement.set === statement.set && one.statement.statement === statement.id);

/** Applying one statement to a leg: how a scrutiny statement weakens it, or that the conclusion a statement blocks isn't
 *  drawn; and taking it off again. A project's own statement is never applied to the question that everybody shares. */
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
function applying(view: QuestionView, question: Question, leg: Leg, bears: Bears): View | null {
  const { statement } = bears;
  if (!mayDo(view, OPS.applyStatement)) return null;
  if (statement.level === "project" && !question.limited) return layout("small", said("screen.question.bias-project"));
  const key = `bias-${leg.leg}-${statement.set}-${statement.id}`;
  const named = { set: text(statement.set), statement: text(statement.id) };
  const base = { question: question.question, leg: leg.leg, statement: named };
  if (appliedTo(leg, bears) !== undefined)
    return layout(
      "acts",
      act(OPS.applyStatement, {
        key: `${key}-off`,
        label: "screen.question.bias-off",
        args: () => ({ ...base, effect: null }),
        ...told(view, OPS.applyStatement),
      }),
    );
  if (statement.kind === "inference" && statement.effect === "blocks")
    return layout(
      "acts",
      act(OPS.applyStatement, {
        key,
        args: () => ({ ...base, effect: { did: "inference_refused" as const } }),
        ...told(view, OPS.applyStatement),
      }),
    );
  if (statement.kind !== "scrutiny") return null;
  const to = `${key}-to`;
  return layout(
    "stack",
    field({
      name: key,
      label: "screen.question.bias-does",
      takes: {
        one: [
          { value: "capture", words: said("screen.question.bias-capture") },
          { value: "connection", words: said("screen.question.bias-connection") },
          { value: "excluded", words: said("screen.question.bias-excluded") },
        ],
      },
      choices: "plain",
    }),
    field({
      name: to,
      label: "screen.question.bias-to",
      help: "screen.question.bias-to-help",
      takes: { one: LETTERS.map((letter) => ({ value: letter, words: called(letter) })) },
      choices: "menu",
    }),
    layout(
      "acts",
      act(OPS.applyStatement, {
        key,
        args: (given) => {
          const does = given.chosen(key);
          if (does === "excluded") return { ...base, effect: { did: "excluded" as const } };
          if (does !== "capture" && does !== "connection") return missing("screen.question.bias-does-needed");
          const letter = letterIn(given, to);
          return letter === null
            ? missing("screen.question.bias-to-needed")
            : { ...base, effect: { did: "lowered" as const, axis: does, to: letter } };
        },
        ...told(view, OPS.applyStatement),
      }),
    ),
  );
}

/** The statements of declared bias that bear on what a leg rests on, or that this can't be told; nothing where no lens is
 *  in force. Where that couldn't be read at all, it is said once, beneath the evidence. */
// canon:rjh0x2 — How the lens meets evaluation
// canon:cr56x4 — Strictest wins where statements conflict and no named override resolves them
export function bearingOn(view: QuestionView, question: Question, shown: Shown, leg: Leg): View | null {
  const lens = valueIn(shown.bearing);
  if (lens === null) return null;
  const bearing = lens.legs.find((one) => one.leg === leg.leg)?.bearing ?? null;
  if (bearing === null) return layout("small", quiet(said("screen.question.bias-untold")));
  if (bearing.length === 0) return null;
  const canApply = isLive(shown) && isWorked(question);
  return fold(
    `bias-${leg.leg}`,
    { key: "screen.question.bias-bears", values: { count: bearing.length } },
    layout(
      "stack",
      canApply ? courtOver(view, OPS.applyStatement) : null,
      ...bearing.map((one) =>
        layout(
          "stack",
          layout(
            "small",
            sentences(
              written(`“${one.statement.text}”`),
              said(codeWord("bias", one.statement.kind)),
              one.yieldsTo.length === 0 ? null : said("screen.question.bias-yields"),
              appliedTo(leg, one) === undefined ? null : strong(said("screen.question.bias-applied")),
            ),
          ),
          canApply ? applying(view, question, leg, one) : null,
        ),
      ),
    ),
  );
}

/** All that a member can do with one thing cited but remove it, in a line that opens. A reading that was written is not
 *  changed: there a passage is only narrowed or moved, which writes another beside it. */
export function working(view: QuestionView, question: Question, shown: Shown, leg: Leg): View | null {
  if (!isWorked(question)) return null;
  const canChange = isLive(shown) && mayDo(view, OPS.changeLeg);
  const into = mayDo(view, OPS.narrowLeg) ? lookingInto(view, question, shown, leg) : null;
  const canClear = isLive(shown) && leg.hunch && mayDo(view, OPS.clearHunch);
  if (!canChange && into === null) return null;
  return fold(
    `work-${leg.leg}`,
    "screen.question.work",
    layout(
      "stack",
      courtOver(
        view,
        OPS.changeLeg,
        OPS.narrowLeg,
        OPS.adoptNewerCopy,
        OPS.keepCited,
        ...(canClear ? [OPS.clearHunch] : []),
      ),
      into,
      canClear ? subsection("screen.question.clear", clearing(view, question, leg)) : null,
      canChange ? subsection("screen.question.change-what", changing(view, question, leg)) : null,
    ),
  );
}

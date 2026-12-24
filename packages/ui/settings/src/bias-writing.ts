// Writing a set: its name, its statements one at a time, and what it does not enforce; checked before it is saved, and
// saved as a draft, offered for adoption, or as the next version of the one it revises.

import { codeWord } from "@civicsmith/edge-words";
import type { BiasSet, InferenceEffect, Statement, StatementKind } from "@civicsmith/slice-bias";
import {
  act,
  called,
  checked,
  empty,
  field,
  form,
  type Given,
  layout,
  list,
  type Missing,
  type Phrase,
  paragraph,
  press,
  row,
  type SendStep,
  said,
  searchBox,
  section,
  state,
  strong,
  subsection,
  together,
  turnedAway,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import {
  type BiasView,
  type Cited,
  type Draft,
  decidesFor,
  type Edit,
  KIND_WORDS,
  kindSaid,
  type Writing,
  worded,
} from "./bias-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, line, orNull, space } from "./parts.ts";

/** The longest each text may be (`slice/bias`). */
const [TITLE, TEXT, WHY, SECTION] = [200, 1_000, 2_000, 10_000];
const UNDRAFTED = { title: null, opening: null, doesNotEnforce: null };

/** What tells the fields of one set or statement from those of any other written here, so that they begin blank. */
const turn = (): string => Math.random().toString(36).slice(2);

/** A new set, for the team or a project. */
export const begun = (project: string | null, over: Partial<Writing> = {}): Writing => ({
  turn: turn(),
  set: null,
  from: null,
  standsAt: null,
  project,
  proposal: null,
  bars: [],
  title: "",
  opening: "",
  doesNotEnforce: "",
  source: null,
  drafted: UNDRAFTED,
  statements: [],
  edit: null,
  checked: null,
  ...over,
});
/** The next version of a set, which begins as the one read. */
export const revising = ({ set, project, shown, content }: BiasSet, named: (id: string) => string | null): Writing =>
  begun(project, {
    set,
    from: shown.revision,
    standsAt: shown.standsAt,
    title: content.title,
    opening: content.opening ?? "",
    doesNotEnforce: content.doesNotEnforce ?? "",
    source: content.source,
    drafted: content.drafted,
    statements: content.statements.map((one) => ({
      ...one,
      subjectName: named(one.subject),
      citations: one.citations.map((passage) => ({ passage, says: null })),
      from: null,
    })),
  });

const EMPTY_STATEMENT: Draft = {
  id: null,
  kind: "scrutiny",
  effect: null,
  subject: null,
  subjectName: null,
  text: null,
  justification: "",
  citations: [],
  overrides: null,
  locked: false,
  measure: null,
  drafted: { text: null, justification: null },
  from: null,
};
const editing = (statements: readonly Draft[], at: number): Edit => {
  const one = statements[at];
  return {
    at,
    turn: turn(),
    kind: one?.kind ?? null,
    subject: one?.subject == null ? null : { id: one.subject, name: one.subjectName ?? "" },
    looked: null,
    passagesFor: null,
    citations: one?.citations ?? [],
    missing: null,
  };
};

// ---- what is saved ----

type Saved = {
  readonly title: string;
  readonly opening: string | null;
  readonly doesNotEnforce: string | null;
};
const typedOf = ({ turn: at }: Writing, { typed }: Pick<Given, "typed">): Saved => ({
  title: typed(`title-${at}`).trim(),
  opening: orNull(typed(`opening-${at}`)),
  doesNotEnforce: orNull(typed(`limits-${at}`)),
});
/** A statement as an op takes it: without what only this screen keeps of it. */
const asGiven = ({ subjectName: _, from: __, citations, ...one }: Draft) => ({
  ...one,
  citations: citations.map(({ passage }) => passage),
});
const contentOf = (at: Writing, saved: Saved) => ({
  ...saved,
  statements: at.statements.map(asGiven),
  source: at.source,
  drafted: at.drafted,
});
/** What must still be given before anything is sent. */
const missingOf = (at: Writing, given: Given): Missing | null =>
  at.edit !== null
    ? { missing: "screen.bias.statement-open" }
    : typedOf(at, given).title === ""
      ? { missing: "screen.bias.title-needed" }
      : null;

/** Checks the set as it would be saved, and shows what is wrong with it in place of saving it. */
// canon:v3j2jh — A statement that assigns a truth value wholesale to a source is refused
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
const checkedFirst =
  ({ remember }: BiasView, at: Writing, standsAt: string) =>
  async <A>(args: A, given: Given, send: SendStep): Promise<A | Missing> => {
    const answer = await send(OPS.checkBiasSet, {
      set: at.set,
      project: at.project,
      content: contentOf(at, typedOf(at, given)),
      standsAt,
    });
    // What the op answers, but for its receipt.
    const found = answer as unknown as Answer<"checkBiasSet">;
    remember({ writing: { ...at, checked: found } });
    return found.findings.length > 0 ? { missing: "screen.bias.mend-first" } : args;
  };

/** Which statement a finding is about, by its place in the list as the writer reads it. */
const placed = (at: number | null): View | null =>
  at === null
    ? null
    : together(said({ key: "screen.bias.statement-number", values: { number: at + 1 } }), called(": "));
const found = ({ checked: made }: Writing): View | null => {
  if (made === null) return null;
  return together(
    ...made.findings.map(({ code, at }) => turnedAway(placed(at), said(codeWord("bias", code)))),
    made.notices === null || made.notices.length === 0
      ? null
      : layout(
          "note",
          strong(said("screen.bias.will-disclose")),
          list(made.notices.map(({ code, at }) => [placed(at), said(codeWord("bias", code))])),
        ),
    made.wordingJudged ? null : layout("note", said("screen.bias.wording-unjudged")),
  );
};

/** The acts that save it. The words of a version that is in force are changed by offering the next beside it, or by who
 *  decides, at once. */
const saving = (view: BiasView, at: Writing): View => {
  const then = ({ written: { set } }: { readonly written: { readonly set: string } }): void =>
    view.remember({ view: "sets", set, offered: false, writing: null });
  const { proposal } = at;
  if (proposal !== null)
    return act(OPS.acceptStatements, {
      label: "screen.bias.take-up",
      tone: "primary",
      args: (given) =>
        missingOf(at, given) ??
        (at.statements.some(({ subject, justification }) => subject === null || justification === "")
          ? { missing: "screen.bias.unwritten" }
          : {
              proposal,
              taken: {
                uptake: "edited" as const,
                content: {
                  title: typedOf(at, given).title,
                  project: at.project,
                  source: at.source as NonNullable<Writing["source"]>,
                  bars: at.bars,
                  doesNotEnforce: typedOf(at, given).doesNotEnforce,
                  statements: at.statements.map((one) => ({
                    kind: one.kind as "scrutiny" | "inference",
                    effect: one.effect,
                    text: one.text ?? "",
                    subject: one.subject,
                    justification: one.justification,
                    from: one.from,
                  })),
                },
              },
              reason: given.reason,
            }),
      first: checkedFirst(view, at, "draft"),
      then,
    });
  const { set, from } = at;
  if (set === null || from === null) {
    const create = (standsAt: "draft" | "proposed", label: Phrase, tone: "primary" | "quiet") =>
      act(OPS.createBiasSet, {
        key: standsAt,
        label,
        tone,
        args: (given) =>
          missingOf(at, given) ?? {
            project: at.project,
            content: contentOf(at, typedOf(at, given)),
            standsAt,
          },
        first: checkedFirst(view, at, standsAt),
        then,
      });
    return together(
      create("proposed", "screen.bias.save-offer", "primary"),
      create("draft", "screen.bias.save-draft", "quiet"),
    );
  }
  const revise = (standsAt: "draft" | "proposed" | "adopted", label: Phrase, tone: "primary" | "quiet") =>
    act(OPS.reviseBiasSet, {
      key: standsAt,
      label,
      tone,
      args: (given) =>
        missingOf(at, given) ?? {
          set,
          from,
          content: contentOf(at, typedOf(at, given)),
          standsAt,
          reason: given.reason,
        },
      first: checkedFirst(view, at, standsAt),
      then,
    });
  return together(
    revise("proposed", "screen.bias.save-offer", "primary"),
    at.standsAt === "draft" ? revise("draft", "screen.bias.save-draft", "quiet") : null,
    ["proposed", "adopted"].includes(at.standsAt ?? "") && decidesFor(view, at.project)
      ? revise("adopted", "screen.bias.save-in-force", "quiet")
      : null,
  );
};

// ---- one statement ----

const KINDS: readonly StatementKind[] = ["scrutiny", "inference", "pattern"];
const EFFECTS: readonly InferenceEffect[] = ["blocks", "licenses"];
const KIND_MEANS = {
  scrutiny: "screen.bias.kind-scrutiny-means",
  inference: "screen.bias.kind-inference-means",
  pattern: "screen.bias.kind-pattern-means",
} as const satisfies Record<StatementKind, Phrase>;
/** How long a passage's words are shown among several. */
const QUOTED = 160;

/** Finding whom or what it is about among what the record holds: free text is never a subject. */
function about({ readings }: BiasView, edit: Edit, change: (some: Partial<Edit>) => void): View {
  const name = `about-${edit.turn}`;
  if (edit.subject !== null)
    return layout(
      "box",
      together(said("screen.bias.subject-chosen"), space, strong(called(edit.subject.name))),
      press({
        label: "screen.ties.whom-other",
        means: "screen.ties.whom-other-means",
        tone: "quiet",
        does: () => change({ subject: null, looked: null }),
      }),
    );
  return together(
    strong(said("screen.bias.subject")),
    layout("small", said("screen.bias.subject-help")),
    searchBox(
      { name, label: "screen.bias.subject" },
      press({
        key: "about",
        label: "screen.ties.find",
        means: "screen.ties.find-means",
        icon: "search",
        does: ({ typed }) => change({ looked: orNull(typed(name)) }),
      }),
    ),
    edit.looked === null
      ? null
      : state(asked(readings.found), ({ items }) =>
          items.length === 0
            ? empty("screen.ties.none-found")
            : field({
                name: `${name}-found`,
                label: "screen.ties.whom-which",
                takes: {
                  one: items.map(({ id, label, kind }) => ({
                    value: id,
                    words: line(called(label), said(codeWord("entities", kind))),
                  })),
                },
                choices: "plain",
                atOnce: {
                  stands: "",
                  choose: (id) => {
                    const one = items.find((item) => item.id === id);
                    if (one !== undefined) change({ subject: { id: one.id, name: one.label } });
                  },
                },
              }),
        ),
  );
}

/** The passages it rests on: those cited, and finding another by its words. */
// canon:fk9yya — Pattern statement
function citing({ readings }: BiasView, edit: Edit, change: (some: Partial<Edit>) => void): View {
  const name = `cites-${edit.turn}`;
  const quoted = ({ says }: Cited): View => (says === null ? said("screen.bias.cited-before") : written(says));
  return together(
    strong(said("screen.bias.rests-on")),
    layout("small", said("screen.bias.rests-on-help")),
    edit.citations.length === 0
      ? null
      : layout(
          "sheet",
          ...edit.citations.map((one, at) =>
            row({
              key: `cited-${at}`,
              mark: withIcon("capture"),
              words: quoted(one),
              end: press({
                label: "screen.bias.cite-drop",
                means: "screen.bias.cite-drop-means",
                tone: "quiet",
                key: String(at),
                does: () => change({ citations: edit.citations.filter((_, index) => index !== at) }),
              }),
            }),
          ),
        ),
    searchBox(
      { name, label: "screen.bias.passage" },
      press({
        key: "passage",
        label: "screen.bias.passage-look",
        means: "screen.bias.passage-look-means",
        icon: "search",
        does: ({ typed }) => change({ passagesFor: orNull(typed(name)) }),
      }),
    ),
    edit.passagesFor === null
      ? null
      : state(asked(readings.passages), ({ lanes, documents }) => {
          const hits = lanes.flatMap((lane) => (lane.searched && lane.of === "passages" ? lane.hits : []));
          return hits.length === 0
            ? empty("screen.bias.passages-none")
            : layout(
                "sheet",
                ...hits.map((hit) => {
                  const held = documents.find(({ document }) => document === hit.document);
                  const says = hit.excerpt.text.replace(/\s+/g, " ").trim().slice(0, QUOTED);
                  return row({
                    key: hit.key,
                    mark: withIcon("capture"),
                    words: written(says),
                    beneath: line(
                      called(held?.name?.trim() || held?.address || hit.document),
                      hit.machineRead ? said("mark.origin.machine.name") : null,
                    ),
                    end: press({
                      label: "screen.bias.cite",
                      means: "screen.bias.cite-means",
                      key: hit.key,
                      does: () =>
                        change({
                          citations: [
                            ...edit.citations,
                            {
                              passage: { document: hit.document, extent: hit.place } as Cited["passage"],
                              says,
                            },
                          ],
                          passagesFor: null,
                        }),
                    }),
                  });
                }),
              );
        }),
  );
}

/** The team's statement a project's sets aside or replaces, chosen among those in force. */
// canon:yekv4e — A project may add statements and override the team's, naming what it overrides
const overriding = ({ readings: { teamLens } }: BiasView, edit: Edit, was: Statement["overrides"]): View | null =>
  teamLens === undefined
    ? null
    : state(asked(teamLens), ({ lens }) =>
        lens.inForce !== true || lens.statements.length === 0
          ? null
          : field({
              name: `overrides-${edit.turn}`,
              label: "screen.bias.overrides",
              help: "screen.bias.overrides-help",
              takes: {
                one: [
                  { value: "none", words: said("screen.bias.overrides-none") },
                  ...lens.statements.map((one) => ({ value: `${one.set}/${one.id}`, words: written(one.text) })),
                ],
              },
              choices: "plain",
              ...(was !== null && { starts: `${was.set}/${was.statement}` }),
            }),
      );

/** What was filled in of one statement, or what it still lacks. */
function drafted(edit: Edit, was: Draft, { typed, chosen, ticked }: Given): Draft | Phrase {
  const at = edit.turn;
  if (edit.kind === null) return "screen.bias.kind-needed";
  const effect = edit.kind === "inference" ? (EFFECTS.find((one) => one === chosen(`effect-${at}`)) ?? null) : null;
  if (edit.kind === "inference" && effect === null) return "screen.bias.effect-needed";
  if (edit.subject === null) return "screen.bias.subject-needed";
  const over = chosen(`overrides-${at}`);
  const [set, statement] = over === null || over === "none" ? [] : over.split("/");
  const overrides =
    over === null
      ? was.overrides
      : set === undefined || statement === undefined
        ? null
        : ({ set, statement } as NonNullable<Statement["overrides"]>);
  const text = orNull(typed(`text-${at}`));
  if (text === null && overrides === null) return "screen.bias.text-needed";
  const justification = typed(`why-${at}`).trim();
  if (justification === "") return "screen.bias.why-needed";
  return {
    ...was,
    kind: edit.kind,
    effect,
    subject: edit.subject.id,
    subjectName: edit.subject.name,
    text,
    justification,
    citations: edit.citations,
    overrides,
    locked: ticked(`locked-${at}`).includes("yes"),
  };
}

const statementForm = (view: BiasView, writing: Writing, edit: Edit): View => {
  const { remember } = view;
  const change = (some: Partial<Edit>): void => remember({ writing: { ...writing, edit: { ...edit, ...some } } });
  const was = writing.statements[edit.at] ?? EMPTY_STATEMENT;
  const at = edit.turn;
  return layout(
    "box",
    form(
      field({
        name: `kind-${at}`,
        label: "screen.bias.kind",
        takes: { one: KINDS.map((value) => ({ value, words: said(KIND_WORDS[value]), means: KIND_MEANS[value] })) },
        atOnce: {
          stands: edit.kind ?? "",
          choose: (value) => change({ kind: KINDS.find((one) => one === value) ?? null }),
        },
      }),
      edit.kind !== "inference"
        ? null
        : field({
            name: `effect-${at}`,
            label: "screen.bias.effect",
            takes: { one: EFFECTS.map((value) => ({ value, words: said(codeWord("bias", value)) })) },
            choices: "plain",
            ...(was.effect !== null && { starts: was.effect }),
          }),
      about(view, edit, change),
      field({
        name: `text-${at}`,
        label: "screen.bias.text",
        help: "screen.bias.text-help",
        takes: "lines",
        most: TEXT,
        ownWords: true,
        ...(was.text !== null && { starts: was.text }),
      }),
      field({
        name: `why-${at}`,
        label: "screen.bias.why-field",
        help: "screen.bias.why-help",
        takes: "lines",
        most: WHY,
        ownWords: true,
        ...(was.justification !== "" && { starts: was.justification }),
      }),
      citing(view, edit, change),
      writing.project === null
        ? field({
            name: `locked-${at}`,
            label: "screen.bias.lock",
            help: "screen.bias.lock-help",
            takes: { any: [{ value: "yes", words: said("screen.bias.lock-yes") }] },
            choices: "plain",
            ...(was.locked && { held: ["yes"] }),
          })
        : overriding(view, edit, was.overrides),
      edit.missing === null ? null : checked(false, said(edit.missing)),
      layout(
        "acts",
        press({
          label: edit.at < writing.statements.length ? "screen.bias.statement-keep" : "screen.bias.statement-add",
          means: "screen.bias.statement-add-means",
          tone: "primary",
          does: (given) => {
            const made = drafted(edit, was, given);
            if (typeof made === "string" || "key" in made) return change({ missing: made as Phrase });
            const statements = [...writing.statements];
            statements[edit.at] = made;
            remember({ writing: { ...writing, statements, edit: null, checked: null } });
          },
        }),
        press({
          label: "screen.bias.statement-leave",
          means: "screen.bias.statement-leave-means",
          tone: "quiet",
          does: () => remember({ writing: { ...writing, edit: null } }),
        }),
      ),
    ),
  );
};

const statementsOf = (view: BiasView, writing: Writing): View => {
  const { remember } = view;
  const { statements, edit } = writing;
  const open = (at: number): void => remember({ writing: { ...writing, edit: editing(statements, at) } });
  return section(
    "screen.bias.statements",
    together(
      statements.length === 0 ? layout("note", said("screen.bias.statements-begin")) : null,
      ...statements.map((one, at) =>
        edit?.at === at
          ? statementForm(view, writing, edit)
          : layout(
              "sheet",
              row({
                key: `statement-${at}`,
                mark: withIcon("flagged"),
                words: [
                  said({ key: "screen.bias.statement-number", values: { number: at + 1 } }),
                  called(" · "),
                  strong(kindSaid(one)),
                  called(" · "),
                  said("screen.bias.about"),
                  space,
                  one.subject === null
                    ? said("screen.bias.subject-unchosen")
                    : one.subjectName === null
                      ? said("screen.ties.unnamed")
                      : called(one.subjectName),
                ],
                says: worded(
                  one.text,
                  one.justification === ""
                    ? said("screen.bias.why-unwritten")
                    : together(said("screen.bias.why"), space, written(one.justification)),
                ),
                end:
                  edit !== null
                    ? null
                    : layout(
                        "acts",
                        press({
                          label: "screen.bias.statement-change",
                          means: "screen.bias.statement-change-means",
                          key: `change-${at}`,
                          does: () => open(at),
                        }),
                        press({
                          label: "screen.bias.statement-drop",
                          means: "screen.bias.statement-drop-means",
                          tone: "quiet",
                          key: `drop-${at}`,
                          does: () =>
                            remember({
                              writing: {
                                ...writing,
                                statements: statements.filter((_, index) => index !== at),
                                checked: null,
                              },
                            }),
                        }),
                      ),
              }),
            ),
      ),
      edit !== null && edit.at >= statements.length ? statementForm(view, writing, edit) : null,
      edit !== null
        ? null
        : layout(
            "acts",
            press({
              label: "screen.bias.statement-new",
              means: "screen.bias.statement-new-means",
              icon: "add",
              does: () => open(statements.length),
            }),
          ),
    ),
  );
};

// ---- the whole ----

/** Beginning the opening with what the team says of itself, where it says anything. */
const ownAccount = ({ readings, remember }: BiasView, writing: Writing): View | null => {
  const own = asked(readings.ownAccount);
  const account = own.is === "read" ? own.value.description : null;
  const text = account === null ? "" : [account.focus.join(", "), account.purpose ?? ""].filter(Boolean).join("\n");
  return text === ""
    ? null
    : press({
        label: "screen.bias.opening-own",
        means: "screen.bias.opening-own-means",
        tone: "quiet",
        does: ({ typed }) =>
          remember({
            writing: {
              ...writing,
              turn: turn(),
              title: typed(`title-${writing.turn}`),
              doesNotEnforce: typed(`limits-${writing.turn}`),
              opening: text,
            },
          }),
      });
};

export const writing = (view: BiasView, at: Writing): View =>
  together(
    subsection(at.set === null ? "screen.bias.write" : "screen.bias.revise"),
    paragraph(said("screen.bias.write-says")),
    at.bars.length === 0
      ? null
      : layout("note", said("screen.bias.bars-says"), list(at.bars.map((bar) => written(bar)))),
    field({
      name: `title-${at.turn}`,
      label: "screen.bias.set-title",
      takes: "line",
      most: TITLE,
      ownWords: true,
      ...(at.title !== "" && { starts: at.title }),
    }),
    statementsOf(view, at),
    field({
      name: `limits-${at.turn}`,
      label: "screen.bias.does-not-enforce",
      help: "screen.bias.limits-help",
      takes: "lines",
      most: SECTION,
      ownWords: true,
      ...(at.doesNotEnforce !== "" && { starts: at.doesNotEnforce }),
    }),
    field({
      name: `opening-${at.turn}`,
      label: "screen.bias.opening",
      help: "screen.bias.opening-help",
      takes: "lines",
      most: SECTION,
      ownWords: true,
      ...(at.opening !== "" && { starts: at.opening }),
    }),
    ownAccount(view, at),
    found(at),
    layout(
      "acts",
      saving(view, at),
      press({
        label: "screen.bias.leave",
        means: "screen.bias.leave-means",
        tone: "quiet",
        does: () => view.remember({ writing: null }),
      }),
    ),
  );

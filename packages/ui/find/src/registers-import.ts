// Bringing a register in: which one and which rows, what it would add, and then beginning it, for a project or ahead for
// the team. Every step is a fixed one, and no machine reader takes part.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  day,
  field,
  figure,
  fold,
  form,
  type Given,
  layout,
  list,
  moment,
  paragraph,
  press,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { choosing } from "./choosing.ts";
import { OPS } from "./ops.ts";
import { asked, asText, joined, line, orNull, sentences, space, turning } from "./parts.ts";
import { sideBySide } from "./registers-between.ts";
import { allStated, askedOf, besideBetter, coversSaid, type FileAsked, fileAsked, filesOf } from "./registers-files.ts";
import { filesHeld, reasonsLacking } from "./registers-kept.ts";
import { limitOf } from "./registers-listed.ts";
import {
  askedSaid,
  type Cut,
  figureSaid,
  filterFields,
  filterOf,
  type Import,
  inPart,
  isReadHere,
  lastReadSaid,
  metBy,
  missing,
  type Plan,
  projectOf,
  type Reads,
  type Register,
  type RegistersView,
  registerIn,
  registerOf,
} from "./registers-seen.ts";

const NONE = "none";

/** The packages whose code may say why a source, or a document read in its place, gave nothing that could be read. */
const SOURCES = ["intake-fetch", "found-register-files", "intake-file-safety", "kernel-record"] as const;
/** Why a reading or a count ended early; and where that was the source or what it gave, what was wrong with it. */
function cutSaid(cut: Cut | Extract<Plan["counted"], { readonly count: "ended" }>["cut"]): View {
  const more =
    cut.why === "source"
      ? SOURCES.map((owner) => foreignCodeWord(`@civicsmith/${owner}` as never, asText(cut.code)))
      : [];
  const word = more.find((one) => one !== null) ?? null;
  return sentences(said(codeWord("register-imports.reading-cut", cut.why)), word === null ? null : said(word));
}

/** What the plan would do, with how each figure was come by. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
function planned(view: RegistersView, plan: Plan): View {
  const { memory, remember } = view;
  const { counted, watched } = plan;
  const id = asText(plan.plan);
  const register = registerIn(view.readings, asText(plan.register));
  const files = filesOf(plan, memory.stated);
  const why = `why-${id}`;
  const team = plan.for === "team";
  const document = plan.from.at === "document" ? plan.from.document : null;
  const here = isReadHere(memory, asText(plan.register), document);
  const begins = {
    key: id,
    label: team ? "screen.registers.read-ahead" : "screen.registers.bring-in-this",
    tone: "primary",
    reason: "own",
    args: (given: Given) => {
      const all = allStated(view, given, files);
      if ("missing" in all) return all;
      if (all.untold.length > 0) return missing("screen.registers.what-covers-needed");
      // The plan was worked out by what it takes each file to cover, so nothing is begun on another word.
      if (all.anew) return missing("screen.registers.plan-again-needed");
      return {
        plan: id,
        confirmed: all.stated.map(({ part, covers }) => ({ part, covers })),
        reason: orNull(given.typed(why)),
      };
    },
    then: ({ written: { stood } }: { readonly written: { readonly stood: boolean } }) =>
      remember({ plan: null, stated: [], covering: {}, begun: { stood } }),
  } as const;
  const again = {
    key: `${id}-again`,
    label: "screen.registers.plan-again",
    tone: "quiet",
    next: async (_answer: unknown, given: Given) => {
      const all = allStated(view, given, files);
      if (!("missing" in all)) remember({ stated: all.stated });
    },
    then: ({ written }: { readonly written: Plan }) => remember({ plan: written, covering: {} }),
  } as const;
  const asBefore = (given: Given) => {
    const all = allStated(view, given, files);
    return "missing" in all
      ? all
      : {
          register: asText(plan.register),
          parts: plan.parts,
          filter: plan.filter,
          for: plan.for,
          stated: all.stated,
          by: counted.count === "not_asked" ? ("estimate" as const) : ("count" as const),
        };
  };
  return layout(
    "stack",
    layout(
      "sheet",
      row({
        mark: withIcon("capture"),
        words: strong(said("screen.registers.would-add")),
        beneath: line(
          figureSaid(plan.adds, "screen.registers.new-rows"),
          figureSaid(plan.changes, "screen.registers.changed-rows"),
          figureSaid(plan.behind, "screen.registers.behind-rows"),
          figureSaid(plan.holds, "screen.registers.same-rows"),
          figureSaid(
            plan.asks,
            document === null ? "screen.registers.bytes-asked" : "screen.registers.bytes-read-here",
          ),
          figureSaid(plan.keeps, "screen.registers.bytes-kept"),
        ),
        says: layout(
          "stack",
          paragraph(askedSaid(plan, register)),
          paragraph(
            plan.minutes === null
              ? undetermined(said("screen.registers.minutes-untold"))
              : said({ key: "screen.registers.minutes", values: { count: plan.minutes } }),
          ),
          paragraph(
            watched.watched
              ? said("screen.registers.will-watch")
              : together(said("screen.registers.not-watched"), space, said(codeWord("register-imports", watched.why))),
          ),
          plan.leftOut.length === 0
            ? null
            : together(
                paragraph(said("screen.registers.left-out")),
                list(
                  plan.leftOut.map(({ heading, why }) =>
                    together(called(heading), called(": "), said(codeWord("register-list.column", why))),
                  ),
                ),
              ),
          paragraph(
            strong(said(codeWord("register-imports.plan-count", counted.count))),
            counted.count === "going_on"
              ? together(
                  called(". "),
                  said({ key: "screen.registers.counted-so-far", values: { count: counted.rowsRead } }),
                )
              : counted.count === "ended"
                ? together(called(". "), cutSaid(counted.cut))
                : null,
          ),
        ),
      }),
    ),
    layout(
      "note",
      sentences(
        team ? null : said("screen.registers.rows-are-the-teams"),
        said("screen.registers.kept-together"),
        said("screen.registers.contacts-left-out"),
      ),
    ),
    counted.count === "going_on"
      ? layout(
          "acts",
          act(OPS.stopCounting, {
            key: id,
            label: "screen.registers.stop-counting",
            args: () => ({ plan: id }),
            then: ({ written }) => remember({ plan: written }),
          }),
          away(view),
        )
      : form(
          subsection(
            "screen.registers.files-cover",
            layout("small", said("screen.registers.files-cover-says")),
            layout("sheet", ...files.map((file) => fileAsked(view, file, register))),
          ),
          besideBetter(why, plan, register),
          document === null || here ? null : layout("note", said("screen.registers.headings-apart")),
          layout(
            "acts",
            here
              ? act(OPS.importHeldRegister, { ...begins, refused: metBy(view, asText(plan.register)) })
              : act(OPS.importRegister, begins),
            here
              ? act(OPS.planHeldImport, {
                  ...again,
                  args: (given) => {
                    const all = asBefore(given);
                    return "missing" in all ? all : { ...all, document };
                  },
                  refused: metBy(view, asText(plan.register)),
                })
              : act(OPS.planImport, {
                  ...again,
                  args: (given) => {
                    const all = asBefore(given);
                    return "missing" in all ? all : { ...all, from: plan.from };
                  },
                }),
            away(view),
          ),
          layout("small", said("screen.registers.plan-again-says")),
        ),
  );
}
const away = ({ remember }: RegistersView): View =>
  press({
    label: "screen.registers.plan-away",
    means: "screen.registers.plan-away-means",
    tone: "quiet",
    does: () => remember({ plan: null, stated: [], covering: {} }),
  });

/** The form for the register that is chosen. */
function wanted(view: RegistersView, chosen: Register): View {
  const { address, memory, readings, remember } = view;
  const project = projectOf(address);
  const { register, access, parts, columns, waits } = chosen;
  const id = asText(register);
  if (waits !== null) return layout("note", said("screen.registers.officers-wait"));
  if (columns.every(({ keeps }) => !keeps)) return layout("note", said("screen.registers.columns-unsaid"));
  const prefill = readings.prefill;
  const filled = project !== null && prefill?.is === "read" ? prefill.value : null;
  const unread = project !== null && (prefill?.is === "refused" || prefill?.is === "unreached");
  // The fields are drawn once what fills them has come, since a field keeps what stood in it first.
  if (project !== null && prefill?.is === "waiting") return state(prefill, () => null);
  const name = `rows-${id}-${project ?? "team"}`;
  const closed = access !== "open";
  const from = closed || memory.document !== null;
  const document = memory.document?.id ?? null;
  // The source of one behind an account or a fee is never asked, so what it waits for is a document.
  const here = document === null ? closed : isReadHere(memory, id, document);
  const planning = (by: "estimate" | "count") => {
    const shared = {
      key: `${id}-${by}`,
      label: by === "estimate" ? "screen.registers.work-out" : "screen.registers.count-every-row",
      tone: by === "estimate" ? "primary" : "quiet",
      then: ({ written: plan }: { readonly written: Plan }) =>
        remember({ plan, stated: [], covering: {}, begun: null }),
    } as const;
    const wantedBy = (given: Given) => {
      const whom = project === null ? "team" : given.chosen("whom");
      if (whom === null) return missing("screen.registers.whom-needed");
      const ticked = parts.length > 1 ? given.ticked(`parts-${id}`) : [];
      return {
        register: id,
        parts: ticked.length === 0 ? null : ticked,
        filter: filterOf(name, given, [chosen]),
        for: whom === "team" || project === null ? ("team" as const) : { project },
        stated: [],
        by,
      };
    };
    return here
      ? act(OPS.planHeldImport, {
          ...shared,
          args: (given) => {
            if (document === null) return missing("screen.registers.document-needed");
            const all = wantedBy(given);
            return "missing" in all ? all : { ...all, document };
          },
          refused: metBy(view, id),
        })
      : act(OPS.planImport, {
          ...shared,
          args: (given) => {
            const all = wantedBy(given);
            if ("missing" in all) return all;
            return {
              ...all,
              from: document === null ? { at: "source" as const } : { at: "document" as const, document },
            };
          },
        });
  };
  return layout(
    "stack",
    closed
      ? layout("note", said(codeWord("following", access)), called(" "), said("screen.registers.closed-says"))
      : null,
    from
      ? choosing({
          name: "document",
          label: "screen.registers.document",
          chosen: memory.document,
          looking: memory.looking,
          found: readings.looked,
          look: (looking) => remember({ looking }),
          choose: (document) => remember({ document }),
        })
      : null,
    document === null
      ? null
      : here
        ? layout("small", said("screen.registers.document-read-here"))
        : layout("note", said("screen.registers.headings-apart")),
    form(
      subsection(
        "screen.registers.whole-or-part",
        layout("small", said("screen.registers.leave-empty")),
        filled === null || filled.filled.length === 0
          ? null
          : layout(
              "small",
              readings.project?.is === "read"
                ? said({ key: "screen.registers.filled-in", values: { project: readings.project.value.name } })
                : said("screen.registers.filled-in-untold"),
            ),
        filled?.unread || unread ? layout("small", said("screen.registers.project-unread")) : null,
        filled !== null && filled.without.length > 0
          ? layout("small", said({ key: "screen.registers.without", values: { count: filled.without.length } }))
          : null,
      ),
      parts.length < 2
        ? null
        : field({
            name: `parts-${id}`,
            label: "screen.registers.parts",
            help: "screen.registers.parts-help",
            takes: { any: parts.map((part) => ({ value: part.part, words: called(part.name) })) },
            choices: "plain",
          }),
      ...filterFields(name, [chosen], filled?.filter ?? null),
      project === null
        ? null
        : field({
            name: "whom",
            label: "screen.registers.whom",
            takes: {
              one: [
                { value: "project", words: projectSaid(view), means: "screen.registers.whom-project-means" },
                {
                  value: "team",
                  words: said("screen.registers.whom-team"),
                  means: "screen.registers.whom-team-means",
                },
              ],
            },
          }),
      layout("acts", planning("estimate"), planning("count")),
      layout("small", said("screen.registers.count-says")),
    ),
  );
}
const projectSaid = ({ readings: { project } }: RegistersView): View =>
  project?.is === "read" ? strong(called(project.value.name)) : said("screen.registers.the-project");

/** Bringing one in. */
export function bringingIn(view: RegistersView): View {
  const { address, memory, readings, remember } = view;
  const chosen = registerOf(address, memory);
  const { plan } = memory;
  const now = readings.plan?.is === "read" ? readings.plan.value : plan;
  const register = registerIn(readings, chosen);
  return section(
    "screen.registers.bring-in",
    together(
      layout("small", said("screen.registers.bring-in-says")),
      memory.begun === null
        ? null
        : layout(
            "sheet",
            row({
              mark: withIcon("accepted"),
              words: strong(said(memory.begun.stood ? "screen.registers.stood" : "screen.registers.begun")),
              beneath: said("screen.registers.begun-says"),
            }),
          ),
      state(readings.all, ({ items }) =>
        field({
          name: "which",
          label: "screen.registers.which",
          takes: {
            one: [
              { value: NONE, words: said("screen.registers.choose-one") },
              ...items.map((one) => ({ value: asText(one.register), words: called(one.name) })),
            ],
          },
          choices: "menu",
          atOnce: {
            stands: register === null ? NONE : asText(register.register),
            choose: (value) =>
              remember({ register: value === NONE ? null : value, plan: null, begun: null, document: null }),
          },
        }),
      ),
      register === null ? null : now === null ? wanted(view, register) : planned(view, now),
    ),
  );
}

// ---- what was brought in ----

/** Reading an import again from a newer document, which a member captured or was given. */
// canon:r449qm — A register behind a member's account or a fee is read only at that member's act
function fromNewer(view: RegistersView, one: Import, files: readonly FileAsked[]): View {
  const { memory, readings, remember } = view;
  const id = asText(one.import);
  const register = asText(one.register);
  const document = memory.newer?.id ?? null;
  const shared = {
    on: id,
    key: "document",
    label: "screen.registers.read-from-it",
    then: () => remember({ again: null, newer: null, covering: {} }),
  } as const;
  return layout(
    "box",
    choosing({
      name: "newer",
      label: "screen.registers.newer-document",
      chosen: memory.newer,
      looking: memory.looking,
      found: readings.looked,
      look: (looking) => remember({ looking }),
      choose: (newer) => remember({ newer }),
    }),
    document === null || isReadHere(memory, register, document)
      ? null
      : layout("note", said("screen.registers.headings-apart")),
    layout(
      "acts",
      document === null || isReadHere(memory, register, document)
        ? act(OPS.readHeldImportAgain, {
            ...shared,
            args: (given) => {
              if (document === null) return missing("screen.registers.document-needed");
              const all = readAgain(view, given, id, files);
              return "missing" in all ? all : { ...all, document };
            },
            refused: metBy(view, register),
          })
        : act(OPS.readImportAgain, {
            ...shared,
            args: (given) => {
              const all = readAgain(view, given, id, files);
              return "missing" in all ? all : { ...all, from: { at: "document" as const, document } };
            },
          }),
    ),
  );
}
/** The line for why files are brought in though better ones are held, by the import's last reading, so that a reason
 *  given for one reading isn't sent with the next. */
const reasonAgain = ({ readings: { imports } }: RegistersView, id: string): string => {
  const items = imports.is === "read" ? imports.value.given.items : [];
  return `why-${id}-${asText(items.find((one) => one.import === id)?.last.reading ?? "")}`;
};
/** What reading an import again takes beside where from: what the member says of the files it asks about, and a reason.
 *  The one whose file said another period than was confirmed has to be confirmed first, since the reading would end
 *  there again. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
function readAgain(view: RegistersView, given: Given, id: string, files: readonly FileAsked[]) {
  const all = allStated(view, given, files);
  if ("missing" in all) return all;
  if (files.some(({ part, said: told }) => told !== null && all.untold.includes(part)))
    return missing("screen.registers.what-covers-needed");
  return { import: id, stated: all.stated, reason: orNull(given.typed(reasonAgain(view, id))) };
}

/** One import: whose it is, what was asked, how its last reading went, whether it is watched, and what is done with
 *  it. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
function importRow(view: RegistersView, one: Import, standings: Reads["imports"]["each"]): View {
  const { address, me, memory, readings, remember } = view;
  const id = asText(one.import);
  const { last, watched } = one;
  const register = registerIn(readings, asText(one.register));
  // The source of one behind an account or a fee is asked nothing, and one no longer listed is not read again.
  const closed = register !== null && register.access !== "open";
  const unlisted = register?.listed.from === "no_longer_listed";
  const project = one.for === "team" ? null : one.for.project;
  const going = last.ended === null;
  const mine = project !== null && project === projectOf(address);
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const named = standings.find((each) => each.is === "read" && each.value.project === project);
  const { rows } = last;
  const files = going || unlisted ? [] : askedOf(id, last.cut, last.unsaid);
  // One whose member left, or whose browser was never read, waits until another member stands behind it. Whether whoever
  // began a reading left isn't told where another stands behind the import, so the act stands there and may be refused.
  const waitsFor =
    (watched.watched &&
      !watched.turn.runs &&
      watched.turn.why.some((why) => why === "member_gone" || why === "browser_unread")) ||
    (going && (one.behind.active === false || (last.as !== one.behind.member && last.as !== me?.member)));
  const unconfirmed = last.cut?.why === "period_unconfirmed";
  return row({
    key: id,
    mark: withIcon("capture"),
    words: [
      strong(register === null ? said("screen.registers.a-register") : called(register.name)),
      space,
      tag(codeWord("register-imports", last.doing), { as: last.doing === "cut" ? "attention" : "plain" }),
    ],
    beneath: line(
      project === null
        ? said("screen.registers.read-for-team")
        : mine
          ? projectSaid(view)
          : named?.is === "read"
            ? said({ key: "screen.registers.for-project", values: { project: named.value.name } })
            : said("screen.registers.for-a-project"),
      together(said("screen.registers.by"), space, called(asText(one.behind.member))),
      together(
        said(going ? "screen.registers.begun-on" : "screen.registers.read-on"),
        space,
        moment(asText(last.ended ?? last.began)),
      ),
    ),
    says: layout(
      "stack",
      paragraph(
        said(watched.watched ? "screen.registers.asked-for" : "screen.registers.asked"),
        called(" "),
        askedSaid(one, register),
      ),
      paragraph(
        said({ key: "screen.registers.rows-added", values: { count: rows.added } }),
        space,
        said({ key: "screen.registers.rows-changed", values: { count: rows.changed } }),
        space,
        said({ key: "screen.registers.rows-gone", values: { count: rows.gone } }),
        rows.behind === 0
          ? null
          : together(space, said({ key: "screen.registers.rows-behind", values: { count: rows.behind } })),
        rows.notFound === 0
          ? null
          : together(space, said({ key: "screen.registers.rows-not-found", values: { count: rows.notFound } })),
        rows.passedOver === 0
          ? null
          : together(space, said({ key: "screen.registers.rows-passed-over", values: { count: rows.passedOver } })),
        rows.undetermined === 0
          ? null
          : together(space, said({ key: "screen.registers.rows-unread", values: { count: rows.undetermined } })),
      ),
      last.cut === null
        ? null
        : paragraph(
            strong(cutSaid(last.cut)),
            unconfirmed ? null : together(space, said("screen.registers.cut-stays")),
          ),
      one.covers.length === 0
        ? null
        : paragraph(
            said("screen.registers.confirmed-covers"),
            space,
            joined(
              one.covers.map(({ part, covers }) =>
                together(
                  one.covers.length < 2
                    ? null
                    : called(`${register?.parts.find((is) => is.part === part)?.name ?? part}: `),
                  coversSaid(covers),
                ),
              ),
              "; ",
            ),
          ),
      files.length === 0
        ? null
        : together(
            paragraph(said(unconfirmed ? "screen.registers.confirm-to-read" : "screen.registers.passed-over-untold")),
            layout("sheet", ...files.map((file) => fileAsked(view, file, register))),
          ),
      going ? null : reasonsLacking(view, id, last.files),
      paragraph(
        watched.watched
          ? together(
              said("screen.registers.watched"),
              space,
              watched.turn.runs
                ? watched.turn.next === null
                  ? null
                  : together(said("screen.registers.next"), space, moment(asText(watched.turn.next)))
                : together(...watched.turn.why.flatMap((why) => [said(codeWord("following", why)), space])),
            )
          : together(said("screen.registers.not-watched"), space, said(codeWord("register-imports", watched.why))),
        one.until === null
          ? null
          : together(called(" "), said("screen.registers.last-day"), space, day(one.until.day), called(".")),
      ),
      going || unlisted
        ? null
        : fold(
            `why-${id}`,
            "screen.registers.better-if",
            field({
              name: reasonAgain(view, id),
              label: "screen.registers.better-why",
              help: ["screen.document.brought-help", "screen.registers.better-why-help"],
              takes: "line",
              ownWords: true,
            }),
          ),
      layout(
        "acts",
        waitsFor ? act(OPS.takeOverStanding, { on: id, args: () => ({ standing: id }) }) : null,
        going
          ? act(OPS.stopReading, { on: id, label: "screen.registers.stop-reading", args: () => ({ import: id }) })
          : unlisted || closed
            ? null
            : act(OPS.readImportAgain, {
                on: id,
                label: "screen.registers.read-again",
                args: (given) => {
                  const all = readAgain(view, given, id, files);
                  return "missing" in all ? all : { ...all, from: { at: "source" as const } };
                },
                then: () => remember({ covering: {} }),
              }),
        going || unlisted || !(closed || unconfirmed || last.cut?.why === "source_whole")
          ? null
          : press({
              key: id,
              label: "screen.registers.read-newer",
              means: "screen.registers.read-newer-means",
              on: memory.again === id,
              does: () => remember({ again: memory.again === id ? null : id, newer: null }),
            }),
        watched.watched
          ? act(OPS.setWatched, {
              on: id,
              label: "screen.registers.stop-watching",
              args: () => ({ import: id, watched: false }),
            })
          : watched.why === "member_chose" || watched.why === "ended"
            ? act(OPS.setWatched, {
                on: id,
                label: "screen.registers.watch-again",
                args: () => ({ import: id, watched: true }),
              })
            : null,
      ),
      unlisted ? layout("small", said(codeWord("register-list", "no_longer_listed"))) : null,
      memory.again !== id || going || unlisted ? null : fromNewer(view, one, files),
    ),
  });
}

/** What the team holds, and by which imports the member can see it came. */
export function heldHere(view: RegistersView): View {
  const { memory, readings, remember } = view;
  return section(
    "screen.registers.held",
    together(
      state(readings.all, ({ items }) => {
        const held = items.flatMap((one) => (one.held === null ? [] : [{ ...one, held: one.held }]));
        return held.length === 0
          ? layout("note", said(inPart(view) ? "screen.registers.held-none-here" : "screen.registers.held-none"))
          : layout(
              "sheet",
              ...held.map((one) =>
                row({
                  key: asText(one.register),
                  mark: withIcon("capture"),
                  words: strong(called(one.name)),
                  beneath: line(
                    together(said("screen.registers.from"), space, called(one.source)),
                    together(figure(one.held.rows), space, said("screen.registers.rows")),
                    lastReadSaid(one.held.lastRead),
                  ),
                  says: together(
                    limitOf(one.useLimit),
                    layout(
                      "acts",
                      press({
                        key: asText(one.register),
                        label: "screen.registers.files-show",
                        means: "screen.registers.files-show-means",
                        tone: "quiet",
                        on: memory.filesOf === one.register,
                        does: () =>
                          remember({
                            ...{ filesOf: memory.filesOf === one.register ? null : asText(one.register), filesOn: [] },
                            ...{ settling: null, first: null, pair: null, pairOn: [], covering: {}, passages: {} },
                          }),
                      }),
                    ),
                  ),
                }),
              ),
            );
      }),
      filesHeld(view),
      sideBySide(view),
      state(asked(readings.imports), ({ given: { items, next }, each: standings }) =>
        items.length === 0
          ? null
          : subsection(
              "screen.registers.imports",
              layout("small", said("screen.registers.imports-says")),
              layout("sheet", ...items.map((one) => importRow(view, one, standings))),
              turning("imports", memory.turned, next, (turned) => remember({ turned })),
            ),
      ),
    ),
  );
}

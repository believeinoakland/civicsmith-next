// The files of a register: how what one covers, its own date and its standing are said, and how a member confirms or
// corrects what a file covers, and dates it, before any row of it comes in.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  day,
  field,
  fold,
  type Given,
  identifier,
  layout,
  type Missing,
  moment,
  type Phrase,
  paragraph,
  row,
  said,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { asText, documentAt, inItsWords, line, orNull, sentences, space } from "./parts.ts";
import { dated } from "./recording.ts";
import { type Cut, missing, type Plan, type Register, type RegistersView } from "./registers-seen.ts";
import { type StandingSaid, standingAsked, standingGiven } from "./registers-standing.ts";

export type PlanFile = Plan["files"][number];
export type SourceFile = NonNullable<PlanFile["better"]>;
type FileSaid = PlanFile["said"];
type FileCovers = NonNullable<PlanFile["covers"]>;
type FileDate = FileSaid["dated"];
type FileStanding = FileSaid["standing"];
type On = Extract<FileDate, { readonly dated: "member" }>["on"];
/** What a member says of the file of one part, as the acts that read a register take it. */
export type Stated = {
  readonly part: string;
  readonly covers: FileCovers;
  readonly date: { readonly on: ReturnType<typeof dated>; readonly reason: string } | null;
  readonly standing: StandingSaid;
};

// ---- saying it ----

/** A date as a source or a member gives it: a day, a month or a year, or anything else as it is written. */
const onSaid = (on: On): View =>
  typeof on === "string" ? moment(on) : /^\d{4}(-\d{2}){0,2}$/.test(on.value) ? day(on.value) : called(on.value);

/** What a file covers: the first and the last day of its period, or that it is of none. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
export const coversSaid = (covers: FileCovers): View =>
  covers.covers === "as_it_stands"
    ? said(codeWord("register-list.covers", covers.covers))
    : covers.period.start === covers.period.end
      ? day(covers.period.start)
      : together(day(covers.period.start), called(" – "), day(covers.period.end));

/** The same of a file that is held, and that nobody confirmed it, where nobody did. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
export const coversMarked = (covers: FileCovers, confirmed: SourceFile["confirmed"]): View =>
  confirmed === null
    ? together(coversSaid(covers), called(" ("), strong(said("screen.registers.by-nobody")), called(")"))
    : coversSaid(covers);

/** That nothing read of the file says it. What is read of a file for this is less than the file, which the screen says
 *  beside it (`screen.registers.said-elsewhere`); of one that wasn't opened (`opened`), only its name and its address. */
// canon:8ghvb1 — Undetermined is a first-class answer
const untold = (opened: boolean): View =>
  undetermined(said(opened ? "screen.registers.file-untold" : "screen.registers.file-untold-unopened"));

/** A file's own date, and how it is known. */
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
export function datedSaid(date: FileDate, opened = true): View {
  const label = together(said("screen.registers.file-dated"), space);
  if (date.dated === "undetermined") return together(label, untold(opened));
  const how = said(codeWord("register-list.dated", date.dated));
  if (date.dated === "member")
    return together(label, onSaid(date.on), called(". "), how, space, written(date.reason), space, by(asText(date.by)));
  if (date.dated === "stated")
    return together(
      label,
      onSaid(date.on),
      called(". "),
      how,
      date.words === null ? null : together(space, inItsWords(date.words)),
    );
  return together(label, moment(asText(date.on)), called(". "), how);
}
const by = (member: string): View => together(said("screen.registers.by"), space, called(member));

/** How settled a file's source says its figures are, in its words, and where they stand. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export function standingSaid({ standing, words, passage, by: member }: FileStanding, opened = true): View {
  const label = together(said("screen.find.settled"), space);
  if (standing === "undetermined")
    return together(
      label,
      member === null
        ? untold(opened)
        : together(said(codeWord("calc.standing", standing)), called(", "), by(asText(member))),
    );
  return together(
    label,
    said(codeWord("calc.standing", standing)),
    words === null ? null : together(space, inItsWords(words)),
    passage === null ? null : together(space, said(codeWord("register-list.passage", passage.in))),
  );
}

/** Where a file came from, and when. An address that the record tells no more is said to be that. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const cameSaid = ({ origin }: Pick<SourceFile, "origin">): View =>
  together(
    origin.came === "served"
      ? addressSaid(origin.address)
      : together(said(codeWord("register-list", origin.came)), publishedSaid(origin)),
    called(", "),
    moment(asText(origin.at)),
  );
/** Where the member who gave a file says that it is published; nothing where they say none. */
// canon:170x29 — An upload requires the member's statement of where the file came from
const publishedSaid = ({ published }: Extract<SourceFile["origin"], { readonly came: "given" }>): View | null =>
  published === null
    ? null
    : together(called(", "), said("screen.registers.published-at"), space, identifier(published));
/** The file that an extract is of, by from where it came. */
export const givenSaid = (origin: SourceFile["origin"]): View =>
  origin.came === "served"
    ? addressSaid(origin.address)
    : together(said("screen.registers.a-given-file"), publishedSaid(origin));
const addressSaid = (address: string | null): View =>
  address === null ? said("screen.registers.address-untold") : identifier(address);

/** Whether a file states another day than the one its source gave it on. */
const isDatedApart = ({ dated }: Pick<SourceFile, "dated">): boolean =>
  dated.dated === "stated" || dated.dated === "changed";
/** When its source gave a file that states another day, so that both dates are shown. */
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
export const servedSaid = (file: Pick<SourceFile, "dated" | "origin">): View | null =>
  file.origin.came === "served" && isDatedApart(file)
    ? together(said("screen.registers.served-on"), space, moment(asText(file.origin.at)))
    : null;
/** That a file this program read at its register's own address has its place by the day its source gave it, whatever day
 *  it states. One that is a document of the record, or was one until that was expunged, goes by its own date. */
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
export const placeSaid = (file: SourceFile): View | null =>
  file.origin.came === "served" && file.origin.address !== null && file.document === null && isDatedApart(file)
    ? together(said("screen.registers.goes-by-served"), space, moment(asText(file.origin.at)))
    : null;

/** One file read already, by what it covers, its date, its standing and from where it came. */
export const fileRow = (file: SourceFile): View =>
  row({
    key: asText(file.file),
    mark: withIcon("document"),
    words: strong(coversMarked(file.data.covers, file.confirmed)),
    beneath: line(
      datedSaid(file.dated),
      placeSaid(file),
      standingSaid(file.standing),
      cameSaid(file),
      file.document === null ? null : documentAt(asText(file.document)),
    ),
  });

// ---- asking for it ----

/** A file whose period a member is asked for: by what name its fields go on this screen; its part; what the file says of
 *  itself, `null` where it wasn't told, and whether it was opened for that; what confirming it confirms, `null` where nothing says what it covers; and what
 *  the member said of it already. */
export type FileAsked = {
  readonly name: string;
  readonly part: string;
  readonly said: FileSaid | null;
  readonly opened: boolean;
  readonly covers: FileCovers | null;
  readonly before: Stated | null;
};
/** What a member chooses a file to cover: what it is taken to cover, a period they name, or how things stood on its date. */
export type Covering = "so" | "period" | "as_it_stands";

/** Whether two files, or what is said of them, cover the same. */
export const alike = (one: FileCovers, other: FileCovers): boolean =>
  one.covers === "period" && other.covers === "period"
    ? one.period.start === other.period.start && one.period.end === other.period.end
    : one.covers === other.covers;

/** The files a plan is of, to be confirmed. What was said of one before holds while the plan goes by it. */
export const filesOf = (plan: Plan, stated: readonly Stated[]): readonly FileAsked[] =>
  plan.files.map(({ part, said: told, covers, opened }) => ({
    name: `file-${asText(plan.plan)}-${part}`,
    part,
    said: told,
    opened,
    covers,
    before: stated.find((one) => one.part === part && covers !== null && alike(one.covers, covers)) ?? null,
  }));
/** The files of which an import's last reading asks what they cover: the one whose file said another period than was
 *  confirmed, and those passed over since nothing says it. */
export const askedOf = (id: string, cut: Cut | null, unsaid: readonly string[]): readonly FileAsked[] => {
  const asked = (part: string, told: FileSaid | null): FileAsked => ({
    name: `file-${id}-${part}`,
    part,
    said: told,
    opened: true,
    covers: told?.covers?.covers ?? null,
    before: null,
  });
  return [
    ...(cut?.why === "period_unconfirmed" ? [asked(cut.part, cut.said)] : []),
    ...unsaid.map((part) => asked(part, null)),
  ];
};

/** The fields by which a member confirms or corrects what a file covers, dates it and says how final its source calls it.
 *  Nothing is chosen beforehand. What is confirmed stands in the choice itself. A date is asked for in the open only
 *  where none is known (`undated`), and a member's word on how final it is can be taken back where one was said
 *  (`isSaid`). */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function fieldsAsked(
  view: RegistersView,
  { name, covers }: Pick<FileAsked, "name" | "covers">,
  { undated, isSaid }: { readonly undated: boolean; readonly isSaid: boolean },
): View {
  const { memory, remember } = view;
  const chosen = memory.covering[name] ?? null;
  const choice = (value: Covering, words: View, means: Phrase) => ({ value, words, means });
  const dating = layout(
    "stack",
    field({
      name: `${name}-date`,
      label: "screen.registers.date-it",
      help: "screen.registers.date-help",
      takes: "line",
    }),
    field({ name: `${name}-date-why`, label: "screen.registers.date-why", takes: "line", ownWords: true }),
  );
  return together(
    field({
      name: `${name}-covers`,
      label: "screen.registers.what-covers",
      takes: {
        one: [
          ...(covers === null ? [] : [choice("so", coversSaid(covers), "screen.registers.covers-so-means")]),
          choice("period", said("screen.registers.covers-period"), "screen.registers.covers-period-means"),
          ...(covers?.covers === "as_it_stands"
            ? []
            : [choice("as_it_stands", coversSaid({ covers: "as_it_stands" }), "screen.registers.covers-as-means")]),
        ],
      },
      choices: "plain",
      atOnce: {
        stands: chosen ?? "",
        choose: (value) => remember({ covering: { ...memory.covering, [name]: value as Covering } }),
      },
    }),
    chosen !== "period"
      ? null
      : together(
          field({ name: `${name}-first`, label: "screen.registers.first-day", takes: "day" }),
          field({ name: `${name}-last`, label: "screen.registers.its-last-day", takes: "day" }),
        ),
    undated ? dating : fold(`${name}-dating`, "screen.registers.date-otherwise", dating),
    standingAsked(view, name, isSaid),
  );
}

/** What is known of a file of which nothing has come in yet, and the fields by which a member confirms or corrects
 *  it. */
export function fileAsked(view: RegistersView, file: FileAsked, register: Register | null): View {
  const { name, part, said: told, opened, before } = file;
  const undated = told !== null && told.dated.dated === "undetermined" && before?.date == null;
  const stated = before?.standing ?? null;
  const isSaid = stated !== null || (told?.standing ?? { by: null }).by !== null;
  // What is told of a file is never all that it may say, so where something is lacking what was looked at is said.
  const isWhole =
    told !== null &&
    opened &&
    told.covers !== null &&
    !undated &&
    (told.standing.standing !== "undetermined" || isSaid);
  return row({
    key: name,
    mark: withIcon("document"),
    words: strong(called(register?.parts.find((one) => one.part === part)?.name ?? part)),
    says: layout(
      "stack",
      paragraph(
        said("screen.registers.file-covers"),
        space,
        told?.covers == null
          ? untold(opened)
          : together(
              coversSaid(told.covers.covers),
              called(". "),
              inItsWords(told.covers.words),
              space,
              said(codeWord("register-list.passage", told.covers.from)),
            ),
      ),
      before === null
        ? null
        : paragraph(
            strong(said("screen.registers.you-say-covers")),
            space,
            coversSaid(before.covers),
            before.date === null
              ? null
              : together(called(". "), said("screen.registers.you-date"), space, called(before.date.on.value)),
            stated === null || stated === "withdrawn"
              ? null
              : together(
                  called(". "),
                  said("screen.registers.you-say-standing"),
                  space,
                  said(codeWord("calc.standing", stated.standing)),
                ),
          ),
      told === null ? null : paragraph(datedSaid(told.dated, opened)),
      told === null ? null : paragraph(standingSaid(told.standing, opened)),
      isWhole
        ? null
        : layout(
            "small",
            said(opened ? "screen.registers.said-elsewhere" : "screen.registers.said-elsewhere-unopened"),
          ),
      fieldsAsked(view, file, { undated, isSaid }),
    ),
  });
}

/** What the member says of a file as it stands on the screen, `null` where nothing; whether that is another thing than
 *  what a plan was worked out by; or what is missing of it. */
export function statedOf(
  view: RegistersView,
  given: Given,
  { name, part, covers, before }: FileAsked,
): Missing | { readonly stated: Stated | null; readonly anew: boolean } {
  const {
    memory,
    readings: { zone },
  } = view;
  const { typed } = given;
  const chosen = memory.covering[name] ?? null;
  const [first, last] = [orNull(typed(`${name}-first`)), orNull(typed(`${name}-last`))];
  if (chosen === "period" && (first === null || last === null)) return missing("screen.registers.days-needed");
  const now: FileCovers | null =
    chosen === "so"
      ? covers
      : chosen === "as_it_stands"
        ? { covers: chosen }
        : chosen === "period" && first !== null && last !== null
          ? { covers: chosen, period: { unit: "named", start: first, end: last } }
          : (before?.covers ?? null);
  const [on, reason] = [orNull(typed(`${name}-date`)), orNull(typed(`${name}-date-why`))];
  if (on === null && reason !== null) return missing("screen.registers.date-needed");
  if (on !== null && reason === null) return missing("screen.registers.date-why-needed");
  const settled = standingGiven(view, given, name);
  if ("missing" in settled) return settled;
  const { standing } = settled;
  const isSilent = on === null && standing === null;
  if (now === null) return isSilent ? { stated: null, anew: false } : missing("screen.registers.what-covers-needed");
  const stands = zone?.is === "read" ? zone.value.zone : null;
  if (on !== null && stands === null) return missing("screen.find-in.zone-needed");
  return {
    stated: {
      part,
      covers: now,
      date:
        on === null || reason === null || stands === null ? (before?.date ?? null) : { on: dated(on, stands), reason },
      standing: standing ?? before?.standing ?? null,
    },
    anew: !isSilent || covers === null || !alike(now, covers),
  };
}
/** The same of several files: what is said of each that something is said of, or the first thing missing. */
export function allStated(
  view: RegistersView,
  given: Given,
  files: readonly FileAsked[],
): Missing | { readonly stated: readonly Stated[]; readonly anew: boolean; readonly untold: readonly string[] } {
  const each = files.map((file) => ({ part: file.part, answer: statedOf(view, given, file) }));
  const lacking = each.flatMap(({ answer }) => ("missing" in answer ? [answer] : []))[0];
  if (lacking !== undefined) return lacking;
  const all = each.flatMap(({ part, answer }) => ("missing" in answer ? [] : [{ part, ...answer }]));
  return {
    stated: all.flatMap(({ stated }) => (stated === null ? [] : [stated])),
    anew: all.some(({ anew }) => anew),
    untold: all.flatMap(({ part, stated }) => (stated === null ? [part] : [])),
  };
}

/** The files of a plan of which the team holds a better one, each with that one; and the line for why it is brought in
 *  all the same, which nobody has to fill in. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export function besideBetter(name: string, plan: Plan, register: Register | null): View | null {
  const lesser = plan.files.flatMap(({ part, better }) => (better === null ? [] : [{ part, better }]));
  if (lesser.length === 0) return null;
  return layout(
    "stack",
    ...lesser.map(({ part, better }) =>
      layout(
        "stack",
        layout(
          "note",
          sentences(
            plan.files.length < 2
              ? null
              : strong(together(called(register?.parts.find((one) => one.part === part)?.name ?? part), called("."))),
            said("screen.registers.better-held"),
          ),
        ),
        layout("sheet", fileRow(better)),
      ),
    ),
    field({
      name,
      label: "screen.registers.better-why",
      help: ["screen.document.brought-help", "screen.registers.better-why-help"],
      takes: "line",
      ownWords: true,
    }),
  );
}

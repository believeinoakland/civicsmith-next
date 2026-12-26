// The files the team holds of a register: by the period each covers and in the order of their own dates, what a member
// says of one, and choosing two of them to be set side by side.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  type Given,
  identifier,
  layout,
  type Missing,
  moment,
  paragraph,
  press,
  row,
  said,
  state,
  strong,
  subsection,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { asked, asText, documentAt, line, orNull, sentences, space, turning } from "./parts.ts";
import {
  alike,
  cameSaid,
  coversMarked,
  coversSaid,
  datedSaid,
  type FileAsked,
  fieldsAsked,
  placeSaid,
  standingSaid,
  statedOf,
} from "./registers-files.ts";
import { type HeldFile, missing, type RegistersView, registerIn, settlingAt } from "./registers-seen.ts";

const TAKEN_BACK = "withdrawn";

/** Whether two files are of the same data, so that they are states of it. */
// canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
const ofSameData = (one: HeldFile, other: HeldFile): boolean =>
  one.data.part === other.data.part && alike(one.data.covers, other.data.covers);

/** What a member is asked of a file that is held. Its period stands for them unless nobody has confirmed it. */
const askedOf = ({ file, data, confirmed }: HeldFile): FileAsked => ({
  name: `held-${asText(file)}`,
  part: data.part,
  said: null,
  opened: true,
  covers: data.covers,
  before: confirmed === null ? null : { part: data.part, covers: data.covers, date: null, standing: null },
});

/** What the member says of a file, as the act takes it; or what is missing of it. */
function settled(view: RegistersView, given: Given, file: HeldFile) {
  const { name, ...rest } = askedOf(file);
  const answer = statedOf(view, given, { name, ...rest });
  if ("missing" in answer) return answer;
  const { stated } = answer;
  if (stated === null) return missing("screen.registers.what-covers-needed");
  const reason = orNull(given.typed(`${name}-why`));
  const isTakenBack = given.ticked(`${name}-back`).includes(TAKEN_BACK);
  const isSilent =
    view.memory.covering[name] === undefined &&
    stated.date === null &&
    stated.standing === null &&
    reason === null &&
    !isTakenBack;
  if (isSilent) return missing("screen.registers.settle-needed") satisfies Missing;
  return {
    file: asText(file.file),
    said: {
      covers: stated.covers,
      date: stated.date ?? (isTakenBack ? TAKEN_BACK : null),
      standing: stated.standing,
    } as const,
    reason,
  };
}

/** Saying what a file covers, dating it, how final its source calls it, and why it came in beside a better one, where that
 *  is asked. */
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
function settling(view: RegistersView, file: HeldFile): View {
  const { memory, remember } = view;
  const { name, covers } = askedOf(file);
  return layout(
    "box",
    fieldsAsked(
      view,
      { name, covers },
      { undated: file.dated.dated === "undetermined", isSaid: file.standing.by !== null },
    ),
    file.dated.dated !== "member"
      ? null
      : field({
          name: `${name}-back`,
          label: "screen.registers.date-back",
          takes: { any: [{ value: TAKEN_BACK, words: said("screen.registers.date-back-so") }] },
          choices: "plain",
        }),
    file.why === "none_needed"
      ? null
      : field({
          name: `${name}-why`,
          label: "screen.registers.better-why",
          help: ["screen.document.brought-help", "screen.registers.better-why-help"],
          takes: "line",
          ownWords: true,
        }),
    layout(
      "acts",
      act(OPS.settleFile, {
        key: name,
        label: "screen.registers.settle",
        args: (given) => settled(view, given, file),
        then: ({ written: now }) =>
          remember({
            ...{ settling: null, covering: {}, passages: {} },
            // What it is set beside goes by what it covers now.
            first: memory.first?.file === now.file ? now : memory.first,
            ...(isPaired(memory.pair, now) && !ofSameData(file, now) && { pair: null, pairOn: [] }),
          }),
      }),
    ),
  );
}

const isPaired = (pair: RegistersView["memory"]["pair"], { file }: HeldFile): boolean =>
  pair !== null && (pair.first === file || pair.second === file);

/** Whether the form on a file stands open at a place, and the press that opens and closes it. */
const formOpen = ({ memory }: RegistersView, { file }: HeldFile, under: string | null): boolean =>
  memory.settling === settlingAt(asText(file), under);
const formAt = (view: RegistersView, file: HeldFile, under: string | null): View => {
  const at = settlingAt(asText(file.file), under);
  const isOpen = formOpen(view, file, under);
  return press({
    key: at,
    label: file.why === "none_given" ? "screen.registers.say-why" : "screen.registers.say-of-file",
    means: "screen.registers.say-of-file-means",
    tone: "quiet",
    on: isOpen,
    does: () => view.remember({ settling: isOpen ? null : at, covering: {}, passages: {} }),
  });
};
/** The files of an import's last reading that came in beside a better one with no reason given, each with the question for
 *  it. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export function reasonsLacking(view: RegistersView, under: string, files: readonly HeldFile[]): View | null {
  const lacking = files.filter(({ why }) => why === "none_given");
  return lacking.length === 0
    ? null
    : layout(
        "sheet",
        ...lacking.map((file) =>
          row({
            key: settlingAt(asText(file.file), under),
            mark: withIcon("document"),
            words: strong(coversMarked(file.data.covers, file.confirmed)),
            beneath: line(datedSaid(file.dated), placeSaid(file), standingSaid(file.standing), cameSaid(file)),
            says: layout(
              "stack",
              whySaid(file),
              layout("acts", formAt(view, file, under)),
              formOpen(view, file, under) ? settling(view, file) : null,
            ),
          }),
        ),
      );
}

/** Why a file came in beside a better one, or that nobody has said; nothing where none is needed. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
const whySaid = ({ why }: HeldFile): View | null =>
  why === "none_needed"
    ? null
    : why === "none_given"
      ? paragraph(strong(said(codeWord("registers", why))))
      : paragraph(
          said("screen.registers.brought-in-for"),
          space,
          written(why.reason),
          space,
          said("screen.registers.by"),
          space,
          called(asText(why.by)),
          called(", "),
          moment(asText(why.at)),
        );

/** One file, among those of the same data: its place, its date and its standing as its source words it, and what is done
 *  with it. */
function fileHeld(view: RegistersView, file: HeldFile, all: readonly HeldFile[], hasMore: boolean): View {
  const { memory, remember } = view;
  // The one chosen is taken as the list has it now, since another member may have settled it meanwhile.
  const first = all.find((one) => one.file === memory.first?.file) ?? memory.first;
  const id = asText(file.file);
  const isFirst = first !== null && first.file === file.file;
  const canPair = first !== null && !isFirst && ofSameData(first, file);
  const hasOthers = hasMore || all.some((other) => other.file !== file.file && ofSameData(other, file));
  return row({
    key: id,
    mark: withIcon("document"),
    words: [
      strong(coversSaid(file.data.covers)),
      file.order === null || file.order === "out_of_order" ? null : space,
      file.order === null || file.order === "out_of_order"
        ? null
        : tag(codeWord("registers", file.order), { as: "plain" }),
    ],
    beneath: line(
      datedSaid(file.dated),
      placeSaid(file),
      standingSaid(file.standing),
      cameSaid(file),
      file.inside === null ? null : identifier(file.inside),
      file.document === null ? null : documentAt(asText(file.document)),
    ),
    says: layout(
      "stack",
      file.confirmed === null
        ? paragraph(strong(said("screen.registers.unconfirmed")))
        : layout(
            "small",
            said("screen.registers.confirmed-by"),
            space,
            called(asText(file.confirmed.by)),
            called(", "),
            moment(asText(file.confirmed.at)),
          ),
      file.order === null ? layout("small", said("screen.registers.file-goes-by-none")) : null,
      whySaid(file),
      layout(
        "acts",
        formAt(view, file, null),
        !hasOthers
          ? null
          : canPair
            ? press({
                key: id,
                label: "screen.registers.set-beside-it",
                means: "screen.registers.set-beside-it-means",
                does: () => remember({ first: null, pair: inOrder(first, file, all), pairOn: [] }),
              })
            : press({
                key: id,
                label: "screen.registers.set-beside",
                means: "screen.registers.set-beside-means",
                tone: "quiet",
                on: isFirst,
                does: () => remember({ first: isFirst ? null : file, pair: null, pairOn: [] }),
              }),
      ),
      isFirst ? layout("note", said("screen.registers.choose-other")) : null,
      formOpen(view, file, null) ? settling(view, file) : null,
    ),
  });
}
/** Two files to be set side by side, the earlier first where the list tells it, since it has the latest first. */
function inOrder(one: HeldFile, other: HeldFile, all: readonly HeldFile[]) {
  const at = (file: HeldFile): number => all.findIndex((held) => held.file === file.file);
  const [first, second] = at(one) !== -1 && at(one) < at(other) ? [other, one] : [one, other];
  return { first: asText(first.file), second: asText(second.file) };
}

/** The files of the register that is opened: those of one part and period together, the latest first, and those that
 *  can't be put in order apart from them. */
// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
export function filesHeld(view: RegistersView): View | null {
  const { memory, readings, remember } = view;
  if (memory.filesOf === null) return null;
  const register = registerIn(readings, memory.filesOf);
  return subsection(
    "screen.registers.files",
    layout(
      "small",
      register === null ? null : together(strong(called(register.name)), called(". ")),
      said("screen.registers.files-says"),
    ),
    state(asked(readings.files), ({ items, next }) => {
      const data = items.filter((one, at) => items.findIndex((other) => ofSameData(one, other)) === at);
      const hasMore = next !== null || memory.filesOn.length > 0;
      const rows = (some: readonly HeldFile[]) => some.map((file) => fileHeld(view, file, items, hasMore));
      return together(
        items.length === 0
          ? layout("note", said(hasMore ? "screen.registers.files-none-here" : "screen.registers.files-none"))
          : null,
        ...data.map((one) => {
          const same = items.filter((file) => ofSameData(one, file));
          const apart = same.filter(({ order }) => order === "out_of_order");
          const inPlace = same.filter(({ order }) => order !== "out_of_order");
          const part = register?.parts.find((known) => known.part === one.data.part)?.name ?? null;
          return layout(
            "stack",
            paragraph(
              sentences(
                part === null || (register?.parts.length ?? 0) < 2 ? null : together(strong(called(part)), called(".")),
                together(said("screen.registers.covering"), space, strong(coversSaid(one.data.covers))),
              ),
            ),
            inPlace.length === 0 ? null : layout("sheet", ...rows(inPlace)),
            apart.length === 0
              ? null
              : together(layout("small", said("screen.registers.files-apart")), layout("sheet", ...rows(apart))),
          );
        }),
        turning("files", memory.filesOn, next, (filesOn) => remember({ filesOn })),
      );
    }),
  );
}

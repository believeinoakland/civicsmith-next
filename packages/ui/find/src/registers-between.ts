// Two files of the same data side by side: the rows that came, that read otherwise and that went, and citing how one row
// differs, with both files.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  fold,
  form,
  layout,
  list,
  paragraph,
  press,
  row,
  said,
  state,
  strong,
  subsection,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { asked, asText, cited, line, questionField, roleField, space, turning } from "./parts.ts";
import { type Cell, cellsListed, readAs, rowNamed } from "./registers-cells.ts";
import { citedSo, citeIt } from "./registers-citing.ts";
import { cameSaid, coversMarked, datedSaid, placeSaid, standingSaid } from "./registers-files.ts";
import { limitOf } from "./registers-listed.ts";
import type { Between, HeldFile, RegistersView } from "./registers-seen.ts";

const DID = ["added", "changed", "gone", "not_found"] as const;
type RowBetween = Between["items"][number];
type Version = NonNullable<RowBetween["before"]>;

/** One of the two files, and whether it is the earlier. */
const side = (file: HeldFile, is: "first" | "second", stands: Between["stands"]): View => {
  const other = stands === "earlier" ? "later" : "earlier";
  return row({
    key: is,
    mark: withIcon("document"),
    words: [
      strong(said(is === "first" ? "screen.registers.first-file" : "screen.registers.second-file")),
      called(": "),
      coversMarked(file.data.covers, file.confirmed),
      space,
      stands === "undetermined"
        ? null
        : tag(codeWord("registers.between", is === "first" ? stands : other), { as: "plain" }),
    ],
    beneath: line(datedSaid(file.dated), placeSaid(file), standingSaid(file.standing), cameSaid(file)),
  });
};

/** What a row's cells say otherwise in the second file than in the first, each under its heading. */
function changed(before: Version, after: Version): View | null {
  const at = (cells: readonly Cell[], heading: string): Cell | null =>
    cells.find((cell) => cell.heading === heading) ?? null;
  const shown = (cell: Cell | null): View => (cell === null ? said("screen.registers.left-empty") : readAs(cell));
  const headings = [...new Set([...before.cells, ...after.cells].map(({ heading }) => heading))];
  const differ = headings.flatMap((heading) => {
    const [was, is] = [at(before.cells, heading), at(after.cells, heading)];
    return was?.written === is?.written
      ? []
      : [together(strong(called(heading)), called(": "), shown(was), called(" → "), shown(is))];
  });
  return differ.length === 0 ? null : list(differ);
}

/** One row by which the two files differ, and citing that. */
// canon:xrz93h — The difference between two states of a register can be seen and cited as evidence
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
function rowBetween(view: RegistersView, one: RowBetween, pair: NonNullable<RegistersView["memory"]["pair"]>): View {
  const { memory, remember } = view;
  const { before, after, did, citable, row: held } = one;
  const id = asText(held.row);
  const versions = [before, after].flatMap((version) => (version === null ? [] : [version]));
  const isHeld = versions.some(({ heldFrom }) => heldFrom !== null);
  const key = `${pair.first}-${pair.second}-${id}`;
  // A file that has the row and of which no version is given lost it with an expunged document.
  const isExpunged = (before === null && did !== "added") || (after === null && (did === "added" || did === "changed"));
  // Until the difference can be cited, the row can be as either file has it.
  const alone = (is: "first" | "second", version: Version | null): View | null => {
    if (version === null || citable) return null;
    const one = { key: `${key}-${is}`, row: id, version, document: asText(version.document) };
    const label = is === "first" ? "screen.registers.cite-first" : "screen.registers.cite-second";
    return together(layout("acts", citeIt(view, one, label)), citedSo(view, one));
  };
  const whole = (is: "first" | "second", version: Version | null): View | null =>
    version === null || version.heldFrom !== null
      ? null
      : fold(
          `${is}-${id}`,
          is === "first" ? "screen.registers.row-in-first" : "screen.registers.row-in-second",
          cellsListed(version.cells),
        );
  return row({
    key: id,
    mark: withIcon("capture"),
    words: rowNamed((after ?? before ?? held.latest).cells),
    says: layout(
      "stack",
      isHeld ? paragraph(strong(said("screen.registers.row-held"))) : null,
      isExpunged ? layout("note", said("screen.registers.side-expunged")) : null,
      before === null || after === null || isHeld ? null : changed(before, after),
      limitOf(held.useLimit),
      whole("first", before),
      alone("first", before),
      whole("second", after),
      alone("second", after),
      !citable
        ? layout(
            "note",
            strong(said("screen.registers.difference-untold")),
            space,
            said("screen.registers.read-for-all"),
          )
        : versions.length === 0 || isHeld || memory.differs.includes(key)
          ? null
          : layout(
              "acts",
              act(OPS.citeDifference, {
                key: id,
                label: "screen.registers.cite-difference",
                args: () => ({ ...pair, row: id }),
                then: () => remember({ differs: [...memory.differs, key] }),
              }),
            ),
      memory.differs.includes(key) && versions.length > 0 ? differenceCited(view, key, versions, before) : null,
    ),
  });
}

/** Citing a difference in a question: whatever each of the two files has of the row, by one press. */
// canon:xrz93h — The difference between two states of a register can be seen and cited as evidence
function differenceCited(
  { memory, readings, remember }: RegistersView,
  key: string,
  versions: readonly Version[],
  before: Version | null,
): View {
  if (memory.legs.includes(key)) return layout("box", strong(said("screen.find.cited")));
  const name = `leg-${key}`;
  const [first] = versions;
  return layout(
    "box",
    paragraph(said("screen.registers.difference-says")),
    state(asked(readings.questions), (open) =>
      form(
        questionField(`${name}-in`, "screen.document.cite-in", open),
        open.items.length === 0 || first === undefined
          ? null
          : together(
              roleField(`${name}-role`),
              layout(
                "acts",
                act(OPS.citeLeg, {
                  key: name,
                  label: "screen.registers.cite-in",
                  args: ({ chosen }) =>
                    cited(
                      { document: asText(first.document), place: first.place },
                      chosen(`${name}-in`),
                      chosen(`${name}-role`),
                    ),
                  every: (args) =>
                    versions.map(({ document, place }, at) => ({
                      item: String(at),
                      args: { ...args, rests: { document: asText(document), place } },
                    })),
                  names: (item) =>
                    said(
                      versions[Number(item)] === before
                        ? "screen.registers.row-in-first"
                        : "screen.registers.row-in-second",
                    ),
                  then: () => remember({ legs: [...memory.legs, key] }),
                }),
              ),
            ),
      ),
    ),
  );
}

/** Two files side by side, by what the rows did from the first to the second. */
// canon:k96jgc — Following watches and captures, and never says what a change means
export function sideBySide(view: RegistersView): View | null {
  const { memory, readings, remember } = view;
  const { pair, did } = memory;
  if (pair === null) return null;
  return subsection(
    "screen.registers.side-by-side",
    layout("small", said("screen.registers.side-by-side-says")),
    state(asked(readings.between), ({ first, second, stands, items, next }) =>
      together(
        layout("sheet", side(first, "first", stands), side(second, "second", stands)),
        stands === "undetermined" ? layout("small", undetermined(said("screen.registers.stands-untold"))) : null,
        field({
          name: "did",
          label: "screen.registers.which-rows",
          takes: { one: DID.map((value) => ({ value, words: said(codeWord("registers.between", value)) })) },
          choices: "plain",
          atOnce: {
            stands: did,
            choose: (value) => remember({ did: DID.find((one) => one === value) ?? did, pairOn: [] }),
          },
        }),
        items.length === 0
          ? layout(
              "note",
              said(
                next === null && memory.pairOn.length === 0
                  ? "screen.registers.differ-none"
                  : "screen.registers.none-here",
              ),
            )
          : layout("sheet", ...items.map((one) => rowBetween(view, one, pair))),
        turning("between", memory.pairOn, next, (pairOn) => remember({ pairOn })),
        layout("small", said("screen.registers.differ-more")),
      ),
    ),
    layout(
      "acts",
      press({
        label: "screen.registers.turn-round",
        means: "screen.registers.turn-round-means",
        tone: "quiet",
        does: () => remember({ pair: { first: pair.second, second: pair.first }, pairOn: [] }),
      }),
      press({
        label: "screen.registers.sides-away",
        means: "screen.registers.sides-away-means",
        tone: "quiet",
        does: () => remember({ pair: null, pairOn: [] }),
      }),
    ),
  );
}

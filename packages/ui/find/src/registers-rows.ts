// Searching the rows the team holds: what each says, how it stands in its register, citing it, and saying whose a
// number in it is.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  field,
  figure,
  fold,
  form,
  layout,
  moment,
  paragraph,
  press,
  row,
  said,
  section,
  state,
  strong,
  thing,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { choosing } from "./choosing.ts";
import { OPS } from "./ops.ts";
import { asked, asText, exploring, joined, line, sentences, space, turning, waysFrom, withWords } from "./parts.ts";
import { cellsListed, namesIn, rowNamed } from "./registers-cells.ts";
import { citedSo, citeIt } from "./registers-citing.ts";
import { coversMarked, datedSaid, servedSaid } from "./registers-files.ts";
import { limitOf } from "./registers-listed.ts";
import { removingRow, rowRemoved } from "./registers-removing.ts";
import {
  askedSaid,
  asksNothing,
  filterFields,
  filterOf,
  inPart,
  type Labeled,
  lastReadSaid,
  missing,
  type RegistersView,
  type Row,
  registerIn,
} from "./registers-seen.ts";
import { amendmentSaid, versionsAt, versionsOf } from "./registers-versions.ts";

const EVERY = "every";
const ORDERS = ["latest", "largest", "as_filed"] as const;

/** The file that says how a row stands now, where that isn't the one it is shown from; and that the version shown can't be
 *  told to be the latest, where none of its files can be put in order. */
// canon:fnvpg0 — Two states of the same register data are both kept, in the order of their own dates
// canon:jfhj0y — A register file whose own date isn't known is dated by a member with a reason, or stands out of order
function stoodBy({ latest, asOf, versions }: Row): View | null {
  const isApart = latest.order === "out_of_order";
  if (!isApart && asOf.file === latest.from.file) return null;
  return layout(
    "small",
    sentences(
      isApart
        ? said(versions > 1 ? "screen.registers.versions-unordered" : "screen.registers.version-unordered")
        : null,
      asOf.file === latest.from.file
        ? null
        : together(said("screen.registers.as-of"), space, line(datedSaid(asOf.dated), servedSaid(asOf))),
    ),
  );
}

/** One row as the register has it, and what can be done with it. It is what a register says, and no fact of the team's. */
function rowShown(view: RegistersView, one: Row, labels: Labeled): View {
  const { memory, readings, remember } = view;
  const { of, latest, standing, matches, useLimit } = one;
  const id = asText(one.row);
  const names = namesIn(latest.cells);
  const citable = { key: id, row: id, version: latest, document: null };
  const numbers = latest.cells.filter(
    ({ heading, role, written: text }) =>
      // A number of no space the registry keeps would join the row to nobody (`name_alone`).
      role.holds === "identifier" &&
      role.space !== null &&
      text !== null &&
      !matches.some((match) => match.heading === heading),
  );
  const { matching } = memory;
  return row({
    key: id,
    mark: withIcon("capture"),
    words: rowNamed(latest.cells),
    beneath: line(
      called(latest.then.name),
      coversMarked(of.covers, latest.source.confirmed),
      datedSaid(latest.from.dated),
      servedSaid(latest.from),
      together(said("screen.registers.line"), space, figure(latest.line)),
      together(said("screen.registers.brought-in"), space, moment(asText(latest.at))),
      standing.standing === "stands"
        ? null
        : together(
            strong(said(codeWord("registers", standing.standing))),
            space,
            said("screen.registers.since-when"),
            space,
            moment(asText(standing.since)),
          ),
      one.versions > 1 ? said({ key: "screen.registers.versions", values: { count: one.versions } }) : null,
      one.versions > 1 && one.beside > 0
        ? said({ key: "screen.registers.versions-beside", values: { count: one.beside } })
        : null,
    ),
    end: fold(
      `from-${id}`,
      "screen.find.follow",
      waysFrom(
        ...matches.map(({ entity }) => [exploring(asText(entity)), "subject", "screen.find.explore"] as const),
        ...names
          .slice(0, 1)
          .map((name) => [withWords("/app/find", name), "search", "screen.registers.search-find"] as const),
      ),
    ),
    says: layout(
      "stack",
      latest.heldFrom === null ? null : paragraph(strong(said("screen.registers.row-held"))),
      stoodBy(one),
      amendmentSaid(one),
      matches.length === 0
        ? null
        : paragraph(
            said("screen.registers.belongs-to"),
            space,
            joined(
              matches.map(({ entity }) => {
                const label = labels.find((known) => known.id === entity)?.label ?? null;
                const name = label === null ? said("screen.explore.not-named") : called(label);
                return thing({ kind: "entity", id: asText(entity), name, card: [name] });
              }),
            ),
          ),
      limitOf(useLimit),
      fold(`row-${id}`, "screen.registers.whole-row", cellsListed(latest.cells)),
      layout(
        "acts",
        citeIt(view, citable, "screen.registers.cite"),
        versionsAt(view, one),
        ...numbers.map(({ heading }) =>
          press({
            key: `${id}-${heading}`,
            label: "screen.registers.whose",
            means: "screen.registers.whose-means",
            tone: "quiet",
            on: matching?.row === id && matching.heading === heading,
            does: () =>
              remember({
                entity: null,
                matching: matching?.row === id && matching.heading === heading ? null : { row: id, heading },
              }),
          }),
        ),
      ),
      versionsOf(view, one),
      matching?.row !== id
        ? null
        : layout(
            "box",
            paragraph(strong(called(matching.heading)), called(". "), said("screen.registers.whose-says")),
            choosing({
              name: "entity",
              label: "screen.registers.whose-is-it",
              chosen: memory.entity,
              looking: memory.looking,
              found: readings.looked,
              look: (looking) => remember({ looking }),
              choose: (entity) => remember({ entity }),
            }),
            layout(
              "acts",
              act(OPS.matchRow, {
                key: id,
                label: "screen.registers.whose-record",
                args: () =>
                  memory.entity === null
                    ? missing("screen.registers.whose-needed")
                    : { row: id, heading: matching.heading, entity: memory.entity.id },
                then: () => remember({ matching: null, entity: null }),
              }),
            ),
          ),
      citedSo(view, citable),
      removingRow(view, id),
    ),
  });
}

/** What was found, and of what: that there is no such row is said only of the rows held. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function answered(view: RegistersView): View | null {
  const { memory, readings, remember } = view;
  const { sought } = memory;
  if (sought === null) return null;
  return state(asked(readings.found), ({ given: answer, each }) => {
    const { items, next, searched, cannot, undetermined: untold } = answer;
    const labels = each.flatMap((one) => (one.is === "read" ? one.value : []));
    // Whether every row held was judged by all that was asked: else that none matches isn't known.
    const unread = searched.filter(({ unsearched }) => unsearched).map(({ register }) => asText(register));
    const isWhole = unread.length === 0 && cannot.length === 0 && !untold;
    const nameOf = (id: string): string => registerIn(readings, id)?.name ?? "";
    return together(
      items.length === 0
        ? layout(
            "note",
            strong(
              said(
                next !== null || memory.on.length > 0
                  ? "screen.registers.none-here"
                  : isWhole
                    ? "screen.registers.none"
                    : "screen.registers.none-known",
              ),
            ),
            space,
            said("screen.registers.none-says"),
          )
        : layout("sheet", ...items.map((one) => rowShown(view, one, labels))),
      turning("rows", memory.on, next, (on) => remember({ on })),
      unread.length === 0
        ? null
        : layout(
            "note",
            said("screen.registers.unsearched-of"),
            space,
            called(unread.map(nameOf).join(", ")),
            called("."),
          ),
      layout(
        "small",
        sentences(
          said("screen.registers.row-says"),
          untold ? said("screen.registers.bounds-untold") : null,
          cannot.length === 0
            ? null
            : together(
                said("screen.registers.cannot"),
                space,
                called(cannot.map((id) => nameOf(asText(id))).join(", ")),
                called("."),
              ),
        ),
      ),
      searched.length === 0
        ? null
        : fold(
            "searched",
            "screen.registers.searched",
            layout(
              "sheet",
              ...searched.map(({ register, lastRead, by, unsearched }) =>
                row({
                  key: asText(register),
                  words: strong(called(nameOf(asText(register)))),
                  beneath: lastReadSaid(lastRead),
                  says: together(
                    unsearched ? layout("note", said("screen.registers.rows-unsearched")) : null,
                    limitOf(registerIn(readings, asText(register))?.useLimit ?? null),
                    ...by.map((asked) =>
                      paragraph(
                        said("screen.registers.came-by"),
                        space,
                        askedSaid(asked, registerIn(readings, asText(register))),
                      ),
                    ),
                    layout("small", said(codeWord("registers", "not_told"))),
                  ),
                }),
              ),
            ),
          ),
    );
  });
}

/** Searching what is held. It asks no register anything, and nobody is told what was searched for. */
// canon:x2ecqv — A member's own search, view or read is not an observation
export function searching(view: RegistersView): View {
  const { address, memory, readings, remember } = view;
  return section(
    "screen.registers.search",
    together(
      layout("small", said("screen.registers.search-says")),
      state(readings.all, ({ items }) => {
        const held = items.filter((one) => one.held !== null);
        if (held.length === 0)
          return layout(
            "note",
            said(inPart(view) ? "screen.registers.held-none-here" : "screen.registers.search-none"),
          );
        const one = held.find(({ register }) => register === memory.within);
        const among = one === undefined ? held : [one];
        const name = `search-${memory.within ?? EVERY}`;
        const words = address.secret;
        const starts =
          words === null
            ? null
            : {
                names: [words],
                organizations: null,
                identifiers: null,
                amount: null,
                days: null,
                places: null,
                entryKinds: null,
              };
        return form(
          field({
            name: "within",
            label: "screen.registers.in-which",
            help: "screen.registers.in-which-help",
            takes: {
              one: [
                { value: EVERY, words: said("screen.registers.every-held") },
                ...held.map((register) => ({ value: asText(register.register), words: called(register.name) })),
              ],
            },
            choices: "menu",
            atOnce: {
              stands: memory.within ?? EVERY,
              choose: (value) => remember({ within: value === EVERY ? null : value, sought: null, on: [] }),
            },
          }),
          ...filterFields(name, among, starts),
          field({
            name: "order",
            label: "screen.registers.order",
            help: "screen.registers.order-help",
            takes: {
              one: ORDERS.map((order) => ({ value: order, words: said(`screen.registers.order-${order}`) })),
            },
            choices: "menu",
          }),
          layout(
            "acts",
            press({
              label: "screen.registers.search-go",
              means: "screen.registers.search-means",
              icon: "search",
              tone: "primary",
              does: (given) => {
                const filter = filterOf(name, given, among);
                remember({
                  on: [],
                  opened: null,
                  matching: null,
                  removed: null,
                  sought: {
                    registers: one === undefined ? null : [asText(one.register)],
                    filter,
                    order: ORDERS.find((order) => order === given.chosen("order")) ?? "latest",
                  },
                });
              },
            }),
          ),
        );
      }),
      memory.sought !== null && asksNothing(memory.sought.filter)
        ? layout("small", said("screen.registers.every-row"))
        : null,
      rowRemoved(view),
      answered(view),
    ),
  );
}

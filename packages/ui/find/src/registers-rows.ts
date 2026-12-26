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
  identifier,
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
import {
  asked,
  asText,
  cited,
  documentAt,
  exploring,
  joined,
  line,
  questionField,
  roleField,
  sentences,
  space,
  turning,
  waysFrom,
  withWords,
} from "./parts.ts";
import { cellsListed, namesIn, rowNamed } from "./registers-cells.ts";
import { addressSaid, coversSaid, datedSaid } from "./registers-files.ts";
import { limitOf } from "./registers-listed.ts";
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

/** One row as the register has it, and what can be done with it. It is what a register says, and no fact of the team's. */
function rowShown(view: RegistersView, one: Row, labels: Labeled): View {
  const { memory, readings, remember } = view;
  const { of, latest, standing, matches, useLimit } = one;
  const id = asText(one.row);
  const names = namesIn(latest.cells);
  const piece = memory.cited[id];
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
      coversSaid(of.covers),
      datedSaid(latest.from.dated),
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
      one.beside > 0 ? said({ key: "screen.registers.versions-beside", values: { count: one.beside } }) : null,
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
        piece !== undefined || latest.heldFrom !== null
          ? null
          : act(OPS.citeRow, {
              key: id,
              label: "screen.registers.cite",
              args: () => ({ row: id, document: null }),
              then: ({ written: made }) =>
                remember({
                  cited: {
                    ...memory.cited,
                    [id]: { document: asText(made.document), address: asText(made.address) },
                  },
                }),
            }),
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
      piece === undefined ? null : citedSo(view, one),
    ),
  });
}

/** A cited row, as an extract of the file it came from, and citing it in a question. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
function citedSo(view: RegistersView, { row: id, latest }: Row): View {
  const { memory, readings, remember } = view;
  const { source, document, place } = latest;
  const key = asText(id);
  const fields = `leg-${key}`;
  return layout(
    "box",
    paragraph(
      said("screen.registers.extract"),
      space,
      source.origin.came === "served" ? addressSaid(source.origin.address) : said("screen.registers.a-given-file"),
      called(", "),
      said("screen.registers.fingerprint"),
      space,
      identifier(asText(source.sha256)),
      called(", "),
      moment(asText(latest.at)),
      called(". "),
      said("screen.registers.kept-in"),
      space,
      documentAt(asText(document)),
      // A kept file of a register that a member named has that register's id in its name, and never what it is called.
      called(" ("),
      called(latest.then.name),
      called(")."),
    ),
    memory.legs.includes(key)
      ? strong(said("screen.find.cited"))
      : state(asked(readings.questions), (open) =>
          form(
            questionField(`${fields}-in`, "screen.document.cite-in", open),
            open.items.length === 0 ? null : roleField(`${fields}-role`),
            open.items.length === 0
              ? null
              : layout(
                  "acts",
                  act(OPS.citeLeg, {
                    key: fields,
                    label: "screen.registers.cite-in",
                    args: ({ chosen }) =>
                      cited({ document: asText(document), place }, chosen(`${fields}-in`), chosen(`${fields}-role`)),
                    then: () => remember({ legs: [...memory.legs, key] }),
                  }),
                ),
          ),
        ),
  );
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
    const nameOf = (id: string): string => registerIn(readings, id)?.name ?? "";
    return together(
      items.length === 0
        ? layout(
            "note",
            strong(
              said(next === null && memory.on.length === 0 ? "screen.registers.none" : "screen.registers.none-here"),
            ),
            space,
            said("screen.registers.none-says"),
          )
        : layout("sheet", ...items.map((one) => rowShown(view, one, labels))),
      turning("rows", memory.on, next, (on) => remember({ on })),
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
      answered(view),
    ),
  );
}

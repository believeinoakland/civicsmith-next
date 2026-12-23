// What registers' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads.
import { type ArgumentShape, type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";
import { IDENTIFIERS, ORDERS, WHICH } from "./shapes.ts";
import { FILTER_LIMITS as MOST, REASON_MAX, REGISTERS_PAGE_MAX } from "./values.ts";

const { either, flag, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: REGISTERS_PAGE_MAX });
const paged = (fields: Readonly<Record<string, ArgumentShape>>) => record("What to read.", { ...fields, after, limit });

const register = text("The register's id.");
const registers = orNull(list("The registers' ids, or null for every one held.", register, { least: 0, most: 200 }));
const row = text("The row's id (ROW-).");
const imported = text("The import's id (RIMP-).");
const entries = (description: string) =>
  orNull(list(`${description}, or null.`, text("One entry."), { least: 1, most: MOST.entries }));
const bound = (description: string) =>
  orNull(
    record(`${description}, both ends included, or null.`, {
      from: orNull(text("The first, or null.")),
      to: orNull(text("The last, or null.")),
    }),
  );
const filter = record(
  "Which rows are wanted. Every field given must hold; a list holds where any of its entries does.",
  {
    names: entries("Names of people or organizations, all of whose words stand in one name of the row"),
    organizations: entries("Names of organizations, in a column that is always an organization's"),
    identifiers: orNull(
      list(
        "Numbers as the register writes them, whole, or null.",
        record("One number.", {
          is: word("What kind of number.", IDENTIFIERS),
          space: orNull(text("The space it belongs to, null only where one register is asked.")),
          value: text("The number."),
        }),
        { least: 1, most: MOST.entries },
      ),
    ),
    amount: bound("Amounts as decimal text"),
    days: bound("Days as YYYY-MM-DD"),
    places: entries("How a town, a postal code, a neighborhood or a council district begins"),
    entryKinds: entries("Kinds of filing or entry, whole"),
  },
);

const why = text(`Why, in plain words; at most ${REASON_MAX} characters.`);
const proposal = either("What to propose.", [
  record("A search of rows the team holds.", { why, propose: word("Which.", ["search"]), registers, filter }),
  record("That a number standing in a row is a registered person's or organization's; never by a name.", {
    why,
    propose: word("Which.", ["match"]),
    row,
    heading: text("The heading of the column that holds the number."),
    entity: text("The entity's id."),
  }),
  record("A number to watch in a register, for a project.", {
    why,
    propose: word("Which.", ["watch"]),
    register,
    is: word("What kind of number.", IDENTIFIERS),
    value: text("The number."),
    project: text("The project's id."),
  }),
]);

const use = (purpose: string, args: ArgumentShape): ModelUse => ({ purpose, args }) as ModelUse;

export const MODEL_USES = {
  registers: use(
    "Lists the public registers the team knows, with the size of each and what the team holds of it.",
    paged({ which: word("Which to list.", ["all", "held", "not_held"]) }),
  ),
  register_imports: use(
    "Lists the imports of public registers, with what each asked for, how its last reading went and whether it is watched.",
    paged({
      register: orNull(register),
      project: orNull(text("A project's id, or null for any.")),
      watched: flag("Whether to list only those that are watched."),
    }),
  ),
  register_import_readings: use("Lists the readings of one import, newest first.", paged({ import: imported })),
  search_registers: use(
    "Searches the rows held of public registers. A row is what a register says, never a finding.",
    paged({
      registers,
      filter,
      standing: flag("Whether to leave out rows not known to stand in their register now."),
      order: word("The latest day first, the largest amount first, or as the register has them.", ORDERS),
    }),
  ),
  read_register_row: use("Reads one row with its versions, newest first.", paged({ row })),
  register_reading_rows: use(
    "Reads the rows one reading of an import added, found changed, found gone or did not find.",
    paged({ import: imported, reading: text("The reading's id."), which: word("Which rows.", WHICH) }),
  ),
  register_alerts: use(
    "Lists the alerts asked of outside services about court dockets. What a service says is its own word and no evidence.",
    paged({ project: orNull(text("A project's id, or null for any.")) }),
  ),
  propose_for_registers: use(
    "Proposes a search of register rows, a match by a number, or a number to watch, for a member to accept or decline.",
    proposedShape(proposal),
  ),
  open_register_proposals: use(
    "Lists the proposals about public registers that no member has decided.",
    openProposalsShape,
  ),
} as const satisfies Readonly<Record<string, ModelUse>>;

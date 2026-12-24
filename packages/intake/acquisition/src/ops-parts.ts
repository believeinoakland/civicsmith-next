// The ops of `parts/`: interpreting a part of a document, and reading its cells.
import { shapes } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { type ArgsOf, act, aPlace, declared, look, ofDocument, pagedOfDocument } from "./ops.ts";
import { ASSISTANT_READS, json, number, orNull, parser, purpose, text } from "./values.ts";

const page = { document: text, after: orNull(text), limit: number };
const PARSE = {
  interpretedParts: parser<ArgsOf<typeof C.interpretedParts>>(page),
  openPart: parser<ArgsOf<typeof C.openPart>>({ document: text, part: json }),
  interpretPart: parser<ArgsOf<typeof C.interpretPart>>({ document: text, part: json, for: purpose }),
  proposedParts: parser<ArgsOf<typeof C.proposedParts>>({ ...page, for: purpose }),
  cellsIn: parser<ArgsOf<typeof C.cellsIn>>({ document: text, part: json, fromRow: orNull(number) }),
};

export const interpretedParts: typeof C.interpretedParts = look("interpreted_parts", PARSE.interpretedParts, {
  purpose:
    "Lists the parts of a document that were read closely, for tables' cells, names, dates or an agenda's files, with how each stands. A document with none is whole and searched all the same: closer reading is done only for what somebody opens, cites or asks for.",
  args: pagedOfDocument("Which document, and which page of the list.", ASSISTANT_READS.items),
});
/** A screen calls it as it shows the part, so it carries no rung. */
export const openPart: typeof C.openPart = act("open_part", PARSE.openPart, { rung: null, ground: "machinery" });
export const interpretPart: typeof C.interpretPart = act("interpret_part", PARSE.interpretPart, {
  rung: "reversible",
});
export const proposedParts: typeof C.proposedParts = look("proposed_parts", PARSE.proposedParts, null);
export const cellsIn: typeof C.cellsIn = look("cells_in", PARSE.cellsIn, {
  purpose:
    "Reads the cells of a sheet's range or of a table in a document, row by row, where that part was read closely already: each cell's text, its formula, and why one can't be told. No row is taken for a header.",
  args: shapes.record("Which part of which document.", {
    document: ofDocument,
    part: aPlace("The range or the table"),
    fromRow: shapes.orNull(
      shapes.whole("The row to begin at, as an earlier answer gave it in `nextRow`; null for the first.", {
        least: 1,
      }),
    ),
  }),
});

export const PARTS_OPS = {
  interpretedParts: declared(interpretedParts, PARSE.interpretedParts),
  openPart: declared(openPart, PARSE.openPart),
  interpretPart: declared(interpretPart, PARSE.interpretPart),
  proposedParts: declared(proposedParts, PARSE.proposedParts),
  cellsIn: declared(cellsIn, PARSE.cellsIn),
};

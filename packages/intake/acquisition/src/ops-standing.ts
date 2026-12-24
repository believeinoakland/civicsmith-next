// The op of `standing/`: where a document's text stands.
import { shapes } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { type ArgsOf, declared, look, ofDocument } from "./ops.ts";
import { parser, text } from "./values.ts";

const PARSE = {
  textOf: parser<ArgsOf<typeof C.textOf>>({ document: text }),
};

export const textOf: typeof C.textOf = look("text_of", PARSE.textOf, {
  purpose:
    "Says where a document's text stands: held for its safety check, waiting, being read, read in whole or in part, or not read and why. It also gives what the document is, how its text was made and how far that can be relied on.",
  args: shapes.record("Which document.", { document: ofDocument }),
});

export const STANDING_OPS = { textOf: declared(textOf, PARSE.textOf) };

// The ops of `kinds/`: what a document names, and what changed between two captures of one address.
import { shapes } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { type ArgsOf, declared, look, pagedOfDocument } from "./ops.ts";
import { ASSISTANT_READS, number, orNull, parser, text } from "./values.ts";

const PARSE = {
  contentOf: parser<ArgsOf<typeof C.contentOf>>({ document: text, after: orNull(text), limit: number }),
  compareCaptures: parser<ArgsOf<typeof C.compareCaptures>>({ before: text, after: text }),
};

export const contentOf: typeof C.contentOf = look("content_of", PARSE.contentOf, {
  purpose:
    "Says what the reader of a document's kind found in it: what kind of document it is, the facts of it as a whole, and the things it names, each as it appears there and with its places. None of it is a finding, and a name is not matched to anybody.",
  args: pagedOfDocument("Which document, and which page of what it names.", ASSISTANT_READS.items),
});
/** The scheduler is admitted for whoever watches an address, which records what was observed. */
export const compareCaptures: typeof C.compareCaptures = look(
  "compare_captures",
  PARSE.compareCaptures,
  {
    purpose:
      "Says what changed between two captured documents of one address, how much it matters, and how surely that can be told.",
    args: shapes.record("The two documents, the earlier first.", {
      before: shapes.text("The earlier document's id."),
      after: shapes.text("The later document's id."),
    }),
  },
  ["scheduler"],
);

export const KINDS_OPS = {
  contentOf: declared(contentOf, PARSE.contentOf),
  compareCaptures: declared(compareCaptures, PARSE.compareCaptures),
};

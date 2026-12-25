// What operations' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads.
import { type ArgumentShape, type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { OPERATIONS_PAGE_MAX } from "@civicsmith/slice-standing-acts";

const { orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: OPERATIONS_PAGE_MAX });
const project = orNull(text("The id of a project, or null for any."));
const paged = (fields: Readonly<Record<string, ArgumentShape>>) => record("What to read.", { ...fields, after, limit });

export const MODEL_USES = {
  looks_for: {
    purpose: "Read every look made at a watched address or for a named request, newest first, with what each found.",
    args: paged({ act: text("The watch's or the request's id.") }),
  },
  watches: {
    purpose:
      "List the web addresses the team watches for change, with how often each is looked at, whether it runs and what the last look found.",
    args: paged({
      which: word("Which to list.", ["all", "running", "due", "not_running", "flagged"]),
      project,
      address: orNull(text("An address, to list only what watches it, or null.")),
      document: orNull(text("A document's id, to list only what watches its address, or null.")),
    }),
  },
  read_watch: {
    purpose: "Read one watched address by its watch's id, as the list of them has it.",
    args: record("Which to read.", { watch: text("The watch's id.") }),
  },
  named_requests: {
    purpose: "List the named requests: the single documents the team asked to be fetched and kept up to date.",
    args: paged({ which: word("Which to list.", ["all", "running", "due", "not_running", "not_held"]), project }),
  },
  read_named_request: {
    purpose: "Read one named request by its id, as the list of them has it.",
    args: record("Which to read.", { request: text("The request's id.") }),
  },
  proposed_watches: {
    purpose:
      "List the documents that a project's objective or published finding rests on and that nothing watches, as proposed to its owners.",
    args: paged({ project }),
  },
} as const satisfies Readonly<Record<string, ModelUse>>;

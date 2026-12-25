// What these ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no member
// reads.
import { type ArgumentShape, type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { OPERATIONS_PAGE_MAX } from "./values.ts";

const { orNull, record, text, whole } = shapes;

const paged = (fields: Readonly<Record<string, ArgumentShape>>) =>
  record("What to read.", {
    ...fields,
    after: orNull(text("The position the page before answered as `next`, or null for the first page.")),
    limit: whole("How many to answer at most.", { least: 1, most: OPERATIONS_PAGE_MAX }),
  });

export const MODEL_USES = {
  act_history: {
    purpose: "Read what was done to a watch, a named request or a sweep, and by whom, newest first.",
    args: paged({ act: text("The act's id: WATCH-, NREQ- or SWEEP-.") }),
  },
  fetching_pauses: {
    purpose: "Read every time unattended fetching was paused, newest first, by whom and why.",
    args: paged({}),
  },
} as const satisfies Readonly<Record<string, ModelUse>>;

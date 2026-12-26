// What looks' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no member
// reads.
import { SEARCH_LEVELS } from "@civicsmith/kernel-dimension";
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: 200 });

export const MODEL_USES = {
  read_lead: {
    purpose:
      "Read a lead a member wrote (something they were told exists) and the looks members recorded on it. A lead is somewhere to look, never evidence.",
    args: record("The lead and the page of its looks.", { lead: text("The lead's id."), after, limit }),
  },
  list_leads: {
    purpose: "List the leads this run may read, newest first.",
    args: record("The page.", { after, limit }),
  },
  read_frontier: {
    purpose:
      "Read, at one search level, what has been looked at, what is worth looking at again, or what is known of and nobody has looked at. It says where to look and fetches nothing. Where membersOnly is given, the words of a reference and what it was found to be are left out, since only members may read them: they are not missing from the document. What was worked out from such a document about a person, a body or a thing is not listed.",
    args: record("The level, the part and the page.", {
      level: word("The search level.", SEARCH_LEVELS),
      part: word(
        "`looked`: every subject looked at; `candidates`: those of them to look at again; `not_looked`: subjects known of and not looked at.",
        ["looked", "candidates", "not_looked"],
      ),
      after,
      limit,
    }),
  },
} as const satisfies Readonly<Record<string, ModelUse>>;

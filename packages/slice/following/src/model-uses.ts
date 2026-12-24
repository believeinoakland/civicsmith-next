// What following's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads.
import { type ArgumentShape, type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";
import { OPERATIONS_PAGE_MAX } from "@civicsmith/slice-standing-acts";
import { ACCESSES, ARCHIVE_SAVES, IDENTIFIERS, PAGES_AS, SUBJECTS } from "./shapes.ts";
import { CADENCES, FOLLOW_LIMITS as MOST, REASON_MAX } from "./values.ts";

const { either, flag, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: OPERATIONS_PAGE_MAX });
const paged = (fields: Readonly<Record<string, ArgumentShape>>) => record("What to read.", { ...fields, after, limit });
const followed = text("The id of a follow (FOLLOW-) or of a policy's watch (PWATCH-).");
const follow = text("The follow's id.");
const which = word("Which to list.", ["all", "running", "due", "not_running", "changed"]);
const address = text("A public web address.");
const day = "a day as YYYY-MM-DD";

const subject = either("What to follow.", [
  record("A public body's meetings, votes, matters and seats, from its legislative system's own records.", {
    of: word("Which kind.", ["body"]),
    body: text("The body's id in the registry."),
    period: record("The days of its records to read.", {
      from: text(`The first, ${day}.`),
      until: orNull(text(`The last, ${day}, or null for no end.`)),
    }),
  }),
  record("A public register at one address, read as a whole.", {
    of: word("Which kind.", ["register"]),
    address,
    about: orNull(
      record("What it is about, or null.", {
        of: word("A proceeding whose register it is, a standard whose editions it lists, or another entity.", [
          "proceeding",
          "standard",
          "entity",
        ]),
        id: text("Its id."),
      }),
    ),
  }),
  record("A register's answer for one identifier; never a query by a person's name.", {
    of: word("Which kind.", ["register_query"]),
    address: text("The address the register gives that one answer at."),
    identifier: text(`The identifier as it stands in the address; at most ${MOST.identifierChars} characters.`),
    is: word("What kind of number it is.", IDENTIFIERS),
    entity: orNull(text("The id of whom or what it belongs to, or null.")),
  }),
  record("A data portal's dataset, as its answer in rows.", {
    of: word("Which kind.", ["dataset"]),
    address,
    key: text("The field that tells one row from another."),
  }),
  record("A policy portal: the pages that list its policies.", {
    of: word("Which kind.", ["policy_portal"]),
    listings: list("The listing pages, all on one host.", address, { least: 1, most: MOST.listings }),
    under: list("The address prefixes its policies lie under.", address, { least: 1, most: MOST.prefixes }),
  }),
]);

const settings = record("How it is read.", {
  every: word("How often.", CADENCES),
  page: word("How a page is captured: as the source served it, or as a browser shows it.", PAGES_AS),
  access: word("Who may read the address: anyone, whoever has an account, or whoever pays.", ACCESSES),
  archiveSave: word("Whether a public archive is asked to save what is new.", ARCHIVE_SAVES),
});

export const MODEL_USES = {
  follows: {
    purpose:
      "List what the team follows (public bodies, registers, datasets, policy portals), with whether each is being read, what the last reading found and when the next is due.",
    args: paged({
      which,
      of: orNull(word("A kind of subject, or null for any.", SUBJECTS)),
      project: orNull(text("A project's id, or null for any.")),
      about: orNull(text("The id of the body, proceeding, standard or entity it is about, or null for any.")),
    }),
  },
  follow_history: {
    purpose: "Read what was done to a follow or a policy's watch, and by whom, newest first.",
    args: paged({ followed }),
  },
  follow_readings: {
    purpose: "Read every reading of something followed, newest first, those that found nothing new included.",
    args: paged({ followed }),
  },
  follow_looks: {
    purpose: "Read every look at each address of something followed, newest first, with what each found.",
    args: paged({ followed, reading: orNull(text("One reading's id, or null for all.")) }),
  },
  compare_versions: {
    purpose:
      "Compare two versions that a follow of a register, a dataset or a policy portal was served, row by row; it says what each reads and never what that means.",
    args: record("The two versions.", {
      follow,
      before: text("The earlier document's id."),
      after: text("The later document's id."),
      position: orNull(text("The position the page before answered as `next`, or null for the first page.")),
      limit,
    }),
  },
  rows_left_out: {
    purpose:
      "List the source's rows that were not written as events or lines, with why, so that a member can register who is missing.",
    args: paged({ follow }),
  },
  portal_entries: {
    purpose: "List the policies that a followed portal lists, those the team holds no copy of, or those gone from it.",
    args: paged({ follow, which: word("Which to list.", ["listed", "not_held", "gone"]) }),
  },
  policy_watches: {
    purpose: "List the standing watches of the policies the team holds from public addresses.",
    args: paged({ which, policy: orNull(text("A policy's id, or null for any.")) }),
  },
  policy_versions: {
    purpose: "List each version of a policy's published copy that differed from the one before, newest first.",
    args: paged({ policy: text("The policy's id.") }),
  },
  meetings_named: {
    purpose: "Read which body's meetings a document is about, and when it is next looked at before one.",
    args: record("The document.", { document: text("The document's id.") }),
  },
  plan_watches: {
    purpose: "List what runs because of a plan: the follows, watched addresses, duties and questions linked to it.",
    args: paged({ plan: text("The plan's id.") }),
  },
  second_looks: {
    purpose: "List what members flagged for a second look, with their notes.",
    args: paged({
      item: orNull(
        record("One item, or null for any.", {
          kind: text("Its kind, such as document, entity or follow."),
          id: text("Its id."),
        }),
      ),
      open: flag("Whether to list only the flags still open."),
    }),
  },
  propose_follow: {
    purpose:
      "Propose that something be followed: read on its own from then on, with what changed told. It is held apart and fetches nothing until a member takes it up.",
    args: proposedShape(
      record("The follow.", {
        subject,
        settings,
        project: orNull(text("The project it is for, or null for the team at large.")),
        until: orNull(text(`The last day it is read, ${day}, or null for no end.`)),
        why: text(`Why it is proposed, for the member who decides; at most ${REASON_MAX} characters.`),
      }),
    ),
  },
  open_follow_proposals: {
    purpose: "List the proposed follows that no member has decided yet, newest first.",
    args: openProposalsShape,
  },
} as const satisfies Readonly<Record<string, ModelUse>>;

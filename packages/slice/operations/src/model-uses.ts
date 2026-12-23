// What operations' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads.
import { formatRows } from "@civicsmith/found-formats";
import { type ArgumentShape, type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";
import { ARCHIVE_SAVES, PAGES_AS } from "./fields.ts";
import { STANDING_LIMITS as MOST, OPERATIONS_PAGE_MAX, REASON_MAX } from "./values.ts";

const { either, json, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: OPERATIONS_PAGE_MAX });
const project = orNull(text("The id of a project, or null for any."));
const act = text("The act's id: WATCH-, NREQ- or SWEEP-.");
const paged = (fields: Readonly<Record<string, ArgumentShape>>) => record("What to read.", { ...fields, after, limit });

const page = word("How a page is captured: as the source served it, or as a browser shows it.", PAGES_AS);
const archiveSave = word(
  "Whether a public archive is asked to save what is new: ask, declined, or the team's setting.",
  ARCHIVE_SAVES,
);
const address = text("A public web address.");
const why = text(`Why it is proposed, for the member who decides; at most ${REASON_MAX} characters.`);

const requestFields = record("The request: one document, and where it is.", {
  title: text(`The document's title, one line of at most ${MOST.titleChars} characters.`),
  description: orNull(text(`What the document is, at most ${MOST.descriptionChars} characters, or null.`)),
  addresses: list(
    "Where the one document is: the publisher's own address first, then mirrors, tried in order. Never several documents.",
    address,
    { least: 1, most: MOST.requestAddresses },
  ),
  weighing: record("How the document counts.", {
    classification: word("What it is.", ["fact", "analysis", "judgment"]),
    criticality: word("How much rests on it.", ["crucial", "supporting"]),
  }),
  cadence: word("How often it is asked for; once ends when the document is held.", [
    "hourly",
    "daily",
    "weekly",
    "monthly",
    "once",
  ]),
  page,
  archiveSave,
});

const sweepFields = record("The sweep: the listing pages it reads, and which of their links it fetches.", {
  title: text(`One line of at most ${MOST.titleChars} characters.`),
  scope: list("The only addresses it may reach: prefixes with no query or fragment.", address, {
    least: 1,
    most: MOST.scopePrefixes,
  }),
  pages: list("The listing pages it reads: pages of links, feeds or sitemaps, each in the scope.", address, {
    least: 1,
    most: MOST.listingPages,
  }),
  terms: list(
    "A link matches one of these in its text or its address; between slashes a regular expression with no backreference or lookaround. Empty for any link.",
    text(`One line of at most ${MOST.termChars} characters.`),
    { most: MOST.terms },
  ),
  paths: list("A link lies under one of these prefixes. Empty for any in scope.", address, { most: MOST.paths }),
  formats: list(
    "The formats taken. Empty for any.",
    word(
      "A format.",
      formatRows.map(({ format }) => format),
    ),
    { most: MOST.formats },
  ),
  cadence: word("How often it runs.", ["daily", "weekly", "monthly"]),
  budget: record("How much it may fetch.", {
    perRun: whole("The most fetches a run makes, its listing pages counted; more than there are of those.", {
      least: 1,
      most: MOST.fetchesPerRun,
    }),
    backlog: whole("How many documents it brought in may wait for a member before it is held.", {
      least: 1,
      most: MOST.backlog,
    }),
  }),
  archiveSave,
});

const projectOfAct = orNull(text("The project it is for, or null for the team at large."));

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
  check_standing: {
    purpose:
      "Read what is wrong with the fields of a named request or a sweep before one is proposed; none means they would be taken. Writes nothing.",
    args: record("The fields so far.", {
      of: word("Which of the two.", ["request", "sweep"]),
      fields: json("The fields, as propose_standing takes them; any may be missing or wrong."),
    }),
  },
  named_requests: {
    purpose: "List the named requests: the single documents the team asked to be fetched and kept up to date.",
    args: paged({ which: word("Which to list.", ["all", "running", "due", "not_running", "not_held"]), project }),
  },
  sweeps: {
    purpose:
      "List the sweeps: the listing pages read on a cadence, with what each matches, whether it is in force and what may need a look.",
    args: paged({ which: word("Which to list.", ["all", "in_force", "not_in_force", "due", "conditions"]), project }),
  },
  sweep_runs: {
    purpose: "Read a sweep's runs, newest first: the pages read, the links fetched and what was filed.",
    args: paged({ sweep: text("The sweep's id.") }),
  },
  sweep_passed_over: {
    purpose: "Read the links that matched in one run of a sweep and were passed over, each with why.",
    args: paged({
      sweep: text("The sweep's id."),
      run: whole("The run's number.", { least: 1, most: 1_000_000 }),
    }),
  },
  act_history: {
    purpose: "Read what was done to a watch, a named request or a sweep, and by whom, newest first.",
    args: paged({ act }),
  },
  fetching_pauses: {
    purpose: "Read every time unattended fetching was paused, newest first, by whom and why.",
    args: paged({}),
  },
  due_slate: {
    purpose: "List what is due to be fetched now, the longest due first, with all that is needed to do it by hand.",
    args: paged({}),
  },
  propose_standing: {
    purpose:
      "Propose that an address be watched, that one document be fetched and kept up to date, or that listing pages be swept. It is held apart and fetches nothing until a member takes it up.",
    args: proposedShape(
      either("What is proposed.", [
        record("Watch a held document's address for change.", {
          of: word("Which kind.", ["watch"]),
          document: text("The document's id."),
          project: projectOfAct,
          page,
          archiveSave,
          until: orNull(text("The last day it is watched, YYYY-MM-DD, or null for no end.")),
          why,
        }),
        record("Ask for one document.", {
          of: word("Which kind.", ["request"]),
          fields: requestFields,
          project: projectOfAct,
          why,
        }),
        record("Sweep listing pages; an owner of the project must still ratify it.", {
          of: word("Which kind.", ["sweep"]),
          fields: sweepFields,
          project: text("The project it is for."),
          why,
        }),
      ]),
    ),
  },
  open_standing_proposals: {
    purpose: "List the proposed watches, requests and sweeps that no member has decided yet, newest first.",
    args: openProposalsShape,
  },
  proposed_watches: {
    purpose:
      "List the documents that a project's objective or published finding rests on and that nothing watches, as proposed to its owners.",
    args: paged({ project }),
  },
} as const satisfies Readonly<Record<string, ModelUse>>;

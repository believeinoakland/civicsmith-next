// What guides' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads.
import { type ArgumentShape, type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";
import { DOCUMENT_KINDS } from "./judge.ts";
import { GUIDE_LIMITS, KINDS_MAX, PAGE_MAX } from "./limits.ts";

const { either, flag, list, orNull, record, text, whole, word } = shapes;

const document = either("A kind of document.", [
  record("A kind Civicsmith recognizes.", {
    by: word("How the kind is named.", ["recognized"]),
    key: word("The kind.", DOCUMENT_KINDS),
  }),
  record("A kind in a member's own words, which no recognizer knows.", {
    by: word("How the kind is named.", ["named"]),
    name: text(`The kind's name, at most ${GUIDE_LIMITS.kindName} characters.`),
  }),
]);

const line = (what: string, most: number): ArgumentShape => text(`${what} One line, at most ${most} characters.`);

const readingItem = record("One thing to look for.", {
  label: line("A short label.", GUIDE_LIMITS.label),
  lookFor: line("What to look for in the document.", GUIDE_LIMITS.lookFor),
  where: orNull(line("Where in the document, or null when not said.", GUIDE_LIMITS.where)),
});

const procedureItem = record("One route.", {
  route: line("The route.", GUIDE_LIMITS.route),
  expect: orNull(line("The reply to expect, or null when not said.", GUIDE_LIMITS.expect)),
  citation: line("The source that gives the route.", GUIDE_LIMITS.citation),
  after: list(
    "The outcomes of a reply after which this route comes next, each once; empty when it hangs on none.",
    text(`An outcome: a letter a to z, then letters, digits or underscores, at most ${GUIDE_LIMITS.outcome}.`),
    { most: GUIDE_LIMITS.outcomes },
  ),
});

const items = { least: 1, most: GUIDE_LIMITS.items };

const body = either("What the guide says.", [
  record("A reading guide: what to look for in one kind of document.", {
    purpose: word("What the guide is for.", ["reading"]),
    document,
    items: list("The things to look for.", readingItem, items),
  }),
  record("A procedure guide: the sourced routes of one kind of action, in no order of preference.", {
    purpose: word("What the guide is for.", ["procedure"]),
    action: text("The kind of action, one the team can start."),
    items: list("The routes.", procedureItem, items),
  }),
]);

const basedOn = either("What names the guide this is written from, or null.", [
  text("The id of a guide of the team's or of Civicsmith's."),
  record("A jurisdiction profile's procedure guide, exactly as `procedure_guides` named it.", {
    profile: text("The profile's id."),
    action: text("The kind of action."),
    digest: text("The digest of the guide's text."),
  }),
  { type: "null" },
]);

const own = flag("Ignored for this caller: the member's own guides always count.");

export const MODEL_USES = {
  check_guide: {
    purpose: "Read what is wrong with a guide's text before it is proposed: each fault and its place. Writes nothing.",
    args: record("The guide's text.", { body }),
  },
  propose_guide: {
    purpose:
      "Propose a guide: what to look for in one kind of document, or the sourced routes of one kind of action. It is held apart until a member takes it up or sets it aside.",
    args: proposedShape(record("The guide proposed.", { body, basedOn })),
  },
  open_guide_proposals: {
    purpose: "List the guides proposed in this run that no member has decided yet, oldest first.",
    args: openProposalsShape,
  },
  guides_in_force: {
    purpose:
      "Read the guide in force for each kind of document asked: what to look for in it, the same checklist the member reads by.",
    args: record("The kinds of document.", {
      documents: list("Each kind the document is.", document, { least: 1, most: KINDS_MAX }),
      own,
    }),
  },
  read_guide: {
    purpose: "Read one guide by its id.",
    args: record("The guide.", { guide: text("The guide's id.") }),
  },
  procedure_guides: {
    purpose:
      "Read the procedure guides for a kind of action: the jurisdiction profiles' and the team's. Legal information, not legal advice; no route is preferred to another.",
    args: record("The kind of action and the page.", {
      action: text("The kind of action."),
      own,
      after: orNull(text("The position the page before answered as `next`, or null for the first page.")),
      limit: whole("How many of the team's guides to answer at most.", { least: 1, most: PAGE_MAX }),
    }),
  },
} as const satisfies Readonly<Record<string, ModelUse>>;

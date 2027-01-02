// What the ops the assistant may call tell a model of themselves and of their arguments, in English no member reads.
import { type ArgumentShape, type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { ASSISTANT_HITS_MAX, DOCUMENTS_NAMED_MAX, QUERY_MAX, TERM_MAX } from "./values.ts";

const { either, flag, list, orNull, record, text, whole, word } = shapes;

const literal = (one: string): ArgumentShape => word("Fixed.", [one]);
const oneOf = word;

const after = orNull(text("`next` of the page before; null for the first page."));
const limit = whole("The most to answer.", { least: 1, most: ASSISTANT_HITS_MAX });
const project = text("The project's id.");

const focus = record("One project's selection, where work in a project starts.", {
  in: literal("focus"),
  project,
});
const documents = record("Documents named one by one.", {
  in: literal("documents"),
  documents: list("Their ids.", text("A document's id."), { most: DOCUMENTS_NAMED_MAX }),
});
const selection = record("A selection a member holds; the assistant holds none.", {
  in: literal("selection"),
  selection: text("Its id."),
});
const whole_ = record("The whole record.", {
  in: literal("whole"),
  from: orNull(text("The id of the project whose selection was left; null for none.")),
});
const within = either("Where to look.", [focus, whole_, documents, selection]);
const changed = record("What changed after an instant.", {
  only: literal("changed_since"),
  since: text("The instant, as 2026-12-31T00:00:00Z."),
});
const watched = record("What the caller watches: nothing, for the assistant.", { only: literal("watched") });
const marked = [
  record("What anyone flagged for a second look.", { only: literal("flagged") }),
  record("What awaits a member's review.", { only: literal("awaiting_review") }),
];
const narrowed = (...to: readonly ArgumentShape[]) => orNull(either("What it is narrowed to; null for nothing.", to));
/** The search, which takes a selection and what is watched too: an assistant has neither, so it isn't told of them. */
const ask = record("The search.", {
  query: text(
    `At most ${QUERY_MAX} characters. Words side by side are all wanted; AND, OR, NOT in capitals; "a phrase"; prefix*; NEAR(a b, 5); -excluded; field:value, field:>value, field:a..b by the vocabulary; text:word for the team's own notes alone; sort:field.`,
  ),
  within: either("Where to look.", [focus, whole_, documents]),
  only: narrowed(changed, ...marked),
  lanes: orNull(list("The lanes to look in.", text("A lane's name, by the vocabulary."), {})),
  on: orNull(
    record("Local days, both included, in which a dimension's record must hold or have happened.", {
      from: text("The first day, as 2026-12-31."),
      to: text("The last day, likewise."),
    }),
  ),
  join: orNull(
    oneOf("How parts side by side are joined: null for all, then any where that finds nothing.", ["all", "any"]),
  ),
});

const use = (purpose: string, args: string, fields: Readonly<Record<string, ArgumentShape>>): ModelUse => ({
  purpose,
  args: record(args, fields),
});

/** What an ask leaves out for a caller that is no member. It is said always: said only where something was left out, it
 *  would tell what such a text holds. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const KEPT_LEFT_OUT =
  "What only a text for members alone would find is left out, whether or not there is any: a standard whose own text it is, a connection through an entity named at an end only there, a money fact or a marked passage that only its words would find.";

export const VOCABULARY_USE = use(
  "Lists what a search can be asked: its lanes, every field with what it holds, the two arms, and the kinds of record no search looks in.",
  "Nothing.",
  {},
);
export const SEARCH_USE = use(
  `Searches the record, in lanes, each in its own order: documents, passages of their text, the team's own notes, marked passages, people and bodies, and each kind of fact. A hit is an address, no evidence that what it says is so; words marked machineRead may be wrong, and those marked envelope aren't the document's own text. Each lane says how far it was looked in: nothing found in one that was cut, or at one level, says nothing of the rest. Where the tally gives membersOnly, passages of that many documents were left out, since only members may read them; such a document is undetermined in about unless the rest of its text names the entity. ${KEPT_LEFT_OUT}`,
  "The search.",
  { ask, after, limit },
);
export const COUNT_USE = use(
  `Counts what a search would find, lane by lane. The counts are never added together. A document with text that only members may read counts as undetermined in about unless the rest of its text names the entity. ${KEPT_LEFT_OUT}`,
  "What to search for.",
  { ask },
);
export const VALUES_USE = use(
  `Counts how many things a search finds in one lane hold each value of a field, the most first. A document with text that only members may read counts as undetermined in about too, whatever the rest of its text names. ${KEPT_LEFT_OUT}`,
  "What to search for, and the lane and field to count by.",
  { ask, lane: text("The lane's name."), field: text("The field's name, as the vocabulary gives it.") },
);
export const BROWSE_USE = use(
  "Lists what is held, with no words, the last changed first unless another order is asked: documents, the team's items and registered subjects.",
  "Which kinds, where, in what order, and which page.",
  {
    kinds: orNull(
      list("The kinds to list; null for all.", text("document, subject, or a type of the team's items."), {}),
    ),
    within,
    only: narrowed(changed, watched, ...marked),
    order: orNull(
      record("The order.", {
        by: oneOf("The column.", ["changed", "name", "kind", "state"]),
        descending: flag("Whether the last comes first."),
      }),
    ),
    after,
    limit,
  },
);
export const FIND_IN_THIS_USE = use(
  "Finds by kind in some documents: people the registry holds, amounts of money, dates and periods, sentences that say somebody shall or must, the items of an agenda or minutes, or a phrase. It says of each document it could not read whole why, and that a kind has nothing only when every document was read whole for it; membersOnly there says that only members may read what was left out. Nothing it finds is a fact until a member records it.",
  "What to find, where, and which page.",
  {
    ask: record("What to find.", {
      within: either("Where to look, never the whole record.", [focus, documents, selection]),
      kinds: list(
        "The kinds to find.",
        oneOf("A kind.", ["people", "money", "dates", "requirements", "events", "term"]),
        { least: 1 },
      ),
      term: orNull(text(`The phrase for the kind term, at most ${TERM_MAX} characters; null where it is not asked.`)),
    }),
    after,
    limit,
  },
);

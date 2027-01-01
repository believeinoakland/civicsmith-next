// The words of `slice/find`'s codes.

import type * as Find from "@civicsmith/slice-find";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Find.Lane
  | At<Find.SearchAsk, "join">
  | At<Find.Within, "in">
  | At<Find.Only, "only">
  | At<Find.AskRead, "joined">
  | At<Find.WithinTold, "in">
  | At<Find.OrderTold, "by">
  | At<Find.Cut, "by">
  | At<Find.LaneHits, "of">
  | At<Find.PassageHit, "says">
  | At<Find.NotSearched, "why">
  | At<Find.NotSearched, "code">
  | At<Find.LevelTold, "found">
  | Find.PartSearched
  | Find.NoTextSearched
  | Find.FindKind
  | At<Find.FoundAs, "by">
  | At<Find.FoundAs, "holds">
  | Find.KindCameOut
  | At<Find.SelectionAsk, "of">
  | At<Find.ReadAsk, "join">
  | Find.IndexFault
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  things: "shape",
  search: "shape",
} as const satisfies Unworded<Met>;

export const find = vocabulary<Met, typeof UNMET>()({
  documents: "Documents",
  passages: "Passages",
  team: "Your team's own writing",
  content: "What has been cited",
  subjects: "People, bodies and things",
  all: "All of the words",
  any: "Any of the words",
  focus: "What this project is focused on",
  whole: "The whole record",
  selection: "What you chose",
  changed_since: "Changed since a day",
  watched: "What you watch",
  flagged: "Marked for a second look",
  awaiting_review: "Waiting for review",
  relevance: "Best match first",
  field: "By a field",
  own: "In its own order",
  own_bound: "There was too much to look through all of it.",
  narrowing: "There was too much to look through before narrowing it down.",
  within: "There was too much to look through within what you chose.",
  records: "Records",
  document: "The document says so.",
  envelope: "The file says so about itself.",
  asks_elsewhere: "What you asked for is looked for elsewhere.",
  nothing_asked: "Nothing was asked of this part.",
  unreadable: "This part can't be read just now.",
  answer_nonconforming: "This part gave an answer that can't be right.",
  some: "Found something",
  none: "Found nothing",
  not_looked: "Not looked at",
  over_limit: "Only the beginning was searched, because it is too long.",
  unread: "Only part of it has been read.",
  pictures: "The words in its pictures were not searched.",
  no_text: "It has no text.",
  register_rows: "Its rows are a public register's, which is searched by itself.",
  "no-reader": "No program here reads files of this kind.",
  archive: "It is an archive; its files are searched one by one.",
  "format-undetermined": "It can't be told what kind of file it is.",
  encrypted: "It is locked with a password.",
  damaged: "It is damaged.",
  "reader-ended": "The program that reads it stopped partway.",
  "reader-failed": "The program that reads it failed.",
  index_being_made: "It is still being made ready for searching.",
  people: "People",
  money: "Money",
  dates: "Dates",
  requirements: "Requirements",
  events: "Events",
  term: "A word or phrase",
  reference: "by an identifier",
  words: "by its words",
  found: "Found",
  nothing: "Nothing found",
  none_so_far: "Nothing found so far",
  no_documents: "There was no document to look in",
  missing: "It is missing from the index.",
  differs: "The index holds something else than the record.",
  orphan: "The index holds something the record does not.",
  type_undeclared: "The index holds something of an unknown kind.",
});

export const findCameCame = vocabulary<Codes<At<Find.Came, "came">>>()({
  counted: "New ones have come.",
  untold: "It can't be told whether new ones have come.",
  no_search: "This was not chosen by a search.",
});

export const findHeldNowSince = vocabulary<Codes<At<Find.HeldNow, "since">>>()({
  same: "Unchanged since you chose it",
  changed: "Changed since you chose it",
  untold: "It can't be told whether it has changed.",
});

export const findNotReadFor = vocabulary<
  Codes<Find.NotReadFor>,
  Record<never, never>,
  {
    interpretation: readonly ["no_reader", "reader_failed", "words_lacking"];
    text: readonly ["text_undetermined"];
  }
>()(
  {
    held: "It is being held back.",
    none: "It has no text.",
    undetermined: "Undetermined",
    part: "Only part of it was read.",
    not_yet: "It has not been read yet.",
    underway: "It is being read.",
    uncaptured: "It was not captured.",
    language_unheld: "Civicsmith can't look for this in its language.",
    not_minutes: "Events are looked for only in agendas and minutes.",
    numbered_only: "Only what stands under a file number of its own was taken.",
    kind_untold: "It can't be told what kind of document it is.",
  },
  { interpretation: ["no_reader", "reader_failed", "words_lacking"], text: ["text_undetermined"] },
);

export const findLookedLooked = vocabulary<Codes<At<Find.Looked, "looked">>>()({
  whole: "The whole record was looked through.",
  bounded: "Part of the record was looked through.",
});

export const findListedKind = vocabulary<Codes<At<Find.Listed, "kind">>>()({
  document: "A document",
  subject: "A person, body or thing",
});

export const findFoundHereSays = vocabulary<
  Codes<At<Find.FoundHere, "says">>,
  Record<never, never>,
  { find: readonly ["envelope"] }
>()(
  {
    document: "The document says so.",
  },
  { find: ["envelope"] },
);

export const findFoundAsAs = vocabulary<
  Codes<At<Find.FoundAs, "as">>,
  Record<never, never>,
  { find: readonly ["term"] }
>()(
  {
    date: "A date",
    money: "An amount of money",
    people: "A person or body",
    event: "An event",
    period: "A period",
    requirement: "A requirement",
    column: "A column",
  },
  { find: ["term"] },
);

export const findListedBy = vocabulary<Codes<Find.ListedBy>>()({
  name: "Name",
  kind: "Kind",
  changed: "Last changed",
  state: "Where it stands",
});

export const findUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;

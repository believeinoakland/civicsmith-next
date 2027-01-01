// The words of `slice/looks`'s codes.

import type * as Looks from "@civicsmith/slice-looks";
import type * as RunKinds from "@civicsmith/slice-run-kinds";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Looks.ApplicationShell
  | Looks.LookState
  | Looks.ActAuthorityKind
  | At<Looks.UnderLink, "kind">
  | At<Looks.UnderCapture, "kind">
  | At<Looks.UnderFailedCapture, "kind">
  | At<Looks.UnderExtraction, "kind">
  | At<Looks.UnderDerivation, "kind">
  | At<Looks.UnderLead, "kind">
  | At<Looks.SubjectSeen, "kind">
  | At<Looks.AddressSubject, "kind">
  | At<Looks.CaptureSubject, "kind">
  | At<Looks.PassageSubject, "kind">
  | At<Looks.ReferenceSubject, "kind">
  | At<Looks.EntitySubject, "kind">
  | At<Looks.DescribedSubject, "kind">
  | At<Looks.WebSearchSubject, "kind">
  | At<Looks.CutAddress, "kind">
  | Looks.SourceUnreachable
  | Looks.TextUndetermined
  | Looks.NoReader
  | Looks.NothingNamed
  | RunKinds.MembersOnlyUncounted
  | At<Looks.ResultSeen, "kind">
  | At<Looks.LookResult, "kind">
  | Looks.LookChange
  | At<Looks.WordsNotSaid, "expunged">
  | At<Looks.MissingLook, "missing">
  | Looks.MissingCause
  | At<Looks.NotRead, "what">
  | Looks.ChannelUnfilled
  | Looks.ChannelUnreadable
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  repair: "between_programs",
} as const satisfies Unworded<Met>;

export const looks = vocabulary<Met, typeof UNMET>()({
  application_shell: "What came was only the frame of the page, without its text.",
  present: "Found",
  partial: "Found in part",
  looked_absent: "Looked for, not found",
  looked_indeterminate: "Looked for, and it can't be told",
  run: "A task of the assistant",
  sweep: "A regular search of a site",
  watch: "A watch",
  follow: "Something followed",
  request: "A member's request",
  step: "A step",
  objective: "Something a project aims at",
  register: "The bringing in of a public register",
  link: "A link",
  capture: "A captured document",
  extraction: "What was read out of a document",
  derivation: "What was worked out from a document",
  lead: "A lead",
  reference: "A reference",
  described: "Something described in words",
  address: "An address",
  passage: "A passage",
  entity: "A person, body or thing",
  web_search: "A search of the open web",
  cut_address: "An address that was shortened",
  source_unreachable: "The source could not be reached.",
  text_undetermined: "The text could not be made out.",
  no_reader: "No program here reads documents of this kind.",
  nothing_named: "The assistant said that it was there and named nothing.",
  members_only_uncounted: "Texts that only members may read weren't counted.",
  look: "A search",
  record: "Something in the record",
  first: "Seen for the first time",
  unchanged: "Unchanged",
  changed: "Changed",
  gone: "No longer there",
  not_said: "The words were removed, and the member did not say why.",
  mention: "Mentioned in a document",
  adjacency: "Next to something your team holds",
  held: "Held, and never looked at",
  proposal: "Proposed",
  undetermined: "Undetermined",
  before_log: "because it was looked at before searches were recorded",
  purged: "because the record of it was removed",
  nobody_looked: "because nobody has looked yet",
  channel_unfilled: "This part of the list can't be made yet.",
  channel_unreadable: "This part of the list can't be read just now.",
});

export const looksFrontierChannel = vocabulary<
  Codes<Looks.FrontierChannel>,
  Record<never, never>,
  { looks: readonly ["held", "proposal", "mention", "adjacency"] }
>()(
  {
    lead: "From a lead",
    link: "Linked from a document",
  },
  { looks: ["held", "proposal", "mention", "adjacency"] },
);

export const looksUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;

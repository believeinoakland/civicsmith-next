// The words a case gives in its own voice for what the record holds as a code: they are values of the document, in
// English as all of it is, and are signed with it. Each says what the record holds and no more; none names anybody.
import type { Receipt } from "@civicsmith/kernel-provenance";
import type { StandardAccess } from "@civicsmith/slice-case-facts";
import type { WordsAbsent } from "@civicsmith/slice-content";
import type { LookState } from "@civicsmith/slice-looks";
import type { EntryBody } from "@civicsmith/slice-public-docket";
import type { Modality } from "@civicsmith/substrate-obligations";
import type { EventKind, EventStatus } from "@civicsmith/substrate-time";

/** Why a source isn't named. The one reason there is, the same whether or not the team knows who they are. */
// canon:wf89sa — Only the source's identity is withheld, labeled "Withheld" with the reason
export const NOT_NAMED = "Neither their consent nor any public record lets the team name them.";

/** What each hop of a document's custody did, by the kind of evidence provenance keeps of it. One of another kind is
 *  not put into words, and who made it is then stated as not recorded, which holds the case back. */
// canon:r6x1v0 — A capture may be published only with its route and authority stated
export const HOPS: Readonly<Record<string, string>> = {
  served_response: "served it",
  archive_response: "served its archived copy of it",
  archive_claim: "served it to that archive, as the archive says",
  served_with_page: "served it with a page",
  published_edition: "published it in a case of theirs",
  edition_claimed: "published it, as the case it came in says",
};
/** What Civicsmith did to a document that it made of another, by the way it came; and who that was, as a reader meets
 *  it. The rows kept of a register's file name no server of their own: whoever published the file does stand there. */
export const US = "Civicsmith";
export const MADE_BY_US: Readonly<Partial<Record<Receipt["route"], string>>> = {
  register_part: "kept these rows of that file in the team's record",
  unpacked: "cut it from the archive it came in",
  redacted: "made this redacted copy",
};
export const PUBLISHED_ROWS = "published the file these rows were read from";
export const THE_TEAM = "the team";
export const GAVE = "gave it to the team";
export const TOOK_IN = "brought it into the team's record";
/** What a member did with a paper that nobody gave them, as they said. */
export const TOOK_FROM_PUBLIC = "took it from a public place, and brought it into the team's record";
export const MADE = "made it, and brought it into the team's record";
export const WROTE = "wrote it";

/** On what it rests that nobody is said to have written a document. */
// canon:8v01kw — An undetermined content author is stated, dated and carried into what the public reads
export const AUTHOR_UNTOLD = "Nothing in the team's record settles who wrote it.";
export const authorSupplied = (origins: readonly string[]): string =>
  `Its site showed what others supplied too, so who wrote it is not settled: ${origins.join(", ")}.`;

/** Who a member's own record is from, where they chose not to be named. */
export const MEMBER_UNNAMED = "a member of the team";

/** How a reader comes to read a standard whose text the case doesn't carry, by how it may be had. */
// canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
export const HOW_TO_READ: Readonly<Record<Exclude<StandardAccess, "free">, string>> = {
  reading_room: "Read it, by this citation, in a reading room that has it.",
  paywalled: "Buy it, or read it behind its paywall, by this citation.",
  undetermined: "The team's record doesn't say how it may be read. Ask whoever made it, by this citation.",
};

/** What a binding rests on, said of the body named before it. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
export const BINDING_NOW = {
  issued: "it issued this itself",
  adoption: "the record holds that it adopted this",
  incorporatedBy: "another norm the record holds makes this part of itself",
  imposition: "the record holds a law that imposes this on it",
  reliance: "the record holds that it relied on this for a decision of its own",
  partOf: "it is part of a body that issued or adopted this",
  outside: "the record holds that it, or a body it is part of, is outside this",
  benchmark: "a member of the team set this down as a benchmark for it",
} as const;
/** When a binding is told of: the day of the look, or that of the acts that the case sets beside a rule. Of these no day is
 *  given, since the copy of the paper that shows it may cover it. Whether two looks say the same goes by the words after
 *  the first alone (`saidBy`, and the check of a standard). */
export const ASKED_ON = {
  today: (day: string) => `as of ${day}, `,
  acts: "when it did what this case sets beside a rule on this finding, ",
} as const;
/** Of whatever isn't known of how a norm stands, whatever the reason: one wording, since another for what is held back
 *  would tell that something is. */
export const UNTOLD_HERE = "what this case carries doesn't show it";
/** Where no one body can be told as the one measured: by the question alone, or by it and the determinations. */
export const BODY_UNTOLD = {
  body: "the body measured against it",
  because: "the question is not about one body alone, so which one is meant isn't told",
} as const;
export const BODIES_SEVERAL = {
  body: "the body measured against it",
  because:
    "this case sets acts of more than one body beside a rule on this finding, and the question is not about one of them alone, so which one is meant isn't told",
} as const;

/** A connection derived from two documents that name one thing. */
export const NAMING = {
  relationship: (thing: string) => `names ${thing}, as does`,
  says: (thing: string) => `Both documents name ${thing}.`,
} as const;
export const PAIRED_BY = (version: number): string =>
  `the team's record, by version ${version} of its rule that two documents which name one thing are connected`;

/** That an event met a duty, or used a power, as a member of the team matched them. */
export const DUTY_OF: Readonly<Record<Modality, (whose: string, act: string) => string>> = {
  duty: (whose, act) => `the duty of ${whose} (${act})`,
  prohibition: (whose, act) => `the prohibition on ${whose} (${act})`,
  power: (whose, act) => `the power of ${whose} (${act})`,
};
/** What is said of a duty or a power that a member withdrew. */
export const WITHDRAWN = "since withdrawn from the team's record";
export const MATCHED = {
  duty_met: { relationship: "was met by", says: "This event met it." },
  power_used: { relationship: "was used in", says: "This event used it." },
} as const;
/** The same of an event that was canceled or put off, by which nothing is known to have been met or used. */
export const MATCHED_UNHELD = {
  duty_met: {
    relationship: "was matched to",
    says: "This event was said to meet it, and isn't known to have taken place.",
  },
  power_used: {
    relationship: "was matched to",
    says: "This event was said to use it, and isn't known to have taken place.",
  },
} as const;
/** What sets off what an office may not do, where that is an event: one canceled or put off, by which nothing is known to
 *  have been forbidden; one that stands in no document of the case; one that the project's own papers don't tell; and where
 *  a day can't be told. */
export const SETS_OFF = {
  unheld: (event: string) => `${event}, and so it isn't known to have been set off`,
  undocumented: (event: string) => `${event}, which stands in no document of the case`,
  untold: "not known from this case",
  untoldEvent: "an event of which this case says no more, and so it isn't known from it to have been set off",
} as const;
/** Which of the two a reader finds in no document of the case, in whole or in part. */
export const UNDOCUMENTED = {
  duty: "That it is owed, or part of what is owed, stands in no document: a member of the team says so.",
  event: "That the event happened stands in no document of the case.",
} as const;
export const UNDATED = " on a day not known";

/** What one side of a conflict says, where it holds no words that can be given. */
export const WORDLESS: Readonly<Record<WordsAbsent, string>> = {
  held: "Its document is out of use, so what stands there isn't given.",
  cited_as_itself: "It is cited as itself, as a picture is, and has no words.",
  no_text: "Its document holds no words there.",
  not_read: "Nobody has read what stands there.",
  not_kept: "What stands there is longer than the record keeps.",
};
/** The same of a side whose words may not be quoted, since something is covered in its document. */
export const COVERED_SIDE = "What it says isn't given here, since something is covered in its document.";
/** The same of one whose document isn't carried, being a list of private persons that wasn't public. */
export const LISTED_SIDE = "What it says isn't given here, since nothing is quoted from its document.";
/** What stands in the place of a private link to a document that the case doesn't show whole. */
export const linkKept = (site: string): string => `${site} (a private link, which isn't given here)`;

/** What happened, by the record's kind of event, and how it stands where that isn't as it was set. */
export const EVENTS: Readonly<Record<EventKind, string>> = {
  meeting: "A meeting",
  vote: "A vote",
  adoption: "An adoption",
  enactment: "An enactment",
  signing: "A signing",
  award: "An award",
  payment: "A payment",
  transfer: "A transfer",
  filing: "A filing",
  order: "An order",
  hearing: "A hearing",
  issuance: "An issuance",
  publication: "A publication",
  statement: "A statement",
  communication: "A communication",
  appointment: "An appointment",
  departure: "A departure from office",
  inspection: "An inspection",
  discretion: "A use of discretion",
  waiver: "A waiver",
  assessment: "An assessment",
  renewal: "A renewal",
  termination: "A termination",
  expiry: "An expiry",
  other: "Something of another kind",
};
export const EVENT_STANDS: Readonly<Record<EventStatus, string>> = {
  scheduled: "",
  canceled: ", canceled",
  postponed: ", postponed",
  rescheduled: ", moved to another day than was first set",
  moved_online: ", moved online",
};
export const PUT_OFF = ", put off to a day not known";

/** What the team published of this case, `of` being `null`, or of another of its own; `null` for a kind of thing that
 *  has no words here. */
export function publishedSaid(kind: string, number: string, of: string | null): string | null {
  const whose = of === null ? "this case" : of;
  if (kind === "edition_published") return `The team published edition ${number} of ${whose}.`;
  if (kind === "response_received") return `A response to ${whose} reached the team.`;
  const entry = ENTRIES[kind.replace(/^entry_/, "") as EntryBody["kind"]];
  return entry === undefined ? null : `The team listed ${entry} on the public docket of ${whose}.`;
}
const ENTRIES: Readonly<Record<EntryBody["kind"], string>> = {
  response: "a response",
  statement: "a public statement made elsewhere",
  reaction: "something said of it elsewhere",
  receipt: "that a reply was received",
  response_withdrawn: "that a response was withdrawn",
  new_edition: "a new edition",
  disclosure: "something it would have had to disclose at signing",
  outcome: "an outcome",
  withdrawal: "that an edition is withdrawn",
  document_deletion: "that a document was deleted",
  copy_deletion: "that a copy was deleted",
  standing_granted: "that somebody was given standing to respond",
  standing_withdrawn: "that somebody's standing to respond ended",
  take_back: "that an earlier entry is taken back",
};

/** What came of a search. */
export const FOUND: Readonly<Record<LookState, string>> = {
  present: "It was found.",
  partial: "Part of it was found.",
  looked_absent: "It was not found.",
  looked_indeterminate: "The search could not tell.",
};
export const OPEN_WEB = "What the assistant searched the open web for, in words the record doesn't keep";

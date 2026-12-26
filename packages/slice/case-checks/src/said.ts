// The words a case gives in its own voice for what the record holds as a code: they are values of the document, in
// English as all of it is, and are signed with it. Each says what the record holds and no more; none names anybody.
import type { StandardAccess } from "@civicsmith/slice-case-facts";
import type { BindingUndetermined } from "@civicsmith/substrate-norm-binding";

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
export const GAVE = "gave it to the team";
export const TOOK_IN = "brought it into the team's record";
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
  benchmark: "a member of the team set this down as a benchmark for it",
  kindDefault: "nothing in the team's record puts this in force for it",
} as const;
export const BINDING_UNTOLD: Readonly<Record<BindingUndetermined, string>> = {
  not_recorded: "nothing in the team's record says whether it does",
  date_undetermined: "a date that would settle it isn't known",
  adoption_undetermined: "whether it was adopted isn't settled",
  in_force_undetermined: "whether this was in force isn't settled",
};
/** Where no one body can be told as the one measured. */
export const BODY_UNTOLD = {
  body: "the body measured against it",
  because: "the question is not about one body alone, so which one is meant isn't told",
} as const;

/** A connection derived from two documents that name one thing. */
export const NAMING = {
  relationship: (thing: string) => `names ${thing}, as does`,
  says: (thing: string) => `Both documents name ${thing}.`,
} as const;
export const PAIRED_BY = (version: number): string =>
  `the team's record, by version ${version} of its rule that two documents which name one thing are connected`;

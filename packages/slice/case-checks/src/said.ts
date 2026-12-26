// The words a case gives in its own voice for what the record holds as a code: they are values of the document, in
// English as all of it is, and are signed with it. Each says what the record holds and no more; none names anybody.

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

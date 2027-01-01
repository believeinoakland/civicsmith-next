// What the team's record says of the thing an identity claim rests on: by it the grade is earned as the claim is made,
// and by it the claim is told at each reading, so that nobody reads as a ground what the record itself contradicts.
import type { IdSpace } from "@civicsmith/found-jurisdictions";
import type { Grade } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, Row } from "@civicsmith/kernel-store";
import { type EntityId, identifierStatedIn } from "@civicsmith/substrate-entities";
import { type LineKind, lineSeenBy, linesConcerning } from "@civicsmith/substrate-organisations";
import type { ClaimBasis, ClaimFound, ClaimGround, ClaimKind } from "../contract.ts";
import { isOneName, namesCompared } from "./names.ts";
import { must } from "./outcome.ts";
import { factsOfPerson } from "./people.ts";
import { json, text } from "./shapes.ts";
import { personOf } from "./sight.ts";
import type { PeopleState } from "./state.ts";

export type Letter = "A" | "B" | "C" | "D";
/** A grade on the connection scale. */
export const connection = (letter: Letter): Grade => ({ scale: "connection", letter });
/** A member's testimony. */
export const testimony = (author: Actor): Grade => ({ scale: "testimony", letter: "D", author });

/** What each thing found earns a claim that two records are one person. */
const SAME = {
  identifier_shared: "A",
  post_shared: "B",
  name_same: "C",
  name_alike: "C",
  name_untold: "D",
  name_differs: "D",
  identifier_not_shared: "D",
  member_word: "D",
} as const satisfies Readonly<Record<ClaimFound, Letter>>;

/** The letter that what was found earns a claim of the kind. What bears against it earns nothing, so the claim is then
 *  its maker's word alone: what two records share says nothing for their being two people, and names that differ do.
 *  Names of which it can't be told whether they are one bear out neither. One that is unsure rests on the comparing,
 *  whichever way it came out. */
// canon:ff5qgg — What earns an identity claim's grade
// canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
export function earnedBy(kind: ClaimKind, found: ClaimFound): Letter {
  if (kind === "same_as") return SAME[found];
  if (found === "name_differs") return "C";
  return kind === "unsure" ? SAME[found] : "D";
}

const groundOf = (kind: ClaimKind, found: ClaimFound): ClaimGround => ({
  found,
  // Whatever was found, or can't be told, is why somebody may be unsure.
  bears: found === "member_word" || kind === "unsure" || earnedBy(kind, found) !== "D",
});

/** The names a person goes by as the call reads them, kept for one reading of many claims: the record's name, its other
 *  names, and each that a document states, but for one its passage was found not to have. With `inDocuments`, of the last
 *  only those read in these: what is kept for others to read rests on no name that some of them may not see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function namesRead(
  state: PeopleState,
  ctx: CallContext,
  inDocuments: readonly string[] | null = null,
): (person: string) => readonly string[] {
  const read = new Map<string, readonly string[]>();
  return (person) => {
    const known = read.get(person);
    if (known !== undefined) return known;
    const entity = personOf(state, ctx, person);
    const stated = factsOfPerson(state, ctx, person).filter(
      ({ kind, withdrawn, inText, cites }) =>
        kind === "name" &&
        withdrawn === null &&
        inText !== false &&
        (inDocuments === null || inDocuments.includes(cites.document)),
    );
    const names = [...(entity === null ? [] : [entity.label, ...entity.aliases]), ...stated.map(({ value }) => value)];
    read.set(person, names);
    return names;
  };
}
export type NamesRead = ReturnType<typeof namesRead>;

/** The kinds of line a corroborating fact is: a post, or a license or filer number held as a credential. */
export const CORROBORATING: readonly LineKind[] = ["holds", "credentialed_by"];

/** Whether a line that corroborated a claim was withdrawn since. One expunged is told as it was: its going says nothing
 *  of whether it was so. */
function isWithdrawn(state: PeopleState, ctx: CallContext, line: string, from: string): boolean {
  if (lineSeenBy(state.organisations, line as Id<string>)?.held !== true) return false;
  for (let after: string | null = null; ; ) {
    const read = linesConcerning(state.organisations, ctx, from as Id<string>, CORROBORATING, "from", after, 1000);
    const { lines, more } = must(read, "the lines from a record");
    if (lines.some(({ id }) => id === line)) return false;
    after = lines.at(-1)?.id ?? null;
    if (!more || after === null) return true;
  }
}

/** Whether both records of a claim hold the identifier it rests on, as they stand now: one withdrawn since, as somebody
 *  else's, is no ground, and a claim whose identifier went with a document is seen by nobody. Which identifiers a record
 *  holds is seen by whoever sees the record. */
function isShared(state: PeopleState, row: Row, space: string, value: string): boolean {
  const identifier = { space: space as IdSpace, value: value.trim() };
  return [row.a, row.b].every((id) => identifierStatedIn(state.entities, text(id) as EntityId, identifier).length > 0);
}

/** Whether a claim's lines corroborated the names as it was made; of one made before that was kept, its grade tells. */
const wasCorroborated = (row: Row): boolean =>
  row.corroborated === null ? json<Grade>(row.grade).letter === "B" : Number(row.corroborated) === 1;

/** What the record says of a claim's basis, given its row, as the call reads both records. */
// canon:cm48q0 — Civicsmith says "claimed the same person, grade B, because …", never "is the same person"
export function groundRead(state: PeopleState, ctx: CallContext, row: Row, names: NamesRead): ClaimGround {
  const kind = text(row.kind) as ClaimKind;
  const basis = json<ClaimBasis>(row.basis);
  if ("memberWord" in basis) return groundOf(kind, "member_word");
  if ("identifiers" in basis) {
    const { space, value } = basis.identifiers;
    return groundOf(kind, isShared(state, row, space, value) ? "identifier_shared" : "identifier_not_shared");
  }
  const [a, b] = [text(row.a) as EntityId, text(row.b) as EntityId];
  const found = namesCompared(names(a), names(b));
  if (!("corroborated" in basis) || !isOneName(found) || !wasCorroborated(row)) return groundOf(kind, found);
  const { fact } = basis.corroborated;
  const isGone = isWithdrawn(state, ctx, fact.a, a) || isWithdrawn(state, ctx, fact.b, b);
  return groundOf(kind, isGone ? found : "post_shared");
}

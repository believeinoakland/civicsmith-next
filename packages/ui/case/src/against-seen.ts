// What an AI suggested against the claims of a case and waits for an owner's decision: what is asked, in the reader's own
// sight, and what of it came. That another owner has something to decide on, or that there is more than the reader may
// see, no read here tells, so nothing here can.

import { type Ask, each, look, type Reading, refreshed, taken } from "@civicsmith/ui-shell";
import { type Beside, factsOf, heldEach } from "./case-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { valueIn } from "./parts.ts";

type Claim = { readonly question: string; readonly version: string };
export type Suggested = Answer<"suggestedAgainst">[number];
type Held = Answer<"heldDocument">;
/** Of up to twenty findings: what is suggested against each, in their order, with the documents it names. */
type Part = Beside<{ readonly claims: readonly Claim[]; readonly all: readonly Suggested[] }, Held>;
/** `known` is `false` where the case's claims can't be told yet, since its evidence isn't drawn. */
type Found = { readonly known: boolean; readonly parts: readonly Reading<Part>[] };
/** Where the reader stands in the project; and for an owner what was found. */
export type Against = Beside<Answer<"projectStanding">, Beside<Answer<"preparedCases">, Found>>;

/** How many findings are asked about at once. */
const AT_ONCE = 20;
const inTwenties = (claims: readonly Claim[]): readonly (readonly Claim[])[] => {
  const once = [...new Map(claims.map((one) => [JSON.stringify([one.question, one.version]), one])).values()];
  return Array.from({ length: Math.ceil(once.length / AT_ONCE) }, (_, at) =>
    once.slice(at * AT_ONCE, (at + 1) * AT_ONCE),
  );
};
/** Whether what a suggestion's page opens by may be a document, and not a question, a rule or another thing. */
export const isDocument = (id: string): boolean => id.startsWith("INFO-");

const askPart = (project: string, claims: readonly Claim[]): Ask<Part> =>
  taken(
    each(refreshed(look(OPS.suggestedAgainst, { project, findings: claims })), (all) =>
      heldEach(all.flatMap(({ open }) => open.map(({ opens }) => String(opens)).filter(isDocument))),
    ),
    ({ given: all, each: held }) => ({ given: { claims, all }, each: held }),
  );

/** Asks for it, of the claims of the case as it was prepared, those beneath its own findings too; and until it is, of
 *  those that its evidence was drawn with. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export const askAgainst = (project: string, draft: string): Ask<Against> =>
  each(look(OPS.projectStanding, { project }), ({ position }) =>
    position !== "owner"
      ? []
      : [
          each(look(OPS.preparedCases, { project, after: null, limit: 200 }), (page): readonly Ask<Found>[] => {
            const latest = page.items.find((one) => one.draft === draft);
            if (latest?.state.is === "published") return [];
            if (latest !== undefined && latest.state.is !== "void")
              return inTwenties(
                [...latest.findings, ...latest.beneath].map(({ finding, version }) => ({ question: finding, version })),
              ).map((claims) =>
                taken(askPart(project, claims), (value): Found => ({ known: true, parts: [{ is: "read", value }] })),
              );
            return [
              taken(
                each(look(OPS.readReviewCopy, { project, draft }), ({ copy }) =>
                  claimsOf(copy).map((claims) => askPart(project, claims)),
                ),
                ({ given: { copy }, each: parts }): Found => ({
                  known: (factsOf(copy)?.chain ?? null) !== null,
                  parts,
                }),
              ),
            ];
          }),
        ],
  );
const claimsOf = (copy: Answer<"readReviewCopy">["copy"]) =>
  inTwenties((factsOf(copy)?.chain ?? []).map(({ inquiry, version }) => ({ question: String(inquiry), version })));

/** What came: of each finding what waits and how many stand set aside; the documents that name them; what is still
 *  coming or couldn't be read, `null` for nothing; and whether the claims are known. */
export type AgainstHere = {
  readonly findings: readonly { readonly claim: Claim; readonly one: Suggested }[];
  readonly held: readonly Reading<Held>[];
  readonly unread: Reading<unknown> | null;
  readonly known: boolean;
};
export function againstHere(outer: Reading<Against>): AgainstHere {
  const inner = valueIn(outer)?.each[0];
  const found = valueIn(inner)?.each ?? [];
  const parts = found.flatMap((one) => (one.is === "read" ? one.value.parts : []));
  const read = parts.flatMap((one) => (one.is === "read" ? [one.value] : []));
  const all: readonly Reading<unknown>[] = [outer, ...(inner === undefined ? [] : [inner]), ...found, ...parts];
  return {
    findings: read.flatMap(({ given: { claims, all: each } }) =>
      each.flatMap((one) => {
        // One that the reader may not see is left out of the answer, so its place there tells nothing.
        const claim = claims.find(({ question }) => question === String(one.question));
        return claim === undefined ? [] : [{ claim, one }];
      }),
    ),
    held: read.flatMap(({ each: held }) => held),
    unread: all.find(({ is }) => is !== "read") ?? null,
    known: found.every((one) => one.is !== "read" || one.value.known),
  };
}
/** Whether something of a finding waits for an owner's decision. */
export const isWaiting = ({ open, others }: Suggested): boolean => open.length > 0 || others.items.length > 0;

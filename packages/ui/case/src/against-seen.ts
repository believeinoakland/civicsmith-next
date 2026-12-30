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
type Listed = Answer<"versionsOf">["items"][number];
/** Every version of a question, a page and then those after it: an AI's other answers, with what owners said of each. */
type Versions = {
  readonly given: Answer<"versionsOf">;
  readonly each: readonly Reading<Versions>[];
};
/** Of up to twenty findings: what is suggested against each, in their order; and then the versions of each of their
 *  questions, and the documents that the suggestions name. */
type Part = Beside<{ readonly claims: readonly Claim[]; readonly all: readonly Suggested[] }, Versions | Held>;
/** `known` is `false` where the case's claims can't be told yet, since its evidence isn't drawn. */
type Found = { readonly known: boolean; readonly parts: readonly Reading<Part>[] };
/** Where the reader stands in the project; and for an owner what was found. */
export type Against = Beside<Answer<"projectStanding">, Beside<Answer<"preparedCases">, Found>>;

/** How many findings are asked about at once. */
const AT_ONCE = 20;
/** How many versions one page holds, the most a read gives. */
const VERSIONS = 200;
const inTwenties = (claims: readonly Claim[]): readonly (readonly Claim[])[] => {
  const once = [...new Map(claims.map((one) => [JSON.stringify([one.question, one.version]), one])).values()];
  return Array.from({ length: Math.ceil(once.length / AT_ONCE) }, (_, at) =>
    once.slice(at * AT_ONCE, (at + 1) * AT_ONCE),
  );
};
/** Whether what a suggestion's page opens by may be a document, and not a question, a rule or another thing. */
export const isDocument = (id: string): boolean => id.startsWith("INFO-");

const askVersions = (question: string, after: string | null): Ask<Versions> =>
  each(refreshed(look(OPS.versionsOf, { question, after, limit: VERSIONS })), ({ next }) =>
    next === null ? [] : [askVersions(question, String(next))],
  );
const questionsOf = (all: readonly Suggested[]): readonly string[] => [
  ...new Set(all.map(({ question }) => String(question))),
];
const askPart = (project: string, claims: readonly Claim[]): Ask<Part> =>
  taken(
    each(
      refreshed(look(OPS.suggestedAgainst, { project, findings: claims })),
      (all): readonly Ask<Versions | Held>[] => [
        ...questionsOf(all).map((question) => askVersions(question, null)),
        ...heldEach(all.flatMap(({ open }) => open.map(({ opens }) => String(opens)).filter(isDocument))),
      ],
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
                  // Of a finding that moved since, the case makes another claim now than the one that is asked about.
                  known: (factsOf(copy)?.chain ?? null) !== null && copy.drawn.drawn && copy.drawn.moved.length === 0,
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
 *  coming or couldn't be read, `null` for nothing; and whether the claims are known. `said`: what owners of the project said last of each other
 *  answer to a finding's question, and `saidUnread`, as `unread`, of that alone. */
export type AgainstHere = {
  readonly findings: readonly { readonly claim: Claim; readonly one: Suggested; readonly said: readonly Said[] }[];
  readonly saidUnread: Reading<unknown> | null;
  readonly held: readonly Reading<Held>[];
  readonly unread: Reading<unknown> | null;
  readonly known: boolean;
};
/** An owner's word on another answer, which holds in the project until an owner says the opposite. */
export type Said = Pick<Listed, "claim" | "by"> & {
  readonly proposal: string;
  readonly word: NonNullable<Listed["suggested"]>["said"][number];
};
const pagesOf = (page: Reading<Versions>): readonly Reading<Versions>[] => [
  page,
  ...(page.is === "read" ? page.value.each.flatMap(pagesOf) : []),
];
/** The last word of the project on each other answer, for the claim of this version, in whichever version says the same
 *  word for word. One whose claim is that very one is no other answer, and nothing is said of it. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
function saidOf(project: string, { version }: Claim, versions: readonly Listed[]): readonly Said[] {
  // A suggestion that nobody took up is no version yet, and may have the name of one.
  const held = versions.filter(({ suggested }) => suggested === null || suggested.uptake !== null);
  const claim = held.find(({ name }) => name === version)?.claim ?? null;
  const alike = (name: string): boolean =>
    name === version || (claim !== null && held.find((one) => one.name === name)?.claim === claim);
  const all = versions.flatMap(({ claim: its, by, suggested }): readonly Said[] => {
    const word = suggested?.said.findLast((one) => String(one.project) === project && alike(one.version));
    return suggested === null || word === undefined || (its !== null && its === claim)
      ? []
      : [{ claim: its, by, proposal: String(suggested.proposal), word }];
  });
  // Several versions may have been made of one answer.
  return [...new Map(all.map((one) => [one.proposal, one])).values()];
}
export function againstHere(outer: Reading<Against>): AgainstHere {
  const inner = valueIn(outer)?.each[0];
  const found = valueIn(inner)?.each ?? [];
  const parts = found.flatMap((one) => (one.is === "read" ? one.value.parts : []));
  const read = parts.flatMap((one) => (one.is === "read" ? [one.value] : []));
  const project = String(valueIn(outer)?.given.project ?? "");
  const versions = read.flatMap(({ given: { all: answered }, each: beside }) =>
    questionsOf(answered).map((question, at) => ({
      question,
      pages: beside[at] === undefined ? [] : pagesOf(beside[at] as Reading<Versions>),
    })),
  );
  const all: readonly Reading<unknown>[] = [outer, ...(inner === undefined ? [] : [inner]), ...found, ...parts];
  return {
    findings: read.flatMap(({ given: { claims, all: answered } }) => {
      // One whose question the reader may not see is left out of the answer; of the rest each has its place there, by
      // which two versions of one question are told apart.
      const seen = claims.filter(({ question }) => answered.some((one) => String(one.question) === question));
      return answered.flatMap((one, at) => {
        const claim = seen[at];
        if (claim === undefined) return [];
        const pages = versions.find(({ question }) => question === claim.question)?.pages ?? [];
        const listed = pages.flatMap((page) => (page.is === "read" ? page.value.given.items : []));
        return [{ claim, one, said: saidOf(project, claim, listed) }];
      });
    }),
    saidUnread: versions.flatMap(({ pages }) => pages).find(({ is }) => is !== "read") ?? null,
    held: read.flatMap(
      ({ given: { all: answered }, each: beside }) =>
        beside.slice(questionsOf(answered).length) as readonly Reading<Held>[],
    ),
    unread: all.find(({ is }) => is !== "read") ?? null,
    known: found.every((one) => one.is !== "read" || one.value.known),
  };
}
/** Whether something of a finding waits for an owner's decision. */
export const isWaiting = ({ open, others }: Suggested): boolean => open.length > 0 || others.items.length > 0;

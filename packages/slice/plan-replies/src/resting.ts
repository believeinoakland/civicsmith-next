// What here rests on documents that are about to be limited to some projects.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { OptionProposal } from "@civicsmith/slice-plans";
import type * as C from "../contract.ts";
import { State } from "./state.ts";
import { PROPOSAL, WORDS } from "./tables.ts";

/** The document that states the day a date falls on, or `null` for a date no passage states. */
const citedBy = (basis: OptionProposal["states"]["dates"][number]["basis"]): string | null =>
  (basis as { readonly cites?: { readonly document?: string } }).cites?.document ?? null;

/** A plan of one of the projects is seen by nobody else, and any other by somebody outside them. What an option was
 *  made of is told by `slice/plans`, which holds its words. */
export const proposalsResting: typeof C.proposalsResting = (handle) => (documents, within) => {
  const asked = new Set<string>(documents);
  const plans = State.of(handle)
    .rows(
      sql`SELECT p.plan, p.project, w.states FROM ${PROPOSAL} p JOIN ${WORDS} w ON w.proposal = p.proposal WHERE w.states IS NOT NULL`,
    )
    .filter(({ project }) => project === null || !(within as readonly string[]).includes(String(project)))
    .filter(({ states }) =>
      (JSON.parse(String(states)) as OptionProposal).states.dates.some(({ basis }) => {
        const document = citedBy(basis);
        return document !== null && asked.has(document);
      }),
    )
    .map(({ plan }) => String(plan) as Id<string>);
  return [...new Set(plans)];
};

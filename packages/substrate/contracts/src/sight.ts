// What of a contract's record a call may see, applied to every answer that holds the record.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Clause, ClauseRef, ContractRecord } from "../contract.ts";
import { earned } from "./bundle.ts";
import { periodSeen } from "./period.ts";
import { boundRemoved, versionRemoved } from "./removed.ts";
import type { ContractsState } from "./state.ts";

/** The record with what the call may not see left out: a version's text passages and clauses in documents it may not
 *  see, or read in a file that a document no longer has, and a clause's requirements so too; and the document that amended a version, and each period bound citing a
 *  clause, withheld where it may not see the document or the clause. Where something read in a letter went, whoever may
 *  see the letter is told so there. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export function seen(state: ContractsState, ctx: CallContext, record: ContractRecord): ContractRecord {
  const sees = (document: string) => state.sees(ctx, document as Id<string>);
  const versions = (record.terms?.versions ?? []).map((version) => ({
    ...version,
    text: version.text.filter((one) => state.seesPassage(ctx, one, version.at)),
    amendedBy: version.amendedBy === null || sees(version.amendedBy) ? version.amendedBy : ("withheld" as const),
    clauses: version.clauses.flatMap((clause): Clause[] =>
      state.seesPassage(ctx, clause.passage, version.at)
        ? [{ ...clause, requires: clause.requires.filter((one) => state.seesPassage(ctx, one.quoted, version.at)) }]
        : [],
    ),
    removed: versionRemoved(state, ctx, record.contract, version),
  }));
  // A bound cites a clause of the contract's own terms; it is seen where that clause is.
  const clauseSeen = (ref: ClauseRef) =>
    versions.some((one) => one.version === ref.version && one.clauses.some((clause) => clause.path === ref.path));
  const period = periodSeen(record.period, clauseSeen, (ref) =>
    boundRemoved(state, ctx, record.contract, record.terms?.versions ?? [], ref),
  );
  if (record.terms === null) return { ...record, period };
  return { ...record, terms: { ...record.terms, versions }, period, grade: earned(versions) };
}

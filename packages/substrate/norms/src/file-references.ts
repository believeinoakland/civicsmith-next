// What the norm bundle's own file names, for the record to give it only to a call that sees all of it. The core's reads
// withhold each name apart; the file's text is one piece, so it is given whole or not at all.
import type { Id } from "@civicsmith/kernel-grammar";
import type { FileReference, FileReferencesReader } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { eventsNamed, passagesNamed } from "./declare-norm.ts";
import { proposalSeen, textReadable } from "./norms.ts";
import { isObject, json, text } from "./shapes.ts";
import { madeAt, type NormsState } from "./state.ts";
import { NORM } from "./tables.ts";

/** The declaration as `norm.json` holds it: the parts of it that name something. */
type Declared = Pick<C.Norm, "held" | "copy" | "period" | "basis"> & {
  readonly supersedes: string | null;
  readonly inquiry: string | null;
  readonly proposal: string | null;
};

/** Answers what `norm.json` names: every passage and event it rests on, the norm it supersedes and the inquiry it was
 *  declared from; and of a passage emptied, its document. `null` for any other file, for one that still holds what was
 *  read in a file that gave way since, until it is written anew without that, for a norm whose text is kept inside the team where the caller is no
 *  member, and for one adopted from a proposal the call may not see, which the record holds under no id. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
// canon:atkneg — A declaration may name the inquiry it was declared from, answered only to a viewer who may see that inquiry
export function normFileReferences(state: NormsState): FileReferencesReader {
  return (file, ctx) => {
    if (file.path !== "norm.json") return null;
    const [row] = state.rows(sql`SELECT kind, detail, proposal, declared_at FROM ${NORM} WHERE id = ${file.bundle}`);
    const held: unknown = json(file.text);
    if (row === undefined || !isObject(held)) return null;
    const norm = held as Declared;
    if (norm.held.state === "text" && !textReadable(state, ctx, text(row.kind), json(row.detail))) return null;
    if (norm.proposal !== null && proposalSeen(state, ctx, row) === null) return null;
    const names: FileReference[] = [];
    for (const one of passagesNamed(norm.held, norm.copy, norm.period, norm.basis)) {
      const document = one.document as Id<string>;
      if ((one as { readonly extent?: unknown }).extent === undefined) names.push({ id: document });
      else if (state.wentBefore(document, madeAt(row))) return null;
      else names.push({ document, extent: one.extent as never });
    }
    for (const id of [...eventsNamed(norm.period, norm.basis), norm.supersedes, norm.inquiry]) {
      if (id !== null) names.push({ id: id as Id<string> });
    }
    return names;
  };
}

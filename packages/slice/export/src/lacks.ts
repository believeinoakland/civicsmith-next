// What a copy leaves out by its kind.
import type { ExportManifest, LacksCode, TeamCopyKind } from "../contract.ts";

// Said of every copy of a kind alike: whether anything did stay out no copy says, and only the members it concerns are
// told, by `intake/source-parts`. So nothing here asks whether a litigation hold stands: a line said under a hold alone
// would tell of it to whoever has the copy.
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const COPY_LACKS: Readonly<Record<TeamCopyKind, readonly LacksCode[]>> = Object.freeze({
  complete: Object.freeze(["sources_unlocked", "waiting_files", "earlier_parts", "held_copies"] as const),
  reduced: Object.freeze(["sources", "giver_words", "waiting_files", "earlier_parts", "held_copies"] as const),
});

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const lacksOf = ({ lacks = COPY_LACKS.reduced }: Pick<ExportManifest, "lacks">): readonly string[] => lacks;

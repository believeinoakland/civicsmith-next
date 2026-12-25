// What a copy leaves out by its kind.
import type { ExportManifest, LacksCode, TeamCopyKind } from "../contract.ts";

// Said of every copy of a kind alike: whether anything did stay out no copy says, and only the members it concerns are
// told, by `intake/source-parts`.
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const COPY_LACKS: Readonly<Record<TeamCopyKind, readonly LacksCode[]>> = Object.freeze({
  complete: Object.freeze(["sources_unlocked", "giver_words", "waiting_files", "earlier_parts"] as const),
  reduced: Object.freeze(["sources", "giver_words", "waiting_files", "earlier_parts"] as const),
});

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const lacksOf = ({ lacks = COPY_LACKS.reduced }: Pick<ExportManifest, "lacks">): readonly string[] => lacks;

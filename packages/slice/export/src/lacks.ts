// What a copy leaves out by its kind.
import type { ExportManifest, LacksCode, TeamCopyKind } from "../contract.ts";

// What members wrote or set up in tables that never leave, on purpose. A table of that class that comes to hold such a
// thing gets a code here; secrets and working tables need none.
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
const MEMBERS_OWN = ["own_ties", "people_contacts", "standing_questions", "reminders", "security_tools"] as const;

// Said of every copy of a kind alike: whether anything did stay out no copy says, and only the members it concerns are
// told, by `intake/source-parts`. So nothing here asks whether a litigation hold stands: a line said under a hold alone
// would tell of it to whoever has the copy.
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const COPY_LACKS: Readonly<Record<TeamCopyKind, readonly LacksCode[]>> = Object.freeze({
  complete: Object.freeze([
    "sources_unlocked",
    "waiting_files",
    "earlier_parts",
    "held_copies",
    ...MEMBERS_OWN,
  ] as const),
  reduced: Object.freeze([
    "sources",
    "giver_words",
    "cover_names",
    "waiting_files",
    "earlier_parts",
    "held_copies",
    ...MEMBERS_OWN,
  ] as const),
});

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const lacksOf = ({ lacks = COPY_LACKS.reduced }: Pick<ExportManifest, "lacks">): readonly string[] => lacks;

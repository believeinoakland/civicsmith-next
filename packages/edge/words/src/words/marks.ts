// The marks: fixed terms that stand beside things in the record, and what each weight, gap, origin and place on the path
// means. Each carries a note on what it means, for whoever translates it.
// Carried from the old design's word list, where it still says what is true.

import type { CaptureScale, ConnectionScale, TestimonyScale } from "@civicsmith/kernel-dimension";
import type { GradeLetter } from "@civicsmith/kernel-grammar";
import type { ItemClass } from "@civicsmith/kernel-notice";
import type { Rung } from "@civicsmith/kernel-ops";
import type { Codes } from "../bind.ts";

/** A fixed term: its name, and what it means. */
type Term = readonly [name: string, means: string];

/** The weights an act may carry, lightest first, each by its rung's name as members read it. */
// canon:w872jp — Only an act heavier than reversible shows a weight mark: Reasoned, Terminal, Signed or Irreversible
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export const WEIGHTS = {
  reversible: ["Reversible", "You can undo this, or it only adds to the record."],
  reasoned: ["Reasoned", "You are asked why, and your reason becomes part of the record."],
  terminal: ["Terminal", "No act takes it back. What it ends or removes doesn't return."],
  attested: [
    "Signed",
    "You sign it with your key, and it stands under your name. You can take it back only by signing again, and both stay in the record.",
  ],
  irreversible: ["Irreversible", "It can never be undone."],
} as const satisfies Record<Codes<Rung>, Term>;

/** The scales a grade is on. */
export const SCALES = {
  capture: ["Capture", "How easily someone else could check that this copy is what its source published, unaltered."],
  connection: [
    "Connection",
    "How easily someone else could check this link: that this payment, vote, office or person is the one meant.",
  ],
  testimony: ["Testimony", "How easily someone else could check what a witness says."],
} as const satisfies Record<Codes<CaptureScale | ConnectionScale | TestimonyScale>, Term>;

const GRADE = "A is easiest to check; D rests on a person's word. A grade never says whether something is true.";
/** The grades. A letter is the same in every language. */
export const GRADES = {
  A: ["A", GRADE],
  B: ["B", GRADE],
  C: ["C", GRADE],
  D: ["D", GRADE],
} as const satisfies Record<Codes<GradeLetter>, Term>;

/** The classes of item a member is shown. */
export const CLASSES = {
  to_do: ["To do", "Something only you can move forward."],
  noticed: ["Noticed", "Something changed that you may want to know. Nothing is required of you."],
  status: ["Status", "Where something you follow stands."],
} as const satisfies Record<Codes<ItemClass>, Term>;

/** The marks no one package has a code for, by the last parts of their keys. */
// canon:sj6f3n — Everything "Noticed" carries the mark "Hint · machine work", and is called a hint, never a signal
// canon:95p2xs — What explains itself on a working screen, and what does not
// canon:j3jp1x — "Undetermined" is one component, rendered identically everywhere it appears
export const MARKS = {
  "gap.undetermined": [
    "Undetermined",
    "The record can't determine this from what your team holds, and the reason is always given. An answer, not an error.",
  ],
  "gap.withheld": [
    "Withheld",
    "Where you see this mark, something is here that you can't see, kept back by its source or by who may see it. Some things that you may not see aren't told of at all.",
  ],
  "gap.unrated": ["Unrated", "Not graded yet."],
  "gap.nobody": ["Nobody looked", "No one has searched for this yet. Not the same as “looked for, not found”."],
  "gap.refused": ["Refused", "Civicsmith won't do this. The reason says why, and what you can do instead."],
  "origin.machine": [
    "Machine work",
    "Made by the assistant or an automatic check, never by a member. It counts only once a member accepts it.",
  ],
  hint: [
    "Hint · machine work",
    "Something the machine marked worth a look, with how it was found and out of how many. A lead, never a finding.",
  ],
  "origin.elsewhere": [
    "Another team's",
    "From another team's published case, recreated here. It counts only once your team accepts it.",
  ],
  "origin.unevaluated": ["Not yet evaluated", "No one in your team has judged this yet."],
  "origin.accepted": ["Accepted by our team", "A member accepted it, with a reason you can open."],
  "origin.flagged": ["Flagged", "Someone marked this for a second look."],
  "origin.search": [
    "Found by search",
    "Civicsmith matched these words in what your team holds. Nothing is recorded: a member records it, from its passage, with the usual act.",
  ],
  "path.working": ["Working", "Not public; seen only inside your team."],
  "path.shared-for-review": [
    "Shared for review",
    "Named outsiders can read this draft until the owner stops sharing it.",
  ],
  "path.published": ["Published", "Signed and public. It can be corrected by a new edition, never removed."],
  hunch: ["Hunch", "A member's suspicion, labeled as one. Never evidence, and it never moves a finding."],
  strength: [
    "Strength",
    "An answer is only as strong as the weakest thing it depends on: its weakest document copy and its least certain link, side by side, never merged.",
  ],
  due: [
    "Due",
    "A due date, counted on your team's local day. Open it to see the law or commitment it comes from and how the days were counted.",
  ],
  band: ["Where you are", "This band says who can see what you are working on."],
  dots: [
    "Weight",
    "The dots show how much an act weighs, from two to five. A button without dots weighs less, and most of what it does can be undone.",
  ],
  outward: ["Outward", "This leaves your team's Civicsmith. Someone outside will see it."],
  "never-undone": ["Can't be undone", "Whatever its weight, nothing takes this back."],
} as const satisfies Record<string, Term>;

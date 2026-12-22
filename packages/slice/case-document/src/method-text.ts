// The grading method in plain words, by its version. Each text says what `slice/basis` does under that version, for a
// reader who works a grade out by hand, so the two change together and only as a new version.

import type { GradingVersion } from "@civicsmith/slice-basis";

/** What becomes of a letter that was already the lowest where the source is withheld. It is provisional until the
 *  first case is published, and stands apart so that it is changed here alone. */
// canon:qbvmsv — Evidence from a source whose identity is withheld counts one letter lower in a published case than from a named source
const WITHHELD_AT_THE_LOWEST =
  "A D stays a D, there being no lower grade, is marked as lowered, and then counts only as rule 6 says.";

const METHOD_1 = [
  "How a finding is graded, by method civicsmith-grading/1.",
  "1. Three axes, never combined. A finding has a grade for capture (how faithfully what it rests on was taken in), one for connection (how firmly that is tied to the claim) and one for testimony (a member's own firsthand account). Each is worked out by itself. Grades run from A, the strongest, through B and C to D.",
  "2. A leg's own grade. A leg is one thing the finding rests on. On capture and on connection this case states what bounds each leg's grade, each bound with its letter, and the leg's own grade is the weakest of them. With no bound stated it has no grade there and counts for nothing there, and so it is for a leg on a document this case does not list, or on a standard, an occurrence or a connection held in one. A member's own account has testimony at D, and nothing else has testimony of its own. Where a bound is undetermined, a leg on a document counts for nothing on that axis, and a leg on anything else is undetermined there. A leg marked as a hunch counts for nothing on any axis.",
  `3. A source who is not named. Where the case withholds who a source is, that of any document the leg is taken from, each grade the leg has of its own counts one lower: A as B, B as C, C as D. ${WITHHELD_AT_THE_LOWEST}`,
  "4. A leg on another finding. It takes, on each axis by itself, the grade of the finding it rests on: worked out in the same way where this case holds that finding, or as its published edition states it. Where that finding is unrated on an axis, the leg counts for nothing there; where it is undetermined, so is the leg. On connection alone, the leg's own connection grade bounds it too: the weaker of the two counts, and an undetermined bound of its own leaves it undetermined there. A capture or testimony grade written on such a leg refers to no document and is not counted. Findings are followed to six deep, counting the one being graded; past that, or where findings rest on each other in a circle, the leg is undetermined.",
  "5. Declared bias. A bias statement applied to a leg lowers its grade on the axis it names to the letter it names, never raises it, or sets the leg aside, and then the leg counts for nothing.",
  "6. What must be borne out. Two kinds of grade count only where another leg of the same finding bears the leg out: every grade of a leg that rests on the word of a member credited only to the team or the project, and each grade that was already D before rule 3 lowered it. Where several members vouch for one document or observation, it is enough that one of them is credited by a name of their own or one they chose. Where a leg is taken from several, each is asked that by itself, and the leg must be borne out if any that a member vouches for has none so credited. What bears it out is a leg that supports the claim, rests on a document or observation, is stated here as independent evidence beside it, and itself counts on some axis without having to be borne out there. Otherwise the grade counts for nothing.",
  "7. The answer on each axis. Take the legs that support the claim. Those in no set of reasons are all needed, and are together as strong as the weakest of them that counts. A set of reasons is as strong as its weakest leg that counts. The answer is the weaker of the needed legs and the strongest set. The needed legs, or a set, with no leg that counts are left out, and where nothing is left the axis is unrated.",
  "8. Undetermined. The needed legs, or a set, that hold an undetermined leg are undetermined. The answer is undetermined where the needed legs are, or where no set is graded and one is undetermined. An undetermined set beside a graded one could only make the finding stronger, and leaves the answer as it is.",
  "9. Legs that cut against the claim. Each is graded in the same way and shown, and is no part of any answer.",
];

// canon:zsn27p — The document names the versions of the grading method and the publication checks it was judged against
const TEXTS: Readonly<Record<GradingVersion, string>> = { "civicsmith-grading/1": METHOD_1.join("\n") };

export const gradingMethodText = (version: GradingVersion): string => TEXTS[version];

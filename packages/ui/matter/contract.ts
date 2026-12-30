// The contract of `ui/matter`: the screen on one act of an office, beside the rules it was under; and the plan in which a
// team decides what to do. The evidence decides
// whether a rule was followed; Civicsmith states what it shows, and the screen draws that statement as it is given. No act
// here takes an outcome, a yes or a no. It is given to the shell as it is (`InterfaceParts.screens` of `ui/shell`), is met
// at its address, and keeps nothing once its member has left it. What a machine prepared stands apart and labeled.
//
// Another package leads here by the address as it stands below, or by naming the thing it opens.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { matter as matterImpl } from "./src/matter.ts";
import { plan as planImpl } from "./src/plan.ts";

// ---- one government act ----

/** One government act, at `/app/matter/<id>`, the id being a determination's or an escalation's, which are the kinds of
 *  thing it opens; and at `/app/matter/new/<id>`, the id being a project's or a question's, where an act is set beside
 *  rules for that project, or from that question, and any comparison prepared already waits.
 *
 *  For each rule it gives Civicsmith's statement whole, with the same care whatever the evidence shows, and never one
 *  outcome for all; or why none is stated. With it stand what is missing, each question the rule turns on with what was
 *  brought to it, what it read before, and by which list. Then what the act and the findings rest on, why it happened, and
 *  what a case would publish. To whom something that counts is withheld, it tells of that rule that something is, once, and
 *  no outcome, reading or history. Whoever takes part in the
 *  project brings a passage or a search of a record to a question, leaves something out, says what other sums of money are,
 *  and asks for what is missing; before anything is brought it tells what would be read there, and no outcome. It records no
 *  significance and no priority.
 *
 *  It gives what came of the act, rule by rule: the harm, whether it was put right, and what cured it, a later act that
 *  followed the rule or the act undone, never the one told as the other. And it gives what the team does about it: an
 *  escalation opened, declined or neither, its stages with what each lacks, and the one ending that the evidence allows,
 *  each moved by a member's press and by nothing else.
 *
 *  It gives what members recorded as changed for the better, with what shows it, apart from what came of the act. One of
 *  these, a harm put right or a later act that followed the rule is carried from here into the next edition of a published
 *  case of the project, where it waits for an owner, or is taken back; which of them wait is told beside each. */
// canon:cyhzyr — Matter
export const matter: AnyScreen = defineScreen(matterImpl);

// ---- what the team does about it ----

/** A plan of the team's, at `/app/action-plan/<plan>`; and at `/app/action-plan/<id>`, the id being a project's or a
 *  question's, the plans of it that the reader may see, with opening one, which from a question is about that question.
 *
 *  Of a plan it gives what it points out, its matters, its options with their dates and what became of each, what the
 *  active profiles list beside a legal one, what was suggested and is no option yet, its scenarios with what each phase
 *  waits for and its checkpoint, what was started, its line of time, its reviews, comments and reports, where it stands and
 *  its history. Whoever takes part in its project, or contributes where it has none, adds and changes matters, writes
 *  options and decides on them, asks for options, takes a suggestion up or sets it aside, lays scenarios out and judges
 *  their checkpoints, takes up what falls due, records a review, comments, keeps a report, pauses the plan and closes it,
 *  and removes words for good, closed or not. The assistant's suggestions stand under their fixed disclosure, and nothing
 *  here asks it by itself. An option is started on the page of `ui/action` that a chosen one leads to. What is pointed out
 *  refuses nothing. No matter's outcome is chosen here, and
 *  nothing here is published. */
// canon:mfsxfm — Action plan
export const actionPlan: AnyScreen = defineScreen(planImpl);

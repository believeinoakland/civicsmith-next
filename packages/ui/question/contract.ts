// The contract of `ui/question`: the screen of one question. It is given to the shell as it is (`InterfaceParts.screens`
// of `ui/shell`), and is met at its address. It keeps nothing once its member has left it.
//
// Another package leads to it by its address as it stands below, or by naming a thing of the kind `question`.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { question as questionImpl } from "./src/question.ts";

/** One question, at `/app/question/<question>` as the team has it, or at `/app/question/<question>/<project>` as that
 *  project sees it: the bar the project declared, the reading it stands on, and what it concluded. It shows what supports
 *  the question and what cuts against it, what each thing cited carries and why, its strength on each axis side by side,
 *  what is owed on each citation, its readings, the hunches it leans on, what relies on it and what was done to it; and it
 *  is where members work on its evidence, its readings and its conclusion, which says what happened and what shows it.
 *  Nobody is asked here whether it is against an office or whether a rule was broken: beside a conclusion stands the way to
 *  Matter (`ui/matter`), where an act of an office is set beside the rules it was under. A strength is two grades with testimony beside
 *  them, and never one score; what a member tries out is labeled as exploration and is kept nowhere; what a machine made
 *  says so; and what one project does here moves no other. It opens the kind `question`, whose id is the question's
 *  (`readQuestion` of `slice/question-reading`). */
// canon:vcecev — Question
// canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
export const question: AnyScreen = defineScreen(questionImpl);

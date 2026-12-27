// The contract of `ui/case`: the screens by which a project prepares a case. Each is given to the shell as it is
// (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything once its member has left it.
//
// Another package leads to a screen here by its address as it stands below, or by naming a thing of a kind it opens.
// What a stranger reads of a published case is `ui/published`'s.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { theCase as theCaseImpl } from "./src/case.ts";

// ---- preparing a case ----

/** A project's drafts and cases, at `/app/case/<project>`, where a draft is begun; and one draft as it is written, at
 *  `/app/case/<project>/<draft>`: what it covers, its findings and what each is to the case, what it leaves out and who
 *  read that, the bias it is made under, what it cites, whom it names and why, its account, what it discloses of what is
 *  in tension, what was searched as that is computed, and what it still needs. Each finding stands with its own strength
 *  beside the project's bar, and the case has none. What was left out, the acknowledgment of bias and the words on what
 *  is disclosed are a member's from the first word, and no draft of a machine's is offered for them. It opens the kind
 *  `case_draft`, whose id is the draft's (`readDraft` of `slice/case-drafts`): opened by that id alone, it finds the
 *  draft among the member's own projects. */
// canon:1xppq4 — Case
export const theCase: AnyScreen = defineScreen(theCaseImpl);

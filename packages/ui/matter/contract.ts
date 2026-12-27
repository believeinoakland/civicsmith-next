// The contract of `ui/matter`: the screens by which a team says of one government act whether it kept the rules it was
// under, and follows what came of it. Each is given to the shell as it is (`InterfaceParts.screens` of `ui/shell`), and is
// met at its address. None keeps anything once its member has left it. The machine moves nothing here: what it prepared
// stands apart and labeled, and only a member's act judges, advances or decides.
//
// Another package leads to a screen here by its address as it stands below, or by naming the thing it opens.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { matter as matterImpl } from "./src/matter.ts";

// ---- one government act ----

/** One government act, at `/app/matter/<id>`, the id being a determination's or an escalation's, which are the kinds of
 *  thing it opens; and at `/app/matter/new/<id>`, the id being a project's or a question's, where a determination is
 *  made for that project, or from that question, and any that a machine prepared a comparison for waits.
 *
 *  For each rule it says what the rule asks, what was done, and the outcome a member found, with the same care whether
 *  the rule was kept or broken, and never one outcome for all; what moved under a judgment, which reads undetermined
 *  until a member looks again; what the breach did and what cured it; and, of an escalation, why it is pursued, where it
 *  stands, and what is missing before it can go on or end. It records no significance and no priority. */
// canon:cyhzyr — Matter
export const matter: AnyScreen = defineScreen(matterImpl);

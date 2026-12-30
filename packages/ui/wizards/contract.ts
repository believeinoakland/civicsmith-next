// The contract of `ui/wizards`: Civicsmith's own wizards, the guide that walks a member through any wizard on the real
// screens, and the page where all of them stand. `ui/interface` gives the page to the shell with the other screens, and
// the guide as `InterfaceParts.guide`. A team's own wizards are kept by `slice/wizard-scripts`; Civicsmith's own are
// here, and work where nothing is kept and nothing is answered.
//
// This package names the screens and the acts of others by their ids alone, and imports none of them. Another package leads
// to a wizard by its address as it stands below.

import type { ScriptBody } from "@civicsmith/slice-wizard-scripts";
import type { AnyScreen, Guide } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { guide as guideImpl } from "./src/guide.ts";
import { libraryTexts as libraryTextsImpl } from "./src/texts.ts";
import { wizards as wizardsImpl } from "./src/wizards.ts";

/** Every wizard there is, at `/app/wizards`: Civicsmith's own, and the team's that are in use, each with what it walks
 *  through and how often it was finished, and a way to start it; and one of them whole, at `/app/wizards/<wizard>`, with
 *  each step, why it is needed and the screen it is on. `<wizard>` is one of the ids that `libraryTexts` answers, or that
 *  of a script of the team's: it opens the kind `wizard_script`. Two of Civicsmith's own begin where there is no member
 *  yet: Set up and claim is walked by the setup page itself, so it is only read here, and Welcome a new member goes on
 *  from the home. */
// canon:1zf3sf — Wizards
// canon:6axazg — Two libraries of wizards, and three that are required
export const wizards: AnyScreen = defineScreen(wizardsImpl);

/** The guide, for `InterfaceParts.guide`. Beside the real screen it says each step of a wizard, what to do and why;
 *  opens the step's page, on what the member last had open of its kind in this walk, or asks them to choose it; rings the
 *  button of the step's act, and never presses it; marks the step as done once that act is answered; and goes on when
 *  the member says so, done or not. A step may take them through another wizard, and back. It says beside a screen's
 *  heading which wizards start there and how often each was finished. Where somebody stopped is kept nowhere: a walk
 *  lasts while they are signed in and the page is open. Finishing one is counted (`finishWizard`), and leaving one is
 *  told to nobody. */
// canon:41emm8 — The wizard opens the surface that owns each step, never a copy, and says what, why and how it serves
// canon:k8va12 — The wizard checks that each step is done before it moves on
// canon:mrj45g — Wizards are on the main roads and never gates; leaving one at any step is a non-event
// canon:p6cndm — Wherever wizards begin, a standard mark in a standard place: hover shows them and how often members finish them; a click starts or records one
export const guide: Guide = guideImpl;

/** Each of Civicsmith's own wizards that this release offers: its id, and its text in English as a `ScriptBody`, by whose
 *  digest `slice/wizard-scripts` knows it (`LibraryWizard`). The program can't import the interface, so `app/plane` holds
 *  the ids and digests, and its test compares them with these. */
// canon:33gkza — A required wizard that fails blocks the release; a broken optional one is withdrawn until fixed
export const libraryTexts: () => readonly { readonly wizard: string; readonly body: ScriptBody }[] = libraryTextsImpl;

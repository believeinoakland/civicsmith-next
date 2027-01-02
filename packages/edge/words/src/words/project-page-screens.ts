// The sentences of a project's page (`ui/projects`) on what is open as its owner closes it, on a closing that had no measure
// of success, and on what the page leads to: the acts set beside a rule in the project, and what was worked out for it.
// They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

export const PROJECT_PAGE_SCREEN_WORDS = {
  "screen.project.asked-here-drawn": {
    en: "The project draws on more questions than could be looked through, so it may draw on one of these already.",
  },
  "screen.project.asked-here-more": { en: "More was asked here than could be looked through." },
  "screen.project.beside-recorded": { en: "Set beside the rules:" },
  "screen.project.beside-rules": { en: "Acts set beside a rule" },
  "screen.project.close-actions": { en: "An action of it is still open." },
  "screen.project.close-dates": { en: "A milestone of it isn't met yet." },
  "screen.project.close-plans": { en: "An action plan of it is still open." },
  "screen.project.close-untold": {
    en: "because not all of its actions, plans and milestones could be looked at here",
  },
  "screen.project.left-no-measure": {
    en: "It had no measure of success when it was closed, so nothing was kept of what was still missing.",
  },
  "screen.project.only-read": {
    en: "You haven't joined this project. You can read its work, but not what is kept to its members alone. To see that, or to act on it, join first.",
    protected: true,
  },
  "screen.project.worked": { en: "Worked out for this project" },
  "screen.project.worked-accepted": { en: "Accepted" },
  "screen.project.worked-none": {
    en: "Nothing has been worked out for this project yet that you can see.",
  },
  "screen.project.worked-open": { en: "Not accepted yet" },
} as const satisfies Readonly<Record<`screen.${string}`, ScreenWord>>;

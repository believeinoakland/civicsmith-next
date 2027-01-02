// The sentences of the assistant's panel (`ui/ai`) by which a member changes an answer of the papers' own sentences: what stands in
// the menu of a sentence or of a line beneath it, and what is said of the answer as they left it. What a member says is worded as
// theirs, and never as a finding. They stand apart from those of `assistant-screens.ts`, and `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders
// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const PICKED_SCREEN_WORDS = {
  // Above an answer: before its member changed anything of it, after, and where the browser refused.
  "screen.assistant.press-to-change": { en: "Press a sentence, or a line beneath it, to change it." },
  "screen.assistant.you-changed": { en: "You changed this answer. Your next question goes by it." },
  "screen.assistant.not-picked": { en: "This device couldn't keep that change, so nothing was changed." },
  // A paper's own words, as what is pressed.
  "screen.assistant.line-words": { en: "{words}" },
  // The question's own words, for a part of it that is open.
  "screen.assistant.part-words": { en: "“{words}”" },
  // Whose word it is, first in each menu.
  "screen.assistant.picked-by-ai": { en: "Picked by AI" },
  "screen.assistant.picked-by-you": { en: "Picked by you" },
  "screen.assistant.counted-by-us": { en: "Counted by Civicsmith" },
  "screen.assistant.ai-unmarked": { en: "The AI didn't mark them. Civicsmith sees only some mistakes." },
  // What is pressed in a menu, each with what it does.
  "screen.assistant.leave-out": { en: "Leave it out" },
  "screen.assistant.leave-out-means": {
    en: "It stays in its place as one line, left out by you, and doesn't go along with your next question.",
  },
  // The same of one that may change what another sentence says: no AI is given that one without it.
  "screen.assistant.leave-out-guard-means": {
    en: "It stays in its place as one line, left out by you. It still goes along with your next question, behind the sentence that it may change.",
  },
  "screen.assistant.put-back": { en: "Put it back" },
  "screen.assistant.put-back-means": { en: "It stands again as it came." },
  "screen.assistant.put-with-answer": { en: "Put it with the answer" },
  "screen.assistant.put-with-answer-means": {
    en: "It stands last among the sentences that answer, and goes along with your next question.",
  },
  "screen.assistant.take-out-again": { en: "Take it out again" },
  "screen.assistant.take-out-again-means": { en: "It goes back to where it stood before you put it with the answer." },
  "screen.assistant.say-same": { en: "They don't differ" },
  "screen.assistant.say-same-means": { en: "It is then told here as what you said. The sentences stay as they are." },
  "screen.assistant.say-differ": { en: "They do differ" },
  "screen.assistant.say-answered": { en: "It's answered here" },
  "screen.assistant.say-answered-means": {
    en: "It is then told here as what you said, and this part no longer counts as open.",
  },
  "screen.assistant.only-this": { en: "Only this one" },
  "screen.assistant.only-this-means": {
    en: "The sentences under any other number are then left out by you. You can show them again.",
  },
  "screen.assistant.show-others": { en: "Show every number again" },
  "screen.assistant.show-others-means": {
    en: "The sentences under each number stand again as they did before you chose one.",
  },
  // What stands in place of what was pressed.
  "screen.assistant.left-out-by-you": { en: "Left out by you" },
  // Above those that were named at first alone and that the member put with the answer, last among its sentences.
  "screen.assistant.put-in-by-you": { en: "Put with the answer by you:" },
  "screen.assistant.left-out-number": { en: "Left out by you: {number}" },
  "screen.assistant.you-said-same": { en: "You said that these don't differ." },
  "screen.assistant.you-said-differ": { en: "You said that these differ." },
  "screen.assistant.you-said-answered": { en: "You said that this is answered: “{words}”" },
  "screen.assistant.you-said-part-answered": {
    en: "You said that the part which the AI didn't name in your words is answered.",
  },
  // How far an answer goes as its member left it.
  "screen.assistant.as-left-all": {
    en: "As you left it, there is a sentence for each part. The AI may have missed one.",
  },
  "screen.assistant.as-left-untold": {
    en: "You left out a sentence, so Civicsmith can't tell whether the others answer all of it.",
  },
  // Behind it stand the question's own words, as behind the AI's own sentence of a part that is open.
  "screen.assistant.as-left-open": { en: "As you left it, no sentence answers this:" },
  "screen.assistant.as-left-part-open": {
    en: "As you left it, no sentence answers a part of what you asked. The AI didn't say in your words which part.",
  },
  "screen.assistant.as-left-nothing": { en: "You left out every sentence of the answer." },
  // What goes to an AI, with the member's next question, as said in place of an answer of which no sentence stands.
  "screen.assistant.said-none": { en: "No sentence of the papers stands as an answer." },
} as const satisfies Record<string, ScreenWord>;

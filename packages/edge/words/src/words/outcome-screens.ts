// The sentences of why an outcome, a paper held against a question, or a case prepared anew stands as it does,
// whichever page draws them. They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const OUTCOME_SCREEN_WORDS = {
  "screen.case.needs-nothing-rule-waits": {
    en: "Every check was made, and nothing stops this edition. A rule put into it isn't stated yet, since a finding that it rests on isn't published yet.",
  },
  "screen.case.act-mend": { en: "This is changed on the page of the act, in Matter." },
  "screen.case.credit-kept-yours": {
    en: "As in edition {edition}. Choose again for this one: you are asked anew for each edition, and until you choose it stays so.",
  },
  "screen.case.needs-nothing-stops": { en: "Every check was made, and nothing stops this edition." },
  "screen.case.needs-outcome-out": {
    en: "It leaves out something that was carried to it. Which, and why, stands on this page under",
  },
  "screen.case.outcome-left-out": { en: "This edition leaves it out," },
  "screen.case.outcome-mend": {
    en: "To change these words, take the outcome back on the page of the act that it is about, in Matter, and carry it again.",
  },
  "screen.case.word-nowhere": {
    en: "“{word}” is in nothing cited here. Leave it out, or write it as the evidence has it. If another paper has it, bring that paper into the case and cite it here.",
  },
  "screen.case.word-nowhere-outcome": {
    en: "“{word}” is in nothing that the case gives for this outcome. Leave it out, or write it as the papers of the outcome have it.",
  },
  // A claim, the title, and the team's words on what it discloses cite nothing themselves.
  "screen.case.word-nowhere-claim": {
    en: "Nothing that this finding cites shows “{word}”. Conclude it again in words that its evidence bears out, or cite something there that shows this.",
  },
  "screen.case.word-nowhere-title": {
    en: "“{word}” is in the title, and nothing that the findings this case relies on cite shows it. Change the title, or rely on a finding that shows it.",
  },
  "screen.case.word-nowhere-disclosed": {
    en: "“{word}” is in what your team says of this contradiction or calculation, and nothing that the case gives for it shows that. Change those words.",
  },
  "screen.case.word-nowhere-act": {
    en: "“{word}” is in nothing that the case gives for these words. Leave it out, or write it as the papers that show them have it.",
  },
  "screen.case.open-not-in-rule": {
    en: "“{words}” doesn't stand in the rule's words as this case gives them. Copy it from there, or take it out.",
  },
  "screen.case.piece-not-in-rule": {
    en: "“{words}” doesn't stand in the rule's words as this case gives them. It was set beside what was done: change it on the page of the act, in Matter.",
  },
  "screen.case.open-not-told": {
    en: "This case doesn't give the rule's whole words yet, so it can't be told here whether these stand in them. The checks tell it before anybody signs.",
  },
  "screen.case.outcome-where": {
    en: "Each is taken back, or carried again in other words, on the page of the act that it is about, in Matter.",
  },
  "screen.case.outcome-no-case": { en: "No case can state this as things stand now," },
  "screen.case.outcome-to-act": { en: "Open the act" },
  "screen.case.outcomes": { en: "Outcomes carried to this edition" },
  "screen.case.outcomes-means": {
    en: "What got better, was put right or was undone since, which a member carried here for this edition to state.",
  },
  "screen.case.outcomes-say": {
    en: "One goes in by itself once this edition states what it is an outcome of and carries what shows it. Until it is published, each waits here.",
  },
  "screen.case.rule-after-publication": {
    en: "A rule goes into a case once the finding that it rests on is published. Put it into an edition that is made after that.",
  },
  "screen.case.rule-in-waits": { en: "Chosen, and not in this edition" },
  "screen.case.rule-next-edition": {
    en: "Its finding is first published with this edition. The rule can go into the next one: publish this one, then put it in.",
  },
  "screen.case.say-who-gave": { en: "Say who gave it" },
  "screen.case.withdrawn-says": {
    en: "The edition published from this draft was withdrawn. It stays public, marked as withdrawn, and its docket says why.",
  },
  "screen.project.case-withdrawn": { en: "Every published edition of it was withdrawn." },
  "screen.project.case-withdrawn-some": { en: "Withdrawn:" },
  "screen.project-dashboard.published-withdrawn": { en: "Published: {count}, of which withdrawn: {withdrawn}" },
  "screen.matter.ask-with-day": {
    en: "To have every day counted, ask the office to write “on or before” or “up to and including”, and then",
  },
  "screen.matter.doesnt-cover": { en: "It doesn't cover" },
  "screen.matter.doesnt-cover-from": { en: "It doesn't cover the days from" },
  "screen.matter.doesnt-cover-to": { en: "to" },
  // What whoever takes something back reads first, where a published edition states an outcome that it bears on.
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  "screen.matter.edition-says": { en: "Edition {edition} of “{title}” is public and says: “{says}”" },
  "screen.matter.edition-says-open": { en: "Open that edition" },
  "screen.matter.edition-says-rest": { en: "Others that are public, and what they say: {count}" },
  "screen.matter.edition-says-then": {
    en: "An edition stays as it was published. If something that it rests on counts no more, your team's record may no longer say the same. The owners of its case who may see that are then told.",
  },
  "screen.matter.edition-says-unread": {
    en: "It couldn't be read whether a published edition states an outcome that this bears on. If one does, it stays as it was published, and the owners of its case who may see what changed are told.",
  },
} as const satisfies Record<string, ScreenWord>;

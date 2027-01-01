// The sentences of the copies of the team's record and what they leave behind, of cover names, and of a project's
// proposed steps, whichever page draws them. They are no package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const LOW_SCREEN_WORDS = {
  "screen.account.cover-hosting": {
    en: "Whoever holds your team's hosting account can read everything that Civicsmith keeps there, this too. A reduced copy of your team's record leaves it out. A complete one holds it locked, and only administrators can open that. What went out under your cover name goes along in both, so whoever compares it with what your handle wrote or approved may still tell that it is you.",
    protected: true,
  },
  "screen.account.cover-none": {
    en: "You have no cover name here. An administrator can give you one. Your work shows your handle.",
  },
  "screen.account.cover-teammates": {
    en: "What goes out under your cover name names you by it. Your teammates see in the record whose handle wrote or approved things, so whoever of them reads both may tell that the cover name is yours, before any copy is made.",
    protected: true,
  },
  "screen.case.cleaned-may-hold": {
    en: "It may still hold what no page shows, such as a hidden sheet, a layer that is off, or notes, and names in them. Open the copy and look before it goes out.",
    protected: true,
  },
  "screen.case.home-copy-still": {
    en: "Something covered may still be read here, such as a last name standing by itself. Look at these places in the copy, and cover them too if they tell:",
    protected: true,
  },
  "screen.case.home-copy-still-unknown": {
    en: "This copy was made before Civicsmith kept where something covered can still be read in it, so that isn't known. Look through the copy yourself.",
    protected: true,
  },
  "screen.letter.cover-compared": {
    en: "If you choose your cover name, a teammate who compares this with your team's record may still tell that it is yours.",
    protected: true,
  },
  "screen.letter.cover-file": {
    en: "The file to send prints the cover name of whoever approved it, so only they can take it here, while that name is held.",
    protected: true,
  },
  "screen.letter.cover-not-shown": { en: "By a cover name that isn't shown here" },
  "screen.members.cover-give": { en: "Give them a cover name" },
  "screen.members.cover-give-before": {
    en: "If they had a cover name before your team moved, cases already published credit that one and go on doing so. A reduced copy of the record doesn't hold it, so it can't be looked up here. An administrator who locked a part of a complete copy brings the names back by opening it. If one may still do that, don't give a name here first, since the one you give stays.",
  },
  "screen.members.cover-give-means": {
    en: "The member is told, and sees it on their account. Only they and administrators see it beside their handle, unless the two are published from now on. It can't be changed afterward.",
    protected: true,
  },
  "screen.members.cover-none": { en: "None here" },
  "screen.project.step-asked-by": { en: "asked for by" },
  "screen.project.step-on-question": { en: "It is for a question. Accept or decline it on that question's page." },
  "screen.project.steps-alike": {
    en: "These steps are like it. If one of them does the same work, decline this one.",
  },
  "screen.project.steps-suggested": { en: "Steps suggested for this project" },
  "screen.project.steps-suggested-means": {
    en: "Nobody does these until a member accepts one. It is then a step that you planned.",
  },
  "screen.project.steps-suggested-unread": {
    en: "What steps were suggested for this project could not be read.",
  },
  "screen.team.copy-lacks-covers": {
    en: "Which cover name goes with whose handle is left out of a reduced copy. A complete copy holds it only if an administrator chose a passphrase in time, locked in the parts of those who did. What was sent or published under a cover name goes along as it went out, so whoever compares it with who wrote it may still tell whose it is.",
    protected: true,
  },
  "screen.team.copy-lacks-own": {
    en: "Both kinds leave out some of what members wrote or set up, whether or not there is any: the ties they declared, contacts that documents state of people, standing questions, reminders, and the security tools you connected. Members enter these anew after a move. Votes to remove an administrator go along in both kinds, with the reasons given, marked for administrators alone. Whoever has the copy's files can read them.",
    protected: true,
  },
  "screen.team.part-locks-covers": {
    en: "As an administrator you also lock which cover name goes with whose handle. If no administrator chooses a passphrase in time, your team's cover names stay out of the copy.",
  },
  "screen.ties.sees-copy": {
    en: "A copy of your team's record leaves your ties out, whoever takes it. If your team moves to another Civicsmith, declare them there anew.",
    protected: true,
  },
} as const satisfies Record<string, ScreenWord>;

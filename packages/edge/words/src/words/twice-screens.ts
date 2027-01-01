// The sentences of Timeline, Proceeding and Money trail (`ui/subjects`) by which a member puts right who is said to have
// taken part in an event, an event recorded by mistake or twice, or a case entered twice, and finds the next steps of a
// figure they aren't sure of; and the one by which How this date was worked out leads to the case of a duty. They are no
// package's code; `screens.ts` takes them in.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

import type { ScreenWord } from "./outside/screens.ts";

/** What is said wherever something goes by an event that was withdrawn for the reader, of a harm and a cure too. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const EVENT_WITHDRAWN =
  "The event this goes by was withdrawn, as recorded by mistake. Its page says who withdrew it, when and why, and there you can bring it back.";
// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const TWICE_SCREEN_WORDS = {
  "screen.due-date.case": { en: "The case it arises in" },
  "screen.matter.event-withdrawn": { en: EVENT_WITHDRAWN },
  "screen.money.in-question": { en: "Go to the project's questions" },
  "screen.money.in-question-says": {
    en: "Or cite its passage in a question, from the document's page. In that question an owner of the project can ask for a check by a member who is familiar with budgets, and you can keep your reading as a hunch.",
  },
  "screen.money.own-copy": { en: "Get the office's own copy" },
  "screen.money.own-copy-says": {
    en: "If this document isn't the copy of the office that made it, bring that one in, from its address or as a file. Then read the figure from it too, and say that the two are one amount.",
  },
  "screen.money.sure": { en: "If you aren't sure of this figure" },
  "screen.money.to-document": { en: "Open its document, to cite the passage" },
  "screen.proceeding.also": { en: "Also entered as:" },
  "screen.proceeding.put-right-unread": {
    en: "Whether it was withdrawn as entered twice could not be read just now.",
  },
  "screen.proceeding.stands-again": { en: "Correct this one to have it stand again." },
  "screen.proceeding.stands-instead": { en: "Withdrawn in favor of:" },
  "screen.proceeding.twice": { en: "This case was entered twice" },
  "screen.proceeding.twice-help": { en: "A case that your team has entered, with its court and number." },
  "screen.proceeding.twice-needed": { en: "Choose the one that stays first." },
  "screen.proceeding.twice-says": {
    en: "Choose the one that stays. This one is kept with its parties, orders and decisions, and none of them moves to the other. What an order in it requires goes on being counted until you withdraw that duty itself, and a register followed for it goes on being read. It is left out where a court's cases are listed, and says at its top which one stays. Any member can read your reason there. Correct this one to have it stand again.",
    protected: true,
  },
  "screen.proceeding.twice-which": { en: "The one that stays" },
  "screen.proceeding.withdrawn-by": { en: "Withdrawn as entered twice by {member} on" },
  "screen.standard.withdrawn-event": {
    en: "This rule goes by something that happened. What you could see of that was withdrawn, as recorded by mistake:",
  },
  "screen.timeline.apart": { en: "They are two events after all" },
  "screen.timeline.apart-says": {
    en: "Each has again what was its own when they were joined, any link between them too. What cited this event meanwhile goes on citing this one. What rests on either is marked to be looked at. Whoever can see something of both can read your reason.",
    protected: true,
  },
  "screen.timeline.apart-since": {
    en: "Added since they were joined. Tick what belongs to the other one. The rest stays here.",
  },
  "screen.timeline.apart-unread": { en: "something added since that can't be read just now" },
  "screen.timeline.by-mistake": { en: "It was recorded by mistake" },
  "screen.timeline.joined-by": { en: "Joined by {member} on" },
  "screen.timeline.joined-title": { en: "Joined into this one" },
  "screen.timeline.parted-by": { en: "Parted from another by {member} on" },
  "screen.timeline.right": { en: "What was put right" },
  "screen.timeline.right-by": { en: "Put right by {member} on" },
  "screen.timeline.right-by-source": { en: "By this source:" },
  "screen.timeline.right-instead": { en: "It was instead:" },
  "screen.timeline.right-none": { en: "They were said to have had no such part." },
  "screen.timeline.right-row": { en: "A later row of its source changed it." },
  "screen.timeline.right-unread": { en: "What was put right could not be read just now." },
  "screen.timeline.same": { en: "This is the same event as another" },
  "screen.timeline.same-help": { en: "Only events that you can see are listed.", protected: true },
  "screen.timeline.same-needed": { en: "Choose the other event first." },
  "screen.timeline.same-none": { en: "No other event of theirs that you can see stands on this page of the list." },
  "screen.timeline.same-says": {
    en: "The two become one, on this page. Where they differ now, the kind, the day, the place and what became of it go by this page first. What is recorded of either later, by a public register too, counts for the one. Whatever cites the other one, or is counted from it, goes by this one from then on. Any link between them is taken away. What each rested on is kept, and the two can be parted again here. Whoever can see something of both, or once could, can read who joined them and why.",
    protected: true,
  },
  "screen.timeline.same-which": { en: "The other event" },
  "screen.timeline.same-whose": { en: "Whom or what the other one concerned, or who took part in it" },
  "screen.timeline.who-no-part": { en: "They took no part" },
  "screen.timeline.who-none-says": {
    en: 'By this source, they no longer count as having had this part. Their name and your reason stay under "What was put right", for whoever can see this source. What rests on it is marked to be looked at.',
    protected: true,
  },
  "screen.timeline.who-twice": {
    en: "Another source says so too. That one stays until it is put right as well.",
  },
  "screen.timeline.withdraw-asks": {
    en: "An overdue duty is a question to look into. It does not say that anyone broke a rule. The duty's own page says what about it is in doubt.",
  },
  "screen.timeline.withdraw-count": { en: "{member}: {count}" },
  "screen.timeline.withdraw-duties": {
    en: "These duties are counted from this event. What it set off for each of them goes with it, and so does what was recorded of that, until the event is brought back:",
  },
  "screen.timeline.withdraw-joined": {
    en: "Another event was joined into this one, and is withdrawn with it.",
  },
  "screen.timeline.withdraw-overdue": { en: "It is overdue, or was last recorded so." },
  "screen.timeline.withdraw-register": {
    en: "This event comes from a public register that your team follows, so it can't be withdrawn here. If something became of it, say so.",
  },
  "screen.timeline.withdraw-says": {
    en: "Use this where it never happened or was entered wrongly. If it was called off or moved, say what became of it instead. What you can see of it counts for nothing from then on, and what rests on it is marked to be looked at. Everybody who could see any of it reads your name and your reason, and any of them can bring it back.",
    protected: true,
  },
  "screen.timeline.withdraw-whose": { en: "Recorded by, with how many sources each" },
  "screen.timeline.withdrawn": {
    en: "What you could see of this event was withdrawn, as recorded by mistake.",
  },
  "screen.timeline.withdrawn-by": { en: "Withdrawn by {member} on" },
  "screen.timeline.withdrawn-some": {
    en: "Some of what was recorded of this event was withdrawn, as a mistake.",
  },
  "screen.timeline.withdrawn-was": { en: "Before that it read:" },
} as const satisfies Record<string, ScreenWord>;

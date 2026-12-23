// The sentences a screen draws that are no package's code, each under the key by which the screen reads it. The packages
// that draw the screens add theirs here as each screen is built; those below are what other packages' contracts ask a
// screen to say.
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders

/** A sentence of a screen; `protected` where it warns before an act that is outward, signed or can't be undone, is the
 *  court notice, or says who can see something. */
export type ScreenWord = { readonly en: string; readonly protected?: true };

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const SCREEN_WORDS = {
  "screen.assistant.searches-confidential": {
    en: "When the assistant searches the web, its words may come from material your team holds in confidence, and the search engine is sent them.",
    protected: true,
  },
  "screen.ai-accounts.doubtful-words": {
    en: "Before you connect, read these words of the provider. It isn't clear that they allow this.",
    protected: true,
  },
  "screen.web-search.trains": { en: "It uses searches to train its AI.", protected: true },
  "screen.web-search.trains-not": { en: "It does not use searches to train its AI." },
  "screen.web-search.license": { en: "It takes the right to use searches for good.", protected: true },
  "screen.web-search.keeps-days": { en: "It keeps searches for at most {days} days." },
  "screen.web-search.keeps-unlimited": { en: "It states no limit on how long it keeps searches.", protected: true },
  "screen.web-search.nothing-personal": { en: "It asks that nothing personal be put in a search." },
  "screen.security-tools.budget": {
    en: "The budget counts the files a tool is sent. Its tests, its lists and its hourly figures are not counted.",
  },
  "screen.restore.let-in": {
    en: "After your team's record was put back, {member} was let in first, on {at}, for this reason: {reason}",
  },
  "screen.steps.why-not-kept": { en: "You are asked why these words are removed. Your answer is not kept." },
  "screen.questions.opens-steps": {
    en: "Its steps are opened with it, with their notes and the handles of the members who worked on them.",
    protected: true,
  },
  "screen.contradictions.first-act": {
    en: "This was found in work on a hidden project. The first thing you do here, removing words too, shows it to every member who can see both sides.",
    protected: true,
  },
  "screen.sources.genuine-printed": {
    en: "A published case prints these words exactly as you write them.",
    protected: true,
  },
  "screen.documents.words-wider": { en: "Some of these words may stand outside the place marked." },
  "screen.filings.immediate-first-words": {
    en: "The words that ask for immediate disclosure stand at the top of the page, above everything printed before a letter.",
  },
  "screen.looks.web-search-found": { en: "The assistant searched the web and was given results." },
  "screen.looks.web-search-nothing": { en: "The assistant searched the web and was given no results." },
  "screen.looks.web-search-unmade": { en: "The assistant's search of the web was refused or could not be made." },
} as const satisfies Record<string, ScreenWord>;

/** The words of refusals in general: that nothing was written, and what is said of a code this list has no words for. */
export const REFUSED_WORDS = {
  "refusal.nothing-written": "Nothing was changed.",
  "refusal.unworded.says": "Civicsmith refused this, for a reason this page has no words for: {code}",
  "refusal.unworded.next": "Reload the page, and tell an administrator of your team if it happens again.",
} as const;

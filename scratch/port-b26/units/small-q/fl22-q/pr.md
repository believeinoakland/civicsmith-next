## What it does

`slice/answer-check` told a part of a source's sentence alone unless the rest was known to take it back. The list of what takes a statement back could never be whole: of "The city paid the vendor, and the check bounced", "The city paid the vendor" passed. The default is turned round (`net9gvh81`).

- **A part told alone**, or quoted alone, stands only where all that is left out is in a closed form of what is known to leave it whole (`src/lists/english-whole.ts`, stated item by item in the contract's head). Otherwise the whole sentence is asked for, with the code there was, `rests_on_nothing`. The lists of what takes a statement back inside a sentence are gone. The rule holds too for a sentence that only joins others, for `checkJoiningWords` and for a quote given by itself.
- **What stands about a sentence** (`src/lists/english-around.ts`). A sentence is told only with the next one where that points back ("this", "that", "it", "so") or sets itself against it ("But the check bounced."), unless the next is known to leave it whole; and only with a heading that makes it no fact ("Rumors"). A field of a held thing is told only with a state that isn't listed as harmless ("bounced"), and with a note that isn't of the known form.

## How it was checked

- `pnpm check packages/slice/answer-check` passes, with `main` merged in and after the last mend. `ci` runs the rest.
- A checker read the first build; what it found was mended. Nobody has read those mends but the session that made them.
- The session that lands this tried 45 more sentences and found that the next sentence was caught only where it began by pointing back: "Unfortunately, this was a lie.", "The mayor denied this." and "The court voided it." passed. That is mended here, with rows in the suite; nobody else has read it.
- Rows of `test/borne.test.ts` that changed because the rule now says otherwise: "The clerk opened the bids" from "..., read them aloud, and rejected one", and the quote "The Council approved the lease" from "..., and the mayor did not attend", are withheld now. Three rows were taken out, whose sources say "the money was sent back", "the signature was forged" and "the court voided it".

## Contract changes, and who must act

`checkAnswer`, its comment alone, and two rules in the head: "a part told alone" and "what stands about a sentence". Nobody must act: `slice/assistant`, its only user, isn't built. `canon merged --dry-run` raises no notice.

## Decisions, as the text of a harvest map §6 item

**A part of a source's sentence is told alone only where the rest is known to leave it whole** (decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). It mends the fault named in item 872.

(1) What may be left out is a closed form, not whatever no list objects to. *Tradeoff:* a true sentence beside anything else ("..., and the crowd cheered") costs the assistant one more try, with the whole sentence. (2) Beside another act only what was done stands; beside what is so, only a figure. Of a denial nothing is left out. (3) By whom a thing was done is left out only of an office or a body. *Tradeoff:* "The lease was signed" is withheld from "Smith signed the lease", since no code tells "Smith" from "Forgery". (4) A semicolon joins as "and" does. *Tradeoff:* things listed on one line with semicolons are told together. (5) A quote that says something is held to what a sentence of its words is. (6) *Reading:* a next sentence that points back is taken to undo the one before unless it is known not to. *Tradeoff:* "The clerk filed it." holds back "The council approved the lease" too, until both are told. One that points back by no word ("The check bounced.") holds nothing back; how far to look is asked of Bob (`q6r65kz10`). (7) A thing with an unlisted state or note is told with it. (8) What the member said isn't held back by what they said next.

Nothing to fold. The rest: `docs/engineering/slices/port/owed/fl22-q.md`.

## Left open

- Question `q6r65kz10` for Bob: how far the check looks around a sentence for what takes it back. It is built as recommended. As built, a source that takes a sentence back in the next one without pointing back, or anywhere further on, isn't noticed; the contract's head says so.

## Known faults

None.

## Notices

This closes `net9gvh81`, both of its reports. `canon notices --below` names no other.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8

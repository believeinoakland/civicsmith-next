# Account: b12-look-asked (item 1199, piece 2)

Branch claude/sm-b12-look-asked. Commits to read: e3a87e2de (once.ts: judged again right before each asking), f5472e6df (looking.ts, contract, cases), then bearing.md; between them the merges of look-paid (715801ca5) and main (747b96967).

## Where I left the design

1. **The looker reads the text and the questions itself** (`sentNow`, src/looking.ts), and takes ids, not words. The design had app/plane's readers judge the envelope, what is kept inside the team and the questions. It is given three readers: the text (`TextKeeping`), who holds a document, and which projects are hidden. AssistantStart is unchanged, so app/plane needs no line now.
2. **The design is wrong on e-mail.** An .eml file isn't read as text at all (`found/formats`: `email` is unread). A mailbox kept as text (mbox, emlx) and an e-mail printed to PDF have "From:" in the document's own text, which `says: "envelope"` doesn't cover. "Envelope" is comments, tracked deletions, notes and descriptions of pictures. So a giver's name can go if the document itself has it. That is as the assistant reads today (1161, reading 5). bearing.md says so, and pr.md has a text for the canon.
3. **The AI's reason is checked as a find's is** (`checkProposed`), and may come back `null`. The design didn't have it; the contract's head demands it of all that an AI says.
4. A question reworded, a project added or text read anew while an account is chosen puts the look off (`changed_meanwhile`): payer and AI were chosen by those projects.
5. Translating and transcribing had the same gap ("no AI" of a second project, set while the account is chosen). Mended with the same line.
6. The opening statement's fault: left to look-paid, which mended it (1473e53a9). Nothing is asked of slice/assistant for it.
7. slice/ai-use is unchanged by me.

## For piece 3

- `limitedLooker(assistant, { text, holder, hidden })` answers `(ctx, { holder, document, units, questions })`. `holder` is `(document) => holdingOf(hold, document).holder`; `hidden` is authority's `HiddenReader`.
- Give units by their numbers, at most 200, on at most 5 PDF pages and 30,000 characters once comments and kept text are out. More is `arguments_malformed`.
- `judged` lists only what was judged: `bears: null` is a no; otherwise the unit, `from` and `to` in that unit's text, and `why` or `null`. **A question not listed is not a no.**
- Refusals: `not_the_scheduler`, `arguments_malformed`, `subject_absent`, `not_limited`, `not_holder`, `reading_replaced`, `nothing_to_read` (no text, or no question, that may go), `changed_meanwhile`, `unreadable`, those of `materialForAi`, `chooseToLook` and `credential`, `assistant_unavailable`, and the provider's (`provider_down`, `limit_reached`, `no_credit`, `too_long`, `form_refused`, `not_connected`, `no_ai_offered`).
- `nothing_to_read` for units that are all comments or kept text: go on past them, or the document is tried for ever.
- Each asking chooses its payer anew. The holder's own switch isn't known here: judge it before asking.
- Judge all again before keeping: an answer may come minutes later. This function doesn't judge after the wait.
- The act of the call is drawn at random and isn't answered.

## Not proved, or worth a reader's eye

- That the scheduler opens a member's own sign-in for a look was read, not run (`secret purposes`, slice/ai-accounts/src/declare.ts:37).
- The bounds on pages and characters have no case.
- How often `checkProposed` leaves out a fair reason isn't known; the test with real AIs (job 42) will tell.
- The draft words (`TOLD`) quote none of the 24 approved rules; neither do a translation's.

# A reply that is recorded is told beside its date, and an office that answered is never said not to have

(First builder's part of the group "replies". The second builder adds theirs beneath.)

An office replied, late, and four screens went on saying that no reply was recorded. Now a date of theirs that passed says that a reply is recorded, with the day of the last where every one's day is known, and asks whether what was due has come. The date stays open until a member settles it. Nothing says late, met or broken.

## Decided, as rulings, each with its tradeoff

1. **A reply recorded ends the words "no reply", and never the date.** Which replies count is one function, `repliesAfter` of `slice/action-dates`: one that answers the letter; one of the very same day that stands after it; or one that may have come later than the first moment the letter may have been sent. So one of an unknown day counts, and so do the office's lawyer, words nobody can say whose they are, and the office's own words found in the press. A third party quoted in the press, one taken back, and one from wholly before the letter don't. Tradeoff: a reply about something else turns the sentence into the question too, so a real silence is told less loudly.
2. **The letter that carries a date, or that states its day for the other side, is no reply for it, nor is any before that.** A member's stating a date after a reply came doesn't hide that reply.
3. **The day of the last reply is told only where the day of every counted reply is known.** Otherwise: "At least one reply is recorded". Tradeoff: one undated letter hides the days of the dated ones here; the list of letters has them.
4. **"No reply" became "no reply for it".** After an acknowledgment of November 5 that promises November 20, the old words, "no reply is recorded", would still have been untrue. So the texts for none changed too, where the paper had kept them.
5. **The item of a date with a reply recorded offers no "No reply came".** It asks something else. The form on the action's page stays: a silence recorded there is the member's own statement.
6. **Whoever sees the action is told that a reply is recorded, also where they may not open its paper.** The action's list of letters tells them the same. In an escalation it isn't told (`Attached.dates` leaves `replied` out), since a letter withheld by a published case is left out there.
7. **Nothing came of no letter after which the office replied in its own words, whichever letter that reply is said to answer** (`evaluateResponse`). A letter sent since the reply opens silence anew. A lawyer's letter doesn't bar it, since no evaluation can name one.
8. **What came back to a records request is a fact, and no law's list of stages refuses it.** `stageInLaw: false` says beside it that the law has no such stage. What the team sends is held to the list as before.
9. **A date that a rule gives names the rule's own law, or none, as what sets it**, never the action's law beside it. Choosing among the action's laws there now asks which one the date belongs to. Tradeoff: that chosen law is no longer named in the date's line.
10. **Before a records request is approved, what the member asked for is shown with "Read whether the letter asks for it."** Nothing compares the two, and nothing is hindered.
11. **Home puts dates of theirs with and without a reply recorded into one reading where it has both.** Its strip holds four at most and stops the page at a fifth. Tradeoff: the two counts are then one.

## Notices met

- `n99eszxb2` whole, D24 on the action dashboard included. On a project's dashboard D24 is `n0rvfaqea`, of `ui/projects`, which stays open.
- `n9hztxa9x` (`evaluateResponse`) and `nx5s4nq3n` (`StageRefused`).
- `nnxmg3vdk`: 1, by `nx5s4nq3n`; 2; and 3 as far as the page goes ("Who holds it today can't be told here.").
- `nbpaxtmm3`: 2; of 3 the words alone. The splitter stays: marks on approved and sent letters are held by the words of their sentence, so splitting otherwise would lose them, and at an expunging for good. The notice stays open for that. Its 1 is the second builder's.

## What else to know

- `replied` also stands in the answers of the assistant's tools `clocks`, `readAction` and `actions`. No text of a tool's purpose is changed; `correspondence`, which tells the same letters, is its tool already.
- No migration: nothing new is kept.
- No text of the canon changes.
- The glossary said of an action that waits "no reply has come". It waits on after a lawyer's letter too, so it now says "no reply in their own words is recorded".

## Old cases changed

- `edge/words` `test/say.test.ts`: the item's values gain `came`, which the new sentence has.
- `ui/action` `test/drawn.ts`: the made-up date gains `replied: null`, and what is drawn is given as text too.
- No other old case became untrue. New cases stand in small files of their own: `replied`, `came-back`, `reply-after`, and `replied` of `ui/action`. The words asked for above "Approve it" (10) and home's readings (11) have no case yet; the second builder has home's.

## Screens that change

Before → after:

| Where | Before | After |
|---|---|---|
| queue, home, actions; none recorded | was due from them by …, and no reply is recorded. Did one come? | was due from them by …, and no reply for it is recorded. Did one come? |
| the same; one or several | the same | was due from them by November 7, 2026. The last reply recorded is of November 16, 2026. Has what was due come? |
| the same; a day not known | the same | was due from them by November 7, 2026. At least one reply is recorded. Has what was due come? |
| home, what can't wait | no reply recorded · their move | past a date, with no reply for it recorded · their move; past a date, with a reply recorded · our move; both: past a date of theirs, some with a reply recorded |
| actions, what can't wait | past due, with no reply recorded | past due, with no reply for it recorded; past due, with a reply recorded |
| actions, more than can be counted | More dates have passed with nothing recorded than … | More dates have passed and are still open than … |
| an action's date; none | no reply is recorded by the day it was due, … | no reply for it is recorded, and it was due … |
| the same; replied | the same | it was due from them …. The last reply recorded is of …. This date is still open. |
| the same; nobody said whose, none | nothing is recorded, and nobody has said whose date it was: … | nothing is recorded for it, and nobody has said whose date it was: … |
| the same; nobody said whose, replied | the same | nobody has said whose date it was: …. The last reply recorded is of …. This date is still open. |
| an action's box; none | Nothing is recorded by the day it was due. … | A day has passed with nothing recorded for it. … |
| an action's box; replied | the same | A day has passed, and a reply is recorded. If it brought what was due, say so beneath that date, with the day it came: “Say how this date ended”. |
| a rule's date | A law or an order sets this deadline. (the action's law) | A law or an order sets this deadline. (the rule's own law) |
| taking up a rule's date, or the assistant's | The law that sets it | Which law of this action it belongs to |
| who an action goes to, nobody told | (nothing) | Who holds it today can't be told here. |
| approving a records request | (nothing) | What you asked for here: … Read whether the letter asks for it. |
| a sentence that cites nothing | It states a fact and cites nothing that shows it. | It is taken to state a fact, and cites nothing that shows it. |
| the glossary, "Waiting for a reply" | It was sent, and no reply has come. … | It was sent, and no reply in their own words is recorded. … |

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eoMw4fbEMeUfsYXoMG

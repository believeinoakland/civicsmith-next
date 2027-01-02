# br-save-once: nm2620ms1
Base claude/br-doubt e5c6eea1f8. By reading, not measured.

## Who answers what
| Op | Answers anew | To whom |
|---|---|---|
| `writeDraft`, `takeUpDrafting` | `checked?` beside `drawn`: what `checkCase` answers with the thinking `closed` | the saver, if they are an owner; in their own sight, since the copy was composed for them in this very call |
| `startDraft`, `setDraftCase`, `drawCopy` | as before: no check is worked out | – |
| `checkCase` | as before | an owner |

## The way of it, in one call
- The act gives the keeper of copies somebody to tell (`evidence(ctx, of, "draw", checked)`), that gives it to the composer (`compose(ctx, draft, checked)`), and the composer of slice/case-checks, once it composed and judged, asks the one slot `DraftCheck`, which slice/case-preparation fills (`draftCheck(preparing)`, registered by app/plane). Both parameters may be left out, so every older keeper and composer stands.
- Nothing is kept: no table, no memory between calls (jc5qp7, kr2j97). What is told goes out with the act's answer.
- The slot answers `null`, and the act then has no `checked`: the caller is no owner or in no session; the draft stands otherwise than it was composed; a new case has its id already (`checkCase` composes it under that id, the copy without); anything throws.
- Left out too where the composition failed or was too large, and where another act on the draft overtook the drawing (the count of `takeAway`).
- The save is committed before any of this, as it was: nothing here refuses it, undoes it or makes it wait for more than the drawing it waited for.

## The page (ui/case)
- What it saves by (`saving`, and both ways of taking up a draft) hands `checked` on as the answer to its own question `check`; the question is made by one function (`checkAsked`), so the two are the same request.
- It asks anew, as before: where `checked` isn't there; at every other act of the member's on the page (an acknowledgment, a credit, a photo), "Check again", coming back to the page; and where anything was asked again after the save was sent, as by another act pressed meanwhile, since that one may tell of more. Another member's save, and a change beneath, are seen when they were: at the next of these.
- A refusal or no answer of the save: nothing is taken, and the page does as before.
- The ceremony asks with what it opens: `closed` alone is the same request. It saves nothing by these.
- What the page says: the button says that it is working for as long as the save takes, and the check then stands with the words; "still loading" stands only where it is asked. No new words.

## Why ui/shell
After each answered act the shell asks everything that the screen asks once more, and a screen can neither keep one question out of that nor know of an act in the assistant's or the guide's panel, or of a return to the page. Held in the screen's memory instead, a check would go on standing after all of these. So one option of `act`, `answers`: what of the answer is the answer to something the screen asks. Small: that one isn't asked again this once.

## Older and newer pages
- An older page over this program: ignores `checked` and asks `checkCase` as before. Composed twice, as before.
- This page over an older program: no `checked`, asks as before.

## What is still composed twice
A first edition that had an id drawn for it (prepared once); a save by somebody who is no owner asks no check at all, as before.

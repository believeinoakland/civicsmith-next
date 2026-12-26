A reading guide in a language that its check can't read is now kept from the assistant, with the reason shown, and members use it as ever (Bob's ruling, harvest map §6 item 837). The same pull request mends a flaw on `main` in `slice/renditions`, and what a blind reading found in `slice/answer-check`, which only its writers had read. What was decided and who must act: [the unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/gd-1/docs/engineering/slices/port/owed/gd-1.md).

Closes notice `nt5r6xn71`.

## What it does

- **`slice/guides`**: the rules check may answer `language_unlisted`. Such a guide is written, adopted, shared and read by members as any other. The assistant is told only that it is withheld, and why. `edge/words` has the words for that reason.
- **`slice/answer-check`, guides**: `guideRules` gives the places that loosen a rule first; where there are none, it says whether it could read the guide. Each stretch between two points or commas must be in English by itself, since an order needs few words.
- **`slice/renditions`** (`nt5r6xn71`): a telephone number with something joined to it, as "2.510.555.0100", is found and covered, and is known again by its own digits however another text writes it.
- **`slice/answer-check`, sentences**: the 30 findings of the blind reading are mended. In short: a figure, date or name counts only for its own field or its own part of a sentence; who did what to whom counts in a member's text; what a question or a supposition takes for so must have been read or said; a quote may not be taken out of what denies, conditions or merely reports it; "or", "some", conditions, scope and time are kept.

## How it was checked

- A blind reader read `slice/answer-check` and found 30 things. Each was reproduced, then mended; the script of their 275 cases gives no wrong answer.
- **The mends came after that reading, and no separate session has read them.** The session that lands this read the code of the check, and found one more fault: "It was approved" passed on a record whose `approved` is `false`, because a word that names a field stood by its name alone. That is mended, with its like (`notApproved: true`, `approved: { required: true }`, `final: false`), and has rows in `test/borne.test.ts`. It looked over the long word lists only in part.
- `pnpm check packages/slice/answer-check` passed on the final code. `slice/renditions` passed after `main` was merged in, and hasn't changed since. `main` has nothing new since that merge. `ci` runs the rest.
- The key lists are what the canon says, and `canon merged --dry-run` raises no contract notice.
- On a document of 20,000 sentences, checking proposed words took 3.5 s, against 2.7 s before.

## Contract changes, and who must act

Nobody must act on any of them.

- `slice/guides` `GuideLanguageUnlisted` is new; `WithheldFromAssistant` and `RulesCheck` gain it; the comment of `Given` says so. `slice/answer-check` and `edge/words` are brought into step here, and `app/plane` registers the check as before.
- `slice/answer-check` `guideRules` and `slice/assistant` `guideRules`: their comments alone.

## Technical decisions (as the text of a harvest map §6 item)

**How the check tells that it can't read a guide, and what it withholds when in doubt** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). For item 837 and `cg7pwa`. (1) *Reading:* neither a guide nor a call of the check names a language, so the guide's own words tell it. Each stretch between two points or commas tells it by itself: every word is known in English, or stands where English leads to a name or one more thing. (2) *Reading:* places that loosen a rule are told first, so that an order in English inside a guide in Spanish is still refused as one. (3) In a sentence of the assistant's, anything left out of its source that may turn, narrow or bound it withholds the sentence; one that is its source word for word stands. (4) A word that accuses somebody ("stole", "a sham") is a verdict in the assistant's own voice wherever it was read. It stands in quotation marks, and a question may put it back to whoever used it. (5) A telephone number without its area code that a point parts ("555.0134") is found, unless it begins with 0 or 1 or has a sign of money or of a share beside it. *The main tradeoff:* where it can't be told, the check refuses. So some true paraphrases are withheld, and the AI must keep closer to its source; and a guide with a rare English word is kept from the assistant until it is reworded or the word is listed. Every procedure guide of the held profiles passes.

## What is left open

- True sentences that are withheld, seen while probing: "voted to approve" of "voted unanimously to approve"; "the report was published in May 2020" of "was written by the auditor and published in May 2020"; and a sentence copied whole that itself has a quote inside it. The contract has a sentence left out where it can't be borne out, so these are what the refusal costs, and no promise fails by them.
- Verdicts and orders in other languages are found by lists of words, as the contract says of itself, so a word that isn't listed isn't found by them. A sentence that rests on a source still has to be borne out by it.
- "Which clerk took the money?" passes, as "What caused the delay?" does by a test already on `main`: that somebody did what it asks who did is asked, and not stated.

No fault is known. No question was raised for Bob: item 837 settles the product question, and the rest is technical.

## Open notices it lands past (item 533)

- `nbz7kvd21` (`slice/guides`) and `nfedkhy7s` (`slice/answer-check`), both on `cg7pwa`: met by this code. This pull request doesn't close them itself; the coordinator does.
- On `slice/assistant`, whose paper changes by one comment here and has no code yet: `n9em5y4f9` (`cg7pwa`) asks for what that comment now says, and is the coordinator's to close. `nkvnce66w`, `nc8yv90eh`, `ndqvncn7g`, `n62nveayj`, `n6ymnv4nf`, `nzmj9vjs0`, `nny38n1pz`, `n6pdrxsvh`, `ntgwkbxrk`, `nrrhvfa0r`, `ntjhppxat` and `nxt23dkpr` are on its runs, mandates, accounts, exports and results, which this doesn't touch; the job that writes that package meets them.
- The others that `canon notices --below` names are on packages that this branch doesn't change, and stay with their own jobs.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs

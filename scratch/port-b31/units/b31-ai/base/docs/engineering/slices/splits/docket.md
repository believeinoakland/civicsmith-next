# `slice/docket`, `slice/docket-inbox` and `slice/docket-signing`

> The contracts are the packages' own, and hold where this drawing says otherwise: `docket` 86 KB, `docket-inbox` 40, `docket-signing` 79. `fileFor` takes what was foreseen; who has standing is `docket-inbox`'s; `FilingRests`, `grantEnded` and the signing's `DeletionGround` are gone: see [`w10-docket-family.md`](../port/owed/w10-docket-family.md).

> **Split once more, 31 December 2026** (items 528 and 1300). `slice/docket`'s contract had grown to 99 KB. Everything judged of a *document* that is to go on a docket went out, beneath it, into **`slice/docket-documents`** (27 KB); what turns on a *filing* stayed (85 KB). Asked of a document, as what it goes, on which case's docket and from whom, the new package answers what keeps it back, in which copy it goes, and what the entry states of it, and it knows of no filing. It stands beneath and not above, since the docket's own reads tell what keeps a filing back. No fact is worked out on both sides: what a response or a statement tells of anyone's home the filing says (`HomeDetails`), and what a document of the team's own prints of it is judged beneath (`HomeDetailsPrinted`). `slice/docket-signing` still asks one judge, `mayPublish`, which asks `mayGo`.

> **Written anew, not moved** (item 530, 24 December 2026). All three packages are written from the contracts, which stand on the two branches, and nobody who writes them opens the branches' code or `main`'s. The line between them stands. **`slice/docket-inbox` is taken out before the docket is written** (decided by the session, the same day): the main reason against it, that it would open again 210 KB of source written and read already, no longer holds.

> **Mended on reading all the drawings together, 24 December 2026.** Fact 2 moves in this round: which entry ended a grant goes to `slice/public-docket`, and `grantEnded` goes. The docket names four more packages in its imports (217 bytes).

Read from `claude/p11-docket` (b7a0c4d6) and `claude/p11-docket-signing` (6dda7509), 24 December 2026.

**In short.** The line between the docket and its signing is right and stays. The docket, at 95.4 KB and growing about 1 KB with each mend, gives up what waits before a filing exists: `slice/docket-inbox`, about 26 KB. That leaves it about 82, still two checkers, with room to grow.

## Is the line by who holds each fact?

| | Contract, KB | Holds |
|---|---|---|
| `slice/docket` | 95.4 | filings, the acts on them, the arrival each came by, claims set aside, suggestions |
| `slice/docket-signing` | 75.3 | placings, who signed, what each entry answered, what a deletion takes, what owners were told |

- **One judge of "may this go out":** `mayPublish`, in the docket, for filings and for an owner's own documents alike. Signing passes the answer on. Orders are `slice/publication`'s, withdrawals `intake/sources`'.
- **One way.** Signing takes 16 types and seven functions of the docket. The docket names nothing of signing but the form of a placing's id, and asks upward by one slot (`registerPlacings`).
- **One act stays one.** Both live in the meaning scope; `entryMoved` and `grantEnded` write in signing's own transaction, and an expunging calls the slot in the docket's.

**Two facts stand on both sides, both kept in step by one commit:**
1. That an entry is being placed: a row in signing, and a mark in the docket, so that nobody restates the filing meanwhile. It is needed, and only `entryMoved` writes the mark.
2. Which entry ended a grant of standing: the docket keeps it, though it is a fact about the public docket, because an order may withhold that entry. Its better home is `slice/publication`, which has the entry. Not worth a change now; do it when publication is next divided, and `grantEnded` goes.

## What the docket gives up

What could leave is what waits *before* a filing exists: what a stranger sends, and what the assistant suggests. The rest can't: how a filing stands, by which arrival it came and whether it may go out are asked of each other in nearly every act. Who has standing (2.1 KB) is asked by filing itself.

**`slice/docket-inbox`** stands above the docket and beneath `slice/docket-signing`, whose tests alone use it:

| | KB |
|---|---|
| Takes "what somebody outside sends" (7.5), "what the assistant may suggest" (4.9), "what members are told" (1.2) | 13.6 |
| Its own head, binding, and expunging of a claim or a suggestion (estimate) | 12 |
| **`slice/docket-inbox`** | **about 26** |
| **`slice/docket` after,** with its shorter head and two new promises | **about 82** |

- **Holds:** claims set aside, suggestions. The docket keeps every filing.
- **Acts across the line:** filing what was sent, and taking up a suggestion, each file through the docket in one transaction, as `fileFor` does already.
- **Two new promises of the docket:**
  1. *What a filing would be, judged before it is filed.* It waits for what was taken out of a redacted copy, which can't be waited for in a transaction, takes how the filing was found and by which arrival it came, and is then filed in the caller's transaction. A suggestion is judged by it too (`NotNamedInCase`, `NoStanding`, `FiledAlready`).
  2. *A slot called as a filing is expunged,* by which the inbox takes the suggestion it came from in the same commit. The docket names nothing of the inbox.
- **`fileToDocket` loses its arm for an item,** which becomes the inbox's own act, `fileSubmission`, with the refusals `SubmissionUnknown`, `SubmissionStanding` and `SubmissionOther`. The docket keeps `SubmissionOther` as well: `restateFiling` refuses with it.
- **What is held of a claim or a suggestion is expunged by the inbox:** `ExpungedPlace` loses those two places, and `docketExpungedUnderHold` those two kinds. So the root gives `slice/litigation-holds` one feed more.
- **Cost:** one more package to start, word and check, and two promises. **Gain:** about 13 KB of room in the docket.

### What moves, by script from the contract on the branch

22 of its 111 items, 13.4 KB with their comments:

- **what somebody outside sends:** `SenderClaims`, `SUBMISSION_BOUNDS`, `SUBMISSION_BYTES_MAX`, `SenderTold`, `docketDoor`, `sendToDocket`, `SubmissionUnknown`, `SubmissionStanding`, `NoClaimMade`, `ClaimSetAsideFor`, `setClaimAside`
- **what the assistant may suggest:** `ResponseSuggestion`, `RESPONSE_WORK`, `askForResponses`, `suggestResponse`, `openSuggestedResponses`, `SuggestionUnknown`, `SuggestionOther`, `takeUpResponse`, `setResponseAside`
- **what members are told:** `SubmissionWaitsCode`, `DOCKET_ITEMS`

The other 89 stay. By type the moved ones name eleven of the docket's: `ArrivalUnclear`, `CameNamed`, `DocumentUnknown`, `Filed`, `FiledAlready`, `FilingStated`, `NoStanding`, `NotNamedInCase`, `StatedRefused`, `SubmissionOther`, `TextMalformed`. Its own new names: `DOCKET_INBOX_PACKAGE`, `DOCKET_INBOX_READINGS`, `DocketInbox`, `startDocketInbox`, `fileSubmission`, `expungeFromDocketInbox`, `docketInboxExpungedUnderHold`. None is used elsewhere. `docketDoor` asks the docket for `subjectsOf`.

`slice/docket-signing` is just over 75 KB. If it grows, "deleting for cause" is what looks separate, but the division's design turned that down for good reason: a deletion is prepared, signed and placed as every entry is. It has 25 KB of room.

## A withdrawn response: what the contract job takes in (item 546)

The contracts on the branches follow an earlier answer: the owner closes the response as withdrawn, and "the public docket says nothing of it". Bob decided otherwise (`39yen6`, `qvby4n`). To change:

- **`slice/docket`:** a response whose sender withdrew it before it was listed no longer ends as declined for `withdrawn`. It stays owed, and what is owed is an entry saying that a response came and was withdrawn, with the day it was withdrawn. The head's rule on how a response came, `PlacingBar`, `DeclinedFor`, `filingsOwed` and the act of declining all say the old rule. What the same person sends again is owed as its own, as before.
- **`mayPublish`** gets a third way to go out beside `whole` and `receipt`: this entry. `sender_withdrew` doesn't bar it, nor does the end of the document, since it brings none. While a withdrawal only waits in the inbox, the response is held as before (`jp8djv`).
- **`slice/docket-signing`,** and the form of an entry in the published record (`slice/public-docket` after its split): an entry with no name, no text, no copy and no fingerprint, by which the sender or the text could be known, and fixed words that draw no conclusion.
- **`slice/docket-inbox`:** `SenderTold` gets one more value: if you take your response back before it is listed, the docket still says that a response was withdrawn, and when. That a response is listed it says already (`listed_whole`, `subject_is_listed`). A member who files a response for somebody is told the same, so as to tell them.
- **Not changed:** a response already listed when its sender withdraws stays (`f5684r`), and an entry is taken back only by a later one (`5zc3q9`).

**Not known:** whether either has mends still open; I read contracts and package notes, not the checkers' reports. **For Bob:** nothing.

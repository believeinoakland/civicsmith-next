`cutReceiptAddress` of `kernel/provenance` cuts a paid result's address back in receipts. A removal's reason that was that address and nothing more stayed whole in the receipt of a redacted copy (notice `nem7tjwxb`). Now:

- **Reasons.** A redacted copy given in `arrivals`, beside the arrivals cut, gets the shorter address in place of each reason that is the longer one and nothing more. So does each file cut from that copy. The longer addresses are those that the arrivals of the same call came at and were fetched from; the order in `arrivals` doesn't matter.
- **Its like in the package.** A giver stated as that address and nothing more is cut with it, and so are the issuer and the other origins of a member's determination of a document and capture the call reaches, whichever member made it.
- **What counts as the address and nothing more** is now listed in the contract: spaces around it, `http`, `https` or no scheme, the letter case of the host, percent-encoding, the order and empty parts of the query, a closing slash. A text with a login of its own, or a `#` part that holds a space, holds more words and stays.

## How it was checked

- `pnpm check packages/kernel/provenance` passed (9 tasks). After it only the line breaks of two comments changed. The tests have the unit's own case, with the spellings and the texts that stay, and a new one for determinations.
- An independent check found three faults in the first version, all mended here: words after a `#` or before an `@` were destroyed as part of the address; other encodings of the same address were missed; determinations weren't reached.
- That a reason was left before this change was seen in the code; the old code wasn't run.
- Main merged in without a conflict, and changes nothing in the package, so nothing was run again. `ci` runs the rest. The key lists are current.

## Contract changes, and who must act

Comments only, no signature: `cutReceiptAddress` and `ReceiptCut`. The merge raises one contract notice, on `intake/capture`, as "Must act" in `docs/engineering/slices/port/owed/p16-reason-cut.md`:

- `intake/capture` gives, in the same call as the arrivals cut, the arrival of each redacted copy whose reasons may be the longer address.
- It tells each document so reached in `factsChanged`, so that an index of authorities reads it anew, since a determination cut keeps its number and `authoritiesDetermined` doesn't tell it again.
- `edge/words`, `ui/document`, `intake/attestations`: nothing.

## Technical decisions, for harvest map §6

**The caller of an address's cut names the redacted copies it reaches** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) `cutReceiptAddress` cuts reasons in the copies it is given and finds none itself: a copy's receipt names its original by the bytes alone, and those may have another home, such as another member's public capture. It needs no table and no migration. *Tradeoff:* a copy the caller leaves out keeps its reasons, so the contract charges the caller with giving each. Not taken: cutting every copy of the same bytes, which would cut another home's. (2) Two spellings are one address more widely than in `normalizeAddress` of `found/html-capture`, which tells `http`, `https` and no scheme apart. *Tradeoff:* a `#` part of the text's own without a space (`#top`) goes with the address, as part of it as written. (3) The address an arrival was fetched from counts as a longer one too, since the receipt's own is cut for the same reason. (4) *Reading of pv4be6:* a determination is of a document's bytes and not of one arrival, so it is cut even where another arrival of the same document keeps the address in its own receipt.

## Left open

`intake/capture` doesn't give the copies yet. Until it does, a reason stays in the receipt on `main` as it does today. That half belongs to `intake/capture`, stands there as the open notice `n8psfhbz8`, which this doesn't close, and goes in with `claude/w4-capture-family`, which holds that package.

No fault is known in what this changes. No question for Bob.

## Notices

- **To be closed with this pull request:** `nem7tjwxb`.
- **Lands past**, none bearing on the cut:
  - `kernel/provenance`: `n317q9hgw` `nc81j0dzq` `nzc2vycb5`, on the two kinds of a team's copy (item 556), which ask for export classes; `n64q7711z`, on when an archive took a page's part, which changes the type `ServedWithPage`, the chain and what a receipt is refused for, none of which this opens.
  - `kernel/store`: `n1stn6078`, on closing a restoration in several calls, which the unit `fb-closing` has.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn

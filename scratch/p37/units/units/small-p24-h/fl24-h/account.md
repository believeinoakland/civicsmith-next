# fl24-h: claude/six-filings at d0d07a606, pushed, no pull request yet (it lands after 935)
New since the blind check: one commit, d0d07a606. Nobody but its writer has read it. src/cutting.ts and most of src/as-sent.ts are new, so read those before the merge.
Page, brought up to date: /home/user/six-filings/docs/engineering/slices/port/owed/fl24-h.md. Older commits, as before: dea3ee3cb, 149e35b3f, eb07cfa23, f86a96b2e, 317844482.

**Findings: all ten real. Nine are fixed whole; A1 is fixed on this side, and the rest is a notice to intake/withholding**
- V1 fixed. A passage is found by keyed digests of its 32-character stretches, wherever it stands, even with a page's head or number inside it. All else that was read of the document stays. Machine-read words stay between brackets that say so. The text is waited for a week at most (it was a day, once).
  - The letter's own words replace the document only where it can't be read, is too long to look through (a thousand pages or so), or only a machine read the letter and the passage isn't found as it was. The contract now says so.
- V2 fixed. Where it can't be told whose the words are, the passage goes with whichever of those documents is expunged first.
- V3 fixed. Every place of the passage is cut, a second copy of the letter included. Words that the letter says itself stay.
- V4 fixed. Whatever is known to be of the expunged document in any text goes at once. One rare remainder needs intake/withholding and is in the notice: asked again for the same document, `removePassage` answers `before` and changes nothing (I tried it).
- V5 fixed. `leaving.asked` is written before the act, and what a run was stopped with is asked for again first, by itself.
- V6 fixed (`venueSeen`). Where an action the call can't see tells the venue, the text reads `filing` with something withheld, whatever the hidden request is.
- V7 fixed (`standardOf`). The standard, `atVenue` and `contestable` show only where the letter goes to the venue whose standard is stated.
- V8 fixed. The loop is gone; only what is still to go in a copy put back is worked out.
- A1 fixed here: an entry taken back tells no digest (`EntryShown.passageRemoved.came` is `null`). intake/withholding still keeps the plain digest; notice raised.
- A2 fixed. The fingerprints of approvals and signatures are kept under the team's secret. Once the sending is recorded, a partner's true signature is taken and the fingerprint is told again.

**Contract changes of this round, and who must act**
- `slice/filings` `exhibitsFor` takes an action (or `null`) in place of a kind. Its only user is claude/six-counsel-packets: `src/show.ts` line 137 must give `action?.action ?? null`.
- `slice/action-keeping` `EntryShown.passageRemoved.came` may be `null`. No package on main reads it.
- Comments only: the rules "a document's passage in a text" and "whose words", `VenueStandard`, `Exhibit`, `TextListed`, `FingerprintDiffers`.
- From before, unchanged: `FilingsStart.withholding`, `sentLetters`, `OutgoingShown.passageElsewhere`. The worlds of claude/six-counsel-packets and claude/six-plans must give `withholding` and register `sentLetters`.
- The filings contract has 96,867 bytes (under 99,000).

**Tests**
- New cases in expunging.cases.ts: a broken and doubled letter, with a second text recorded later; and words out of a letter recorded as sent only later.
- New case in given.cases.ts: the standard by office, and the hidden request.
- Existing cases widened: the stopped run, the partner's signature, the entry taken back. The exhibits case now asks by action.
- Tried once by scratch cases, not kept: machine-read parts labeled; a poor scan giving way to the letter's own words; a text of some 950,000 characters.
- NOT tried: reading a PDF page by page where one answer can't carry it; the retry on `over_limit_*`; the week's waiting; a machine's reading of a real scan (I marked paragraphs as machine-read instead).

**Checks, all passed**
- `pnpm check` of slice/filings and slice/action-keeping. After it only the CLAUDE.md of slice/filings changed, by blank lines.
- Type checks of app/plane, slice/action, slice/action-dates, slice/litigation-holds and edge/words; their tests were not run again, since only a type and comments changed for them.
- Biome on both changed packages; package-keys.

**Notices**
- Raised now on intake/withholding: n5tc2hjyh (`removePassage`: the digest kept after a taking back, and a further passage of a document that went before); nast1mwzd (`PassageGoing` can't say which words a machine read, so once the copy is read again those words count as the document's own; the brackets are the stopgap).
- These two are open on an item this unit uses. Item 440 lets no code merge over such a notice, so the coordinator must see to them before auto-merge (`canon notices --below`).
- To close at landing: n4fh9ga3g, nvq71ak2d, ncg7qyzzt, naxjzfdbt, n3tfw8vcm, ntgfk1rjj. nesz30c95 (`giveWayToCopy`) looks met by `removePassage`; whoever lands should check it.

**Decided, on the page (the whole list is there)**
- A passage nothing is found of, in a text that was read, leaves the document whole, with the note at its end.
- A passage of fewer than 16 letters is cut without the letter's words beside it only where it is found nowhere in its place.
- *Tradeoff:* while a letter's text is still unread, the passage stays there up to a week.

**If 935 changes:** the names and answers of `removePassage`, `asItCame` and `registerSentLetters` are used in src/as-sent.ts, app/plane src/filings.ts and the tests' family.ts and world.ts. A copy is still told by two things in its text: the digest that ends its head, and a bracket holding its day.

**Possible question for Bob (built by the recommendation, not raised)**
A letter was sent as a scan, and the machine's reading is too poor to show whether the removed passage still stands there. Option 1, recommended and built: our copy becomes the letter's approved words without the passage; the scan, with its letterhead and signature, is lost, and the fingerprint of the original stays. Option 2: the scan stays whole, passage included, until a member removes it.

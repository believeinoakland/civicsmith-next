# What packages above waited for, below: report

23 December 2026, branch `claude/s-below9`. Six pieces, each contract first and added to. How each package is built is in its `CLAUDE.md`; what is still owed is in `OWED.md`, from which eleven rows went.

**Done**

1. *For `slice/import`:* a fetch may be directed by an import, never signed in, and a case given as files needs none; `admitImported` runs in the scheduler's call too, naming its member; `readPulledPage` takes a case's page, held to the edition asked for.
2. *Limiting a document afterward:* readers in time, money, organisations, norms, obligations and publication, over one rule in `kernel/record`. What limiting still waits for is under "Landing".
3. *Expunging a member's words:* `expungeStandingWords` (watches, requests, sweeps, pauses, proposals, declined watches) and `expungeFollowWords` (follows, notes on a second look, proposals), on the four grounds and under a hold.
4. The two accepting ops of money and organisations list `phone_in_text` and `street_address_in_text`.
5. *Text for find:* `biasSetText`, `FOLLOW_TEAM_TEXT`, and a watch's type in `OPERATIONS_TEAM_TEXTS`. Guides and publication hold rows and no bundle, so `checkIndex` never names them and `registerTeamText` can't take them.
6. *A copy from a member's browser* states its kind, the device's time and what was left out, and whether its address was `http`; `judgeOwnBrowserAddress` answers whether an address would be taken, without beginning.

## Contract changes

| Package | Change | Users |
|---|---|---|
| `kernel/provenance` | `DirectedByImport`, `CopyStated` with its parts, `isCopyStated`; `OwnBrowser.unprotected`, `.copy`; `ImportedEdition.fetch` may be `null`, `.publisherShown` | fetch, capture, import |
| `kernel/record` | `RestingReader`, `LimitAsked`, `StandsOutside`, `documentOutside`, `outsideTogether`, `restingOutside`, `KeptOnDocuments` | capture and every reader |
| `intake/fetch` | `judgeOwnBrowserAddress`, `OwnBrowserAddress`; `HandOver.unprotected`, `.copy`; `takeHandOver` takes `copy` | capture, browser-capture |
| `intake/capture` | `Arrival`'s `copy`, optional; `GradeNote.unprotected`; `admitImported`'s `member`; a resting reader is given every project | import, content, inquiry, operations, following |
| `slice/public-read` | `PulledPage` has `CasePage`; `PUBLIC_CASE_LIMITS` | import |
| time, money, organisations, norms, obligations, publication | `eventsResting`, `eventsOutside`; `factsResting`, `factsOutside`, `factsConcerning`; `linesResting`; `normsResting`; `dutiesResting`; `casesResting`, `CaptureReader` | the composition root, and each other |
| money, organisations | the two codes; `releaseNorm` in norms no longer says "never undone" | callers of the accepting ops |
| operations, following | the two expunging ops, a feed each of those done under a hold; `words_expunged` in both histories; `demandKnown` in both starts | `slice/action`, the composition root |
| bias, following, operations | the texts for find | find, by the composition root |

## Tests

47 cases added, none dropped, none weakened. A fetch case now also refuses an import signed in; `under_hold` joined two lists of tables that never leave; six call sites of resting readers give the new argument. Not tested: money's two new codes, which no proposal can meet today, since a proposed fact names no party; and the seams joined, which waits for the composition root.

The fifteen packages touched (the fourteen above and inquiry, whose test call sites changed) ran once: 2,207 pass, none fail. Every package that uses them type-checks, `biome check` is clean, and no citation is stale.

## Notices taken

Read, and the code or comments brought to them where they asked: provenance `nqms2stan`; record `nhz2xt563 njm3w2d5h`; fetch `na8m6anrh nyaf43ty7`; capture `n08773h5m n1zc01tzq ne93f5h65 nkgkfjvmk nnpz1fj7t nc23fad1z`; public-read `n4v2wb8fp n79g680j8 n96yxy0jy napdk4jjm nepx0t0we nvck6hack nwr3pwwpd nxpddrt41 n52a2a2ek n6m3f88td nf1zy28k9 nav1f30b1 nawa22km4 ne2zg27m2`; publication `n1rfxgmwn n3vmrdgks n7expbqqz nez0ygaz0 njc2a021h nkce4wttk nm8mnzhrv nmxngs23g nn8mqsj4h nqjg1my6v na0j6v9wb n76etnf6h na54jqjm7 nabf92s9p nay3zzev6 nfr1j408y`; norms `ne828gx03 nfge4zpgy nkgkdf12c nynvqt1jw n5rqz3kk5 nc3rad8eh nfb84tr9g nmcwmpy01`; time `nngnz6y5s nmvtmykry n4g20a9b8 nj8xxwtrr n1tp0gw9r n3n4d5dan nz3bsbkb3`; money `n7k197v70 negkksrgg n216vpdt2 n79dkxfe5 narctz6ph n6r5he1wh n823gh0vm n8j4r7brm njb6z0etr nz4qhpv0a`; obligations `n60mh3xbn nm6kap31v n6bg8qh7y nvcsxjk9e nzyyrgf92 n339j14ep nk79ewdhq nncfkgy33 nafvnqfcf`; organisations `ngbk42d8z n3angg4af nck0tmjhj n8bxmfebq nrfcvrztp nmkhs9sf0 ntdf84gac nc8xvpeta n6jbtv3se nkhb44jd2`; operations `neb8ae1am nxhzdpxh0`; bias `ne2w4vmnq n6nxd4wmp n5tzy3sg4 nbnykrt39 ntjq5rgje ncz3f2xvx naw6qt307 nf8wnfmxh nxg4x1y0x nnv3zdh5e`. Left open, their packages unchanged here: browser-capture's two and guides' five.

## Decisions, with what each costs

- **What holds a limiting back.** A fact only the document shows goes with it; what counts is what would be left without footing, or what outsiders would still see citing it. More is refused than need be, and nothing is lost silently. A norm always counts. Where a table's binding names no document, the reader says it can't tell.
- **An act's words go as every earlier version, whole,** since the record can't tell which version said them: a member loses the history of its terms too. What it says now of terms and addresses is first changed by its own act, so a frequent mistake takes two steps.
- **An expunged proposal goes whole**, not its reason alone; the act it became is named and expunged by its own call.
- **A place in a history** is refused only where it named the entry whose reason went.
- **A search finds** a bias set's standing words and a register query's identifier; no address, no reason and no adoption. A text that began as a machine's draft is marked so though edited since.
- **A copy over `http`** is a C at most. The device's clock is kept as stated, even ahead of ours.
- **An edition not shown to be its publisher's** is kept as `edition_claimed`, a weaker word than a published edition.
- **`admitImported`** checks that the member is active; whether they may still contribute is the caller's to ask.
- **A case's page is read up to 32 MiB and 36 levels.** A larger case is brought as files.

## Questions

None for Bob.

## Fixes

What the blind verifier found in `kernel/provenance` (`s-below9-verify.md`): five fixed, none rejected. One case added, two widened.

- **V1, fixed.** Cutting an address back now writes `unprotected`, read from the longer address, into a browser's receipt recorded before it was asked. A new case cuts such receipts over another scheme, over none, and twice, and takes a file from them afterwards; it fails without the fix.
- **V2, fixed in the contract's words.** `ImportedEdition` says that a receipt recorded by the scheduler for a case given as files names no member, and that the capturing component keeps who brought it in. `intake/capture` does, in the document's arrivals, and tests it. `pspvfz` asks for the class of actor, which the receipt has; `dn5xhj` is of fetches, and here nothing was fetched.
- **V3, fixed in the contract's words.** `isCopyStated` judges what the facts say; that each is there and of its kind is checked where the statement enters, against the op's declaration (`z4kz1j`), as `intake/capture`'s ops do. A missing one is a defect in the caller and throws.
- **V4, fixed.** `isCopyStated` is asked directly of every true and untrue copy that `recordReceipt` is given; V1's case shows that `unprotected` stays said; an imported file with no fetch is cut back with the other routes.
- **V5, fixed.** `CopyLeftOut`, `isCopyStated` and `LEFT_OUT` cite `r3y9ev`.

Contract changes, in doc comments and citations alone, no type or behaviour: `CopyLeftOut` and `isCopyStated` (used through `CopyStated` by `intake/fetch` and `intake/capture`), and `ImportedEdition` (used by `intake/capture`).

What V1's fix cannot reach: a browser's receipt whose address was cut back to another scheme by an earlier release. The longer address is gone from it, so it is read by the shorter one.

Questions for Bob: none.

## Landing

Merged with `main` at pull requests 299, 301, 302 and 304, 23 December 2026. The conflicts were in `OWED.md` and `slice/publication`'s `CLAUDE.md`, and both keep what each side said. `slice/case-drafts` and `slice/steps` landed meanwhile, each with a resting reader: their cases now give the third argument, every project, and assert what they did.

The whole tree type-checks. After the first merge two packages were run: `slice/publication`, 90 pass, and `slice/case-drafts`, 75 pass. After the second, `slice/steps` and `slice/inquiry` were started here and stopped at a time limit with no result, so `ci` alone shows theirs, as it does the rest. After the third no code of this unit changed.

**`slice/import`'s code can start.** Every change its contract's report asks for first is in `main` with this: in `kernel/store`, `kernel/provenance`, `slice/case-document`, `intake/fetch`, `intake/capture` and `slice/public-read`; and the code of `intake/file-safety`, `slice/operations` and `slice/inquiry` is there.

**Material can't be limited afterward yet.** Three things are missing: the code of `slice/projects`, with the reader its contract promises; a composition root to register the readers; and readers in `substrate/entities`, `analysis`, `ties` and `contracts`. This unit named those four only as places to look. Their tables do name documents by no edge, so limiting before they answer would leave what rests there unsaid. Four readers are a unit of their own, so they stay listed, with `judgments` to be looked at.

`tool/browser-capture` is a contract alone, so joining it to `CopyStated` and `judgeOwnBrowserAddress` comes with its code.

One notice came after "Notices taken" was written: time's `nbnpfpacn`, a time rule whose law's text changes on a known day. `substrate/time` reads no field of a rule itself, and `found/civil-time` counts it, so nothing changes there.

**Questions for Bob:** none was raised. Nothing here changes what he ruled: a copy over `http`, an edition not shown to be its publisher's, and what holds a limiting back each follow entries of the canon.

## Text for harvest map §6

Recorded as item 410.

> **What import, limiting and expunging need below them, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-below9-port.md`, which holds every other point with its tradeoff). (a) *Read by the session, from `72kdx3`:* a limiting is held back by what would be left without footing, or what outsiders would still see citing it; a fact only the document shows goes with it. *Tradeoff:* more is refused than need be, and nothing is lost silently. No material can be limited afterward yet: some readers and `slice/projects`' code are missing. (b) *Expunging words of a watch, a follow or the like takes every earlier version of that act, whole,* since the record can't tell which version said them; `9vk4q9` gives the grounds, not this. *Tradeoff:* the history of its terms goes too, and what it says now is changed first, so a frequent mistake takes two steps. (c) *An expunged proposal goes whole;* the act it became is expunged by its own call. (d) *A copy a member's browser took over `http` is a C at most* (`f79d4s`), *and stays marked so when its address is cut back.* The device's clock is kept as stated. (e) *A document of a case not shown to be its publisher's is kept as claimed,* a weaker word than published. (f) *A case given as files needs no fetch; one filed by the scheduler keeps its member in the document's arrivals,* not in the receipt. (g) *A case's page is read up to 32 MiB and 36 levels.* *Tradeoff:* a larger case is brought as files. (h) *A search may find a bias set's standing words and a register query's identifier,* but no address, reason or adoption.

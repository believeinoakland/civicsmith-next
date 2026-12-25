# Small fixes: `http` however typed, both sign-ins forgotten, nine fleet members

22 December 2026, branch `claude/s-small-fixes`, from `main` at pull request 254.

## Done
1. **`intake/fetch`: an address is asked over `https` first and over `http` only where its site offers no `https`, in whichever scheme it was given** (`f79d4s`, item 348 (b)). One rule for what a member types, what a redirect leads to, and the parts of a page that came over `http`. The copy says that it was unprotected, and capture holds it at C as any other. It supersedes decision (a) of `fetch-browser-port.md` ("An address given as `https` is never asked over `http`").
2. **`intake/capture`: removing a document forgets every place it came signed in through** (`etn4a5`). A request keeps each sign-in its source was asked through; the document, and what is cut from it or served with it, carries them all. The verify report's case (parts finished through a second sign-in) is fixed, and two beside it:
   - a page fetched at one place, left waiting to be rendered, and fetched anew at another;
   - a page removed while its first part comes through the second sign-in.
3. **Nine fleet members:** the title of `sppjdb` in six citations of `fleet/archive-worker` and `fleet/file-scanner`. Nothing else in either counts the fleet or names the program host as a member.

## Tests
- **Kept:** every case but one. **Dropped:** the half of one fetch case that held an `https` address to `https`; its other half stands alone. **Old tests:** none ported, since the old code refused `http` and had no places.
- **Added, fetch 4:** `https` typed for an `http`-only site, on one admission, led to, and answered over `https` with a refusal; neither scheme reached, and `http` leading back; Drive and an archive over `https` alone; a rendering of such a page. The case on a page's parts was extended.
- **Added, capture 4:** the grade of such a copy, and the three of point 2. The first two of those three were run before the fix and failed as the finding says; the third was written after it.
- **Run once at the end:** fetch 220 and capture 192, all passing; `typecheck` of fetch and everything above it, and of the two fleet packages; Biome clean. The two fleet packages' tests were not run: only comments changed.

## Contract changes
| Item | Change | Users |
|---|---|---|
| `intake/fetch` `keepDocumentPlace`, `SignedInThrough` | new: only the package that files a document knows a further place it came through, and only fetch keeps places | `intake/capture`, changed here |
| `intake/fetch` `PublicAddress`, `fetchAddress`, `fetchPart`, `renderPage` | comments: the rule of point 1 | the functions: capture alone; the address type and its reader: capture and `slice/public-read` in their code, whose services stay `https` alone; of other contracts only `tool/browser-capture` names the reader, which did not change |
| `intake/fetch` `forgetDocument` | comment: each place, not one | capture |
| `intake/fetch` `Mandate`; `intake/capture` `requestCapture`, and what it tells a model | comments and words: an address may stand in a held document the run read that is not confidential (`rf0e22`) | whoever keeps runs: `slice/assistant` |
| `intake/capture` `expungeDocument` | comment: the places are forgotten | none by this promise |

No signature changed. `intake/capture`'s table `request` gains the column `through`, with its migration; the table is never exported.

## Notices
None is closed: that waits for the pull request's number.
- **`intake/fetch` (3):** `n1f0f7kdz` changed for (`Mandate`); `n6vp8sexj`, `nkad3d5n1` read, nothing to change (built already).
- **`intake/capture` (14):** `n3qj7mjve` changed for (`requestCapture`). Read, nothing to change: `nk460twpf`, `nb5abmewa` (its feed is `expungedUnderHold`), `n5ndkr1cg` (fetch says `address_cut`), `nbf4gs1x5` (`retire` severs the links first), `ncw04agy2`, `netf56ty0`, `n2bsyxe0g`, `n6bceydwf`, `naamt1d8e`, `nqd8e3ae0`, `nw3emg05r`, `nz804h01d`, `n9166e0p6` (`handOver` is there for either leaving).
- **`fleet/archive-worker` (3):** `nf8xeqncn` changed for; `n4w2k08f6`, `ndvqyhz3c` nothing to change.
- **`fleet/file-scanner` (3):** `njd9m8s3r` changed for; `n0a8mg0wx`, `npz8527jn` nothing to change.

## Decisions, with their tradeoffs
1. **A site that can't be connected to over `https` is asked over `http` every time.** *Tradeoff:* a site that is down gets one more request, and the member may wait twice as long; and one whose `https` alone is down for a while gives a C copy, until a later fetch over `https` raises it.
2. **`http` that leads back to an `https` that can't be reached ends as `unreachable`,** after one request over each. *Tradeoff:* none seen; else the two would lead to each other ten times.
3. **Google Drive and the web archive are asked over `https` alone,** since they are known to offer it. *Tradeoff:* while they can't be reached the fetch fails, against a copy that anyone on the way could have changed.
4. **A page that came over `https` still takes no part over `http`, and a sign-in never goes over it** (unchanged). *Tradeoff:* a missing picture; a site with only `http` can't be read signed in.
5. **In a rendering, a part named over `https` at another host is asked for as a browser asks,** with no question first. *Tradeoff:* it may fail there; it is then asked for as a part, over `http` if need be. One more request for every other host is spared.
6. **A place is forgotten once the source was asked through it, whether or not it brought the document.** *Tradeoff:* now and then a member signs in again for nothing, against a source's copy of the words left in a browser nobody can open.
7. **A part filed on its own forgets every place its page had come through,** not only its own. *Tradeoff:* the same.

## Owed by others
Nothing now. `intake/file-safety`'s citation of `sppjdb` was corrected on `main` by its own unit; `slice/assistant`'s contract (`runMandate`) already covers an address that stands in a held document that isn't confidential.

## Questions
None.

## Fixes
23 December 2026, from `s-small-fixes-verify.md`: eleven findings, all fixed, none rejected. Each new case but the test-only one of V9 was also run against the code before the fix, and failed there.

| Finding | Outcome | What was done, and why |
|---|---|---|
| V1 | fixed | The work kept for a file broken off says whether any of it came unprotected, and the document says so and is held at C. |
| V2 | fixed | A page that came over `https` has its parts asked for over it alone, whichever host led to it (`fetchPart`'s own promise). |
| V3 | fixed | A visit keeps the addresses served over `http`, and no longer their hosts. Only what is named over `http` at the same host and port goes over it at once; what is named over `https` there is asked for so first, as a part and in a rendering. |
| V4 | fixed | The place is kept with the page before the first part is asked for, once the order is found to stand; so a held host and a call that stops are both covered. |
| V5 | fixed | A sign-in is noted with the request only once its order stands, just before anything is asked through it, and is never taken off again. |
| V6 | fixed | A part of a page that came unprotected stands in for no other page's. |
| V7 | fixed | The refusal, what the member is told and the look's detail say whether it came unprotected (contract change below). The look stays `looked_absent`: a site with only `http` can say honestly that it has no such page, and the canon treats such a copy as stated and not as unknown. |
| V8 | fixed | Every host of Drive's is asked over `https` alone, by whatever route or redirect. |
| V9 | fixed | A case in fetch: a place kept twice is kept once, the places of the page a document is part of, and a site that is no host throws. |
| V10 | fixed | Read below. |
| V11 | fixed | Both cases cite what they prove (`f79d4s`, `dmsfv8`). |

**One earlier expectation changed, two cases:** a part, or a page's own move, named over `https` at the host of a page that came over `http` was expected over `http` at once; it is now expected over `https` first and then `http` (V3).

**Contract changes**

| Item | Change | Users |
|---|---|---|
| `intake/fetch` `FetchRefusal` | `source_refused` gains `unprotected` (V7) | `intake/capture`'s code; `slice/import`'s contract uses its codes alone, which did not change |
| `intake/capture` `NotCaptured`, and by it `CaptureOutcome` and `CaptureRequest.refusal` | gains `unprotected`, `null` for all but a source's refusal (V7) | no other contract or package builds or reads its fields |
| `intake/fetch` `fetchPart`, `renderPage` | comments: V3's rule | `intake/capture` |

A look's `detail` from capture gains the value `unprotected` beside `status`; `slice/looks`' type allows it. Fetch's table `visit` has `open_hosts` renamed `open_at`, with its migration; it is never exported.

**Tradeoffs**
- V3: an `http`-only page that names its own parts over `https` costs one more request for each part taken up by itself, and one in all in a rendering.
- V4, V5: where the browser alone finds that a sign-in no longer holds, its place is still forgotten when the document goes, though nothing was asked through it.
- V6: a style sheet shared by an `http`-only site's pages is asked for again for each page.

**Notices since:** `nr76d84nr` and `ns904a8sk` (`qpt20g`, the browser tool's listing in the stores) ask nothing of fetch or capture, which list no tool. `n01sw88v8`, `nphcqx9np` (fetch) and `nz2qarh4e`, `nzy3nhjjy` (capture) came with a merge that this branch doesn't hold yet: a run over the record. Nothing to change: fetch names no run's subject, and capture files such a run's request under no question and no project, as `askForRun` already does.

**Run once at the end:** fetch 224 and capture 197, all passing; `typecheck` of fetch, capture and all that depend on them; Biome clean.

## Landing
23 December 2026: `main` merged in with no conflict. It had changed neither fetch, capture nor the two fleet packages, so no test was run again here; the whole tree type-checks, and Biome is clean. Item 368's words on credit touch nothing here: neither package speaks of credit.

## Text for harvest map §6
Recorded as item 375 (5). (a) and (f) are marked there and here as readings, as the discussion session asked (`../workflows/rulings-read/ARCH7-SEARCH.md`, 6).

**Fetching over `http`, and forgetting a sign-in** (23 December 2026; decided by the session under Bob's delegation, items 208 and 243; carries out item 348 (b)):
- (a) An address is asked over `https` first, and over `http` only where its site can't be reached over `https`, however it was typed or led to; the copy says that it came unprotected and is held at C. *A session's reading of item 348 (b),* whose words are of sites that offer only `http`: one that is only down for a while counts too. *Tradeoff:* a site that is down gets one more request, and one whose `https` alone is down for a while gives a C copy until a later fetch raises it.
- (b) Google Drive and the web archive are asked over `https` alone. *Tradeoff:* while they can't be reached the fetch fails, against a copy that anyone on the way could have changed.
- (c) A page that came over `https` takes no part over `http`, and a sign-in never goes over it. *Tradeoff:* a missing picture, and a site with only `http` can't be read signed in.
- (d) On a page that came over `http`, what it names over `https` is asked for so first. *Tradeoff:* one more request for each such part.
- (e) A site's refusal that came over `http` says so, and still counts as the site's answer. *Tradeoff:* someone on the way could have forged it; whoever reads it is told that it came unprotected.
- (f) Removing a document forgets every sign-in its source was asked through, whether or not that one brought the document, and a part forgets all its page's. *A session's reading, which widens item 345 (i).* *Tradeoff:* now and then a member signs in again for nothing, against a source's copy of the words left in a browser nobody can open.

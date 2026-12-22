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
- **`intake/file-safety`** (another session's): `contract.ts` line 416 cites `sppjdb` as "The ten fleet members"; it is "The nine fleet members".
- **`slice/assistant`:** its reader of runs must cover an address that stands in a held, non-confidential document the run read (`rf0e22`); fetch and capture only ask it.

## Questions
None.

# `intake/capture` over the team's own browser: blind verification

22 December 2026, branch `claude/s-capture-browser` at `7b7522b1`: the changes pull request 242 made to `packages/intake/capture`. Judged against the canon entries they rest on, `browser.md` ("`intake/capture`: what must change with it"), and the contracts of capture, fetch and `fleet/browser`. The builder's report was not read first, and no code was changed. The package's own tests were not run. "Probed" means a case of mine, run in workerd over the package's own test support; "read" means by reading alone.

**In short.** No request was found that leaves by anything but the team's browser, and no signed-in fetch without its member's act. `http` is told and graded at C wherever it was looked for. Six defects: two where a run's request begun publicly is gone on with signed in, one page that can hold a request for ever, one false refusal of archived copies, one refusal that hides what the member needs, and one sign-in that outlives an expunging. Two small gaps.

## Defects

**C1 (high). A run's page fetched publicly, then rendered signed in, can never be filed, and is lost.** `src/asking.ts` `askForRun` and `goOnSigned`; `src/advance.ts` `rendered` and `filed` (`signedIn = made.signedInAs !== null`, `place: found.place`).
*Wrong:* `Found.made` and `Found.place` are those of the first fetch. `rendered` puts in the rendering's own `made`, and leaves both as they were. A request of a run's that waits at the rendering keeps its public `found` when the run then goes on with it signed in. The receipt says signed in and the filing says public, with no place, so `intake/fetch` throws ("a capture fetched signed in states the place it was signed in at").
*Evidence, probed:* a run asks for a page `as_seen`; the browser stops at the rendering, and the request waits; the browser returns, and the run asks again with its member's opening. The page is rendered signed in. `capture-continue` then throws at each of its runs, nothing is filed, and the request stays `waiting`. The control, signed in from the start, is captured. *Read:* the claim is taken up every 15 minutes, each throw ends that run's other work, and after a day the request reads `expired`. Waiting at the rendering is now what a browser down or full causes.
*Breaks:* `bm1s5j`, `5mwm51`. If fetch did not throw, the page would be told as public (`drdgpk`).
*Mend:* take `made` and the place from the rendering where there is one, or begin again from the fetch when a public request is gone on with signed in.

**C2 (high). A part fetched signed in is said to be public.** The same path at the parts: `src/acts.ts` `filePart`, which reads `signed_in` and the place from the page's arrival.
*Wrong:* a run's public page whose parts still wait may be gone on with signed in. Its parts are then asked for with the member's sign-in, and nothing kept beside a part (`PartServedAs`) says so.
*Evidence, probed:* the page came publicly; the browser stopped at its image; the run went on signed in, and the source served the image to the signed-in browser alone. Filed on its own, the image has `signed_in` 0, no place, and letter B, not lowered.
*Breaks:* `bm1s5j` ("marked as fetched signed in and not reproducible by the public"), `drdgpk`, and `eamk94` where the source is paid. Expunging it, or its page, leaves the sign-in (point 6 of `browser.md`). The path into the parts is older than this pull request; the wait for the browser makes it ordinary.
*Mend:* keep with each part how it was signed in; or let a public page's parts go on publicly.

**C3 (high). A page that always stops the browser holds its request for ever, and what was served is never filed.** `src/advance.ts` `refusedFetch` (`browser_down`) and `fetched` (`stopped`); `src/parts.ts` `noBrowser`; `src/state.ts` `browserAgain`.
*Wrong:* `browser-stopped` is also a container out of memory, which one page can cause every time. No try is counted, so the same page is asked again every five minutes without end. A member's request does not expire. The bytes the source served are already held, and stay unfiled; before, a page that could not be rendered was filed as served and said so. A file or a part that always stops the browser goes the same way.
*Evidence, probed:* `as_seen`, with only the rendering stopping: after three days 865 renderings, the request `waiting`, no document. Each real one would ask the source for the page and its parts again.
*Breaks:* `rfv6pz`, `v4374t` (only a shell is not captured), and the reason for pacing, `9xhdps`. `9vj5qy` still holds if a few such stops end the rendering and not the source's standing.
*Mend:* count stops while one request was at work, apart from a browser that was down before it was asked. After a few, file the page as served, or end the request with a reason of its own.

**C4 (high). An archive's copy of a page with a sign-in box is refused as "the source asks for a login".** `src/advance.ts`, `isElsewhere` as called in `fetched` and in `rendered`.
*Wrong:* three ways the copy is taken for another page than the one asked for:
- the member names an archived copy's own address: `web.archive.org/web/...` is compared with the original's address, and always differs;
- the page is rendered from an archive's copy: `servedFrom` is the archive's address, and always differs from the source's;
- the archive filed the original with its port, `http://host:80/path`, as it often does: the port is compared as part of the host.

*Evidence, probed* (for the rendering, with the stand-in browser made to say that the page has a password field): all three answer `not_captured`, `source_refused`, `login`, with `sign_in` as the first step. The same copy, as served and with the port left out, is captured.
*Breaks:* `rfv6pz`, `xvfx4f`, `sm9h8n`: the source refused nothing, and a sign-in there cannot help. The archive is the way in when the source is gone, so nothing else may be left. Many public sites show a sign-in box on every page.
*Mend:* for a copy, compare what it is a copy of with what was asked, each as an original address, with a scheme's own port left out.

**C5 (medium). A public page with a sign-in box, reached by a redirect to another path, is refused, and the member is not told where it is.** `src/advance.ts` `signInAsked`, which leaves `target` `null`.
*Wrong:* the contract accepts this refusal because "so is that page when its own address is named" captured. Nothing in the answer names that address. The member is told to sign in to a source that asked for nothing.
*Evidence, probed:* `/About` leads by 301 to `/en/about`, a public page with a box: `source_refused`, `login`, `target` `null`. *Read:* a path that differs only in capitals counts as another page too. A sweep's look records it as `source_unreachable`.
*Breaks:* `sm9h8n` (the next step that would get the document).
*Mend:* give the address it led to, and offer it as a step.

**C6 (medium). Expunging a file cut from an archive that was fetched signed in leaves the sign-in.** `src/archives.ts` `fileEntry` (`place: null`).
*Wrong:* the file is marked signed in and has no place, so `forgetDocument` finds none.
*Evidence, probed:* a zip fetched signed in; the file in it expunged alone; the member's place is still remembered.
*Breaks:* points 6 and 16 of `browser.md` ("When a document captured signed in is expunged, that member's sign-in at that site goes too"). A page's part does carry the place.
*Mend:* give the file the archive's place, as `filePart` does; or say in the contract that it goes with the archive alone.

## Gaps

**C7 (low). A captured page whose parts wait for the browser does not say so.** `src/requests.ts` `requestTold` answers `browser` and `until` only for `waiting` and `needs_login`. A test holds the code to this, and the contract does not say it: "what the team's browser said where it waits for that". The member sees parts outstanding, for an hour at a time, with no reason. *Read.*

**C8 (low). A run's request that waited out its day for the browser ends `expired` with no reason.** `endRequest` clears `browser_said`, and the refusal is `null`. The run and its member cannot tell that no source was ever asked. *Read.* Touches `9vj5qy`.

## Probed or read, and held

- **Leaving by the container.** Capture sends nothing itself: no `fetch(` in `src/`, and no network in `CaptureStart`. Every address goes through `fetchAddress`, `renderPage`, `openVisit` or `fetchPart`.
- **Signed in only by the member's act.** `captureAddress` and `retryCaptureRequest` take a secret, `requestCapture` an opening, and each parser refuses the other's form. The alarm passes no sign-in, and a request marked signed asks nothing on it. A retry must be its own member's.
- **The secret and the opening** are in no row of capture's. The place is in `arrival_place`, never exported, and goes with the document.
- **`http`.** Told and held at C for the document, a rendering with any `http` part, a part, a file cut from an archive (also once that is gone), a redacted copy, and "unchanged". An unprotected copy's validators are not used, so a better one is asked for whole. The tie between two Cs goes to the protected one.
- **Browser down, full or asleep.** No look says the source failed, and no try is spent. The alarm comes at the time told: a call that found it down was taken up in five minutes, with nothing else due (probed). A half-read file is asked for again from where it stood only under a strong tag. No document was doubled.
- **What `browser` and a wait tell.** It is a fact of the copy or of the asker, told only to those who already see the request; another member's paused request tells `null`. Nothing in it names a document or a project.
- **The member's browser.** Capture keeps `presented`, yes or no. The container takes `user-agent` and every `sec-ch-` header out of `sent`. The window, locale and time zone in a rendering are the team's browser's own.
- **Loads of a signed-in page** are matched by digest and told without their query where the page does not name them.

The probes are not in the repository; each is described above closely enough to write as a case of the package's own.

## Fixes

22 December 2026, on the same branch. All eight were found true at their source and are fixed, each with a case written for it (the cases were not run against the code before the fixes); one half of C5's mend is rejected. The cases are in `test/workers/connections.cases.ts` and `requests.cases.ts`.

- **C1, fixed.** `asking.ts` `leftFor`: a request that goes on signed in, whose document came publicly or was signed in to at another place, is asked for anew from the start. One capture is never part public and part signed in.
- **C2, fixed.** The parts of a run's page that is held publicly go on publicly, whatever sign-in the run gives (`askForRun`); one that only a login serves then reads as not held. The same fault had a second way in: a part that came with a page signed in to could stand in for a fetch of a public page's (`knownPart`). It no longer stands in for any.
- **C3, fixed.** Stops of the browser at a request's own work are counted with what is left of it: the second is waited out for an hour, and the third ends the asking. A page is then filed as served, a shell is `application_shell` for the new reason `browser_stopped`, a part is one the page lacks, and a file ends its request as `browser_stopped`, with the member's own browser as the first step. A file that got further before each stop is not given up, and a browser down for any other reason is waited for as before. *Tradeoff:* the container is the whole team's, so another's page may be what stopped it three times; the hour between makes that unlikely, and the request can be tried again.
- **C4, fixed.** `isElsewhere` reads an archive's copy as the page it is a copy of, on either side, and leaves a scheme's own port out.
- **C5, fixed in part.** `target` says where the page that asked for the password was served, and the contract says that naming it captures it. *Rejected:* a step of its own in `next`. The steps are `intake/fetch`'s, and `sm9h8n` lists them; a new one changes that entry.
- **C6, fixed.** A file cut from an archive carries the archive's place.
- **C7, fixed.** A captured page whose parts wait for the browser says so, and until when. The contract already read so. The one assertion that held the code to `null` now holds it to what is told, and to `null` once the parts are in.
- **C8, fixed.** An expired request keeps what the browser said where it was still waiting for that.

**Found on the way, and fixed.** What a member's own call had fetched and left waiting to be rendered could not be filed as served by the alarm: its receipt said that no act directed the fetch, which provenance takes only in that member's call, so `capture-continue` threw at every run. Such a fetch is now stated as directed by the member's request, which is what finished it (`filed`). C3's case covers it.

**Notices.** The twelve open on the package were read. None is about the browser or touches what changed here, so none was taken.

**Left.** A page signed in to at one place whose remaining parts its member goes on with at another place (their own login, then the team's) keeps the first place alone, so removing it leaves the second remembered.

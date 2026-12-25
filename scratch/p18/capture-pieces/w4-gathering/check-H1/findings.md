# H1: head, binding, how a capture came out, requests up to captureRequests, RequestState
(all paths under packages/intake/gathering; "probe" = check-H1/probe, run in workerd)

H1-1 defect src/asking.ts:132,139 undo() (with :285 drop). A run's request that waits with a page held to be rendered is asked for signed in; the browser says not_remembered before anything is sent; undo() writes the row back as it was, but the files drop() let go are not named again. capture-clear removes them at its next run, the request goes on naming a file not held, nameFile throws in every firing ("a consumer threw", probe S not-remembered): request is worked by cut-offs until refused/expired. Breaks requestCapture; startGathering "a file that a request still needs named as such, so that none is cleared under it".
H1-2 defect src/working.ts:turnOf (working branch) + settle/isLast. A signed-in call that goes on with a request whose document is in is cut off: request comes to `refused` (document held, refusal null) and giveUpParts settles all its parts `deferred` for good (probe P1). RequestState: refused = "It brought nothing in"; what is left waits as needs_login.
H1-3 defect src/working.ts:turnOf paused else branch. Act's request, document held, parts to come, paused; act ends -> state `refused` with a document (probe P11). bringPage gives up the parts and leaves such a one `captured`.
H1-4 defect src/attempt.ts:rendered() asksPassword test compares value.servedFrom (the archive's address) with r.address. An archive's copy of the very page asked, as_seen with a password field, is told as login refused (probe P3; as_served same address captured). NotCaptured: "An archive's copy counts as the page it is a copy of"; page at the very address asked is captured, sign-in box and all.
H1-5 defect src/asking.ts:151 outcomeOf answers capture_unfinished from captureAddress/captureUnder (probe P6). CaptureUnfinished: "no act answers it". Contract has no other answer for it: recommendation needed.
H1-6 defect src/asking.ts:57 carriesLogin false positives (probe P4) `?u=https://x.org&via=@city`, `?return=https://x.org&email=clerk@city.org` refused address_not_public.
H1-7 defect src/attempt.ts judged() isLast: failures before an answer still count (probe P9): failed, failed, then the source serves the shell and the rendering fails for the first time: refused at once. "An answer puts both back to none".
H1-8 defect src/asking.ts takeOverRun: request in `working` when member left: no noteAsked(cutOff) before lookEnded (pause/end do) -> attempt under way never in the log (probe P13: sent 1, look null).
H1-9 gap src/working.ts passing/requestRun: a run's refused request taken up signed in after its day: `expires` stands, `passing` runs first and expires it; the document its call brought whole is thrown away (probe P7).
H1-10 gap src/asking.ts:298 takesLogin: request being worked publicly by a live call: signed-in requestCapture asks nothing and answers it as it stands (probe P8). Contract excepts only a signed-in call of the run's.
H1-11 defect src/working.ts cutOff: always "perhaps" at `since`: also where the call was only keeping/filing (held ready) or rendering an archive's page; overwrites `attempted` with a later instant at which source was not asked.
H1-12 gap src/looked.ts lookEnded: refused with what an attempt found that asked source nothing (archive, private address) while an earlier may have asked: look carries later finding at the earlier attempt's instant.
H1-13 gap src/looked.ts lookFiled `at: state.instant()`: filing's instant, not the look's; page rendered or file finished a day later is logged as seen then.
H1-14 gap src/looked.ts unfinished(): an attempt that a host held back is logged governed:false, condition capture_unfinished.
H1-15 gap src/body.ts body_interrupted: source_failed with tried [] and next [] (probe P12), also over limits/stops made here.
H1-16 gap src/requests.ts come: withdrawn while waiting for the browser still tells `browser` (probe P5).
H1-17 gap src/filed.ts/bringing.ts noteBrowser: a request that meets a page already waiting for the browser tells null (probe P14).
H1-18 gap src/told.ts tell: `outstanding` told where the document is withheld from the call (document null).
H1-19 gap src/nothing.ts sign_in_asked: source_refused with unprotected null.
H1-20 gap contract/RequestState vs code: moves not in the table: paused->refused, paused->captured (pageCame), paused->working (captureUnder), waiting->captured/needs_login (taken over with document).
From the earlier findings:
H1-21 defect src/looked.ts servedBefore(state, r.address), with attempt.ts heldThere: a request whose own address is a web archive's copy: arrivals are kept under the original address, so every look reads `first`, never unchanged/changed (probe T1: captured, already_held, already_held, each `first`).
H1-22 defect src/forgetting.ts isTheirs: a request of the member's own run, or an act's, for the address cut back is passed over unless it was signed in; keeps the long address and asks the source again.
From the account:
H1-A1 gap src/attempt.ts rendered(): sign-in page that is itself a shell refused at its own address.

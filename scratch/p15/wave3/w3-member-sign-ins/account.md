# w3-member-sign-ins: account

Branch `claude/w3-member-sign-ins` (worktree /home/user/w3-member-sign-ins): committed, tree clean; not pushed and no pull request, as the task said nothing of either. origin/main is merged in (`w3-attestations`, #515, is on it).

## Done
- `intake/member-sign-ins` has its code, moved up from `intake/fetch`: `places.ts`, `sign-ins.ts`, `hand-over.ts` (git shows them as renamed), its part of the cut in `cut.ts`, its own state, seven tables, ops, start and consumer `forget-sign-ins`. `contract.ts` (27,904 bytes) is the paper word for word (compared by a script); the paper is out of the folder. That of `intake/fetch` stands.
- `intake/fetch` promises the slot `registerMemberPlaces` (`MemberPlaces`, `PlaceHeld`, `PlaceOpened`), `loginDirected`, `signInOversight`, in the paper's words (`src/signed-in.ts`). All that moved is out of it. `startFetch` has no `scheduler`; `provenance` had gone already. Its contract is 80,082 bytes. `kernel/scheduler` is a dependency of its tests alone.
- A member who left: `forgetMemberSignIns` opens its own transaction and arms the alarm; `app/plane` gives it to `registerDepartureWatcher`. `ownerOf` takes a browser drawn before `lastDeparture` as none, and every use of one goes through it: places, the slot, openings, joining, `sourceLogins`. Forgetting alone (`giveUpTeamAccount`, the consumer) reads the table itself. The consumer destroys such a browser by itself, and whoever draws another owes the first its destruction in the same commit.
- `ownBrowserName` (`own_browser_name`, authored, a member's session), with its words.
- `edge/words`: `codes/intake-member-sign-ins.ts`, wording unchanged; `fetch`'s vocabularies lead to it, since `ui/intake` and `ui/entry` ask there, so neither changes. `member_places_registered` is listed as a code of starting.
- Worlds: the `scheduler` line out of `startFetch` in 18 and in `tools/world`; the stand-in packages of the worlds of `intake/capture` and `intake/sources` name `intake/member-sign-ins` as a dependency, since the ops of a sign-in are now its; that of `intake/attestations` no longer names `intake/fetch`.

## Faults found and mended
- An address cut back was not found where it was kept inside an archive's address with its host in capitals: SQL compared case, and the rows were never read (`pv4be6`). Mended in both `cut.ts`; one case in each package holds it. In fetch the case was seen to fail without the mend.
- `withdrawSourceLogin` and `forgetSavedPassword` did not keep the member's browser where none was drawn for them, though `keepBrowser` promises it of each authored op. Mended; no test of its own.

## Tests
- Moved with what they prove. `sign-ins.cases.ts` is divided: what a signed-in fetch brings and tells is fetch's (`signed-in.cases.ts`, over a stand-in of the slot in its `support.ts`), the rest is here, over the real fetch. `cut`, `start`, `declared` divided likewise. The half of `tables.cases.ts` on an old login row went with that migration.
- New, each for a new promise: the slot unfilled, throwing or refusing; `loginDirected`; a run's and a team account's judging in fetch; a browser drawn before the latest deactivation; the alarm armed by `forgetMemberSignIns`.
- `pnpm check` of the 23 changed packages: all pass, after main was merged in too (206 tasks). `biome check` clean. `ui/entry`, `ui/intake`, `tool/browser-capture` type-check.

## Contract changes
- `intake/member-sign-ins`: as its paper. `intake/fetch`: items gone or new as above; `FetchStart`, `FETCH_PACKAGE`, `startFetch` as the paper; comments of `SignIn`, `SecretOther`, `BrowserUnread`, `NextStep` name the package that has the item now. Must act: none (`docs/engineering/slices/port/owed/w3-member-sign-ins.md`); `canon merged --dry-run` says that no notice would be raised.
- No promise of the paper proved wrong.

## Notices, to be closed with the pull request's number (`canon notices-done <ids> --by <number>`)
- `n5maxxv4s` (the flaw on `forgetMemberSignIns`): mended here. No other is open on either package.

## Technical decisions, each with its tradeoff
- A browser drawn in the very millisecond of the deactivation counts as drawn before it. Tradeoff: one drawn in that same instant after a return would be drawn again.
- `browserOwner` is synchronous by its contract, so it can't arm the alarm where it draws another in place of one left behind; `ownBrowserName` does. Nothing new is owed by it: that destruction was due since the deactivation, and is done at the consumer's next wake, as the contract says.
- `ownBrowserName` has the ground "machinery": the page asks it before an act of the member's.
- The tables begin at their final shape, one step each, as in `intake/attestations`: nothing is installed. Tradeoff: a development copy made before keeps fetch's old tables unread.
- The slot is filled last in the start, so that fetch asks nothing of a start that was refused.
- `loginDirected` refuses a call that is no active member's session as `fetch_not_callers`.
- The words for `own_browser_name` are mine, and not read by Bob.
- The tests' stand-ins of the browser, the internet and the clock are copied once more, as in the other packages of intake. Tradeoff: one more copy to keep to `fleet/browser`'s contract.
- `PLANE_ACTOR` is out of `app/plane`: nothing used it any more.

## Questions for Bob
None.

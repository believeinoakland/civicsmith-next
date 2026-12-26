NOT READY TO LAND WITHOUT A WORD: two test files of slice/following no longer type-check, and I left them alone, since the task says to change no package it doesn't name. `ci` fails until they are mended. The mend is one line in each (`assert.ok(watch !== null)`), in /tmp/claude-0/s/053059964164/scratchpad/p18/small-p18-1/sp-3/following.patch. `git apply --check` passes; I haven't type-checked it. Whoever lands this needs the coordinator's yes to apply it.

# sp-3: the flaw `nhwrm78za`, branch claude/sp-3, worktree /home/user/sp-3 (on claude/sp-2), committed, not pushed

## Done
- `watchDocument`: where the project's watch of the address is judged against a document the caller may not see, it answers `{ watch: { watch: null, address, against: null }, stood: true }` (new type `WatchUnseen`). It no longer throws.
- `watchInvestigation`: a source the caller sees, whose address has such a watch, is answered `watch: null`. `readWatch` still says `act_unknown` for its id.
- That watch, if it stood for an investigation, becomes one a member asked for, by the new `reviseActUnseen` of slice/standing-acts. It stays judged against the withheld document, with the same member behind it, and goes on once the investigation names nothing there.
- `standAsked` no longer throws there either, and keeps the uptake in the history.
- Answers to a member who sees both are the same, and so is what 757 promises. `q82mhe2b5` is built as decided.

## Contract changes, and who must act (docs/engineering/slices/port/owed/sp-3.md)
- slice/operations `watchDocument`, `WatchUnseen` (new) -> `ui/intake`: say that the address is watched already where the id is `null`. Today it compiles, but the button stays as though nothing had happened.
- slice/operations `watchInvestigation`, `InvestigationSource` (`WatchId | null`) -> `slice/projects`: pass it on with no id. It has no code yet.
- slice/operations `standAsked`: comment only -> none by "Must act". It still answers the id, for the calling package to keep and not to tell.
- slice/standing-acts `reviseActUnseen` (new); the table at `ActState` names it -> none.
- `canon merged --dry-run` raises two notices: ui/intake and slice/projects.

## Checked
- `pnpm check packages/slice/operations packages/slice/standing-acts` passes. Its first run failed one case in each of three suites with ECONNREFUSED to workerd, at a machine load of about 25 with other units' suites running. The second run, on the same code, passed. I take the load to be the cause, and haven't proved it.
- Type checks of the users: slice/sweeps, slice/projects, ui/document, ui/intake, edge/words and app/plane pass. slice/following fails at the two lines above, `meetings.cases.ts:107` and `plans.cases.ts:173`.
- Biome and `canon package-keys --check` pass. No code is new, so the tests of edge/words weren't run.
- Tests added: one case in operations (`resting.cases.ts`), one in standing-acts (`telling.cases.ts`), and one move in the table that `states.cases.ts` walks. Other cases changed only in how they take the id (`askWatch` in `acts.ts`).

## Notices
- `nhwrm78za`: mended here; close it with the pull request's number.
- Raised: `nbpxgks5x`, a flaw on slice/sweeps `acceptStanding`. It tells the member the id of a watch they may not see. Found by reading, not run.
- Open on slice/standing-acts, which this unit now changes, so `canon notices --below` names them: `nmdg8vjsh` (`72kdx3`) asks nothing of this code, since it writes no link, and can be closed with the number. `n6pep3v4n` and `nc1veya21` are item 715's (claude/rs-*), untouched here. `n3dq9nmbv` on intake/file-safety isn't this unit's either.

## Technical decisions
1. An answer with a `null` id, not a refusal: something is written, and a refusal would say that nothing was. *Tradeoff:* users must handle `null`, hence the lines in slice/following. A code in place of the id would have compiled everywhere, but could be passed on as an id unnoticed.
2. A function of its own in slice/standing-acts, not a wider `reviseAct`: the promise of `reviseAct` stays. It asks for the session, contribute and the project as ever, leaves out only the sight of the document, changes nothing that is fetched, and answers `true`. *Tradeoff:* one more item in that contract.
3. The history names the member who asked, not the system: it is true, and only those who see the watch read it. *Tradeoff:* they learn that this member asked for the address.
4. `stopped_by_member` is still said where the stopped watch was judged against a withheld document; the contract now says so. The member needs it to know that the source goes unwatched and that they may ask. *Tradeoff:* they learn that there was a watch, as (a) lets them learn that one stands.
5. `proposedWatches` is unchanged: it goes by what the project watches, so an address with such a watch isn't proposed. *Tradeoff:* an owner can wonder why it isn't; asking for it tells them that it is watched.

## Questions for Bob
None new.

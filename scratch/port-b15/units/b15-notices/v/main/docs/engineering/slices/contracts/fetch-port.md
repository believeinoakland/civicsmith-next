# `intake/fetch`: report on the contract

22 December 2026, branch `claude/contract-fetch`. Mode: contract only.

**Done.** `packages/intake/fetch` scaffolded (package file, project files, `CLAUDE.md` with its five groups' keys, root references, lockfile) and `contract.ts` written with `declare` items and no `src/`. It covers pace, public fetches, Drive, archives, page parts and rendering, logins, the member's own browser, timestamps, archive saves, the team's signature, and services other packages speak to. The account of it is `fetch.md`.

**Tests.** None kept, dropped or added, and none run. The build should carry survey A §6's list: the governor's growth, cap and peek; every fixture of the archive index, Memento and Drive; own hosts and redirects; the refusal of a timestamp over bytes with no receipt. The old login tests carry except those for project scope, administrators' sight and the user-agent kind.

**Checked.** Type check and `biome check` on the package. Citation titles were written from the canon.

**Contract changes elsewhere.** None made. Asked for, in `fetch.md`: `kernel/authority` (active-member reader; blocks the build), `found/signatures` (a token's instant and nonce; a namespace), `kernel/provenance` (a route for the member's own browser).

**Notices.** The package has none open.

**Decisions and questions.** Eighteen choices, twenty-three limits a member would meet, and ten questions (four for Bob) are in `fetch.md`.

**Not read.** The old `acquisition` and in-Worker renderer beyond their requirements and heads; the old tests beyond the survey's account.

## Fixes

From the blind check (`fetch-verify.md`), 22 December 2026. Thirty fixed; one, V24, fixed in part. No test: there is no code yet to run, and Bob's rule is that a contract round runs none; each fix is a promise the build's tests are to hold.

- **V1** fixed: `TimestampAddress`, the one address asked over http, for `TSA_ENDPOINTS` alone. Rests on question 7 in `fetch.md`.
- **V2** fixed: a signed-in fetch under another member's request is `fetch_not_callers`; an unsigned one presents as the act's own member.
- **V3** fixed: `browser_unread` and limit 7 name the acts that mend it.
- **V4** fixed: fetch keeps the browser at its authored ops and at fetches, never at a look.
- **V5** fixed: a cut file is co-attested when a container is, is owed nothing of its own, and `NoArchiveSave` gains `unpacked` and `in_person`.
- **V6** fixed: `OverLimit` (stated size, limit) goes with `body_too_large` everywhere.
- **V7** fixed: a page's own move is a redirect; the act is asked, and `redirect_refused` answers.
- **V8** fixed: the act is asked of the original address of the archive's copy finally served.
- **V9** fixed: `AttestationPaced` (and `host_held` for `timestampMade`); it stays owed and spends no retry.
- **V10** fixed: `fetchPart` takes the capture plan and asks it for the step; codes added for an address not public and for no part left. The trust left is stated.
- **V11** fixed: an ending dot is dropped; private and special-use names are refused.
- **V12** fixed: attempts never leave. The same leak was in the archives' index rows: only those of an address with a document held are exported.
- **V13** fixed: `ArchiveRow.read` is not answered; what can still be inferred is in choice 3.
- **V14** fixed: an attempt has its route, a refused redirect's target and a stated outcome for every refusal (`not_taken` is new).
- **V15** fixed: signed-in fetches count in neither `reachabilityOf` nor the attempts.
- **V16** fixed: an archived page's parts and rendering come from that archive alone.
- **V17** fixed: `takesLogin` speaks of the kind of sign-in; `sign_in` of logins the member can see.
- **V18** fixed: 60 bounds every setting but a service's, and documents keep to 60 on a service's host too.
- **V19** fixed: a member's session only, and an archive is asked again only where a member had chosen the save.
- **V20** fixed: any arrival that allows a save allows it, latest first; declining once does not bind the next act.
- **V21** fixed: the pause does not stop owed attestations; that and `finishes` are limit 8.
- **V22** fixed: longest-waiting first, and no wake for what waits only for a key.
- **V23** fixed: `TeamReceipt` and `TeamStatement`, signed as canonical JSON and a newline.
- **V24** fixed in part: headers that tell of a browser, cookie or host are refused, and an answer can become no capture. Rejected: declaring at startup only, since a team connects its own unlisted AI by an address given while running (`RULES.md` rules 1 and 2).
- **V25** fixed: question 4 for Bob, with its cost.
- **V26** fixed: limits 3, 13 and 14; the `x05tda` conflict is question 9.
- **V27** fixed: the doc comment says these bytes have no receipt; rewording `yx50q3` is question 8.
- **V28** fixed: no address in a refusal or attempt carries a login, and a signed-in redirect's query is taken out.
- **V29** fixed: `keepBrowser` commits by itself and is not called inside a transaction.
- **V30** fixed: `AppetiteSource` gains `operator`.
- **V31** fixed: the doc comments are wrapped again.

**Contract changes.** All in `packages/intake/fetch/contract.ts`; each is listed above with its reason. No other package's contract uses an item of it yet, so none is affected.

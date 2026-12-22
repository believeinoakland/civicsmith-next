# The slices' level 0 contracts: what item 315 settled

22 December 2026. The contract changes `FOR-BOB-level0-sorted.md` lists for the six merged packages of level 0 (harvest map §6 item 315). Contracts and notes only; no code exists, and no test was run. Nothing that waits on Bob's nine questions was changed.

## What changed

| Package | Change | Why |
|---|---|---|
| `intake/fetch` | `archiveSaving` and `setArchiveSaving`: the team's setting for archive saves, on until an administrator turns it off. `oweAttestations` takes an `ArchiveSaveChoice`: `ask` or `declined` by the capturing member for one capture, or `team_setting`. `NoArchiveSave` gains `team_off` | `2vvmf0`, `y830vm` (K1888). Notice `ntws7zb9k` |
| `intake/fetch` | The setting is read at the capture and again before an archive is asked for its sake alone. Turned off, it ends the saves still owed by it; turned on, it asks for nothing captured before. It is exempt from purge | A save tells the public and cannot be taken back |
| `intake/fetch` | The assistant may fetch with a login under its own run, when the run's member directed it to use that login and their session is live (`Mandate.directsLogin`, `login_not_directed`). `SOURCE_LOGIN` opens in the assistant's calls too, never in the scheduler's | `129dhy`, `q9qeww` (items 289, 290) |
| `intake/fetch` | A login that states a charge is refused to the assistant (`charge_members_act`): the member makes that fetch, with the charge shown | `x05tda` |
| `intake/fetch` | `FetchStart.memberContributes`: a login of the team's serves the assistant only while its member holds contribute | Limit 10 holds for the assistant as for the member |
| `slice/looks` | A look that names anything purged since is withheld from every member and every assistant. `Look.purged` is answered only to the scheduler's and the operator's calls, and lists whatever was purged, not documents and captures alone | `arfayn` (K102). Notice `ngaapm315` |
| `slice/looks` | A look at a subject whose last look names something purged writes a row of its own | Else a live look would be counted on a row no member sees |
| `slice/ai-accounts` | `chooseAssistant`, the founder's choice at setup, made once; `OwnersAi.assistantChosen`. The built-in AI's account is given only where the founder chose an assistant, and not before the choice | `er5np5`, `6j100t` |
| `slice/bias`, `slice/guides`, `slice/export` | No contract change: each already said what was settled. Their notes say which questions are closed | item 315 (c), (e), (f) |
| `fetch`, `looks`, `export` | Citations carry the retitled entries' titles: `x05tda`, `qpt20g`, `yx50q3`, `arfayn`, `6wqsfr`, `qfja78`, `dwbk5b`, `7bexns` | the citation standard |

## What a member meets that the canon does not state

For the coordinator (`RULES.md` 4). Each follows from what was settled.

- The assistant stops using a login the moment its member signs out, even in the middle of its work.
- Turning archive saves off drops those waiting, and turning them on again does not bring them back. A member may ask for each.
- The words kept with a look that names something purged can be expunged by nobody afterward, since nobody may be told the look is there.
- A team has no built-in AI until its founder answers whether it is to have an assistant. The answer is given once; after it, accounts are connected or removed as usual.
- A founder who chose members' own accounts alone is still given the built-in AI's account for the team: only "no assistant" keeps it back. An administrator may switch it off.

## What other packages must do

| Package | Change |
|---|---|
| `kernel/provenance` | Accept the receipt of a fetch signed in and directed by a run, recorded in the system's own call. `ObservationMalformed` now refuses every signed-in fetch that is not a member's own call. Those of a sweep or a follow stay refused |
| `kernel/credentials` | A reader of whether a session is still live, for `slice/assistant`. Opening the login needs nothing new: a purpose names its classes, and `openSecret` already opens a member's own under a credential minted for them |
| `kernel/authority` | A reader of whether a member is active and holds contribute, whoever is calling (fills `memberContributes`) |
| `kernel/record` | Whether an id was purged is still needed; whether it was then open to the whole team is not. On `claude/below3`, `purgedBundle` answers both, and `openToTeam` may go |
| `intake/capture` | Pass an `ArchiveSaveChoice`, with `team_setting` where no member chose and for every unattended capture; show `archiveSaving` where a member captures; let a run's request that needs a login go on in the run where its member directed one, not only in the member's own call. Judge an empty shell and call `renderPage` (`v4374t`); keep the request, status and headers `Observed` answers |
| `slice/assistant` | Answer `directsLogin` from the member's own words alone, never a page's, for one run and one login, while the session is live |
| `found/signatures` | The list of AIs' namespace and the list key's public half (`t1np75`): on `claude/below3` already |
| The composition root | Give fetch `memberContributes`; give the list key to `slice/ai-accounts` |
| The setup screens | Ask `chooseAssistant` (`er5np5`) |
| `kernel/work`, a new `tool/` package, a new package that puts a copy back, the edge, the stewards' service | As the last section of `FOR-BOB-level0-sorted.md` says; nothing here changes it |

## Left as it is

- **For Bob's nine:** `http` addresses are refused; the saved file is the way in from a member's browser; a failed capture outside a project is seen by the team; leads are not exported; a member's own account serves that member alone, and none takes over at a project's limit; the built-in AI has no limit until one is set; a Claude subscription's sign-in is kept sealed; any contributing member may take a guide out of the team's.
- **`dn5xhj` (canon)** still ends by saying that what is behind a login is read "only by the member's own act in their own browser". `129dhy`, `q9qeww` and `drdgpk` allow a stored login, by the member or at their direction. The contract follows those three; the entry's last words want bringing into line.
- **`x05tda` (canon)** names account-gated sources beside those with a fee. Without a charge, the contract reads "a member's own act" as `129dhy` defines it, the assistant at the member's direction included.

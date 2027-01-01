# Web search (`slice/web-search`, and the contracts of `slice/assistant` and `fleet/agent`): blind verification

Read-only check of `claude/s-search` at `580c79c1`. Each "probe" is a case run in workerd against the package's own stand-ins; none is kept in the repository, and the package's own tests were not run. Paths without a folder are in `packages/slice/web-search/`.

Checked and sound: Exa is always named, so the platform's default engine never serves; an engine is sent the words and nothing else; Google's page is never asked for by code; nothing of a search is stored; no refusal reads as "nothing found"; no other engine is asked in place of one that refused; no id, old comment or TODO was brought over.

## Defects

**V1 (defect). `src/engines/exa.ts:74-77`. No credit is told as "not set up" when Cloudflare answers 403.** The page the adapter cites says the message "Insufficient balance; add money to your gateway or use BYOK" comes with 403 and code 2049, and that it can also come with 2021. The adapter reads every 403 as `NOT_SET_UP`. *Probe:* 403 with 2049 and that message gave `engine_unready`, and the settings still said `ready`. *Breaks:* `SearchNoCredit` in `contract.ts`; the task's "every refusal has its words: no credit"; `developers.cloudflare.com/ai-gateway/reference/troubleshooting/`.

**V2 (defect). `src/search.ts:45-46`, `src/settings.ts:141`. A refusal of the old key is recorded against the new one.** The guard compares `begunMs`, which is set when giving a key begins, not when it is confirmed. *Probe:* a new key begun; a search sent with the old key; the new key confirmed; then the old key's refusal arrived. The standing went from `ready` to `key_refused`, and choosing the engine was refused `engine_unready`. It stays so until someone who already has that engine searches, or a key is given again. *Breaks:* `EngineStanding`'s `key_refused` ("no longer honors the key held"); the comment at line 44.

**V3 (defect). `src/settings.ts:139-145`. A begin that failed still undoes another administrator's.** The row takes the new `begun_by` before the keyholder is asked, and nothing puts it back. *Probe:* one administrator began and gave a key; a second began and got `keyholder_unreachable`; the first then finished and got `key_not_given`. *Breaks:* `KeyholderUnreachable`, "Nothing was changed here" (`contract.ts:198-199`).

**V4 (defect). `src/search.ts:48`, `src/standing.ts:12`. A search can wait without limit.** After any refusal or failure `searchFor` asks the keyholder its version, outside the 30 seconds, and the keyholder's client has no time limit. An Exa failure therefore hangs on a keyholder it doesn't use. *Probe:* with a keyholder that never answers and a term of 5 ms, Exa's failure was still unanswered after 1 second. *Breaks:* `SearchUnreached`, "No answer came in 30 seconds".

**V5 (defect). `src/engines/adapter.ts:71-76`, `src/search.ts:51`. A `Retry-After` date past the year 9999 makes `searchFor` throw.** *Probe:* `Wed, 23 Dec 12026 18:02:00 GMT` gave `RangeError: instant outside the years an instant is written in`. Unlikely, but it comes from outside. *Breaks:* `19f91f`; `z4kz1j` (outside data is checked where it enters).

**V6 (defect). `src/settings.ts:208-214`. Removing a key while another is being given can leave a key in the keyholder that nothing here knows.** The row is deleted by connection after the wait, though a new begin uses the same connection. *Probe:* the removal's answer was delayed; another administrator began and finished meanwhile, and was shown `ready`; the removal then deleted the row. The settings said `key_needed` and the keyholder still held the key. *Breaks:* `removeSearchKey`; the comment at line 138, "none is ever left there unknown to us".

**V7 (defect). `src/engines/exa.ts:94-95`, `src/platform.ts:16-26`. The words can be sent again after the member was told that no answer came.** The abandoned work runs on. *Probe:* with a term of 5 ms and a 400 that came at 60 ms, the engine had been asked once when the answer was given, and twice afterwards. It may be charged, and its results go nowhere. *Breaks:* `kr2j97` (no lost promises).

## Gaps

**V8 (gap). `src/words.ts:10-20`; `packages/slice/assistant/contract.ts:1112-1113`. A member's own sentence passes, and neither package takes on stopping it.** `searchWords` refuses only a final question mark. *Probe, all taken:* "who has the contract to tow cars for the city of Oakland"; "Find out who tows cars for the city of Oakland."; "Who tows cars in Oakland?!"; "Who tows cars in Oakland? Thanks"; a question followed by a zero-width space; "¿Quién remolca los coches?»"; a Japanese question ending in "。". `searchWords` leaves whether they repeat the member "for whoever knows that to judge"; `searchWeb` leaves it to `searchWords`. No code compares the words with what was asked, and no refusal is declared for it. *Breaks:* `SEARCH_WORDS`, "never a member's question as they wrote it".

**V9 (gap). `packages/slice/assistant/contract.ts:1112-1137`. Nothing is said of words taken from a confidential document or a hidden project.** `searchWeb` refuses only a person not tied and words that are no keywords. A run that read such material may send a project's name or a document's phrase to an engine that trains on it and licenses it for good. `rf0e22` already bars the lesser leak, visiting an address only a confidential document holds. No canon entry I found states the rule for search words, so this may need a decision before the code is written.

**V10 (gap). `src/engines/exa.ts:95`. Every 400 is asked twice, not an account's first.** The gateway answers 400 (7003) when the engine itself refuses the words. *Probe:* "Model execution failed (User Input Error): query not allowed" was sent twice, then told as `search_refused`; `test/workers/hosting.cases.ts:88` accepts this. The refusal to be asked again names itself ("Please configure AI Gateway") and the adapter already matches it at line 77. *Breaks:* `SearchRefused`, "never asked ... again before it said it may be"; `4bcd76`; the task's "the first call's 400 is asked once more".

**V11 (gap). `src/search.ts:45-47`, `src/standing.ts:17-26`. An engine just found not to be set up still stands `ready`.** Only a refused key and no credit are kept. *Probe:* after a 403 with 2042 ("AI Gateway is not enabled"), Exa was `ready`, could be chosen, and was offered in `others` when Brave failed. `test/workers/keys.cases.ts:137` accepts the same for `route-not-offered`. *Breaks:* `EngineStanding` (`ready`: it can be asked); `NotSearched.others`; `e0k0v5` (another way is offered).

**V12 (gap). `src/engines/exa.ts:77-78`. 400 with code 2044 is told as a refusal of the search.** The cited page says it means the gateway requires the team's own provider key, which is a matter of set-up. *Probe:* `search_refused`, after two requests. *Breaks:* `EngineUnready`.

**V13 (gap). `contract.ts:173`, `206-244`; `src/settings.ts:26`. The canon's closed list doesn't give an administrator these powers.** `y830vm`, cited for them, ends "Nothing else is an administrator's" and names neither the team's search engine nor giving and removing an engine's key. `e0k0v5` gives the first; no entry gives the second. The canon needs a fold; the code need not change.

**V14 (gap). `src/engines/adapter.ts:64`. Addresses that are not of the open web are kept as results.** *Probe, all returned:* `http://localhost/x`, `http://192.168.1.1/admin`, `http://169.254.169.254/`, `http://[::1]/`, `https://intranet/`, `https://user:pw@example.org/`, `https://?q`. A result counts as found, so a capture of it may be asked for. *Breaks:* `searchFor`, "A result with no address of the open web is left out"; `rf0e22` (a public address).

**V15 (gap). `test/workers/`. Promises with no test.** (a) 10 results at most (it holds: 14 gave 10). (b) A choice naming an engine this release doesn't have (`search.ts:26-32`). (c) The guard for a key given during a search (`search.ts:45`), which is wrong (V2). (d) `removeSearchKey` refusing `engine_unknown`, `engine_takes_no_key` and `engine_unready`, and `finishSearchKey` refusing `engine_unready`. (e) Statuses 401 and 403 from Brave. *Breaks:* `2nzkzj`, `gjgwft`.

## Standard

**V16 (standard). `packages/fleet/agent/contract.ts:201-205`, `packages/slice/assistant/contract.ts:432-434`, `999`, `1112-1113`. Doc comments edited and not wrapped again.** Lines run to 202, 133 and 169 characters where the files wrap at 120, and others break early. *Breaks:* `vg78jc`, in spirit; Biome does not wrap comments.

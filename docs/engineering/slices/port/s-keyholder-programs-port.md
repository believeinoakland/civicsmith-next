# The keyholder runs AI providers' own programs: report

22 December 2026, branch `claude/s-keyholder-programs`, for harvest map §6 item 370. Built, but for one part: **the refusal of unattended use (item 369 (e)) comes with `claude/s-ai-accounts2`**, which has built the rule and not merged; see "Still to do".

## What was done
1. **The keyholder starts and runs the programs.** Its Worker has a new door for the main program (`Programs`) and a new object with the container (`ProgramContainer`). The program host's own door (begin, state, end) and the 19 bindings are gone. Nothing outside the keyholder is bound to a container, or to the door the containers are given.
2. **The safeguard.** `build/release.mts` of `fleet/keyholder` is the one way its script is built. It refuses a script that names, in any code it bundles, `exec`, `snapshotContainer`, `containerSnapshot` (starting from a copy) or `entrypoint` (starting by another command); also `snapshotDirectory` and `directorySnapshots`, which are in Cloudflare's types and not its documentation. The platform's container may be read in one place, `src/machine.ts`, which hands on nine harmless members. `ci` runs the same build as a test.
3. **The two limits.** The words are `keyholderLimits`, and `wayLimits` of `slice/ai-accounts` gives them for either way of signing in. This was so already; a new test proves that nothing is begun by either way until both are told.
4. **`slice/ai-accounts`** now asks the programs over the keyholder's door. Only comments and two internal messages changed there.
5. **Nine members.** Nothing in the code counted them. The title was corrected in `fleet/ai-tester`.

## What Cloudflare's documentation says (read today)
| Fact | Page |
|---|---|
| An object may give its container a door made from its own Worker's entrypoint, naming the program in `props`. It needs a compatibility date of 2025-11-17 or later | [outbound traffic](https://developers.cloudflare.com/containers/configuration/outbound-traffic/), [`ctx.exports`](https://developers.cloudflare.com/workers/runtime-apis/context/#exports) |
| `exec`, `snapshotContainer`, and starting from a copy or by another command are the ways into a container that an owner has | [container API](https://developers.cloudflare.com/containers/api/durable-object-container/) |
| **A shell can be opened in any running container by whoever can write to it in the account, and this is on unless turned off** | [SSH](https://developers.cloudflare.com/containers/guides/ssh/) |
| An object that restarts loses its container's idle time, so the container may stop at once | [`setInactivityTimeout`](https://developers.cloudflare.com/containers/api/durable-object-container/#setinactivitytimeout) |

Two things came of this. `WorkerConfiguration.containers` has `ssh: false`, which the installer must set. And a defect was mended: after a restart, a sign-in under way could have been lost with its container; the time is now set again.

## Tests
Run once each: keyholder 94, provider-programs 96, ai-accounts 227, all passing. Type-checked besides: `fleet/agent`, `fleet/ai-tester`, `dist/ai-scorer`.
- **Kept:** all but those below, their assertions unchanged but for the new names.
- **Dropped, 2:** the keyholder's check of malformed requests at the door that is gone; the provider-programs Worker's own entry. One clause on the 19 bindings went from another.
- **Added, 9:** 4 on the release check; 3 in the keyholder's Worker (a whole sign-in through it, nothing installed, what `machine.ts` hands on); 1 on a keyholder not whole or not answering; 1 in `slice/ai-accounts`. The object's test in provider-programs was written anew.
- **Not proved:** no container was started on Cloudflare, and the runtime used for tests has none. No image was built again; the only changes to the images' files are comments and one type import.

## Contract changes
| Package | Change | Used by |
|---|---|---|
| `fleet/keyholder` | Gone: `programSignIns`, `ProgramSignIns`, `ProgramSignInRef`, `ProgramSignInMalformed`, `ProgramSignInAbsent`, `ProgramUnknown`, `programDoor`, `programReach`, `ProgramReach`; `programSignInsEntrypoint` and `programDoorEntrypoint` of the configuration | only `fleet/provider-programs` used them |
| | New in the configuration: `programsEntrypoint`, `programs`, `programContainers`, `programContainerClass`, `containers`, `compatibilityDate` | none yet |
| | `GiveForm` is now declared in `fleet/provider-programs` and passed on | `slice/ai-accounts`, unchanged |
| `fleet/provider-programs` | Gone: `programsConfiguration`, `ProgramsConfiguration` | none |
| | New: `programRun`, `answerPrograms` and their types, for the keyholder alone; `programReach`, `programDoor`, `GiveForm`, moved here | `fleet/keyholder` |
| | `ProgramsVersion.keyholder` now says whether the keyholder was installed whole. Its codes (`worker-absent`, `keyholder-missing`) stay | `slice/ai-accounts`, `fleet/agent` (types) |

## Notices taken
Keyholder: `n2yvn8qpw`, `n3ax069xs`, `na8skjmbs`, `nmbwhntkk`, `nsbgyxm92`, `nxdzfyxr1`. Provider-programs: `n9ptapxq6`, `ngdvnd1vt`, `np58b0baa`, `nqs5psxvj`, `nr3pv6b0e`, `nrrwphdyw`. Ai-accounts: `n7tmqe9zr`, `ndxpn3z9h`; its ten others are not of this change and stay open for `claude/s-ai-accounts2`.

## Decisions, with tradeoffs
1. **The source stays a package that the keyholder bundles.** *For:* a program is one row, one adapter and one list of hosts in one package, and the keyholder's own source grows by some 100 lines. *Cost:* its contract has a part that only the keyholder may use, which its words say and nothing enforces; without a container it does nothing.
2. **A sign-in has two objects,** one that keeps it and one that runs it. *For:* the tested code moved nearly whole. *Cost:* the two must agree on an ending, which is tried again until done.
3. **The check goes by names, wherever they stand.** *For:* no judging of what a call belongs to. *Cost:* no code there may use a regular expression's `exec`. It stops a change that reaches in, not code written to hide it, nor one inside `machine.ts` by a name worked out as it runs.
4. **Without `PROGRAMS`, or without the container's binding, no program runs and all else works.** *Cost:* a missing binding shows only as `keyholder: false` in the programs' version.
5. **The main program has a second binding.** *Cost:* one more to install. *For:* the door that begins and ends connections is not the one that runs programs.

## Still to do
- **Unattended use.** Read at `27571e3e` of that branch, the rule covers this route as it stands: a listed plan's `whilePresent` holds the provider's words for each way of connecting, `program` among them, and `choose` refuses with `while_present_only`. So I wrote nothing. **Once it is on `main`,** two things remain: one case in `presence.cases.ts` for a plan connected by `program`, and the words themselves in Civicsmith's list for Mistral's and Tabnine's plans ([`PROVIDERS.md`](../PROVIDERS.md)). A plan listed without them would not be refused.
- **`fleet/agent`** has one keyholder binding and says programs need no other. It needs a second, to `programsEntrypoint`.
- **`claude/s-ai-accounts2`** will conflict with this in three files of the keyholder, by a trial merge: `CLAUDE.md`, `contract.ts` (its first comment) and `src/tsconfig.json` (the file list). Both sides stand in each.
- **Citations of `sppjdb`** still say "ten" in `fleet/archive-worker`, `fleet/file-scanner` and `intake/file-safety`; by `2807jn` each is corrected with its package's next change.
- **Distribution** must build the keyholder by `releaseOf`, and nothing else.

## What turning `PROGRAMS` on needs
1. This branch merged, and the unattended rule with its words for the two plans.
2. An installer that makes the images, sets the container application (shell off), and gives the bindings.
3. A trial on Cloudflare: that a container's requests reach the door with their `props`, and a real sign-in for each program offered. Cursor, Devin, Tabnine, Antigravity, Muse and ZCode were never run.
4. The main program's screens for the two limits, `doubtfulWords` and `give`.

## Questions
None for Bob. **Technical, for the coordinator:** should item 370's safeguard also name the shell (`ssh: false`)? *Recommend* yes, as one clause of `3z91de`. It is built so.

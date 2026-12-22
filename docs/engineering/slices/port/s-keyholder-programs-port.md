# The keyholder runs AI providers' own programs: report

22 December 2026, branch `claude/s-keyholder-programs`, for harvest map §6 item 370. Built, but for one part: **the refusal of unattended use (item 369 (e)) comes with `claude/s-ai-accounts2`**, which has built the rule and not merged; see "Still to do".

## What was done
1. **The keyholder starts and runs the programs.** The main program asks for them over the keyholder binding it has, and a new object (`ProgramContainer`) has the container. The program host's own door (begin, state, end) and the 19 bindings are gone. Nothing outside the keyholder is bound to a container, or to the door the containers are given.
2. **The safeguard.** `build/release.mts` of `fleet/keyholder` is the one way its script is built. It refuses a script that names, in any code it bundles, `exec`, `snapshotContainer`, `containerSnapshot` (starting from a copy) or `entrypoint` (starting by another command); also `snapshotDirectory` and `directorySnapshots`, which are in Cloudflare's types and not its documentation. Only `src/machine.ts` may name the platform's container, and it may name nine harmless members of it and do nothing else with it. `ci` runs the same build as a test.
3. **The two limits.** The words are `keyholderLimits`, and `wayLimits` of `slice/ai-accounts` gives them for either way of signing in. This was so already; a new test proves that nothing is begun by either way until both are told.
4. **`slice/ai-accounts`** now asks the programs over the keyholder's binding. Only comments and two internal messages changed there.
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
| | New in the configuration: `programs`, `programContainers`, `programContainerClass`, `containers`, `compatibilityDate` | none yet |
| | `GiveForm` is now declared in `fleet/provider-programs` and passed on | `slice/ai-accounts`, unchanged |
| `fleet/provider-programs` | Gone: `programsConfiguration`, `ProgramsConfiguration` | none |
| | New: `programRun`, `answerPrograms` and their types, for the keyholder alone; `programReach`, `programDoor`, `GiveForm`, moved here | `fleet/keyholder` |
| | `ProgramsVersion.keyholder` now says whether the keyholder was installed whole. Its codes (`worker-absent`, `keyholder-missing`) stay | `slice/ai-accounts`, `fleet/agent` (types) |

## Notices taken
Keyholder: `n2yvn8qpw`, `n3ax069xs`, `na8skjmbs`, `nmbwhntkk`, `nsbgyxm92`, `nxdzfyxr1`. Provider-programs: `n9ptapxq6`, `ngdvnd1vt`, `np58b0baa`, `nqs5psxvj`, `nr3pv6b0e`, `nrrwphdyw`. Ai-accounts: `n7tmqe9zr`, `ndxpn3z9h`; its ten others are not of this change and stay open for `claude/s-ai-accounts2`.

## Decisions, with tradeoffs
1. **The source stays a package that the keyholder bundles.** *For:* a program is one row, one adapter and one list of hosts in one package, and the keyholder's own source grows by some 100 lines. *Cost:* its contract has a part that only the keyholder may use, which its words say and nothing enforces; without a container it does nothing.
2. **A sign-in has two objects,** one that keeps it and one that runs it. *For:* the tested code moved nearly whole. *Cost:* the two must agree on an ending, which is tried again until done.
3. **The check goes by names, wherever they stand.** *For:* no judging of what a call belongs to. *Cost:* no code there may use a regular expression's `exec`. It stops a change that reaches in, not code written to hide it, such as a name put together from parts.
4. **Without `PROGRAMS`, or without the container's binding, no program runs and all else works.** *Cost:* a missing binding shows only as `keyholder: false` in the programs' version.
5. **One binding carries both clients,** told apart by the host a request names. *For:* it is what `fleet/agent`'s merged contract says, and there is one binding fewer to install. *Cost:* whoever is bound to run programs can also begin and end connections; both callers need both.

## Still to do
- **Unattended use.** Read at `27571e3e` of that branch, the rule covers this route as it stands: a listed plan's `whilePresent` holds the provider's words for each way of connecting, `program` among them, and `choose` refuses with `while_present_only`. So I wrote nothing. **Once it is on `main`,** two things remain: one case in `presence.cases.ts` for a plan connected by `program`, and the words themselves in Civicsmith's list for Mistral's and Tabnine's plans ([`PROVIDERS.md`](../PROVIDERS.md)). A plan listed without them would not be refused.
- **`claude/s-ai-accounts2`** will conflict with this in three files of the keyholder, by a trial merge: `CLAUDE.md`, `contract.ts` (its first comment) and `src/tsconfig.json` (the file list). Both sides stand in each.
- **Citations of `sppjdb`** still say "ten" in `fleet/archive-worker`, `fleet/file-scanner` and `intake/file-safety`; by `2807jn` each is corrected with its package's next change.
- **Distribution** must build the keyholder by `releaseOf`, and nothing else, and sign its digest. The release holds the script, the configuration (the shell off), Civicsmith's part of the images and the locks with the hashes of what others publish. Two things it cannot hold: a hash for a program its provider gives only as a file (`supplied`), which the installer must be given for each before it is offered; and the check, as it installs, that the container application was set as the configuration says.

## What turning `PROGRAMS` on needs
1. This branch merged, and the unattended rule with its words for the two plans.
2. An installer that makes the images, sets the container application (shell off), and gives the bindings.
3. A trial on Cloudflare: that a container's requests reach the door with their `props`, and a real sign-in for each program offered. Cursor, Devin, Tabnine, Antigravity, Muse and ZCode were never run.
4. The main program's screens for the two limits, `doubtfulWords` and `give`.

## Questions
None for Bob. **Technical, for the coordinator:** should item 370's safeguard also name the shell (`ssh: false`)? *Recommend* yes, as one clause of `3z91de`. It is built so.

## Fixes
After the blind check (`s-keyholder-programs-verify.md`), on main at `2b1c2729`.

| Id | Outcome | Why |
|---|---|---|
| V1 | Fixed | The check goes module by module. No module but `src/machine.ts` may have a property or a text `container`; that one is held to one pattern and nine members, with no alias, return, spread, passing on or computed name. Every probe of the verifier is a test |
| V2 | Fixed | The script is built with the package's folder as its base; a test builds it from two folders and compares the digests |
| V3 | Fixed | With no container, `openSignIn`, `finishSignIn`, `ask` and `update` refuse with `keyholder-missing`, a sign-out still erases, and `version()` says `keyholder: false`, having asked an object of the class. Tested in both packages |
| V4 | Fixed | The programs are answered at the door the assistant's worker has. `Programs` and `programsEntrypoint` are gone, and `fleet/agent`'s contract is true as it stands |
| V5 | Fixed | `WorkerConfiguration` says that every class is bound to the keyholder and to no other program |
| V6 | Open | Real, and not yet to be done here: `claude/s-ai-accounts2` (`1a13ecd6`) is still not on `main`. See "Still to do" |
| V7 | Fixed | The release holds the script, the configuration, the images' sources and the locks, listed in `release.json`, whose digest is the release's. What it cannot hold is listed as owed to distribution |
| V8 | Fixed | Four doors and five objects, by the code |
| V9 | Fixed | Both comments are written anew |

**Contract changes by these fixes**
| Package | Change | Reason | Contracts that use it |
|---|---|---|---|
| `fleet/keyholder` | `programsEntrypoint` gone from `WorkerConfiguration` (new on this branch, never merged) | V4 | none |
| `fleet/provider-programs` | New: `programsHost` | V4: tells the two clients apart | none; `fleet/keyholder` in its source |
| | `ProgramsDoorDeps.whole` is asked, no longer given | V3: only an object of the class can say | none; `fleet/keyholder` in its source |
| | New: `imageSources` | V7: the keyholder's release may not reach into another package | none; `fleet/keyholder` in its build |

**Tests after the fixes:** keyholder 96 and provider-programs 97, once, all passing. Three were added and one split in two; two on the release check were written anew for the stricter rule. `slice/ai-accounts` changed in one comment alone, so its tests were not run; it and the other packages that use these contracts were type-checked. Not proved, as before: anything on Cloudflare itself.

# The keyholder runs AI providers' own programs: verification

22 December 2026, blind, of `claude/s-keyholder-programs` at `271d809f` against `origin/main`. The package's tests were not run again. The evidence is from reading, from Cloudflare's pages read the same day, and from small probes kept outside the repository.

## V1 (defect)

- **Where:** packages/fleet/keyholder/build/release.mts:32-50 (reachesOf); packages/fleet/keyholder/src/machine.ts:10-30; packages/fleet/keyholder/test/release.test.ts:43-54
- **What and evidence:** The release check passes a keyholder that can call exec. It counts how often the property `container` is read (one is allowed) and looks for a computed name only directly after it. It never checks that the one read is in src/machine.ts, nor what is done with the value. Evidence: (a) with a copy of src/ in which machineOf returns the platform's container whole and ProgramContainer has an RPC method `look(how, what)` calling `box[how]?.(what)`, releaseOf answers ok: true, though `look('exec', ['cat', ...])` would then read a sign-in; (b) reachesOf gives [] for `const c = ctx.container; c[n](...)`, for `({ container: c }, n) => c[n]()`, for `(ctx.container ?? {})[n]()`, for `Reflect.get(ctx.container, n)`, for `const k = 'container'; ctx[k][n]()` and for a single `ctx.container` used anywhere outside machine.ts. The words of `Reach` ('read in more places than the one that cuts it down (src/machine.ts)') and the test's title ('by no name worked out as the program runs') promise more than is checked. The limit stated ('not code written to hide that it does') does not cover an ordinary alias or a generic method. Remedy: check per bundled module that `container` (dotted, quoted, in a pattern, or as a whole text) stands only in src/machine.ts, and hold machine.ts to the nine members it names: no computed access, no whole container returned, spread or passed on.
- **Source:** canon 3z91de (no release goes out in which its code runs a command in a container or copies a container's disk); harvest map section 6 item 370, the safeguard

## V2 (gap)

- **Where:** packages/fleet/keyholder/build/release.mts:61-70
- **What and evidence:** The digest of a release depends on the folder it is built from. esbuild is given no absWorkingDir, and writes each module's path relative to the current folder into the script's comments. Evidence: the same source built from packages/fleet/keyholder, from the repository's root and from /tmp gave three digests (5680ec16..., 82f3b9af..., 644af1c9...); the scripts differ only in lines such as `// src/worker.ts`, and the one built from /tmp carries the builder's absolute folders. So nobody can rebuild the script and compare it with the digest signed. Remedy: set absWorkingDir to the package's folder, and test that two working folders give one digest.
- **Source:** canon ef9gr8 (one bundled, hashed, signed artifact, whose verification is never skipped)

## V3 (defect)

- **Where:** packages/fleet/keyholder/src/worker.ts:126-129; packages/fleet/provider-programs/src/hold.ts:475-478
- **What and evidence:** A keyholder whose PROGRAM_CONTAINERS binding is there, but whose class was given no container application, says it is whole, and every sign-in then fails as if it might succeed later. `whole` looks at the binding alone, while Hold.machine() throws where ctx.container is undefined. Evidence, by a probe with `machine: undefined`: version() answers `keyholder: true` with copilot installed; openSignIn answers `worker-unreachable`, status null, which slice/ai-accounts shows as provider_unavailable. The contract's code for a keyholder not installed whole is `keyholder-missing`. The throw is older than this change, but whether the keyholder is whole is now this change's to say. No test covers it: the test of a keyholder not whole leaves out the binding or the sealing key only. Remedy: refuse with keyholder-missing (or program-not-installed) where there is no machine, and test it.
- **Source:** packages/fleet/provider-programs/contract.ts: ProgramsVersion.keyholder and RefCode keyholder-missing; canon emxdxn 19f91f (a refusal is a code, never an exception)

## V4 (gap)

- **Where:** packages/fleet/agent/contract.ts:452-453 and 465, against packages/fleet/keyholder/contract.ts:609 and src/worker.ts:120
- **What and evidence:** The assistant's worker cannot ask a provider's program over the one keyholder binding its merged contract gives it. That contract says programs 'are asked through it, and have no binding here'; this change puts them behind a second entrypoint, `Programs`. Evidence, by a probe: the client providerPrograms over the MainProgram door gets `answer-unreadable` for version() and ask(). The builder's report lists it as owed, but the keyholder's contract still speaks of 'the main program' having the second binding and does not name the assistant's worker as a caller, so an installer reading it would not give that binding. Either serve the programs' paths at the door the agent has, or state the second binding here and have fleet/agent's contract changed before PROGRAMS is turned on.
- **Source:** packages/fleet/agent/contract.ts AgentConfiguration; canon e5y0g4; canon 8d8r8x rzqj80

## V5 (gap)

- **Where:** packages/fleet/keyholder/contract.ts:597-611
- **What and evidence:** The contract never tells an installer that the object classes behind the programs belong to the keyholder alone. It says so only of the containers' door ('No binding names the door the containers are given'). Another Worker of the account given a binding to ProgramContainer by the keyholder's script name could send it {act: 'open', ...} and start a container: the object's fetch (src/worker.ts:293, provider-programs/src/handler.ts:124) takes any request as already checked. The rule stands only in the comment of programRun in fleet/provider-programs. By such a binding alone no kept sign-in opens, since that takes the holder. Remedy: one clause in WorkerConfiguration that programContainers and programSignIns are bound to the keyholder and to no other program.
- **Source:** canon 3z91de (no other program can start or reach these containers); mwzw51

## V6 (gap)

- **Where:** packages/slice/ai-accounts (nothing built); docs/engineering/slices/port/s-keyholder-programs-port.md, 'Still to do'
- **What and evidence:** Unattended use on the program route is not refused on this branch. claude/s-ai-accounts2, which holds the rule, is not merged into origin/main (checked at its head 1a13ecd6), so waiting is what the task asked, and the report says so. It stays open: take the rule from main, add a case for a plan connected by `program`, and see that the provider's words are listed for the plans concerned, before PROGRAMS is turned on.
- **Source:** the task, part (4); harvest map section 6 item 369 (e), as the task and the report cite it (item 369 is not in this branch's harvest map)

## V7 (gap)

- **Where:** packages/fleet/keyholder/build/release.mts:77-89
- **What and evidence:** What is released is the Worker's script alone. The keyholder's artifact is also to hold Civicsmith's part of the containers' images (container/, which item 370 reading (a) makes part of the keyholder mechanism) and the hashes of the programs others publish. Neither is written, hashed or named by the release, though the package's CLAUDE.md calls this the only way the script is built and the report says distribution must build the keyholder by it 'and nothing else'. The configuration (`ssh: false`) is outside the digest too, so a release does not carry the one setting that closes the shell. The report should list both as owed to distribution, or the release should hold them.
- **Source:** canon ef9gr8; harvest map section 6 item 370, reading (a)

## V8 (standard)

- **Where:** packages/fleet/keyholder/CLAUDE.md:18
- **What and evidence:** The heading says 'Five doors and six objects', but the program has five object classes: Connection, TestKey, Place, ProgramSignIn and ProgramContainer (src/worker.ts). It said four before this change, which added one.
- **Source:** canon t0er24; the package's own description must match its code

## V9 (standard)

- **Where:** packages/fleet/keyholder/contract.ts:612-615; packages/fleet/provider-programs/container/Dockerfile:1
- **What and evidence:** Two comments were left broken by the edit. In WorkerConfiguration a paragraph begins with three spaces and stops in mid-line ('  `invocationLogs` is off, since the'). The Dockerfile's first line reads as none at first sight ('behind the class `programContainerClass` of `fleet/keyholder` names') and runs far past the width of the others.
- **Source:** canon t0er24 xh1y8s, 253mer

## Looked at, and found sound

- Direct, quoted, destructured, escaped and joined-literal uses of `exec` and the other listed names are found, in a dependency too, and `ci` reruns the check when `fleet/provider-programs/src` changes (`turbo.json`, `^typecheck`).
- The list of names covers what Cloudflare's container API and snapshot pages give for reaching files; the shell is covered by `ssh: false` alone.
- The public address, the tester's door and the containers' door reach neither the programs' door nor a kept sign-in without its holder.
- An object begun again sets its container's idle time anew, stops an answer it does not know, and replaces a container of the earlier version. By Cloudflare's page an intercept lasts until the container stops, so the way out stays the keyholder's.
- Beginning a sign-in by any of the three ways refuses until both limits are told, before anything is begun.

Not proved here: anything on Cloudflare itself. No container was started.

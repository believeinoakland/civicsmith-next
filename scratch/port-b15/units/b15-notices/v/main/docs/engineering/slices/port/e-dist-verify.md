# `dist/bundler` and `dist/installer`'s contract: blind check

23 December 2026, on 08d3d7b7. No code changed and the package's tests were not run. "Probe" is a script of this check's own that was run; "Read" is a reading of the code or contract, not run. The installer has a contract alone, so its findings are about what that contract says.

Checked and found right: a release built from a copy of the checkout in another folder is the same, file for file; two modules of one name refuse the build; the 64 MiB limit is Cloudflare's present one, of the uncompressed bundle; a search of both packages found no old id and no open-work mark. Not checked: citation titles by `canon stale` (it needs an install in `tools/canon`), and anything on a real Cloudflare account.

## V1 (defect)

**Where:** packages/dist/bundler/src/open.ts:114-133; src/command.ts:77-84

The release's notice is never checked. `openRelease`, `readAll` and the `verify` command accept a release whose notice.json was replaced and whose notice signature is missing, though `verify` says it holds every file of a completed release to its signatures and `Signed` names the notice as one of three signed things.

**Evidence:** Probe: notice.json set to {"version":"9.9.9"} and signatures/notice.sig deleted: opens, and readAll answers ok.

**Breaks:** contract.ts `Signed`, `readAll`; command USAGE; kak2av

## V2 (defect)

**Where:** packages/dist/bundler/src/source.ts:18-28; src/assemble.ts:90-103; src/command.ts:30-35

A release can state a main-line commit and hold an interface that commit does not make. Git-ignored files are not looked at, .gitignore ignores every `dist/` folder but packages/dist, and the interface is given as an already built folder. `making.json` then names the commit, build.txt inside that interface states the new version, and `completeRelease` accepts it. `check` re-reads the same folder, so it cannot tell either. Altered node_modules pass the same way.

**Evidence:** Probe: sourceOf answers ok with an altered ignored dist/index.html and an altered node_modules file; also with a tracked file altered under git's assume-unchanged. Consequence for the interface read from the code.

**Breaks:** zfq92v, 6p2xrn, zpfv0m step 2; contract.ts `Making` ("Whoever has that commit makes the same files from it")

## V3 (defect)

**Where:** packages/dist/bundler/src/assemble.ts:187-200 (keyholderBuilt)

The keyholder's shipped script is not ASCII. The ASCII step runs on a second bundling that is thrown away except for its imports, exports and modules; the script shipped is the keyholder's own build, unchecked. No test looks.

**Evidence:** Probe: keyholder/worker.js holds 30 bytes over 127; main and agent hold none.

**Breaks:** contract.ts `buildWorker` (the one recipe every program of a release is bundled by; ASCII throughout); docs dist.md choice 8

## V4 (defect)

**Where:** packages/dist/bundler/src/open.ts:68-80; src/statement.ts:38-41

`openRelease` throws for what a settings file holds, and takes settings that are not in the known form. `agrees` checks five fields and then asserts the whole type.

**Evidence:** Probe, statement re-signed by the trusted key: bindings [null] gives TypeError; settings with no containers, images or module and requestLogs true open; a container with shell true, logs true and an unknown policy opens. It needs a trusted key's signature, so it is a promise broken and not a way in.

**Breaks:** contract.ts `openRelease` ("Never throws for what a file holds"), `release_malformed`; z4kz1j

## V5 (defect)

**Where:** packages/dist/bundler/src/folder.ts:25-33 (placesUnder)

A symbolic link in the interface's folder is left out in silence, so a release is made and can be signed with a page's file missing. The same function lists what images are built from.

**Evidence:** Probe: interface with app.js a link: the release is made without app.js and without a refusal.

**Breaks:** contract.ts `InterfaceFileUnfit`, `assembleRelease`

## V6 (defect)

**Where:** packages/dist/bundler/src/assemble.ts:76-88; src/command.ts:30-35

What is given is not checked where it enters. `interface.unknown` takes any text and is written into the signed settings; a given.json without images, service or interface throws instead of `given_malformed`; publishedAt takes `https:host`, a leading space, spaces in the path and a user with a password, and is written into the main program; `source.commit` takes any text; an image record of an unknown name, a malformed builtFrom beside it, or two records of one image are taken, the first winning.

**Evidence:** Probe: each case above was MADE or threw a TypeError.

**Breaks:** contract.ts `GivenMalformed`, `ReleaseGiven`; z4kz1j; 19f91f

## V7 (defect)

**Where:** packages/dist/bundler/src/assemble.ts:49-50,98

Interface files under `public/` at addresses the main program answers by itself are not refused, so they ship and are never served. Only `api/` and `release/` are held.

**Evidence:** Read, not run: app/plane src/program.ts isObjects sends /public/logo, /public/keys, /public/files/..., /public/checker/program and /public/specifications/... to the store object.

**Breaks:** contract.ts `InterfaceFileUnfit` ("stands where the program answers by itself")

## V8 (gap)

**Where:** packages/dist/bundler/src/open.ts:101-103

statement.txt is compared as decoded text, and decoding drops a byte order mark, so a statement.txt that is not the signed bytes opens. Whoever checks it with ssh-keygen gets a failure.

**Evidence:** Probe: statement.txt with EF BB BF before it: opens ok.

**Breaks:** open.ts's own comment; tb4xce; kak2av

## V9 (gap)

**Where:** packages/dist/bundler/src/open.ts:114-119

The main script's signature and the statement's may be by two different trusted keys when a release is opened; only `completeRelease` refuses it. `OpenRelease.key` then names a key that did not sign the main program.

**Evidence:** Probe: main signed by a second trusted key: readAll ok.

**Breaks:** contract.ts `OpenRelease.key`, `SignersDiffer`; t1np75 (the recovery key signs one release only)

## V10 (gap)

**Where:** packages/dist/bundler/src/stale.ts:11-22; src/folder.ts:18-23; src/command.ts:52-55

Files that no list names are never told. `assemble` into a used folder leaves old files and old signatures there, to be published with the new release, and `staleFiles` answers that the release is exactly what its source makes.

**Evidence:** Probe: pdf-worker/evil.js added to a release's folder: staleFiles answers []. The leftover after `assemble` is read from the code.

**Breaks:** contract.ts `staleFiles` ("none where the release is exactly what the source makes"); zfq92v

## V11 (gap)

**Where:** packages/dist/bundler/src/assemble.ts:90-103

Any file in the interface's folder is published, hidden files and source maps among them, on every team's public address.

**Evidence:** Probe: .env and a.js.map in the folder are in the release.

**Breaks:** contract.ts `InterfaceFileUnfit`; c08514's intent for credentials

## V12 (gap)

**Where:** packages/dist/bundler/src/assemble.ts:312-317

notice.json is written from the notes as given, so a field the signature does not cover is published in it.

**Evidence:** Probe: notes with extra:"unsigned" gives notice.json with that field; the signed statement does not hold it.

**Breaks:** kak2av; contract.ts `Signed`

## V13 (gap)

**Where:** packages/dist/bundler/src/images.ts:67-68

`builtFrom` leaves out every tsconfig.json, though the AI tester's Dockerfile copies its container folder whole, with that file. A change in it is not seen as stale.

**Evidence:** Read: fleet/ai-tester/container/Dockerfile:19 and its dockerignore let the file in.

**Breaks:** contract.ts `ImageToPublish` ("the digest of all that it is built from")

## V14 (gap)

**Where:** packages/dist/bundler/src/images.ts:118-133; docs/engineering/slices/contracts/dist.md (release workflow row)

Nothing reads a published image back. `assembleRelease` believes the record's digest, and the workflow's steps have no look at the registry, so a wrong digest is found only at a team's install.

**Evidence:** Probe: a made-up digest sha256:ffff... for a named image was taken and the release made.

**Breaks:** kak2av; zpfv0m; 8fkk1v

## V15 (gap)

**Where:** packages/dist/bundler/test/open.test.ts; test/release.test.ts

Promises with no test: settings or making that do not agree with the statement (`release_malformed`), a missing notice in `completeRelease`, the `complete` and `check` commands, `binding_unmet`, `keyholder_refused`, `control_failed`, and a refused program named in `assembleRelease`. The package says the three codes can't be brought about, but settings that disagree can be, by signing them again.

**Evidence:** Read; the probe behind V4 brings the settings case about with the tests' own signer.

**Breaks:** 2nzkzj, z0v3vz; contract.ts refusal codes

## V16 (gap)

**Where:** packages/dist/bundler/test/release.test.ts:136-143; test/open.test.ts:113-129

Two tests prove less than they say. The same bytes "in whatever folder" is shown for a whole release only by building twice in one folder and searching for its path. That a Worker can open a release is shown only by bundling it, never by opening one in workerd.

**Evidence:** I built the release from a copy of the checkout in another folder: all files the same, so the promise holds today and only its test is weak. Opening in workerd was not run.

**Breaks:** z0v3vz; contract.ts `assembleRelease`, `openRelease`

## V17 (defect)

**Where:** packages/dist/installer/contract.ts:211-222,354-406

Nothing stops an update to an older release. A copy running a newer release than the installer holds can be sent through `update` with that older version; no stop code exists for it. The older main program then refuses a store whose tables were moved on, so the team's copy stops working.

**Evidence:** kernel/store/src/bind.ts:195 throws MigrationRefused when a table has more steps than the program knows. `Copy.version` can also be not known, which the contract doesn't treat.

**Breaks:** old rulings K3158 (no-downgrade checks); t3j48v; b4tx0j

## V18 (defect)

**Where:** packages/dist/installer/contract.ts:279-284,335-351

The probe credential has no consistent life. `serving` (step 9) needs it to read what each part serves, while `once`, which holds it, belongs to the last step, and the installer keeps nothing between requests. An update draws a new one by CLAUDE.md rule 5 and dist.md, but `once` is null for an update, so the founder's saved credential stops working and nobody is told or given the new one.

**Evidence:** Read: contract.ts:335-338, installer/CLAUDE.md rule 5, dist.md "What others must do", first row.

**Breaks:** r39y0h, 5msw7y, t3j48v

## V19 (defect)

**Where:** packages/dist/installer/contract.ts:259-266,331-352

A member whose files were not as signed, or whose upload failed, ends in `Finished`, the same answer as full success, and the copy is marked finished. An update also goes on when a file of the release fails its check.

**Evidence:** Read: `Without.why` "files" covers files "not as were signed"; `Finished.without` carries it.

**Breaks:** r5n5sz (neither install nor update reports success over it); hz5wpf (a release that fails a check of its bytes is not installed)

## V20 (gap)

**Where:** packages/dist/installer/contract.ts:205-222,319-326

Going on after a stop is promised only for "the same plan", which lives in the browser alone. Nothing says what happens when the founder comes back from another browser, or with another place, level, profiles or `forCopy`, to a half-made copy: `Copy` does not tell what it was begun with, and no code refuses a differing plan. The place can never be changed afterwards.

**Evidence:** Read.

**Breaks:** bs3rhx, r1vgyv, fk45kv

## V21 (gap)

**Where:** packages/dist/installer/contract.ts:270-272,376-377

The lock has no end stated. A founder who closes the browser for good leaves it taken, and anyone else is stopped by `other_install_runs` with no act offered.

**Evidence:** Read: it is given up only in `hand_over`.

**Breaks:** bs3rhx; r67dz0; p5p0rd

## V22 (gap)

**Where:** packages/dist/installer/contract.ts:186-203,248-257

No answer carries what the copy will cost: not Workers Paid, not storage, not containers, not up to 2 GB of images for each AI provider's program chosen. The page has no code to say it from before the founder agrees.

**Evidence:** Read: no field of `Offers`, `Checked` or `Plan` is about cost; dist.md gives the 2 GB and 50 GB figures.

**Breaks:** 98qqtz (what it costs), 3wfedb; the task's "a cost to the team that it isn't told of"

## V23 (gap)

**Where:** packages/dist/installer/contract.ts:186-203,213; packages/dist/bundler/contract.ts:138-142

The bundler says that whoever installs supplies the file and digest of a program given out only as a file, but the installer's contract has no way to take them, and does not say that such programs are left out or tell the founder so.

**Evidence:** Read: `Plan.aiPrograms` is names alone.

**Breaks:** contract.ts `ReleasedImage.supplied`; th776m's rule that absences are not silent

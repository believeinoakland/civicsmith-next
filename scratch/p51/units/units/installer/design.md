# The installer, on paper (30 December 2026, for Port #36)

Read on `main` at 8d38fa494. Nothing was run, built, deployed or asked of a Cloudflare account. Three kinds of source stand behind what is said of Cloudflare, and each is named where it matters:
- **measured:** by the old installer on a rehearsal account (its `ready.mjs`, `steps/probes.mjs`), or in `docs/harvest/measurements/container-headers`;
- **read in Cloudflare's own programs:** `wrangler` 4.177.0 and `cloudflare` 7.5.0 from npm, today. Its documentation site is closed to this machine;
- **to be tried:** everything in §5's second table.

The look and most sentences exist: the approved design draws every state (`SCR.install`, `SCR.update` in the old `ux-substrate/screens/mock-screens.js`; drawn by `tools/design/draw.mjs install` and `update`), and the old `setup-words/rows.mjs` has the sentences (`screen.install.*`, `installer.*`). They are taken over, with "group" as "team", and without what no longer holds (the last lines of §1).

---

## 1. What the member does and sees

### Installing: the first four steps of "Set up and claim" (`dbccz9`)

| | The founder sees and does | What goes wrong, and the way on |
|---|---|---|
| **A. Create your Civicsmith team** (`/`), step 1 of the wizard, `g4gssw` | "Two choices here, then Cloudflare." What is needed: a Cloudflare account on Workers Paid ($5 a month, with a payment method), belonging to the team and not to one person; about twenty minutes; no AI account. Then: "Do you already have a Cloudflare account?" **Yes** goes to B. **No, or I'm not sure** walks four short pages: open the account and confirm its email; choose Workers Paid and add a payment method; turn on R2, the storage; sign in and choose Allow. Each says why, what it costs, and has a button to Cloudflare's own page; six questions people ask stand beside each | Any page can be left: the address remembers the page (`#guide-2`), and nothing is lost |
| **B. Your choices**, step 2, `48g26k` | **Short name**, typed; "It can never be changed, by you or anyone, without setting up your team's Civicsmith again", and a full dialog naming what was typed. **Places** whose rules apply, none ticked; none is a choice, and the page says what it means. **Where the record is kept**: "Near you: western North America", a hint for speed, said to be no promise; "Keep my data in this region" once a release can do it, and until then shown as not yet available. Said before the choice: it can't be changed later. **Level**: Team; the other two "not yet available". **AI providers' own programs**, by name, none ticked, up to 2 GB each; those given out only as a file are named as not offered. **"Are you putting a team's copy back?"**, in a fold: then no place is asked | A name that isn't lower-case words with hyphens, or is too long, is said at the field. Location unreadable: no region is named |
| **C. Let this installer into your Cloudflare account** | What Cloudflare will ask, line by line in plain words, and why; which lines may be declined and what is then missing. "Whoever can sign in to this Cloudflare account controls your team's Civicsmith", with the practical steps (`k9xjjb`). Button: Continue to Cloudflare. The founder signs in there and presses Allow | Declined: "Permission was not given, so nothing was created", and the button again. The permission lacks a needed line: says which, and asks again. Ended half-way: "Cloudflare needs you to approve again", and the work goes on from there |
| **D. Choose the account** (only if several) | Each by its name, with a button | |
| **E. This account already holds a Civicsmith** (only then) | What is there: its team's name if it tells, its address, its release, whether it was finished. "If it is your team's, ask its administrators before you choose." Three ways: **Update it. Install alongside it. See what removing it would delete.** One begun and not finished: **Go on with it**, by the choices it was begun with, or remove it | A copy that doesn't answer: "not known", never a guess. The short name taken: a free one is offered |
| **F. Check my account** | Button. Then ten lines, each Ready, Not ready yet or Couldn't tell: sign-in, plan, payment method, containers, room, short name, the account's name in addresses, every part of the release, (update only) what the copy holds, nobody else installing. Below: what it will cost, by Cloudflare's own price pages; what this Civicsmith will be without. **Install now** opens only when every line is ready | Each line says its own mend with a button to the exact Cloudflare page, and "Check again". No name in addresses yet: a field, "Treat it as permanent", Use this name. Couldn't tell is not ready: "Check again in a moment" |
| **G. Setting up your team's Civicsmith**, step 3, `36fjkr` | The steps as they happen, each with done, already done, left out, or working and for how long. "This takes a few minutes; leave this page open" | Closed or lost: opened again, "Continuing where it stopped. Nothing already done is done again." Cloudflare slow: "Trying again, for up to 5 minutes". A lasting stop: what stopped, whether anything was made, one button |
| **H. Your team's Civicsmith is ready**, step 4, `sp4dkj` | What was checked; the address; **the one-time password**, "save it now", shown once, with a button to copy; in a fold the key for a monitoring service, shown once; who controls this Civicsmith | A part failed: the heading is "Not complete yet", never "ready"; each part is named with what the team can't do without it, and "Try those again". The page closed before the password was saved: the same choices draw a new one, as long as nobody has claimed |

**The hand-over.** "Continue to your team's Civicsmith" opens the team's own address at `handedAddress("claim", password)`: `/setup#<password>`. What stands after `#` is sent to no server; `ui/shell` takes it out of the address at once, and `ui/entry` fills it into "The one-time password" (`setup.ts`, `address.secret`). Both ends are on `main` and fit each other. Step 5 of the wizard, `mxzd2f`, begins there.

### Updating (`/update?version=<version>&name=<short name>`, `hmxbe5`)

1. An administrator sees in Settings › Updates that a release is ready, reads its notes, and presses **Update**; or, if somebody else holds the Cloudflare account, copies the link for them.
2. "For whoever holds your team's Cloudflare account": the release running, the release chosen, "this page installs that release and no other"; AI providers' programs, those there already ticked and fixed, the others offered.
3. Continue to Cloudflare; Check my account; the steps; "It runs release 0.84.0; it ran 0.83.0. Every record, member and setting is as it was", and the way back.

What goes wrong: the version asked for isn't the one held here (`version_other`: "Choose again in Settings › Updates"); the copy already runs a newer one (`version_older`); what the copy holds can't be read (`held_unreadable`). All three change nothing. A stop later says that the team's Civicsmith runs on, and with which release.

**Putting off and skipping** happen in the team's own Civicsmith and not here (`x9nkj5`): "Not now" leaves it for that administrator; "Skip this version" takes a reason. The installer keeps and knows nothing of either. No package does this today: §4, row 4.

### Removing
What would be deleted for good, with the number of files; "The installer keeps no copy: export first"; the short name typed; then each thing as it goes, and what is still there if Cloudflare refuses one.

### Sentences of the old one that are not taken
"Civic groups"; "No Claude account" (now: no AI account); that a payment method is all R2 needs (it needs its own checkout: measured, code 10042); that the probe key "reaches only a separate test store" (it asks which release each part runs, and nothing else); that the update finds a team's name for it to record.

---

## 2. Where it runs, and what it holds

**One Worker of Civicsmith's own,** with nothing bound and no log of requests. It carries one release inside it. Its page runs in the founder's browser. It reaches Cloudflare, the copy's own address, and Docker Hub.

| What | Where it is | How long |
|---|---|---|
| The founder's choices | their browser (`localStorage`), sent with each request | until the work is done |
| The proof that begins a sign-in (PKCE) and its state | a cookie no script reads | 15 minutes, one use |
| **The permission** | a cookie no script reads, `__Host-`, Secure, SameSite Strict, no Max-Age | its own short life; `end` and the last step give it back to Cloudflare and clear it |
| The work's own credential, which asks the copy which release each part runs | a second cookie of the same kind, and a secret of the copy | taken from both at the end |
| How far the work is | the account: §3, 2 | until the work is whole |

**Nothing of it is kept or logged, and this is by structure and not by promise:** no binding means nowhere to write (`6y1stn`, held by a test); `console` is used nowhere in the package; one module alone (`src/cloudflare/call.ts`) opens the cookie and writes the `Authorization` header, and what it gives back holds Cloudflare's code and message, stripped of anything that equals the permission. Cloudflare's redirect brings a one-use code in the address; it is worth nothing without the proof, and the answer is a redirect to `/`, so it is in no page and no history.

**What is asked of the team, and why.** The names are those the old client was registered with; the last three are to be read from Cloudflare's own list.

| Permission | Why, in the page's words | May be declined |
|---|---|---|
| `account-settings.read` | to show your accounts by name | no |
| `workers-scripts.write` | to put your team's Civicsmith's programs in the account | no |
| `workers-r2.write` | to make its two stores for documents and evidence | no |
| `containers.write` | the file scanner, the safe view, fetching web pages | no: without it fetching a page is impossible |
| AI gateways, write | so that no log keeps what is asked of an AI or searched for | yes: then no AI and no search by a pasted key |
| `account-logs.read` | to check that no log records who opens which file | yes: that line then says it couldn't tell |

It never asks for billing, a password, a token or an account number. **The connection to an organization's own network** (`connectivity-directory.bind`) is in the contract's list and is taken out: nothing in `Plan` can name such a connection, so leave would be asked for nothing.

---

## 3. The contract against today's `main`

The shape holds: one step a request, the account as the only memory, the codes. No notice is open on it. What has to change, all of it in unit 1:

| # | In the contract | Today |
|---|---|---|
| 1 | The credential that asks which release each part serves (`StepName` 9, `Finished.once`); `OWED.md:249` and `dist.md` say it may ask **`own_facts`** | **Wrong op.** `own_facts` is a member's own handle and rights (`kernel/members`). The parts' builds are answered by **`instance_report`** (`kernel/instance`). Whoever built the row as written would have made a key that can't ask the one question |
| 2 | "The installer writes the plan there with the first thing it makes" | Not said where. Decided in §7, 1 |
| 3 | `Copy.version`, read from the account | The main program is bound to no `VERSION` (the build is inside it), so the installer writes the release beside it itself |
| 4 | `Copy.claimed` | No copy tells it to a stranger, and none may be asked with a credential. Known only through the work's own credential; else `known: false`. A third reason is needed beside `silent` and `older`: `untold` |
| 5 | `Copy` | Has no name of the team, which the page shows (`3xrp5p`). A stranger may read it (`read_team_page`): add `team` |
| 6 | `Plan` | No field for the account's name in addresses, though the check `address` says that it "can be given one" and the canon has the act (`7n78m9`). Add it, to an install alone |
| 7 | `PERMISSIONS` | `network` goes (§2) |
| 8 | `Removal` | Lists programs, containers and file stores. A copy also has two AI gateways and images in the account's registry: add both. AI providers told to the gateway belong to the whole account, may serve another copy, and are left and named |
| 9 | `CLAUDE.md`, rule 5, "a secret already held is never replaced" | Silent on one that a new release adds. The main program had three drawn keys and has four since (`LINK_KEY`). An update draws what the release needs and the copy lacks |
| 10 | Rule 2, "what is put up is what the release's settings say" | A gateway's settings in the release are four; Cloudflare's own library sends three more when it makes one (`cache_invalidate_on_update`, and the two limits of rate). The release has to say them (`slice/web-search`, `dist/bundler`) |
| 11 | `Without.why: not_called_yet` | No member is so today: all nine are called. Stays |
| 12 | `StepName` 8, `address` | The address is known before anything is made (`<short name>.<account's name>.workers.dev`), so every program is told of it at its first upload; the step only opens it. A copy with a host of its own keeps it |
| 13 | A thing in the account that carries the copy's name and that the release doesn't know (old F11) | No place to say it. Add `Checked.strange`: names only; it is left where it is and stops nothing |
| 14 | `KEY_STORE`, `KEY_STORE_TOKEN` of the keyholder | Nothing in the contract asks for that lasting permission, though `7n78m9` and item 534 say the installer's page does. And the two go together: `KEY_STORE` without the token makes the **whole keyholder** answer `not-installed` (`fleet/keyholder/src/settings.ts:55-57`). So the installer leaves both out at a new copy, and keeps both at an update. Who asks: §7, B |

**Beneath it, since 23 December:** `dist/bundler`: all nine members called, the assistant bound to the main program and back, the gateways' `providers`. `app/plane`: `KEYHOLDER_ADDRESS`, `LINK_KEY`; the claim may stand on a copy to be put back (`s-first-in`), so `forCopy` leaves out `PROFILES` alone. `kernel/store` still knows no jurisdiction, so `keptIn` stays empty. Cloudflare now takes a class's containers in the upload itself (`containers`, with images by name), and names the policy `durable_object` where a release writes `durable-object`: translated in one place.

**Canon entries that no longer fit,** for Arch: `gb4xz2` (one AI credential of the team's as a secret of the main program: no such binding exists; the keyholder and the gateway replaced it); the comment in `kernel/ops` that a probe's class "is not decided"; and `7n78m9`'s line on the keyholder's permission, if B below is taken.

**Found on the way, raised as `naabq7n28`** (flaw, `app/plane`, `mainProgram`): nothing outside the tests ever calls `record_team`. A newly installed and claimed Civicsmith says for ever on its front page that it isn't set up, and can sign no case and no complete copy. The mend: the claim of a new copy records the short name. It blocks the trial's value, not the installer's code. It would also be met in the first internal walk, unless the walk calls the op by hand as the tests do.

---

## 4. What other packages owe

| | What | Whose | Size | Blocks |
|---|---|---|---|---|
| 1 | **The probe's credential.** `kernel/ops`: a caller class `prober`. `kernel/credentials`: two tokens resolved to it, `startCredentials` taking them as it takes the operator's. `kernel/instance`: `instance_report` admits it. `kernel/members`: one look, whether the copy is claimed, for this class alone. `app/plane`: `PROBE_TOKEN`, `WORK_TOKEN` in `Installed`. `dist/bundler`: two rows and two names in `InstalledSecret` | the kernel's owner by Arch's parting; `app/plane` and `dist/bundler` ours | ~6 KB, but it changes the kernel's contracts, on which nearly everything rests: land it with another kernel change, never alone | **"done"** in a real account. No unit of the installer's own |
| 2 | `naabq7n28`: the claim records the team | `app/plane` with `kernel/members`, `kernel/instance` | ~1 KB | nothing here |
| 3 | A gateway's three other settings | `slice/web-search`, `dist/bundler` | small | step `gateways` in a real account |
| 4 | **The daily look for a newer release** (`feywyd`), each administrator's "not now" or "skip, with a reason", what was installed and when, its item in the feed; then Updates' missing half (`ui/settings`), the installer's address in `Release`, and the wizard "Update your team's Civicsmith" | nobody's package. *Recommend* a new small one, `slice/release-watch`: neither the installer (it holds nothing of a team's) nor `app/plane` (it holds no rules) can | ~25 KB code, ~8 KB screen, ~5 KB words; its contract drawn first | updates begun from the copy. The update itself, by its link, needs none of it |
| 5 | The record in a jurisdiction, `eu` or `us` (`0gq1va`) | `kernel/store`, `app/plane` | small; the file stores and Cloudflare's side can do it | that one choice, shown as not yet available |
| 6 | The keyholder's lasting permission | `fleet/keyholder`, `ui/ai`, `ui/entry`, if B is taken | ~6 KB | pasted AI keys only |
| 7 | Whether this is a test Civicsmith, stated by `Release` | `dist/bundler`, `app/plane`, `ui/interface` | small | nothing here |

Nothing in rows 1 to 7 stops units 1 to 7 below from being written and tested here.

---

## 5. What can be tried here, and what only in a real account

**Here, with stand-ins:** a Cloudflare account kept in memory (accounts, Workers with bindings, modules and versions, objects' classes, stores, container applications and rollouts, gateways, assets, registry, OAuth, codes as measured, slow and failing answers); a copy that answers `instance_report`; a made-up release, signed by a test's own key; the installer run in workerd; its pages in Chromium. The image maker's reading of a Dockerfile, its hashes and its pushing, against a stand-in registry. Every wait goes through `InstallerReach.wait`, so no test sleeps.

**The old installer's 26 situations.** Each is one named test (S and F are its ids), but for two that are not the installer's:

| Unit | Situations |
|---|---|
| 2 | S1 (what is there), S4, F4, F6 |
| 3 | F2, F3, F7, F9, F11, and "nothing is made before every line is ready"; F5 for the check of the images |
| 4 | S3, S7, S13 (an image that can't be pulled), F8, F10, F13 |
| 5 | S5, S8, S9, S12, F1, F12, S1 (removing) |
| 6, 7 | S2 (memory at real size, 7); S10 (words, 6) |
| Not here | S6 (no daemon: there is none by construction), S11 (a changed image keeps its old digest: `dist/bundler` refuses it, tested there) |

Two are answered otherwise than the old one did, by later canon: **F12,** the installer never records the team at an update, and says that it is owed (`462r48`); **F13,** a file that isn't as it was signed stops all before anything is made (`fk45kv`), where the old one left that part out.

**Only in a real account,** so only listed. It belongs to the trial installation or after it; **Bob is told before that,** item 454 allows one trial within its limits, by direct deploy and not by the installer, and 454 itself says that a throwaway account "is worth its trouble later, when the installer itself is tried".

| To be tried | Why it matters |
|---|---|
| The image maker: that a container from Cloudflare's own Debian image, started with a program of ours, can unpack a base, run steps in it as root and push the result | **The largest unknown.** Without it a new copy can't fetch a web page. That such a container starts with no image of ours pushed, with Node in it, is measured |
| The permissions' ids; whether gateways and custom providers are among them; how long a permission lasts; that it fits a cookie (4 KB); that giving it back works | the sign-in |
| Which code Cloudflare gives a declined permission, for gateways and logs | the words of a stop |
| That a program may be bound to an entrypoint of one that is there, and to classes with containers in one upload | the three acts (`j89ef9`) |
| Whether one PATCH of a Worker's settings changes three secrets at once | §7, 3 |
| How many calls Cloudflare allows in five minutes | §7, 2 |
| Memory at a real release's size on Cloudflare's own machines | here only workerd's is seen |
| First start of a new copy; a container still on the old image after an update | the bounds of waiting |

**Bob's own acts before the installer can be used by anyone,** all known (`OWED.md`, "Only Bob can do"): the public OAuth client on a verified domain, which can't be undone; the installer's address; two more repositories at Docker Hub; his approval at the release key.

---

## 6. The units

Each for one worker, on one branch each. Files are of `packages/dist/installer` unless said. Sizes are of code, then of tests. Every test file is small and of its own, runs first by `pnpm -w once`; the package's one `pnpm check` comes when all is read. The package then runs things in workerd and Chromium, so its `turbo.json` names `CHECK_HOST` and its suite is left to `ci`, as `ui/shell`'s is.

| Unit | What | Files | Size | After |
|---|---|---|---|---|
| **1. The contract mended** | §3, all rows; `OWED.md` and `dist.md` put right | `contract.ts`, `CLAUDE.md`, `test/contract-types.ts` | 32 → ~37 KB | |
| **2. Cloudflare, asked** | Calls with back-off and codes; the sign-in, its cookies, giving it back; the names of a copy's things; reading what an account holds (`look`); the stand-in account | `src/cloudflare/{call,codes,names}.ts`, `src/permission.ts`, `src/account.ts`; `test/world.ts`, `permission`, `account` | 28 + 45 KB | 1 |
| **3. Check my account** | Ten lines, limits, costs, the lock, the account's name | `src/check/{plan,room,parts,costs}.ts`, `src/lock.ts`; `test/check`, `lock` | 20 + 25 KB | 2 |
| **4. Putting it up** | Stores, gateways, secrets drawn, a program with modules, files, classes, containers and schedule; the three acts; read back; what stands already | `src/put/{form,assets,bindings,secrets,containers,gateways,program}.ts`, `src/work/{state,begin}.ts`; `test/put-main`, `put-members`, `again` | 45 + 45 KB | 2 (3 beside it) |
| **5. Ending, and removing** | Serving, logging, hand-over, going on again, removal; the addresses joined into `installer` | `src/work/{serving,logging,hand-over}.ts`, `src/remove.ts`, `src/program.ts`; `test/ending`, `resumed`, `removal`, `door` | 28 + 35 KB | 3, 4 |
| **6a. The pages: installing** | A to H, by the kit of `ui/shell`; the words | `src/page/{start,asks,ready,choices,account,check,work,done}.ts`; `edge/words/src/words/install-screens.ts` (~35 KB); `test/page-install` | 45 + 15 KB, words 35 | 1 (beside 2 to 5) |
| **6b. The pages: what is there, removing, updating** | E, removal, `/update` | `src/page/{held,remove,update}.ts`; `test/page-update` | 20 + 10 KB, words 10 | 6a |
| **7. Built and carried** | The Worker with the release in it, compressed; `releaseToEmbed`; its configuration; the command that builds it; memory at a real release's size | `src/{worker,carried,configuration}.ts`, `build/`; `test/carried`, `configuration` | 12 + 15 KB | 5, 6a |
| **8. Images made in the account** | The maker: a throwaway Worker with one container; reads the release's Dockerfiles (their eight instructions and no other, else refused), holds each hash, pushes by a credential of 15 minutes, is removed | `src/images/*.ts`, `maker/*.mts`; `test/dockerfile`, `maker` | 40 + 25 KB | 4 |

**Order:** 1; then 2 with 6a beside it; 3 and 4 beside each other; 5; 6b; 7; 8 last. In all ~240 KB of code, ~215 of tests, ~45 of words: nine workers. `OWED.md` says "first, prove the helper". It can only be proved in a real account, so it can't come first now; 8 is last and stands apart behind one function, so that if the trial shows another way is needed, nothing else changes. *Tradeoff:* 40 KB may be written anew.

**Each unit is read by somebody else before it merges.** Unit 2 (the permission) and unit 5 (removal; the password) are read anew until a reading finds nothing.

**Tests the canon or the contract ask for beside the 26:** the configuration binds nothing (`6y1stn`); no credential in any address, page or refusal, over a whole install (`c08514`, `r39y0h`); a release by no key on the list is refused (`ga2tfk`); two copies in one account touch nothing of each other's (`hcz2z9`, `ye16js`); an update restates the place and draws no held key again (`dcadhk`, `49xw68`). No other test, check or report is added.

Before unit 6a merges: `nebxk0z4n` on `edge/words` (four sentences of the case's screens) stands open, and closes with whoever has the case's words.

---

## 7. Decisions taken, each to be overturned

1. **The plan stands in a small Worker of the copy's own,** `<short name>-installing`, with no address: the plan, and which version of each program was read back. It is made before the stores and removed when the work is whole. *Against:* one more thing in the account meanwhile. The other way, a file in the copy's own store, would put something of the installer's among the team's evidence.
2. **A program's bytes are read back once, as it is put up,** and Cloudflare's own id of that version is kept in (1). Later requests compare the id, not six megabytes. *Against:* it trusts that an id never names other bytes. The last step but one compares everything once more.
3. **The end is one change:** the password, the founder's key, the work's own credential taken out, and the mark "finished", in one request; then (1) is removed. *Against:* if Cloudflare allows no such change at once, the mark goes last, and there are four requests.
4. **Names:** `<short name>` for the main program, `<short name>-<member>`, `<short name>-captured`, `-published`, `-ai`, `-search`, as `dist.md` has the trial's. A short name that ends in one of these endings is refused (a team `harbor-agent` would be the assistant's worker of `harbor`), and so is one over 48 characters (63 is the most for a name in an address, and `-archive-worker` takes 15). *Against:* a few names nobody can have.
5. **The account's one lock is a Worker of a fixed name,** as the old one's was. *Against:* a trial that may touch only its own name (`vvgegp`) has to be allowed it, or be made without it.
6. **The pages are drawn by `ui/shell`,** started with the installer's own screens, and the page itself answers the shell that nobody is signed in. *Against:* the shell thinks it speaks to a team's program; a change there of what it asks at its start is met by the installer's page test. The other way, a door of its own in `ui/shell`, needs its contract, which has 220 bytes left before it must be split.
7. **The installer's words are in `edge/words`,** in a file that no reader of a public page is sent. *Against:* 45 KB more for a member's first load.
8. **The release is compressed modules of the Worker, unpacked one at a time.** *Against:* whether Cloudflare counts the packed ones in the 128 MB is not known. If it does, the way out is smaller pieces, not a store, which would be a binding.
9. **A name in addresses that the account lacks is registered only by its own button,** and never as part of "Install now". *Against:* one more press.
10. **What stops a member's containers from starting** (an image that can't be pulled) is read from the application, and leaves that member out, as the old one did. *Against:* up to five minutes' wait.
11. **The optional `private_network` binding is left out and named** until something can say which connection. *Against:* an organization's own scanner behind a tunnel can't be used yet; one that Cloudflare reaches can.
12. **The browser's image is made in the account, as `ef9gr8` has it,** though a finished image copied from Docker Hub to the account's own registry needs no maker at all. *Against:* the largest unknown stays. If the trial shows that the maker can't work, copying is the way back for the browser alone, after its publisher's terms were read: the engine is Google's own build.

### Truly Bob's: one, and it blocks nothing before pasted keys are tried

**B. Who makes the lasting key by which a pasted AI key is stored?** On `7n78m9` and `x25wvn`. *Not raised in the viewer yet: that is the coordinator's, and Bob is told nothing before.*

*Context.* When a team pastes an AI key, one small program of theirs, the keyholder, puts it in Cloudflare's own safe. For that it needs a lasting key of the team's account, with two rights: over the account's AI gateways, and over its safe. Item 534 settled that the keyholder has it, that a team is told how far it reaches, and that it may decline. Nobody has settled who makes it. Two of his rules pull apart: the installer does everything and asks no technical knowledge (`b4tx0j`), and the installer works under a narrow, short permission and never asks for a token (`dcq61x`, `zadfe4`).

| | What the team does | Cost |
|---|---|---|
| **1. The installer makes it** | Nothing but one more line on Cloudflare's Allow page | That line is "may make keys for this account". While the install runs, the installer could make a key for anything in the account. Whether Cloudflare lets such a program ask for that isn't known |
| **2. The team makes it, when it first wants to paste an AI key** | About two minutes, led by Civicsmith: a button opens Cloudflare's page with both rights already filled in; press Create, copy, paste into the keyholder's own form. Neither the installer nor the main program ever sees it | One more thing to copy, for those teams only. A small change in the keyholder, which today takes it only from its installation |
| **3. Nobody: AI keys are typed in Cloudflare's dashboard** | Each key, by hand, in Cloudflare | The poorest for the member |

*Recommend 2.* No permission wider than an install needs; a team that uses no pasted key never meets it; and it can be tried without anything unknown. The canon's screen of the install then loses its line, and "The AI assistant" in setup gains it.

Looked at and found settled, so not asked: which programs come with a new copy (453); a trial (454, 457); what happens at an update that lacks a team (`462r48`); region and level (`0gq1va`, `aw62az`); the browser tool's stores (377).

---

## 8. `app/browser-tool`: what is left

`tool/browser-capture` is done: the manifest, what runs in the page (~88 KB), the press, the receiving side, all tested in Chromium. The team's page that receives a copy (`/give`, `ui/entry/src/give.ts`) and the tool's words (`BROWSER_TOOL_WORDS`) are on `main` too. Left is the package itself, which doesn't exist: the one script the manifest names (`pressed.js`), binding the browser's own functions to `ToolHost`; the tool's page (this team's address, what is taken, what it costs, give); `_locales/en`, icons; a build for Chrome, Edge, Firefox and Safari, without `keepNames`; a test in Chromium of the built tool. About **20 KB of code and 15 of tests: one unit, one worker,** resting on nothing of the installer's. After it, not here: a try in Firefox, Safari and Edge; Firefox's fixed id, which waits for the publisher's name; Safari's app. It goes to no store until Bob says so (item 377), so few can use it before then, and a saved page does the same for everyone: it can come after the installer without loss.

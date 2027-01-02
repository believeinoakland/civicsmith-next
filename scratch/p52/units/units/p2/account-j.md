# P2, unit J: what was built
Worktree /home/user/br-p2-j, claude/br-p2-j, from 11edbdc3c0. Two commits, **read by nobody but their writer:** 07dc4fb9c2 (app/plane, the comment in kernel/credentials, e2e's entry), 7b66cbb2b1 (dist/bundler). **No test was run, and the page wasn't built once.** Type checks pass: app/plane, dist/bundler, e2e/journeys with their tests; the only errors shown are ui/action's, which wait for A. Biome and parse.mjs are clean. package-keys names two lists that this unit doesn't touch: found/ai-gate, found/register-files.

## Decisions
- **The door is shut by one list.** `FILE_KINDS` (src/paths.ts) is now what the door goes by; before, it went by the table of openers. `lawyers_file` stands in the type, the table and the fields, and not in the list, so asked for it answers 404 `path_unknown`, as an address that never was.
- **Two pieces are held back, not one.** fingerprint.md says the last that the writer yields. That is only the end of the web page (`</body></html>`), without which the file still opens: a member could have had a readable file with no fingerprint. Held back are the last sealed page and that end. It rests on the writer yielding them as its last two (writer.ts); whoever changes that changes `HELD_BACK`.
- **The release's page is read before the package is asked,** since `lawyersFile` records and tells a download before it returns. Where the page is missing, or is the first page that the platform answers in its place, nothing is recorded, and the answer is `failed`.
- **What breaks a file off is told to nobody:** one sentence of ours, without the cause, in place of any error on the way.
- **The digest** by `sha256Hasher` of found/formats-container (the platform's own stream), not node:crypto: app/plane's source has no types of Node's.
- **`no-store, no-transform`**, type octet-stream, always an attachment: nothing between may compress or rewrite it.
- **The file's name is `lawyers-file-part-1.html`,** without "of 3": the contract of slice/held-copies says that no answer tells how much there is. The sealed page tells the lawyer.
- **Members are named by their handles.** left-l1 and left-l2 ask for "names": Civicsmith keeps none besides but a cover, which stands beside its handle for administrators alone (0mywrp).
- **The team:** display name with the slug in brackets (j4vjy6), or the slug.
- **Files:** captured, then imported; anything but "absent" throws.
- **The page is `release/lawyers-page.txt`, not .html:** the platform sends an address ending in .html elsewhere, as I know it, and as plain text no browser draws the page there.
- **Licences are found from what is in the bundle,** not from a list of three: each outside package with bytes in it has its LICENSE put whole at the script's head; one without a licence stops the release. Read: each of the three noble packages has one.
- **`awayCredentials`:** the new use is named in both comments. That makes kernel/credentials due, and slice/standing, slice/case-preparation and intake/source-parts, which use the type.

## The three lists of BUILDERS.md
Nothing to enter: no handle in a kernel contract, no type with codes, no op newly asked by a screen. L1 entered slice/held-copies' codes.

## Left-b, left-h, left-s
They give app/plane nothing more: `namesReader` was wired by B already.

## The cases, each act held against its op
**app/plane test/lawyers-file.test.ts** (no op; `givenWhole` alone). Five pieces, two held back: three have arrived when `keep` is asked; `keep` refusing leaves those three; failing after four pieces leaves two, and nothing is kept.

**app/plane test/workers/lawyers-file.cases.ts, first case**
| Act | The op's refusals read | Why it passes |
|---|---|---|
| claim, sign_in, enroll | as `member()` of support.ts and event-known.cases.ts use them | the same arguments; a password sent with a stranger's act isn't looked at (ops door.ts) |
| invite_member (fay) | args.ts `coverAndCapabilities`; members.ts `custodial` | fay administers; both are working capabilities |
| create_project (bo) | projects.ts: session, `create_projects`, name | bo was invited with it; a new name |
| place_hold (bo) | acts.ts `placeRun`: session, `onFor`, from, why, dispute, tell | bo owns the project; `from: null`; both texts short; nobody named |
| ask_for_locked_copies (bo) | acts.ts `askRun`, `askRefused` | the hold stands; fay is another administrator; bo placed it, is active and sees it by `holdFor`; no earlier taking; the reason is short |
| agree_to_locked_copies (fay) | `agreeRun` | administers; has a part without seeing the hold; `asked`; not the asker; a lock by `drawn`; the password goes along |
| 25 hours later, both sign in anew | states.ts: open from 24 hours, for 7 days | a session ends after 15 minutes |
| GET lawyers_file | door.ts `file` | not in `FILE_KINDS`: 404 |
| openLawyersFile, a wrong page | `lawyersPageOf` | throws before the package is asked: no download |
| fay opens | giving.ts `judge` | she has a part, and didn't ask: `not_yours_to_download` |
| bo opens | `open`, `factsOf`, `planned` | open, both there, part 1 of 1 |
| locked_copies_under_way (fay) | `openRun` | an open taking; one download, its fingerprint that of the bytes read |

"The pier" is looked for with its blank, which base64 never has.

**Second case** (`heldFiles`): `openFiles` wants six functions of a bucket, and the silent one has them; `putFile` by the bytes' own digest; a range from 3 on is cut at the end; a `get` and `head` that throw are `files_unavailable`.

**dist/bundler test/lawyers-page.test.ts:** made-up packages in support.ts; the licence's Windows line ends become plain ones; without the file, `build_failed`.

**Changed:** program.cases.ts (the two maps over every kind; the shut one has no malformed cases), support.ts and e2e's entry (`lawyersPageAt`).

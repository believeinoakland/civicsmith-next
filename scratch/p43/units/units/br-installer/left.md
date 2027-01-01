# br-installer: left
Units 1 to 6b are on main (1311, 1312, 1317, 1320, ci green). Of 6b, de171571fe (its reader's mends) was read by nobody else: READ-6b.md.
**Unit 7 is on main (1321), READ-7.md. 6eaba20e42 was read by nobody but its writer.**
**Unit 8, the last: built and read (READ-8.md), branch claude/br-installer-8, worktree /home/user/br-installer-8, pushed, NO pull request (none before joint 38), no test ever run.** Read three times; only 7175801c42 (one expected value in ending.test.ts) was read by nobody but its writer, the third reader. edge/words has three new sentences, so its tests run too. findings-8.md, body-8.md (ready). Next, after joint 38: main in, then the pull request; dist/installer's tests run in ci alone. maker.test.ts rests on no timing any more.
words-look.sh <file> reads the installer's sentences for the words that edge/words' own test refuses ("token", "data", "network" and others): use it for every new sentence. No key of the installer's words may end in `.title`.

**Of 7, for whoever deploys:** wrangler.json is taken by a dry run of wrangler 4.177.0 (READ-7.md); Cloudflare's limit is 64 MiB as uploaded, none once compressed since September 2026; memory at a real size isn't measured, and is proposed to Bob first (447).

**What stands in the way of a real install:** no release names the two credentials (OWED.md, "The probe's credential"); until then the program answers `release_refused`, and the page says so.
Only a real account shows: what dist.md lists; that Cloudflare's addresses `https://dash.cloudflare.com/?to=/:account/...` in the four steps still lead where they should; that the pages where a line is put right do; the logs' place ("Analytics & Logs, Logpush"); beside what was named for units 4 and 5 (tags kept; PATCH of /settings with `inherit`, secrets and tags at once; PUT of /secrets right after an upload; paging by `cursor`; that an empty list comes as a list and not as `null`, which is now unread).
Left out on purpose: who makes the keyholder's lasting key (question qjgj4ejj1).

For whoever builds qjgj4ejj1: pasted keys in the account's Secrets Store stay at a removal, which doesn't name them yet.


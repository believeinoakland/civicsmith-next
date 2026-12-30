# br-installer: left
Units 1 to 6b are on main (1311, 1312, 1317, 1320, ci green). Of 6b, de171571fe (its reader's mends) was read by nobody else: READ-6b.md.
**Unit 7: branch claude/br-installer-7, worktree /home/user/br-installer-7, pushed, NO pull request:** somebody new reads ed0aa577d2 first (findings-7.md), then opens it with body-7.md. NO test of it was run.
words-look.sh <file> reads the installer's sentences for the words that edge/words' own test refuses ("token", "data", "network" and others): use it for every new sentence. No key of the installer's words may end in `.title`.

**For unit 8 (images made in the account):**
- src/images.ts is the stand-in to replace: it exports makeImage (ImageMaker, src/work/work.ts) and images (ImagesKept, src/remove.ts), and src/installer.ts takes them from there. Until then makeImage answers "failed" and images.names answers UNREAD, so a removal is refused.
- Images are named by imageOf. The release's Dockerfiles and their files are its parts of kind image_source; release.read gives each, held to its signature, one at a time.
- Whatever the helper Worker runs has to be carried too: a script built by buildWorker (src/build/built.ts), a module beside program.js. Nothing outside src/build may be Node's.
- Choice 60 of dist.md, the line on images.ts in CLAUDE.md and its rule on Parts go or change with it.
**Of 7, for whoever deploys:** wrangler.json is written from what is known of wrangler and never tried; whether Cloudflare holds a Worker to a size once it is compressed (carried files don't shrink again) has to be looked at in its limits; memory at a real size isn't measured, and is proposed to Bob first (447).

**What stands in the way of a real install:** no release names the two credentials (OWED.md, "The probe's credential"); until then the program answers `release_refused`, and the page says so.
Only a real account shows: what dist.md lists; that Cloudflare's addresses `https://dash.cloudflare.com/?to=/:account/...` in the four steps still lead where they should; that the pages where a line is put right do; the logs' place ("Analytics & Logs, Logpush"); beside what was named for units 4 and 5 (tags kept; PATCH of /settings with `inherit`, secrets and tags at once; PUT of /secrets right after an upload; paging by `cursor`; that an empty list comes as a list and not as `null`, which is now unread).
Left out on purpose: who makes the keyholder's lasting key (question qjgj4ejj1).

For whoever builds qjgj4ejj1: pasted keys in the account's Secrets Store stay at a removal, which doesn't name them yet.

**Unit 7 is read: pull request 1321 (READ-7.md).**
**Unit 8, in work:** claude/br-installer-8, worktree /home/user/br-installer-8, pushed at each step, NO pull request, no test run.
- There: packages/dist/installer/maker/ (runs in the account): dockerfile.ts (reads a release's Dockerfile), registry.ts, layers.ts, within.ts, steps.ts, program.ts (the container's program), worker.ts (the helper Worker), wire.ts (what they say to one another).
- Plan: src/images/ (the ImageMaker and ImagesKept on the installer's side: the registry's leave, the helper put up and taken away, one for each image), ImageMaker given `credential` and `waited` by src/work/carry.ts, ImagesKept given `clear`; InstallerBuild gains `maker` (the two programs carried); then tests, dist.md, CLAUDE.md.
- Tried by hand (make.mjs here): a small Dockerfile over busybox from Docker Hub, all eight instructions, made, sent to a stand-in registry, laid out again. Not a Debian base: this machine's `tar` is one that writes no link that leads to an absolute place, which every Debian base has, and that guard wasn't gone round.

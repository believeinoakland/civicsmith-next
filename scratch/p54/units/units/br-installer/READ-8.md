# br-installer 8: read by somebody new (30 December 2026)
Read whole: the four commits, line by line, beside the Dockerfiles of fleet/browser and fleet/provider-programs (targets npm, pypi, image, supplied), the three new test files, and wrangler 4.177.0's own handling of the registry. NO test was run, nothing tried in an account. Typecheck of dist/installer, biome on the changed files and package-keys pass; main has nothing new. No sentence of edge/words was added by unit 8, so its rules touch nothing here.
**Its commits 0764d8db93, 2b09ffdc35, 82ad3d73d2 were read by the second reader (below).**
Mended:
1. Dockerfile: silently wrong before, now right: a stage has the ARGs of the stage it begins from; an ARG yields to the base image's ENV of that name when a command runs; `\\` at a line's end doesn't have it go on. Refused now: `# escape=` and `# syntax=`, a second stage of one name, a pattern that also names a folder (its files were left out without a word), several sources or a pattern without a folder at the end, a flag given twice, a `\` with nothing after it.
2. Out of the image's folder: a link copied with --chmod was read on the maker's machine; a layer's `.wh...` removed the folder above; `/dev` or `/proc` as a link; a digest in a manifest that isn't one named a file.
3. A layer that ends early is refused, not taken for the whole.
4. Docker Hub's no to giving a token (429) is asked again.
5. The registry's list: the next page is asked for with tags=true as wrangler does, and a "next" that can't be read is no end.
6. The maker is looked for once more at the hand-over: a change of the plan could leave it standing.
7. A class of objects not listed yet had the image given up at once; now the next request goes on.
8. A removal in an account no longer on the paid plan was told that the permission had ended (a choice: no registry is asked there, as no containers are).
9. The container's program ended if the program was brought twice.
Checked and right: the leave (15 minutes, in memory, in a header, in no answer); the maker's key; only what carries the maker's tag is removed; "done" only by what the registry shows; the 45 minutes bound all of it.
Left, known:
- A base in which a layer puts a file or link in place of a full folder is refused (base_unusable). No base of ours was seen to; none was tried.
- Docker Hub's limit for nameless pulls counts by address, and Cloudflare's containers share theirs: an image may fail by that. Only an account shows it.
- What findings-8.md lists as not tried stays so: a Debian base, the two real Dockerfiles, and whatever only an account shows.

# Second reading, by somebody new (30 December 2026)
Read: those three commits line by line, with what they touch, and maker.test.ts. NO test was run; nothing tried in an account. Typecheck of dist/installer, biome, package-keys pass. By hand only: how `tar -tv --quoting-style=c` writes a line (a tiny archive, this machine's guarded tar as it is).
**Commits read by nobody but their writer: a7a5182cf6 (maker), b30b426333 (stand-in), 83b45d63df (pages, removal).**
Mended:
1. A removal could never go on where the paid plan had ended and the maker was left standing: the list of containers answers 401 there, taken for an ended permission each time. Its Worker goes now.
2. There too, containers and images of ours may be left and nothing said so: `Removal.stays.containersUnseen`, with a sentence.
3. A hard link of a layer was not looked at: through an absolute link of a lower layer it could take a file of the maker's machine into the image. Its target is held as a written place is. The list is now read with names in quotes, so a line break in a name splits nothing.
4. 0764d8db93 had an argument yield to the base's ENV. BuildKit does the opposite (v0.17.0, dockerfile2llb/convert.go, lines 665 and 1783: the later holds). Put right; refused now: an ARG after an ENV of its name, and an ARG that nobody gives a value.
5. One file copied over another wrote through its hard links: the old one is removed first.
6. Refused now: `?` and `[` in COPY --from, a mount's part with two `=`, `# escape=` with spaces before it.
7. An image that was made was given up where only the removal of its maker was refused. It is kept.
8. (a) `Finished.left` names the maker where Cloudflare refused and it was seen to stand; a removal stops at it by name (`still_there`), nothing deleted; a stop among the images says that it may stand there.
9. (b) making.ts: the time given to a question runs out only once it is answered, so maker.test.ts rests on no timing.
Nothing found: links by --chmod, "gone" markers, links in the middle of a path, absolute names; ARG into stages that begin from another; the registry's next page.
Left: COPY --chmod of a folder keeps the source's modes for folders made, where Docker sets them too (only `supplied` has it, which is never made here). No case tests the new behaviour of 1 to 3, 5, 7 and 8.

# Third reading, by somebody new (30 December 2026)
Read: a7a5182cf6, b30b426333, 83b45d63df line by line, with what they touch; the unit's new tests (maker, dockerfile, registries, removal, ending, door) and their stand-ins against the code; the rules of edge/words' tests against the three new sentences. NO test was run; nothing tried in an account. Typecheck of dist/installer, biome, package-keys pass; main has nothing new. By hand only: how `tar -tv --quoting-style=c` writes a hard link, a quote, a line break and a letter outside ASCII, which the reading of the list takes as they are.
Mended (7175801c42): ending.test.ts compares the whole end of a new copy and didn't expect `left`, so ci would have failed. One word in a test, no program changed.
Nothing found that weighs: nothing outside an image's folder is read, written or deleted; nothing is deleted but the copy's and the installer's own; nothing is said to be gone that no answer showed.
Known, left as it is:
- The removal's page doesn't name the maker among what goes, though it goes first where it stands. It is the installer's own and holds nothing of a team's.
- Where Cloudflare refuses for good to remove the maker, every removal in the account stops at it, by its name, until somebody deletes it at Cloudflare.
- Where the paid plan ends in the middle of the work, images and members (`helper.ts`, and `put/containers.ts` of an earlier unit) take the 401 for an ended permission and ask for it again, until the lock is ten minutes old and the check names the plan. Read, not tried.

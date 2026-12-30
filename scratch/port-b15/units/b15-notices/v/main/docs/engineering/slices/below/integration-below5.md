# What intake needs below it: integration

22 December 2026. `claude/below5` starts from `main` with pull request 155 and merges, in order, `claude/s-b5-kernel`, `claude/s-b5-redact`, `claude/s-b5-archives`, `claude/s-b5-sub`, then `origin/main` (pull requests 156 to 159). No merge had a conflict. Reports: `b5-kernel-port.md` and `b5-sub-port.md` here, `b5-redact-port.md` and `b5-archives-port.md` in `../../foundations/port/`, each with its verification beside it.

## Checked

The whole tree type-checks (67 of 67), and Biome is clean on what was changed here. Tests were run only where the result was not known: `found/runtime-limits`, changed by two branches (25, all passing), and `fleet/file-scanner`, changed by a branch and by `main`, and again after the correction below (106, all passing). `ci` runs the rest.

## Made here, as the reports ask

- **`intake/capture`, contract only (it has no code).** *Archives:* the refusals and entries of TAR, 7z and compressed files; a device or a pipe is `special`; a compressed file that states no name takes the archive's own. *Redaction:* it now depends on `found/redaction`. A removal may be some characters of a passage. A copy made here carries what it leaves out, what was not looked for, where a passage still shows and what a person must look at (`CopyTold`), and its readers are told what it leaves out. The member says whether a passage that also stands elsewhere refuses the copy or may stay.
- **`fleet/file-scanner`.** Joe Sandbox's region and keeping, and VMRay's keeping, as their makers state them. `main` had left this for the branch that held the contract (`../../foundations/port/file-scanner-port.md`).

## Decisions, as text for a harvest map §6 item

1. **A removed passage that still stands elsewhere refuses the copy, unless the member says it may stay** (`ebkgzt`, `n86pp6`). The unit put it as Bob's; the canon settles it: data is removed, never left by accident, and the member who redacts judges what is to go. *Tradeoff:* a word such as "Approved" must be marked everywhere, or let stand on purpose.
2. **A page or picture that may show words nobody could read is told to the member, not refused** (`n86pp6`). *Tradeoff:* a person must look, against no scan or file with a logo ever being redacted.
3. **Hidden parts nobody marked are left out and told** (`ebkgzt`). *Tradeoff:* a copy loses attachments and macros a member may have wanted.
4. **`.bz2`, `.xz` and `.zst` open as archives of one file, and a TAR in one as a TAR** (`w55c14` with `qxcxec`; `2r9zeb` says "a captured archive"). *Tradeoff:* our own decoders to keep. An archive with something after its end is refused whole, as a ZIP is.
5. **Each member who limits the same bytes has one home for each set of projects** (`jar177`: "and one more for each member and each set of named projects they limited them to"). `aax7vk` and `tm1shf` need the same words. *Tradeoff:* one member may hold a file twice.
6. **The sign-in tally's thresholds:** ten attempts, five times the usual, the median of 28 days (`a48ekq`, which doesn't state them). A high level is told for a week after it ends, and a period is read by the hour, 31 days at most. *Tradeoff:* the notice outlives the level, against a night's attempts missed.

For Bob to know, not to answer: the last two sentences of 6 change what administrators see. No question here is only his, so there is no page of questions for him.

## For the coordinator to decide

1. **What a notice may say of bytes removed elsewhere** (`jar177` against `25dvvb`, `etn4a5`; kernel report, V7). As the contracts of `intake/capture` and `intake/sources` stand, whoever holds the same bytes is told that another document of them was removed, even one limited to projects they can't see. *Recommended:* on the confidential ground, tell only who could see the removed document; on the other three, say the ground and when, and nothing else. `documentsGone` must then say what the removed document was limited to. To settle before capture's code.
2. **Where an archive is read that needs a window over 32 MiB** (`w55c14`, `63h1kb`). It is within the limits, so it may not be refused; capture lets it wait, and nothing reads it yet. *Recommended:* a fleet container that calls `listPacked` and `cutPacked` with a larger window. *Tradeoff:* one more container, for files made with `xz -9` or 7z "Ultra".
3. **A document whose structure passes the limits though its file does not** (`63h1kb`): over about 170,000 tracked changes, 250,000 links, boxes or tables, or 64 MB of a workbook's shared strings. *Recommended:* a unit of its own that gives `structure()` in pieces. It changes `found/formats`, `found/reading` and `intake/acquisition`.

## Left open

- **For the composition root:** run `attemptsWaiting` from the alarm, and take `attemptCounter` at the door, or the figures for `credential` and `handover` read as uncounted.
- **For `intake/capture`'s code:** where a member reads what a redactor's refusal rests on; archives run under the 300-second CPU limit, a pass to an invocation.
- **`kernel/record`** can't limit a document that is already open, which it must if Bob answers the question on `72kdx3` so.
- **The rows of `../BELOW.md`** decided on 22 December stand, but for the sweep in the full export, which is done.
- **`found/redaction`:** its copies were not opened in Microsoft Office or Acrobat, and its 16 MB limit was not measured in a deployed Worker, nor were the readers' and archives' figures.
- **`found/images`' `cleanDocument`** probably refuses a PDF laid out for the web whose last trailer names no root; `found/redaction` finds the catalog itself. Not run.

## Notices this pull request meets

- `kernel/provenance`: `nf80vgy30`, `nj4srk0e2`, `n1g2g7y5a`. `kernel/credentials`: `nk8p12p0h`.
- `substrate/law`: `nw2av2sgt`, `n7wcznsxg`. `substrate/judgments`: `nczewm9av`, `np1gdnj4k`. `substrate/policies`: `n1h3a0n5h`, `naf2fjx34`, `nydz3je7k`. `substrate/standards`: `n5e6hy049`, `nn4wgr5yb`.
- `fleet/file-scanner`: `n3sjqk6t2`, `n555g5954`.
- `intake/capture`: `nktmwwaww`, `nncsh1rgt`, `nx1qq10sy`. `intake/sources`: `nm86erm5v`, `nchqxcs5b`. `intake/file-safety`: `n1508wp8t`.

**Left open, since each needs work:** on `kernel/credentials` `navgbwebr`, where the founder's claim is not yet under the cap; on `kernel/record` `nwv1k69w1` (opaque information ids) and `n97hnwsrq` (a hold on a project reaching a policy); and those of 22 December on the four intake contracts and `substrate/norms`.

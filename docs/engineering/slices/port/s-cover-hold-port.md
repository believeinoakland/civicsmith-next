# A person's address covered in a published case, and drafts kept under a hold: report

23 December 2026, branch `claude/s-cover-hold`, from `main` at pull request 317. It carries out harvest map items 417 and 418. **It can't merge before two lines of `slice/import` change** ("Owed", first row): that package was another unit's, so I left it alone.

## What was done
1. **Item 417.** A document travels as `covered_copy` (`slice/case-document`): what is covered, what else the copy leaves out, and its own text. `found/redaction` finds what is looked for, with the places that take it out (`findPlaces`). `slice/content` finds addresses and numbers in the file and in what a machine read of its pictures, makes the copy, reads it back, and says what nobody could look through (`printedDetails`, `coverDocument`). A member's document is covered and then cleaned. `slice/case-preparation`'s contract has the member's check and `leaveVisible`; the checker reads the form.
2. **A covered copy's own text travels,** with a mark where something is covered, so a stranger finds a quotation in it. A page on which a member marked an area by hand is left out of it, since no reading says which words stood there.
3. **Item 418.** Each version of a part is kept as it is written over while a hold covers the case or its project, read by `keptVersions`, and removed on release. Whether a hold stands is asked as each act writes, so placing one needs no signal; a release has one, `draftHoldReleased`. `slice/action`'s contract gives both.
4. **`qg9zc2c9d` is answered: "As recommended", A.** An event keeps the place as stated, which is what `substrate/time` does. Nothing to build.

## The fingerprints: each looked at
| Where | Can a covered part be found by trying? | Now |
|---|---|---|
| A document's fingerprint, and every address, passage, signature and signed account made from it | Yes, for any simple file; tested with 99 house numbers | Sealed with a secret for each document (`sealedFingerprint`); the team can show it (`originalShown`) |
| The same of photos and cleaned documents | Yes where little was taken out: an author's name, or the time in a photo, which can point to an unnamed source | Sealed too |
| A workbook as supplied | Yes | Sealed, unless it held nothing to clean |
| A timestamp's token | Yes: it holds the file's digest | Asked for anew over the sealed fingerprint |
| The digest of a register's answer that lost a cell as it came | Yes, where the answer is one row | Not stated |
| A register's bulk file; a source's receipt; a week's seal; a calculation's key | No: the rest of the file, the receipt's id or a salt isn't published, and the key leaves out inputs not carried | As they were |
| A team's full export | It holds the originals | Unchanged (item 417 (4)). Whoever gets a rendering or an export as well as the case could try |

## Contract changes
| Package | Items | Used by |
|---|---|---|
| `case-document` | New: `covered_copy`, `HomeDetail`, `LeftVisible`, `LeftOutOfCopy`, `Material.sealed` and `leftVisible`, `sealedOriginal`, `sealedFingerprint`, `COVERED_MARK`, checks `original_fingerprint_told`, `cover_unexplained`, `home_details_unchecked`, `home_detail_told`. Changed: `RegisterFile.sha256` may be `null`; what `Material.sha256`, `text`, `CitedPassage`, `Attestation` and `writeFinding` promise | publication, checker, content, case-drafts, case-preparation, import, network, public-read, inquiry (fixtures) |
| `content` | New: `printedDetails`, `coverDocument`, `coveredText`, `tellsCovered`, `originalSeal`, `originalShown`. Changed: `carry` takes `covers`; `Carried`, `ContainerCarried` | contracts of case-preparation, registers |
| `case-drafts` | New: `keptVersions`, `KeptVersion`, `registerDraftHolds`, `draftHoldReleased`; place `kept_version`; `readDraft` says `keepsVersions` | contracts of action, case-preparation, projects |
| `case-preparation` | New: `homeDetails`, `checkHomeDetails`, `leaveVisible`, two wants, two notices, two causes, a place | contract of case-signing |
| `action` | `ActionStart.caseDrafts`; promises of `startActions`, `placeHold`, `releaseHold`, `publicationHeld` | the root |
| `redaction`; `publication`; `case-checker` | `findPlaces`; comments alone; a row's `file` may be `null` | content; none; import, public-read |

## Tests
Added 26: `case-drafts` 7 and `content` 6 cases in workerd; `redaction` 6, `case-document` 6, `case-checker` 1 in plain Node. One of `publication`'s is wider. The nine changed packages were run once, whole. Two tests failed: the checker's specification didn't name the two new record checks, which was a gap and is mended; and a list in `publication`'s test lacked the document I had added to its case. Those two files alone were run again, and pass. The 101 packages at, below and above the changed contracts type-check; Biome is clean.

**Not run:** the tests of `public-read`, `network` and `inquiry`, whose fixtures alone changed. **Known to fail until `slice/import` is changed:** its cases that read its own case file.

No old test was ported: the old code covers photos alone and kept no draft versions.

*Not tested:* a covered copy larger than memory allows; a picture in an office file whose words a machine read; the real composer, since `slice/case-preparation` has no code.

## Notices taken
Every open one on the packages changed, but for the 77 of `edge/words`, which I left. `case-document`: `ngcbzs1x4` `nj2cq9bnq` `n50pe0ytx`. `case-drafts`: `np9t9ezwk` `nwb2vgq5b` `nmg0vzxgt` `nb5e0dxgt` `nv4s581qe`. `content`: `ne70k5jv7` `nk329z86f` `nyx4zw05w`. `publication`: `n1pzg5rsf` `nxb1amczf`. `case-checker`: `np8fxx1hg`. `case-preparation`: `n2kwaegd9` `n6pgq1j7n` `nb9e7y9vf`, met here; and, asking nothing more, `net1b9q79` `nke91jm1a` `npwdf1zm0` `nwyhvbdy2` `nxcymdqt9` `nyq3a4g36` `n4kjyv121` `nc7qnnbtc` `nk1dby61a` `nbhxkn2wa` `nhk339asw`. `action`: `nrprgxjmn`, met here; and, asking nothing more, `n6mq7w026` `nsm0mwyrk` `nht7bx378`. `redaction`: `n9c0qzys8`.

## Decided here, each with its tradeoff
- **Found by shape, and covered unless a member says it is no person's.** *Against:* an office's address must be passed over in each case. Digits parted by spaces alone, or run together, aren't taken for a number unless they stand 3-3-4; some are missed.
- **What to cover is decided for each case, and the copy made once for each set of places.** *Against:* the same document is checked again for another case.
- **The case gives the reason for leaving something visible, and not who decided it** (417 (5)). *Against:* a reader can't tell whose judgment it was.
- **An archive travels only where a member looked through every file in it and nothing is covered.** *Against:* most will be left out.
- **A document too large, or of a kind no copy is made of, travels whole if a member opened it and found nothing.** *Against:* it rests on one look.
- **Until `slice/action` registers its reader, or where it can't tell, versions are kept** (418 (5)). *Against:* a history nobody asked for, until it can tell.
- **Kept versions are shown to members who joined, not to the assistant.** They are exported.
- **A draft taken off a case under a hold leaves all its parts kept.**

## Questions
- **For Bob, on `vkn739`: may a person's telephone number be left visible with a reason?** The entry's one exception is a home address, and item 417 says that he wasn't asked of numbers; my task said both. Built as the task has it. *Recommend:* no, so that numbers are always covered, and `leaveVisible` refuses them; it is small to change now, and the format can't change once a case is published.
- **Technical, `k8jkfx`:** it says that the case "states the original's fingerprint alone". *Recommend:* "a fingerprint of the original sealed with a secret the team keeps". `razm7v`: "but for an answer from which something was left out".
- **Technical:** the case still gives a covered document's own address and its archived copy's, where the whole can be read. *Recommend:* keep both (`r6x1v0`); the owner is told before signing.

## Owed, in `OWED.md`
- **`slice/import`, at once:** its test case file needs `sealed: false, leftVisible: []` after `releases: []` (`test/workers/case.ts`), and `carriedAt` (`src/findings.ts`) to answer `copy` for a `covered_copy`.
- `slice/case-preparation` and `slice/action`, in their code; `slice/docket`, a reply published with an entry; `intake/capture`, a timestamp over the sealed fingerprint at the capture; the screens.

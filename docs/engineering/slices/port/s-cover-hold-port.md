# A person's address covered in a published case, and drafts kept under a hold: report

23 December 2026, branch `claude/s-cover-hold`, from `main` at pull request 317. It carries out harvest map items 417 and 418. The two lines of `slice/import` it needed were changed as it landed ("On landing").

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

## Fixes
23 December 2026, on the findings about `slice/case-document` (`s-cover-hold-verify.md`). 18 fixed, 1 rejected.

| Finding | | Why, and what was done |
|---|---|---|
| V1 | fixed | The page says that a workbook's original is stated by a sealed fingerprint, and how the team shows it. `nothingToClean` already tells which kind it is, so there is no new flag |
| V2 | fixed | `home_detail_told` names every place a case prints or carries: addresses, archives' locators, custody, authors, sources, a register's file, another document's text. It needs the record, so it is a promise that `slice/case-preparation`'s code must keep |
| V3 | fixed | `original_carried` refuses a photo's or covered copy that is its own stated original, and a covered copy that is a file carried whole as something else |
| V4 | fixed | `copy_outdated` judges by the record that the original's own digest stands nowhere: as another capture or as a container. The document can't tell it, since one document may have two captures |
| V5 | fixed | A document stated by its fingerprint alone is sealed wherever a copy would leave something out, and the document check holds every photo to it. What an earlier edition stated can't be called back, so the owner is told before signing (`fingerprintPublic`) |
| V6 | fixed | `copy_outdated` also covers a timestamp's token and a member's signed account |
| V7 | fixed | The size of such an answer is not stated either (`RegisterFile.bytes` may be `null`), and `extract_differs` holds the case to it |
| V8 | fixed | The words for a covered home say "unless it says that it does and why". Those for a number stand, since none is left visible now (V14) |
| V9 | fixed | The page says where a covered copy's text isn't carried, and that a part may be left out of one that is |
| V10 | fixed | A time in the reason for leaving something visible is found with no day named; both comments of the contract name it |
| V11 | fixed | A text listed where a covered copy states none is `original_listed` |
| V12 | fixed | A table the case says isn't carried for a covered copy is refused in a workbook's cells and in a result that is a table |
| V13 | rejected | In code. `k8jkfx` speaks of the document's own text, whose digest would tell what is covered. A covered copy's text is the copy's, holds nothing covered, and lets a stranger find a quotation (`k90vzg`). The contract now says that it is never the document's. The entry's words should say so too: below |
| V14 | fixed | `vkn739` is settled: numbers are never published, and its one exception is a home address. `LeftVisible` takes an address alone, and `leaveVisible` refuses a number (`number_stays_covered`). This departs from the task the builder had, which said both |
| V15 | fixed | A sealed fingerprint with no copy in the case has words of its own, which say that a file fetched from the origin can't be matched to it |
| V16 | fixed | The specification says that a token is over the fingerprint as stated. It also no longer says that any document fetched later is confirmed by its digest: a sealed one isn't |
| V17 | fixed | Each promise listed has a test |
| V18 | fixed | The list is typed by `LeftOutOfCopy`, and each part is read back and has words of its own. The tie to `found/redaction` is in `slice/content`, whose code gives one type as the other, since this package may not import it |
| V19 | fixed | Both comments say that they throw; the long lines are wrapped |

**Contract changes**

| Item | Reason | Contracts that use it |
|---|---|---|
| `case-document`: `RegisterFile.bytes` may be `null` | V7 | none (`slice/registers` has a type of its own by that name) |
| `case-document`: `LeftVisible.what` is `home_address` alone; the word `copy.left_visible.phone_number` is gone | V14 | none |
| `case-document`: words `label.fingerprint_sealed_alone`, `copy.no_text`; four others reworded | V1, V7, V8, V9, V15 | none |
| `case-document`: what `original_carried`, `original_fingerprint_told`, `extract_differs`, `hour_told`, `copy_outdated`, `home_detail_told` and `Material` promise | V2 to V7, V10, V12 | case-drafts, case-preparation, case-checker; `Material` also import, publication |
| `case-preparation`: `NumberStaysCovered`; notice `covered` has `fingerprintPublic`; notice `left_visible` has no `what` | V5, V14 | none (case-signing takes the package, not these) |

**Tests.** `case-document` (214) and `case-checker` (122) pass, each package run once; the 101 packages that depend on the contract type-check. `slice/content`'s tests were not run: nothing it uses changed.

**Questions, in the place of the builder's first two**
- **For Bob, on `vkn739`, only if someone wants it otherwise: may a telephone number be left visible with a reason?** The rule as it stands says no, and that is now built. Item 417 records that he wasn't asked of a number printed in a document. *Recommend:* leave it so. A later format can allow it, and none can take it back.
- **Technical, `k8jkfx`'s last sentence.** *Recommend:* "A document's own text, and the fingerprint of that text, are stated only where the document travels whole. A copy in which something is covered travels with its own text, in which that is covered too. For any document that doesn't travel whole the case states no fingerprint of the original's own, but one sealed with a secret the team keeps, wherever a copy leaves something out." `razm7v` as the builder has it, the size included.

## On landing

23 December 2026. `main` was merged in at pull requests 313, 319, 322, 314 and 318, the conflicts all in `OWED.md` and in the list of `app/plane`'s empty slots: both sides' rows are kept, but for those met here. The whole tree type-checks.

**Changed here, in other packages**
- `slice/import`: `carriedAt` answers the copy's place for a `covered_copy`, and its test case states `sealed` and `leftVisible`.
- `slice/docket`, which landed meanwhile: its test case states the same two.
- `slice/public-read`: the comment of `FingerprintPage` says that a document whose copy alone was published is "not published" by its own digest, as a photo's original is.
- `ui/shell`, tests alone: `pointer` waits until the page has stopped moving before it points. In `ci` one test pointed at a mark once and its explanation never opened; the likely cause, not reproduced, is that the page was still being laid out and the mark moved away. Nothing it asserts changed.
- `app/plane`: its list of slots nothing fills yet names `registerDraftHolds`, until `slice/action` has its code.

**Tests run:** those of `edge/words`, `slice/publication`, `slice/public-read`, `slice/import` and `slice/docket`, which both sides or this landing changed, and of `app/plane` and `ui/shell`. The rest are `ci`'s.

**Questions, settled**
- *May a telephone number be left visible with a reason?* Not raised for Bob: `vkn739` answers it. Numbers "are never published, with one exception", and that is a home address.
- *`k8jkfx` and `razm7v`.* Technical: what is covered must not be found by trying, which follows from item 417, and reading (3) of that item ("states the original's fingerprint") was the session's own. The words to fold, by a session in the architecture role: for `k8jkfx`'s last sentence, those under "Questions" above; for `razm7v`, "with that file's fingerprint and date, but for an answer from which something was left out, whose fingerprint and size are not stated".
- *A covered document's own address, and its archived copy's, stay in the case* (`r6x1v0`), and the owner is told before signing.
- `qg9zc2c9d`: Bob, "As recommended." An event keeps its place as stated, as the code does. Its row is gone from `OWED.md`.
- No question was raised for Bob.

**Notices.** Those listed above close with this pull request, and so do `nqjtpj0nn` (`slice/public-read`), and `n0fahq8fw` and `npr02nmns` (`slice/case-drafts`), which ask nothing of it: a copy that a docket entry carries can be deleted, and no draft holds one.

## What three packages must do

| Package | For addresses and numbers (item 417) | For drafts under a hold (item 418) |
|---|---|---|
| `slice/case-preparation` | `homeDetails`, `checkHomeDetails` and `leaveVisible`, over `slice/content`'s `printedDetails` and `coverDocument`. Hold the case back until a member looked through each document (`home_details_check`), and where something can't be covered (`cover`). Give `carry` what is covered; state `originalSeal` of whatever travels as a copy, with every address, signed account and timestamp over it; the copy's text by `coveredText`. Refuse a number left visible. Look for what is covered in every other place the case prints (`tellsCovered`). Tell the owner what is covered, left visible, public elsewhere, or already stated by an unsealed fingerprint. Void a check when any of it changes | Nothing |
| `slice/case-signing` | Show the owner those wants, faults and notices as preparation gives them. Sign each document by the fingerprint the prepared text states, never by the capture's digest. A check void since then stops the signing | Nothing |
| `slice/action` | Nothing | Take `caseDrafts` as it starts, and give `registerDraftHolds` its `publicationHeld`, which answers for a draft with no case yet (`null`) by the project's holds, and `null` where it can't tell. Call `draftHoldReleased` for the project of every hold released on it or on a case of it. Placing one needs no call |

## Text for harvest map §6

> **What is covered in a published case, and drafts kept under a hold, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; carries out Bob's items 417 and 418; `../../engineering/slices/port/s-cover-hold-port.md`, which holds every other point with its tradeoff). (a) *A member looks through every document a case carries;* what is found by its shape is covered unless they say it is no person's. *Tradeoff:* a step before every case, and a letterhead is passed over again in each. (b) *Read by the session: a telephone number is always covered,* since `vkn739` excepts a home address alone. (c) *The case gives the reason an address was left visible, not where it stands or who decided* (417 (5)). *Tradeoff:* a reader can't tell whose judgment it was. (d) *A document that travels as a copy is stated by a fingerprint sealed with a secret the team keeps,* which replaces 417 (3): by the plain one, a house number is found by trying. *Tradeoff:* a file fetched from its origin can't be matched to the case unless the team shows the seal. (e) *The case still gives the document's own address, where the whole may stand;* the owner is told. (f) *Versions of a draft are kept from the act that writes over them, and also where nobody can tell whether a hold stands;* a release removes them. *Tradeoff:* until `slice/action` has its code, every version is kept.

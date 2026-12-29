# `slice/public-read`: the port

22 December 2026, branch `claude/s-public-read`. Every item of the contract is bound. The package's 71 tests pass, 61 of them in workerd; it type-checks, and Biome is clean.

**Not proven yet:** the domain check and the copying of opened seals against the real `intake/fetch` and `slice/network`. Neither has code. This package calls four of their items (`readPublicAddress`, `declareService`, `callService`, `openingsAfter`), all in `src/outside.ts`, and the tests stand in for them from their contracts. The package loads and starts without them, but until they merge claiming a domain throws and the consumer `public-seals` is reported as failing. The build warns that the four are missing until then.

## What was done

| File | Holds |
|---|---|
| `src/pages.ts`, `files.ts`, `door.ts`, `paths.ts` | the pages, once for the ops and the door; the files; the addresses |
| `src/shown.ts` | what may be shown of an edition under a court order |
| `src/face.ts`, `logo.ts`, `ops.ts`, `start.ts` | the public face, the administrators' acts, the ops |
| `src/domain.ts`, `keys.ts`, `seals.ts`, `items.ts` | the three consumers with what they keep, and the one item |
| `src/feed.ts`, `pulled.ts`, `shape.ts` | the Atom feed; another team's pages read |
| `src/tables.ts`, `readings.ts` | seven tables, and what they name for an export |

## Tests

- **Old, 344 read by name** (331 of `public-read`, 13 on the name and domain in `instance-setup`) only, with the feed and the public path read in part. None could be lifted: ops, formats and codes all changed.
- **Behaviours kept:** an unpublished case or file reads as one that never existed; a digest in capitals; no strength for a case; both dates of an edition; a finding under each case that has it; withdrawal stamps; the docket and its feed at a fixed address; orders on an edition, a file or a part; the domain's four verdicts, older file, 16 KB bound, daily check and 20 checks shown; the name and matter stake outside every digest.
- **Dropped:** the case file's building and archives, the evidence block, words and the credit page, registered public reads, formats of old editions, and the relay between Worker and store. They are other packages' now, or gone.
- **Added:** every refusal code, and each test `public-read-port.md` (contracts) lists as owed.

## Contract changes

No package's contract or code uses this one (I searched every `package.json` and `.ts`), so no notice is owed.

| Item | Change | Reason |
|---|---|---|
| `LogoRefused` | three codes, `logo_too_large`, `logo_not_a_kind`, `logo_does_not_open`, in place of one with a detail | ops passes on no such detail, so the reason would never have reached anyone |
| `FeedWordKey` | adds `feed.stake`, `feed.matter_stake`, `feed.matter_stake_untold` | the feed is to show both stakes (`rhyyaf`, `xn8hzq`), and had no words for them |
| `FeedWords`, comment | names what each phrase may be filled with | the edge could not know |
| `PUBLIC_READ_READINGS` | new | an export is not begun while a table has no reading |
| `PUBLIC_READ_PACKAGE`, comment | consumers also note when to ask next | one row is changed for it |

New dependency: `found/images`, as the contract's notes foresaw.

## Notices taken

`na9r1sds8`, `nc3gxqzh3`, `nfadt11zq`, `nyyn246fa`. The third is met by the name an edition was published under, shown beside the team's name now. The others needed nothing beyond the types as they stand. They are still to be closed with the pull request's number.

## Decisions, each with its tradeoff

1. **The store's own record of each commit names this package, not the administrator.** That record stands in the published scope. Who did what is in `settings`, exported for administrators alone. *Tradeoff:* the commit record alone does not say who acted.
2. **A file's first byte is read before the door answers,** so a lost file is refused and not begun and broken off. *Tradeoff:* one more read for each file.
3. **A link's unknown parameters are passed over** (a mail program's mark, say). A repeated or misplaced `after` or `as` is refused. *Tradeoff:* a mistyped parameter is ignored in silence.
4. **A check holds off the consumer for two minutes,** so one claim is not asked twice. *Tradeoff:* a check cut short is made again two minutes later.
5. **Where the first file is absent and the second could not be asked, nothing is recorded.** *Tradeoff:* an absence half seen is not told.
6. **A domain that answers with an error of its own (such as 503) is asked again after a day,** as the contract words it; only silence is retried within the hour. *Tradeoff:* a passing error hides the domain until then, or until an administrator checks again. One function decides it: `waitAfter`, `src/domain.ts`.
7. **Each loss of a verified domain is a new item,** so an earlier dismissal does not quiet it.
8. **The projects that have published are kept from publication's feed of moves.** *Tradeoff:* each docket entry causes one small run of `public-keys`.
9. **An opened seal is judged by each record it names** (`editionsNaming`), and only where an order withholds a field of that edition.
10. **What the keys' file says besides keys is in codes** (`# revocation=untold`), since words are the edge's (`19f91f`).
11. **Another team's page with any field this format lacks is refused,** and so is an entry whose number, date, kind or digest is not its own text's. *Tradeoff:* a new field needs a new format, as `PublicFormat` says.

## Limits

- A case's page and docket read the manifest of each of its editions, because `editionsOf` does not give the signed text's digest. If `slice/publication` added it, this would be one query. Not needed now.
- The domain's file is compared exactly, but for a slash at the end of the address.

## Questions

None needs Bob. Nothing here rests on the questions that wait for him: I searched the three `FOR-BOB` files for this package and what it shows, and did not read them whole.

## Fixes

22 December 2026, from the blind verification (`public-read-verify.md`). All thirteen findings were real and are fixed; none was rejected. Two have a half that is `slice/publication`'s, below.

| Finding | Outcome | How |
|---|---|---|
| V1 | fixed here | Where an order withholds a finding's key or a document's digest, the file is named by its own digest, and a fingerprint's place says the order where the path would stand (`WithheldPath`). `pathJudge` in `src/shown.ts` decides both |
| V2 | fixed | A signature is `null` where its own file, or the text it is over, is withheld, as the door judges it (`whereIs`). The case's own is judged so too |
| V3 | fixed | A value longer than a row goes on in a new table, `settings_continued`. `IDENTITY_LIMITS` is unchanged. *Tradeoff:* one more table, against a lower limit that members would meet |
| V4 | fixed | One project's list has no public address, so its `address` is `null` |
| V5 | fixed | The logo is decoded. *Limit:* a progressive, multi-scan or four-colour JPEG and an interlaced PNG, which `found/images` does not decode and browsers show, are judged by their container and, for the PNG, its header |
| V6 | fixed | The first order placed is named everywhere: for all findings, for a field under an order on the whole edition, and for an opened seal that names several records, which had the same fault |
| V7 | fixed | The loss begins when the verdict lapsed, where that was before the next check. *Limit:* where the copy's address changed, when is not recorded, so the item says it is not known until a check is made |
| V8 | fixed | Each feed entry says when what is shown of it last changed, the order's placing included, on whichever docket; the feed's own `updated` follows, its title included. *Limit:* when an order ends, an entry's `updated` goes back to what it was before, since nothing here says which order ended |
| V9 | fixed | A test publishes a minute after signing and reads both instants |
| V10 | fixed | Each named promise has a test |
| V11 | fixed | The column is gone |
| V12 | fixed | The comment is gone, with the wrappers it explained |
| V13 | fixed | The stand-in is typed by both contracts, and so is every refusal a case gives it |

**Contract changes.** No package's contract uses any of these (I searched `packages/*/*/contract.ts` and every `package.json`), so no notice is owed.

| Item | Change | Reason |
|---|---|---|
| `WithheldPath` | new; `FingerprintPage.places` may hold it | V1: `t5w5rx` asks that a thing withheld is said to be, by which order |
| `FeedPage` | each entry has `updated`; the comment says what both instants are | V8: the page is all that `writeFeed` is given |
| `PageHead`, `SignedStatement`, `PublicFile` | comments only: when `address` and `signature` are `null`, and that a name tells nothing withheld | V4, V2, V1 |

**For `slice/publication`** (a flaw notice for the coordinator to raise):

- `readPublishedFile` serves the manifest, whose paths hold every finding's key and document's digest, whatever an order withholds of them. `placesOf` in its `src/files.ts` says that the manifest "says nothing an order names", which is not so.
- `publishedEdition` gives the case's signature where an order withholds `case.md.sig` alone. The public pages no longer show it.

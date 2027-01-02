## What it does

**(a) A copy of the team put back (`nf4ymd91k`).** An entry may have become public after the copy had read who placed what. Nothing then says which response it lists, and the response stood as owed and could be listed twice. Now:

- each such entry is compared with the filings of its case, by what each stated when the entry was placed. Where one filing alone fits, and it fits no other such entry, the filing says that it is listed, with nobody named as the signer;
- where that can't be told, `docketOwes`, the To-do (`listing_unsure`) and `prepareEntry` name the entries that may list it;
- a disclosure is never matched so, since an owner may have written it in a member's words. The member's filing is told as one that may be listed, and what was owed by then as something that may be disclosed (`late_unsure`, `contradiction_unsure`). What came later is owed as ever.

**(b) A response withdrawn once.** Wherever an owner or a member is told that a withdrawal couldn't be seen, they are told beside it (`withdrawnOnce`) that the same document came by another arrival as a response to the same case, and was withdrawn.

**(c) Which document a deleted copy was made from (`nqc19yxcy`).** A deletion of the copy that an owner's own disclosure carries could leave out the document of the record it was made from, in a copy put back. `slice/public-docket` keeps that with the entry and now answers it (`documentBroughtBy`). The table `brought` of `slice/docket-signing`, which could be missing a row, is gone.

## How it was checked

- `pnpm check packages/slice/public-docket packages/slice/docket packages/slice/docket-signing` after `main` was merged in, and `pnpm check packages/edge/words`, which both sides had changed: all pass. The merge had no conflict. `ci` runs the rest.
- New cases: a response that fits and two that can't be told apart, over two copies put back; a disclosure in a member's own words, with a conflict and a late disclosure before and after it; a reaction's words and an origin that differ; the document an entry brought; a deletion of a cleaned copy of which nothing else tells.
- A blind check was made of (a) and (b), and what it found was mended. (c) was added at the landing and had no blind check.
- No case shows how (a) treats a withdrawn response, or words that were expunged.

## Contract changes, and who must act

Nobody must. `canon merged --dry-run` raises no notice.

- `slice/docket`: `FilingFits` and `filingsFitting` are new. `withdrawnOnce` is added to `FilingShown` and `MayPublish`. `FilingAct.by`, and the placing and owner of a placed entry in `EntryDid`, may be `null`.
- `slice/docket-signing`: `Owed` and `EntryTold` have `mayBeListedAs`; `EntryTold` has `withdrawnOnce`; `Owed` has `mayBeDisclosed` on `late`; `DocketOwesCode` has `late_unsure` and `listing_unsure`. The rest is comments.
- `slice/public-docket`: `documentBroughtBy` is new, and internal.
- `edge/words` has the words for the two codes here.

## Decisions, as the text of a harvest map §6 item

**What a copy put back lacks of the docket is found again from the public docket, or said not to be known** (decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words).

(1) An entry that nothing names is followed where one filing alone fits it as stated, with no signer. *Tradeoff:* `placings` doesn't list it; its key and signature are public. (2) A disclosure is never matched. *Tradeoff:* a member's disclosure that was listed stays owed, marked as maybe listed, since guessing could have a conflict disclosed twice. (3) One that is the same document or words but was stated otherwise is a warning and decides nothing. *Tradeoff:* a letter of two people can flag the other's filing. (4) *Reading:* an entry taken back since lists nothing. *Tradeoff:* the filing's history doesn't say that it once was listed. (5) An entry whose answers the copy lacks makes unsure only what was there when it was published. *Tradeoff:* a conflict lost from the copy and raised anew counts as new. (6) `withdrawnOnce` counts no withdrawal that ended because the sender agreed anew, and is `false` for all but responses. (7) Which document an entry brought is asked of the public docket alone, and no second table keeps it. *Tradeoff:* none seen.

Nothing to fold. The rest: `docs/engineering/slices/port/owed/fl22-e.md`.

## Left open

- Question `q3d2dba66` for Bob: whether an owner may say "this response is that entry" where Civicsmith can't tell. It is built as recommended, without such an act; the other answer would only add to it.

## Known faults

None in what this changes.

## Notices

This closes `nf4ymd91k`. It also meets `nqc19yxcy` whole; closing that is left to the coordinator.

It lands past these, none of which it touches (item 533):

- `nqry8tjqm`, `nh3fz228s`, `nmk948zbq`, `nzga4vztz`: a focus reader that isn't registered, and a week sealed late. Pull request 871, merged since, is about them.
- `np7wpnqy5`: a telephone number taken for a parcel's. Pull request 869 is about it, and nothing here looks for numbers.
- `nnkv475yw`, `n8zddmx2v`, `nk29qkpb8`, `nbpt7z43f`, `n0yvv2abf`, `n3j4w5ps3`, `na311530b`, `n6x6sw42v`, `nm0cjpkhb`, `npgyc4c6c`, `nr991nqsq`, `nh6ngtmtb`, `nyf25jxyw`: what the packages of the substrate keep of an expunged document. Each is that package's own work; this changes nothing they keep or read.
- `naaxp5a7b`, `n3nxbtj6b`: a read and a missing feed of `substrate/calendar`, neither of which this uses.
- `nrwqxkb0h`, `n3bnaecag`, `nehfdky7q`: how an office is named and marked, and whom a norm binds. Nothing here reads either.
- `nmv8bna9w`, `nscep1k0p`, `n0cd7hk4d`, `n7frxafb7`, `n5fpf425m`: `slice/determinations`, `slice/import`, `slice/project-journal` and `slice/watches`, whose words `edge/words` has. The words changed here are the docket's alone.
- `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj` on `slice/filings`, and `n6h98r47s`, `n1psj4xka` on `slice/case-preparation`: neither package's acts are in code yet; their contract jobs take them.
- `n2qfkhbnv`, `ntzaj0qr3` on `kernel/store`: the rules on court orders were taken out of the canon. This deletes nothing on that ground, and what it says of a deletion is of what is unlawful to possess.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8

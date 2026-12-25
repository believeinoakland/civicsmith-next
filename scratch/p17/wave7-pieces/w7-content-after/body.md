Two screens show what `slice/content` and `slice/renditions` tell since wave 7 (harvest map §6 items 525, 528 and 529; the packages' split was merged with 737).

- **`ui/document`, a passage read only in part.** It says that more may stand at its place than was read wherever it is quoted, marked or confirmed, a contradiction's sides too. Where nothing was read there when it was marked, it says that instead: opened, closed in the list, and among several to choose from.
- **`ui/document`, what limits its use.** The limit stands beside a passage without words and beside a translation, where it is the passage's own as read now, so that one page tells one limit.
- **`ui/document`, why words are missing.** "Undetermined" stands only where nothing was read, with its "because". Held back, cited as a picture, without text and not kept are said as the facts they are. A passage cited as a picture shows that picture once opened.
- **`ui/document`, kept in step.** The marked passages, and the words of those that may be read in part, are asked for again every 45 seconds, as the text is. The list shows 25 at a time (it was 50).
- **`ui/find`.** That a piece found was read in part was shown already; a test holds it now. One comment cites `vkn739` by its title of now.
- **`edge/words`.** `nothing_to_translate` says that no reading gives any words; `not_read` that what stands there was not read, or could not be made out; the reasons why it can't be told whether a passage stands in a newer copy begin with "because". Two new screen keys: `screen.document.passage-unread` and `screen.document.passage-picture`.

What is owed: [`w7-content-after.md`](docs/engineering/slices/port/owed/w7-content-after.md).

## How it was checked

- `pnpm check` of `ui/document` and `edge/words`, after the last change to either's code, and of `ui/find`, of which one comment was changed since. New tests: a passage's words and what stands beside them, a contradiction's sides, and a piece found that was read in part.
- The states of a passage and the sides of two documents in tension were looked at in a browser over given answers, at desktop and phone width.
- Merged with `origin/main` (745 in it), without a conflict; `pnpm check` of `edge/words`, which both sides changed, passes after it; `canon package-keys --check` passes. `ci` runs the rest.
- 739 changes another line of `edge/words`' `refusals.ts`, and other files of `ui/document`; tried together, the two merge without a conflict.

## Contract changes, and who must act

None, and nobody must act. The merge raises no contract notice.

## Technical decisions, as the text of a harvest map §6 item

**A passage nobody read is told alike wherever it stands, and one page tells one limit on its use** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). In `ui/document`, `ui/find` and `edge/words`, for items 529 and 747. (1) A closed row of the list is told apart, unread or read in part, by asking `readContent` for the passages that may be read in part. *Tradeoff:* up to 25 more asks a page, again every 45 seconds, hence 25 to a page and not 50; the other way was a field of `ContentShown`, a contract change. (2) A passage unread when it was marked says so in the past tense, which stays true after a later reading (*reading* of `8ghvb1` and `ymz66d`). *Tradeoff:* it doesn't say whether the place has been read since. (3) *Reading* of `cbck84`: held back, cited as a picture, without text and not kept are facts, never "Undetermined". *Tradeoff:* a side has two forms for missing words. (4) In Find, an unread passage says only that more may stand there. *Tradeoff:* less exact until it is opened, since `ContentHit` doesn't promise the difference. (5) No sentence of its own stands at the act of vouching, since it is said right above, with the words. *Tradeoff:* it isn't repeated at the button. (6) A photo shows no limit, since `RowPlaces` tells one only of a register's kept file and of a document that rows were taken from, never a picture. *Tradeoff:* none while rows come only from such files. Nothing to fold.

## Left open

Nothing. No fault that this branch makes or leaves in what it changes is known. Raised for Bob: nothing.

## Notices

**Met here, to be closed by this pull request**
- `ui/document`: `n4sm33qp9` (the limit beside a translation; none can be on a picture, and no screen asks how a document travels, so nothing of `Carried` is to be shown).

**Landed past (item 533)**
- `ui/document`: `nd2ht9d8p`, `nnak31929`, `nwyqa6qhe`: how two documents in tension are settled (items 714 and 746), wave 9's. Of that screen this branch changes only how a side without words is shown.
- `ui/find`: `n8069cb71`, `ny06faz37`: files of different periods of a register (item 713), the registers' own unit's. This branch changes nothing there but one comment.
- On packages that this branch only uses, and of whose code it changes none; the flaws are of their own acts, and the requirements and folds are theirs to meet: `intake/review`: `nnkdsm40d`; `kernel/store`: `nf9cbt57t`, `nt62w7ha6`, `n49dbpe5f`; `intake/gathering`: `nrwahawp8`; `intake/interpretation`: `n1mf0zwtj`; `intake/source-parts`: `nwyrwq1dw`; `intake/sources`: `nkrpg6nww`; `kernel/provenance`: `nzc2vycb5`; `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`; `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`; `intake/file-safety`: `n3dq9nmbv`; `substrate/money`: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`; `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`; `substrate/analysis`: `n2wrjj1pq`; `slice/standing-acts`: `nmdg8vjsh`; `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`, `nexvbzeb9`; `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`; `substrate/people`: `nqw6n8g1n`; `slice/public-read`: `nkj0kn8ec`; `tool/case-checker`: `nht6agymd`; `slice/action`: `nrc1mh7ag`, `nneeqyyyj`; `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/determinations`: `np71q4whx`; `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `slice/export`: `n0pt3bqa0`, `n2be8pv96`, `nk66nvtqq`; `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `slice/import`: `nwyam7e8z`; `slice/network`: `nhznt452y`; `slice/restore`: `n4geg7zeb`, `nq0kfnq5y`, `nbvwbmnzw`; `slice/review-copies`: `nzp6r9we3`; `slice/projects`: `njmekaycm`, `ndqwb1yt1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eo6uRf2uHgmdezUQLw

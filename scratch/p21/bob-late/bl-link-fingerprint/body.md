When the link between a source and a person is removed for good, `substrate/people` now keeps a keyed fingerprint of the two beside the opaque id, who could read the link and when it was made. An older copy of the record, opened part by part, therefore never brings back a link of that pair made no later than the removed one, even where the two were linked again meanwhile and whichever part is opened first. This is Bob's answer on `qe286610v` (harvest map §6 item 757, built as item 758 says).

- `substrate/people`: each removal has a key of its own, made from the installation's new secret `LINK_KEY`, and the fingerprint is made under it. The row holds that key sealed. A member's locked part carries the fingerprint and that removal's own key, never `LINK_KEY`; whoever puts the part back seals the key under their own.
- A link made anew after a removal is held as made after it, in the same millisecond or by a clock that is behind too, so it stays wherever it travels.
- `app/plane` requires `LINK_KEY` and gives it to `startPeople` alone; `dist/bundler` has it drawn as the program is installed. Without a key of 32 characters or more, people doesn't start (`link_key_malformed`).
- In step: one line each in `tools/world`, `slice/export`'s and `e2e/journeys`' tests, and the type's name in `edge/words`' list.
- What is owed: [`bl-link-fingerprint.md`](docs/engineering/slices/port/owed/bl-link-fingerprint.md).

## How it was checked

- `pnpm check` of `substrate/people` on its last change; of `dist/bundler`, and the typecheck of `slice/export` and `e2e/journeys`, on the branch.
- A blind check by somebody else raised five points, all mended: how far an expunging reaches was said wrongly; a link made in the same millisecond was lost in a copy; a part with thousands of links could take longer than one storage operation may; two sentences on what is kept were incomplete. New cases cover the second and the third (2,000 links and 2,000 removals in about a second).
- `origin/main` merged in without a conflict; then `pnpm check` of `app/plane` and `edge/words`, which both sides changed, and `canon package-keys --check`: both pass. Pull requests 748 and 751 landed since; they touch other lines of two files that this branch changes, and git merges them without a conflict. `ci` runs the rest.

## Contract changes, and who must act

Nobody: the merge raises no contract notice.

- `substrate/people` `PeopleStart` (`linkKey`), `startPeople` (`LinkKeyMalformed`): every caller gives the key in this merge.
- `substrate/people` `expungeOfPerson`, `peopleLocked`: their comments alone, on what is kept and how far it reaches. `intake/source-parts` hands the rows on as they are.
- `app/plane` `Installed` (`LINK_KEY`): `dist/bundler` draws it in this merge.

## Technical decisions, as the text of a harvest map §6 item

**How a removed link's fingerprint is kept and tested** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `substrate/people`, for items 757 and 758. (1) A link made now is held as made at least a millisecond after every link of its pair, removed ones too, since parts tell only by the time which was made knowing of the other. *Tradeoff:* its time can read a little later than the clock. (2) The fingerprint begins with a check of four characters, a keyed sum of the pair, so that only about one test in 65,536 goes on to the HMAC. *Tradeoff:* a second construction beside the HMAC. (3) A row says which `LINK_KEY` sealed it, and that mark leaves in no part. (4) A removal without a fingerprint that today's key opens takes the first that a part brings, or one made anew where the removed link itself comes in, so that what is held doesn't rest on the order of the parts. *Tradeoff:* the table is mutable, and the store no longer guards its rows. (5) A usable fingerprint held already is kept when a part brings another for the same link. *Tradeoff:* the bytes held may differ by the order, the links don't. (6) A link that goes takes every link of its pair made until then. Nothing to fold.

## Left open

- By item 758 (6), a removal is known in a new installation only once a part that holds it is open; until then an older link can show to those it names. By 758 (1), where `LINK_KEY` was replaced, a removal reaches only what was held, until a part brings its fingerprint. The contract says both.
- A link made later than the removed one, by another member and in a part not yet open, comes in with that part, by 758 (5). The words that tell a member what can still come back are `edge/words`' and the screen's, on the page of what is owed; `main` has none yet.

No fault that this branch makes or leaves in the packages it changes is known. No question for Bob was raised.

## Notices

**Met here, to be closed by this pull request:** `substrate/people` `nqw6n8g1n` (`3jyfzs`, items 757 and 758).

**Landed past (item 533)**
- On words that may name a giver, locked in a complete copy (items 753 and 767), which the unit of the complete copy builds; the branch changes no table, page or part of these, and in `slice/export` one line of a test's world: `slice/export`: `n0pt3bqa0`, `n2be8pv96`, `nk66nvtqq`; `intake/sources`: `nkrpg6nww`; `slice/restore`: `n4geg7zeb`, `nq0kfnq5y`, `nbvwbmnzw`.
- On packages that this branch only uses, and of whose code it changes none. The flaws are of their own acts, and the requirements are rulings on figures, registers, cases, letters, questions and copies that say nothing of a source's link to a person: `substrate/money`: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`; `slice/public-read`: `nkj0kn8ec`; `tool/team-copy`: `n5qwgj44g`; `intake/review`: `nnkdsm40d`, `nxg0s1r7p`; `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`; `intake/file-safety`: `n3dq9nmbv`; `intake/gathering`: `nrwahawp8`; `intake/interpretation`: `n16etbncm`; `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`; `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`, `nexvbzeb9`; `slice/import`: `nwyam7e8z`; `slice/network`: `nhznt452y`; `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`; `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`; `slice/review-copies`: `nzp6r9we3`; `slice/standing-acts`: `nmdg8vjsh`; `substrate/analysis`: `n2wrjj1pq`; `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `tool/case-checker`: `nht6agymd`; `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/action`: `nrc1mh7ag`, `nneeqyyyj`; `slice/determinations`: `np71q4whx`; `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `slice/projects`: `njmekaycm`, `ndqwb1yt1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs

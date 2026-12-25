The last step of the family of `slice/operations` (wave 7; harvest map §6 items 525, 528 and 529).

**What it does**
- `slice/sweeps`: `readSweep` reads one sweep by its id. A hidden one, an absent one and a malformed id all answer `act_unknown`. `dueSlate` takes a project, `null` for any; one the caller doesn't see is `project_unknown`.
- `ui/intake`: one watched address, request or sweep is read by its id (`read_watch`, `read_named_request`, `read_sweep`), where it was looked for page by page in its list. What is due is asked for the project shown, and no longer picked out on the screen. That fetching is paused stands at the top of each act's page, a sweep that never ran included.
- `edge/words`: `act_unknown` names watched addresses, requests and sweeps. Two sentences that nothing uses any more are gone.
- The paper of `slice/sweeps` has left `splits/contracts/`. By item 716, no act that removes a whole watch, request or sweep is offered.

**How it was checked.** `pnpm check` of the three packages, and of `edge/words` again after main was merged in, since main had changed it too. A new case for `readSweep`, the slate's case for one project, and a case in `ui/intake` for what it asks. A project's page, a watch, a sweep and an absent act were drawn over given answers at desktop and phone width; nothing overflowed. Not compared beside the design: no component or layout was changed.

**Contract changes, and who must act**
- `slice/sweeps` `dueSlate` (argument `project`, code `project_unknown`): `ui/intake` and `edge/words`, both changed here. Nobody else.
- `slice/sweeps` `readSweep`, new: nobody.

**Decisions** (the text of a §6 item, a session's, under Bob's delegation)
> One act of a standing kind is read by its id, and the slate of what is due is asked for one project. (a) `dueSlate` picks by project in the program, not on the screen, so a page is full and its count is right. (b) An act that isn't there reads as every refused read does, in the shell's one form: "There is no such watched address, request or sweep that you can see. Go back to the list." The tradeoff: a little less plain than "nothing is here", but it tells hidden from absent no more than the program does. (c) That fetching is paused, on one act's page, comes from its looks or runs, since the act read by itself doesn't carry it. The tradeoff: where those can't be read, the notice at the top is missing, and their own part says that they couldn't be read; how the act itself stands still names the pause among why it doesn't run. (d) An id of no known kind is asked for as a watch, and answers that there is none. (b) to (d) are readings.

**Left open.** Item 715 for a sweep isn't built, as `rulings-figures.md` and the canon (`1a76ee`) have it.

**Beside 739** (`claude/fg-interpretation`, open): both change `edge/words` `src/words/refusals.ts`. `git merge-tree` of the two heads (035dd1994 and 87faf6ff6) gave no conflict; the merged tree was not checked further. Whoever merges second merges the other in.

**Known faults:** none. **Questions for Bob:** none.

**Notices that this branch lands past.** Those on its own packages ask nothing of what it changes:
- `slice/sweeps`: nsaxvydfe (`zk9t2b`: asking an archive what it lists names no member; this branch asks no archive) and nsxbrsmdh (`j69h1r`: no table here holds words that may name who gave the team something).

How they were read: those on `slice/sweeps`, `slice/standing-acts` and `slice/projects`, and the flaws on `slice/following`, in their text; the rest by their title and, for a flaw, its opening.

The others are flaws of packages that it only uses, or requirements that changed for them. It changes no code of theirs, nor how it uses what they are about:
- `intake/file-safety`: n3dq9nmbv.
- `intake/gathering`: nrwahawp8.
- `intake/review`: nnkdsm40d.
- `kernel/provenance`: nzc2vycb5.
- `kernel/store`: nf9cbt57t, nt62w7ha6, n49dbpe5f.
- `slice/standing-acts`: nmdg8vjsh.
- `intake/interpretation`: n1mf0zwtj.
- `intake/source-parts`: nwyrwq1dw.
- `intake/sources`: nkrpg6nww.
- `slice/following`: n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, nm7bt8c7x, ncayvgnvg, n3kk52dev, nexvbzeb9.
- `substrate/people`: nqw6n8g1n.
- `substrate/money`: nzc6x7mf5, n14t40wmy, n1t7s6dg0, n30564cdd, nge3j8k0e, nk8rfxazz.
- `slice/inquiry`: nwzbapbnm, nwn652cc4, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae, np5jffa8d, nafkzvvdn, nwcd1neqz.
- `slice/publication`: nh4r66rgp, nn0bvdwv0.
- `substrate/analysis`: n2wrjj1pq.
- `slice/public-read`: nkj0kn8ec.
- `tool/case-checker`: nht6agymd.
- `slice/action`: nrc1mh7ag, nneeqyyyj.
- `slice/case-facts`: nk9v8h8fs, nkbsefffz, ns23mdbj0, nwygsmhfd.
- `slice/case-judging`: n7aqs4ssz, n8jb54py3, ng7bjf55w, nhvjbqsyj.
- `slice/contradiction`: n0febwv3y, np4yqcjs2, n8r6sp0a0, n0fcppb25, nc85fdcgd, nqn2wz9ev, n3qjgaqkj, nmvekp1jh, nvp06gxkf.
- `slice/determinations`: np71q4whx.
- `slice/docket`: nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep, nwmx1y059, nftkqxdkn.
- `slice/export`: n0pt3bqa0, n2be8pv96, nk66nvtqq.
- `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h, n5vtqatjy, n04wdshqh, nt6ptzn01, n0eydwcsg, ntgfk1rjj.
- `slice/import`: nwyam7e8z.
- `slice/network`: nhznt452y.
- `slice/registers`: n5xgxk5p4, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv, nkd028mj3, ns51gq5c6, ncfd20abg.
- `slice/restore`: n4geg7zeb, nq0kfnq5y, nbvwbmnzw.
- `slice/review-copies`: nzp6r9we3.
- `slice/projects`: njmekaycm, ndqwb1yt1.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eo6uRf2uHgmdezUQLw

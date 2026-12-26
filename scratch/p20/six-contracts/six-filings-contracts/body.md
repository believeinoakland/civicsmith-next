The contract of `slice/filings` on paper, brought into line with its design (`contracts/filings-build.md`), the papers of waves 8 to 14 and the rulings since (harvest map §6 items 482, 497, 528, 529 and 556), and divided in two. Documents alone, and no package changes: the papers `slice-filings.ts` and `slice-counsel-packets.ts` in `docs/engineering/slices/splits/contracts/`, the drawing of the cut, `docs/engineering/slices/splits/filings.md`, and the page of what is met and owed, `docs/engineering/slices/port/owed/six-filings-contracts.md`.

- **Two packages.** Letters, templates, approvals and sendings stay in `slice/filings`. The packets that brief counsel, and the theories proposed for them, go above it, to `slice/counsel-packets`.
- **One place each** for who sees a text, what is so and what is shown, what is disclosed, how a text stands, and what a refusal tells.
- A text that rests on something its reader may not see is approved by somebody who sees it.
- A sending that is taken back opens the text again; what was expunged reads as gone, in approved files too.
- No blank fills itself with what a reader of the text may not see, nor with words that may have to be removed.

| Paper | Bytes, formatted | Bound to its code | Checkers |
|---|---|---|---|
| `slice-filings.ts` | 89,485 | **91,889** | two |
| `slice-counsel-packets.ts` | 32,711 | 34,035 | one |

`main`'s contract is 79,486 and 81,905. Undivided, the new one would be some 108,000. The lower one stands 1,889 past the 90,000 at which another cut is looked at, and 8,111 under the limit. **It waits to land for that**: whether it goes in as it is, is the coordinator's.

**How it was checked.** By script, of the 128 items of `main`'s contract 48 stand as they were, 72 are changed, 4 are renamed and 4 are gone. The papers were type-checked in a scratch copy with the other papers and the contracts of their users: no error is in either, and the known ones are in users and other papers. No package reaches itself. A reader who didn't write the papers made 15 findings; all were real and all are mended, and they haven't been read blind again since. No test applies, and none was run. Source sizes on the page are estimates.

**Contract changes.** None on `main`, so nobody must act; `canon merged --dry-run` raises no notice. When the code lands: `slice/plans` in its paper alone, `edge/words` in its source, and `slice/assistant`; the page has the table.

**Notices the papers meet,** which stay open until the code closes them: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `ny5y1n583`.

**Technical decisions, for harvest map §6.** *Letters and counsel's packets are two packages, and a letter tells no reader what is hidden from them.* On paper, for items 482, 497, 528 and 529, decided by the session that wrote the contracts, under Bob's delegation (items 208 and 243); none of it Bob's words. His answers govern: `q5w09mp0n`, `qg9pw6yc9`, `qpsm5fvwj`, `qwvjn97v8`. (1) The packets go above, and the lower package isn't cut again. *Tradeoff:* what is added next is weighed against the next cut first. (2) One mark stands for all that a sentence cites unseen. *Tradeoff:* a colleague drops all of them or none. (3) What members wrote in a question or an unpublished determination fills no blank. *Tradeoff:* more typing. (4) An approved file is withheld whole from a colleague who may not see all of it. *Tradeoff:* they can't check its stamp. (5) A sentence stated as fact in another language than English shows that it wasn't fully checked. *Tradeoff:* it shows on each one. (6) Another team's finding is disclosed without this team's reasons for accepting it. *Tradeoff:* the addressee isn't told why. (7) A packet about something purged from a project that is gone too is known to its makers alone. *Tradeoff:* a colleague who joined later never learns of it. (8) What a member read is of one version. *Tradeoff:* a later version is read again before it is approved. (9) One theory to a proposal, and a lane of a chronology is cut at 500. *Tradeoff:* the number is a choice, not measured.

**Left open.**
- For Bob, decided as recommended meanwhile: `q5w09mp0n`, approving what one may not wholly see; `qg9pw6yc9`, the purpose of a team's template; `qpsm5fvwj`, when a blank fills itself; `qwvjn97v8`, the cut.
- Owed beneath, before the code, in one small job: `registerPublisherWordsCopied` and `workNamed` of `slice/import`, and `registerStakeCopied` of `kernel/authority`. What the papers promise on expunging a publisher's words and a project's stake rests on them.
- The code, in four pull requests, in the order the page gives.
- For the canon, worded on the page: `g137f4` and `kb1zwa` reworded and an entry for `slice/counsel-packets`; `vfprv3` and `mnvwe4` once Bob agrees. The lines for `splits/ORDER.md` and `splits/README.md` are on the page too.

**Known faults.** None in the papers. The flaws of `main`'s contract that the notices name stand until the code lands; no code of this package exists.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn

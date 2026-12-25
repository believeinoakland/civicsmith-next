Two acts by which a member holds what they find in a document themselves, and the letter a later reading earns. From the paper of `substrate/time` (`docs/engineering/slices/splits/ORDER.md`, wave 3; harvest map §6 items 525, 528, 529, 531 to 535), after #500.

## What it does

- **`askForDate`:** a member asks for a date they read in a document, though nothing of theirs cites it. What it was drawn for is told to that member alone. `drawn_for` gains the column `member` by a migration, tested against the shape before.
- **`holdEventFound`:** the date, the event and what the date was drawn for are held in one transaction, from the passage that states the event.
- **A letter earned later:** a dated fact first held with an undetermined grade takes the letter `recordDatedFacts` is then given, and so does every attestation resting on it (flaw `n6kdt9e6v`). A new append-only table, `earned_grade`, holds it.
- **A captured document alone:** every act that draws, finds or proposes a date, and the passage an attestation cites, refuses a passage of a finding or an event as `passage_unknown` (flaw `n7w8yvbcx`). An event attested by a passage of itself could never be read again.
- `recordDatedFacts` asks for its document and its request again before it writes, since either may go while the passages are read.
- Five types name what the acts take. `edge/words` has the words of both acts.
- **Eleven packages above, test worlds alone:** the documents they make now state their captured original, as `intake/capture` always does (`substrate` analysis, judgments, law, money, norms, obligations, organisations, policies and standards; `slice/export`, `slice/restore`).
- What `kernel/record` gave and `kernel/passages` now gives (#501) is named so in time's `CLAUDE.md` and in comments of the contracts of `substrate/analysis` and `substrate/norms`, in the words of `claude/w3-calendar-move` where it says the same. No code changes for it.

## How it was checked

A blind check found that a finding was taken for a document (mended here) and one unwrapped comment. The new cases run in workerd. Not tested: the second asking in `recordDatedFacts`, since the contract gives no way to make that moment. `pnpm check` of `substrate/time` and the eleven packages passed. After main was merged in (no conflict), it ran again on what both sides had changed or the landing did, and passed: `edge/words`, `substrate/money`, `slice/restore`, `substrate/analysis` and `substrate/norms`. `ci` runs the rest.

## Contract changes, and who must act

New: the two acts and the five types. Changed: `DrawnFor` (a third kind), and the comments of `recordDatedFacts`, `AttestedBy` and `startTime`. **Must act: none.** `canon merged --dry-run` raises no contract notice. What the contract still says for `substrate/calendar` leaves with that package's code; it is listed in `docs/engineering/slices/port/owed/w3-time-acts.md`.

## Technical decisions, as the text of a harvest map §6 item

> **A date a member finds is held for them alone, and a grade earned later is kept beside what was first read** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) A letter given to a dated fact of undetermined grade is held in a table of its own, `earned_grade`, so what was first read stays as written. *Tradeoff:* one more join, and 15 tables where the contracts' page says 14. (2) The first letter given stands; a later, different one changes nothing. *Tradeoff:* a better reading can't raise a grade. (3) Who asked for a date is a second column, `member`, beside `proposal`, since a migration can't rewrite append-only rows. *Tradeoff:* two flags where one kind would do. (4) A captured document is known by its stated captured original, not by the name of its type, which belongs to a package above time. *Tradeoff:* every test world above must state one. (5) An event found and later merged keeps its own id in `drawnFor`, which still leads to the event that stands. *Tradeoff:* a reader follows one step more. (6) In `holdEventFound`, a date of another document is `arguments_malformed`, or `passage_unknown` where the call may not see that document, so nothing is told of it.

## Left open

Nothing of this unit. No known fault. No question for Bob.

## Notices

Met, to be closed by this pull request: `n6kdt9e6v`, `n7w8yvbcx` (mended); `nmazf8a75`, `n0z3kff89`, `nxtzhs39f` (`kernel/passages` named).

Left open, on flaws and rules this branch doesn't touch:

- `substrate/time` `nyxxf5yaz`, `nj4eqstbz`: the calendar's code, which leaves for `substrate/calendar`.
- Packages of which only a test world changes: `substrate/analysis` `nsj5sx3s1`, `ndr821k2t`, `n6a7ev269`; `substrate/norms` `nq7rqpe67`, `npxntfkp0`; `substrate/obligations` `nm473151q`.
- The two kinds of a team's copy (item 556), not built yet: `ncn421v2n`, `n7gxnk577`, `nnnfe0pwq`, `nrgrj7w51`, `ntqxkem84`, `nrh79ka8y`, `n3f7kadte`, `n3vnae3ns`, `nabnj6w2t`, `nap4j8g1v`, `ng9whkjat`, `njswq6e80`, `nmdz5sztv`, `ntq0d6rf9`, `nxv0wrp77`, `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `nyrt5zb4p`, `nzk02016z`, `n6c5b8h02`, `n23gykytp`, `nth26ce81`, `n4hm1vaqs`, `nc81j0dzq`, `nzc2vycb5`.
- `substrate/obligations` `n1f8brdc2`, with `found/civil-time` `n5jmgdzwd`: a due date that an order states. Only the test world of obligations changes here, and what is due is the calendar's.
- `substrate/organisations` `n210vpge2`, `nb4vpjd8x`: expunging under a hold, and the position of a page of checks; both are mended as wave 4 moves that code. Only its test world changes here.
- What a court order reaches (item 559), in packages this branch doesn't change: `n2vk7fsz0`, `nacsc5zn1`, `ne355a6s9`, `ne7b6y98g`, `nhznt452y`, `njxj772mg`.
- Known flaws and rules of packages whose code this branch doesn't change: `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`, `n5maxxv4s`, `nt24c0r7d`, `nrc1mh7ag`, `n0febwv3y`, `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `njkw330j4`, `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `n37hemscx`, `n7j9tkp30`, `nw93zrhr5`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq

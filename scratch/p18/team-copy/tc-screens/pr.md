An administrator can now ask for a complete copy of the team's record on Your team, and sign for it. Every member who may see something of a source chooses a passphrase for their part of it, and opens that part once the copy was put back. Until now nobody could sign for a complete copy, so none could be begun. It is the unit claude/tc-screens of `docs/engineering/slices/port/owed/tc-contracts.md` (harvest map §6 items 556, 736, 737 and 753).

## What it does

- **Your team, for an administrator** (`ui/settings`): what a complete copy leaves out; the day, the reason and the key; the whole text to be signed, and what the signature says and doesn't; one act that signs in the browser and sends. Of the last copy asked for: its state, who signed, until when passphrases are chosen or it can be begun, that its signer isn't accepted now, and withdrawing it. The list of copies says who signed for each complete one and who withdrew one.
- **Your part of a copy** (`ui/settings`), first on the screen for whoever has one: choosing a passphrase and choosing again; opening the part, with what couldn't be read, the causes of a refusal, and that sources can answer by their secret again. A passphrase never leaves the browser: a lock or an opener does.
- **Where something of a source is removed for good** (`ui/intake`): once a complete copy was put back, A source and Inbox say that a part nobody opened may still hold it and won't bring it back.
- **`slice/export`**: a reason for a copy that begins with a web address is refused, for signing, withdrawing and beginning, since nothing can cut one there later (`pv4be6`, item 790).
- `edge/words`: every new sentence.

What was built otherwise than the paper is in `docs/engineering/slices/port/owed/tc-screens.md`.

## How it was checked

- `pnpm check` of `ui/intake`, `edge/words` and `slice/export` passed after main was merged in, without a conflict. `ui/settings` passed on the branch after its last change; main changed nothing in it.
- New tests: 10 in `ui/settings`, 1 in `ui/intake`, and cases added to 3 of `slice/export`.
- Another worker read the unit blind. Its ten findings were real and are mended, among them that a second copy couldn't be signed for on one visit. The mends had no second blind reading.
- In Chromium, against a stand-in program: a key's file signed, and its signature verified over the text shown; a lock and an opener were sent, never a passphrase.
- Not tried in a browser: signing with a device's key or with a key this browser keeps, and the choice among several keys. Not looked at since the mends: the administrator's part at 390 pixels, and the member's sections with their new words. The journeys were not run.

## Contract changes, and who must act

Nobody must act on either.

- `slice/export` `ReasonMalformed`: told for one cause more, a reason that begins with a web address. `edge/words` says so here, for the screens and for the program `tool/team-copy`. `slice/restore` keeps its own rule for reasons.
- `ui/settings` `team`: its comment alone.

`ui/settings` newly depends on `found/part-locks`, `found/signatures` and `intake/source-parts`; `slice/export` on `kernel/provenance`. `canon merged --dry-run` says that the merge raises no contract notice.

## Technical decisions, for harvest map §6

**How a complete copy is signed for and opened on the screens** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `ui/settings`, `ui/intake`, `slice/export` and `edge/words`, for items 556, 736, 737 and 753. (1) The text to be signed is shown from what is typed, a moment after the typing stops; where the two differ at the press, nothing is signed. *Tradeoff:* somebody very quick presses twice. (2) White space in the reason is signed as plain spaces, so that the text shown is the text signed. (3) The key this browser keeps is taken unless another is chosen; with no approved key, a way to Your account stands in place of the act. (4) While a copy is being taken no form stands, since the program would refuse. *Tradeoff:* the list of what a copy leaves out isn't there either then. (5) From the instant given on, a member reads that the time to choose has ended. (6) A failed or partial opening may be tried again at once; the screen doesn't judge whether that can help. (7) Leads that their authors haven't shared are named by a word of the screen, since `COPY_LACKS` has no code for them. (8) That a removed link between a source and a person can still come back stands in the words of the act, since no screen offers removing a link. *Tradeoff:* a member removing a fact on Person reads it too. (9) A copy's reason that begins with a web address is refused by the program and not before the signature is made. *Tradeoff:* whoever types one signs twice.

Nothing to fold.

## Left open

- No screen offers removing a link between a source and a person; the words are ready for one.

Known faults of this branch: none. No question was raised for Bob.

## Notices

Closed by this pull request, both met whole: `nrmq5g5hj` (`pg8wrt`) and `nss48t7hf` (`2qtvrv`), on `ui/settings`.

Met and landed past: those that #767 read and names too were gone over here by title and cause, the others read. Each is on a package that these four only use, and on a matter that this branch, which brings the acts of a complete copy to the screens, doesn't touch:
- A member's reason that begins with a web address (each in the package that keeps the reason): `nwky52gwc` (`substrate/entities`); `nr029gaa8` (`substrate/time`); `nyps14279` (`substrate/money`); `nrc18v947` (`substrate/organisations`); `n05pwe6th` (`substrate/people`); `n16etbncm` (`intake/interpretation`); `nttt31fzc` (`substrate/analysis`); `n2kv4he5b` (`substrate/datasets`); `nheebkqav` (`substrate/calendar`); `n0495kr1t` (`substrate/interest-checks`); `nkknwx6b0` (`substrate/judgments`); `nrw7nje68` (`substrate/norm-binding`); `nrh3zb8ea` (`substrate/obligations`); `nnq934nwd` (`substrate/ties`)
- Home addresses, telephone numbers and photos in what is published (items 756, 769): `nht6agymd` (`tool/case-checker`); `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd` (`slice/case-facts`); `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj` (`slice/case-judging`); `nc2c5ew9c`, `nmkxs8sep`, `nwmx1y059` (`slice/docket`); `nh4r66rgp`, `nn0bvdwv0` (`slice/publication`); `nzp6r9we3` (`slice/review-copies`)
- The rule on figures, and contradictions: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz` (`substrate/money`); `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf` (`slice/contradiction`); `n2wrjj1pq` (`substrate/analysis`)
- Questions, and what comes back of them after a move, which `slice/inquiry` and `kernel/record` settle: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz` (`slice/inquiry`)
- Public registers: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg` (`slice/registers`)
- Texts, letters and actions: `nrc1mh7ag`, `nneeqyyyj` (`slice/action`); `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj` (`slice/filings`)
- Watches, and what follows a source: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev` (`slice/following`)
- Published cases, dockets, court orders and judgments: `np71q4whx` (`slice/determinations`); `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nftkqxdkn` (`slice/docket`); `nwyam7e8z` (`slice/import`); `nhznt452y` (`slice/network`)
- What is brought in and scanned: `n49q578sx` (`intake/acquisition`); `n3dq9nmbv` (`intake/file-safety`); `nrwahawp8` (`intake/gathering`)
- An administrator's powers as the public page of `slice/public-read` states them, which no screen of this branch shows: `nkj0kn8ec` (`slice/public-read`)
- Limited documents, projects, and what connections and calculations tell: `nd4abbn9w` (`substrate/organisations`); `n7gpqaq3p` (`substrate/analysis`); `nf6my22qp` (`substrate/ties`); `njmekaycm`, `ndqwb1yt1` (`slice/projects`)
- Item 790, that a reason beginning with a web address is refused, in each other package that keeps reasons; for a copy's reason it is met here: `njn5d3tff` (`intake/capture`); `nq6pm3b7h` (`substrate/norms`); `nmgkth38x` (`intake/withholding`); `n0h3cmvrc` (`intake/interpretation`); `ntdg605jr` (`intake/review`); `nbwdv7ctm` (`intake/sources`); `n0yqk893a` (`kernel/provenance`); `nn67xwy5c` (`intake/attestations`); `nfc0wjf69` (`slice/looks`)
- What a member supposes and what the system noticed; wave 11 mends its flaws: `nx6xfn98f`, `ntz2fwgdq`, `nzqzsrf99`, `nsht4gy8k`, `ndbpzm81t`, `nczwdz661`, `n9afjn1h6`, `naez1mmka`, `ngk368b6t`, `njr0p8ns4`, `nkdnqpy8e` (`slice/understanding`)
- Which documents stand behind a frozen table of uses or a visited draw: `ng187tmv8` (`substrate/datasets`)

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eoGYMVF2A8QHhPiWjN

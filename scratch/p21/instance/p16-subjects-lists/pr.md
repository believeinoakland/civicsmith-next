A member now chooses the rule that sets a due date, and the kind of a proceeding, from what their team's places give. Until now both screens asked them to type the profile's own key (`records_response`, `writ`). This is item 3 under "Queued" of `docs/harvest/HANDOFF.md` (harvest map §6 items 531 and 533), on the lists that 540 made `kernel/instance` answer.

- **How this date was worked out:** each rule stands on a row with what it applies to, how much time it gives and from when, whom it binds, its law, and any later text. The act takes the rule's key, as before.
- **Proceeding:** the kind is chosen the same way when entering or correcting, and named by what the places call it. A correction keeps the recorded kind unless another is chosen, or unless the places no longer give it.
- **Where the places differ:** the fact reads "Undetermined", with what each place says. A kind with two meanings is shown and can't be chosen, since the act refuses it. A rule that is only given second under a key is named and can't be chosen.
- **How current each entry is** stands behind a mark on it, and one for the list says what Civicsmith promises and that this is no legal advice (`e9s7mm`).
- No place chosen, places that give nothing, a list still being read and one that couldn't be read are each said as that.

The list of kinds written into the screen is gone.

## How it was checked

- After `main` (with 543) was merged in: `pnpm check packages/ui/subjects packages/edge/words` passed (141 tasks), and biome on both.
- Tests: the one that wrote a kind's key now has it chosen; one is new, for a rule and a kind that the places differ on.
- Both screens were drawn in a browser beside their drawings, at desktop and phone width, with the held rules of Oakland, with two places that differ, with no place and with lists that couldn't be read.
- After 544 was merged in, which changed `edge/words` too and conflicted with nothing: `pnpm check packages/edge/words` passed (137 tasks).
- The key lists are up to date.

## Contract changes, and who must act

None. `canon merged --dry-run` raises no notice.

## Technical decisions, for harvest map §6

**A rule and a kind of proceeding are chosen on rows, from the lists of the team's places** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) Each entry is a row with its own button, and once one is chosen it stands alone with "Choose another". The drawing of Proceeding has a menu, but a menu or a field's choice can't hold a mark that opens without choosing (`e9s7mm`). *Tradeoff:* 19 rules make a long list until one is chosen. (2) A rule with a fact the places differ on can be chosen: `propose_deadline` doesn't refuse it. *Reading:* "can't be chosen where the act would refuse it" then falls on kinds with two meanings and on the rules in `passedOver`. (3) A rule most profiles leave unnamed is headed by what it applies to; its key is never shown. (4) A recorded kind is shown by its own name where the places no longer give it, and beside that name it is said when what they call it couldn't be read. (5) Correcting with the list unread sends the recorded kind, and the act judges it.

## Left open

- "Hold an order as an obligation", and the three more choices of what sets a date, are a unit of their own (`p16-order-day.md`, "Must act").
- No question for Bob.

## Known faults

None that this branch brings in or leaves in what it changes.

## Notices

- **Closes** `nkxa7ztyb` and `nfq6f06ha` (`kernel/instance`): both lists are used here as they ask.
- **Closes** `nrv8vw3e6` (`found/civil-time` `DueAnswer`): 543 itself already tells whose a stated day is by `statedBy`, and the old words are gone, so nothing is left to do.
- **Lands past** `n7yh9xhm1` and `n7b5g9wyp` on `ui/subjects`: they ask for the two additions under "Left open", which this branch doesn't touch.
- **Lands past the rest**, which `edge/words` and `ui/subjects` bring up. They are on packages these only use, and this branch touches neither their code nor their words:
- `substrate/entities`: nxztk9rnq
- `substrate/analysis`: ndr821k2t n6a7ev269 n72b7t8zg n89fb96g0
- `intake/capture`: nee07ts06 n9n5sk9q0 njh20b4hs n37hemscx n16sk35x1
- `substrate/norms`: nq7rqpe67 nh928y9xq nz7s7ft7h
- `substrate/time`: n43kgk34e
- `slice/following`: n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p
- `slice/registers`: n5xgxk5p4 neef2n7at new10q472 nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y nnzb0y2g2
- `substrate/organisations`: n210vpge2 nb4vpjd8x n6tqctckp n3vszsy56 nazrznpts nej92tr68 ngmkenz6e nm137bbve nr47v0j2q nt0mpfpkd nwdcwq305
- `kernel/store`: nth26ce81
- `found/calc`: nyx6sqxfa
- `intake/acquisition`: nr3kac6vw
- `kernel/provenance`: nc81j0dzq nzc2vycb5
- `slice/looks`: njkw330j4
- `slice/case-facts`: njmxs004w
- `slice/public-read`: njxj772mg nacj7yq2f
- `tool/case-checker`: nq2hqr0zk
- `intake/sources`: n4hm1vaqs
- `slice/action`: nrc1mh7ag nneeqyyyj
- `slice/case-document`: nacsc5zn1 npm2gc6pc
- `slice/case-drafts`: ny036h6wr nhaf189te
- `slice/case-judging`: ntq7z3j2m
- `slice/contradiction`: n0febwv3y
- `slice/docket`: nc2c5ew9c nw64wzkr0 ng4vytzhb ne7b6y98g nmkxs8sep nc11kfe82 nk6kedcxf n6qvcnjc7
- `slice/export`: n3vnae3ns ng9whkjat nmdz5sztv ny1p0m2f8
- `slice/filings`: nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h
- `slice/import`: nwyam7e8z
- `slice/inquiry`: nwzbapbnm nwn652cc4 nmrthqe10 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae ne355a6s9 nnc7r9c5w
- `slice/network`: nhznt452y
- `slice/publication`: nsge677kq n66wnxbqy n8a83rg7f n2vk7fsz0 n4v0831jb njm2e91yz n7h0qgxn4
- `slice/restore`: neqnpx95g nzk02016z

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn

# The 22 requirement notices of 30 December 2026, read by Port B #19 (31 December; origin/main 6722acc5bb)

Lines are of origin/main unless named. Neither claude/sm-b18-joint nor claude/br-joint-40 changes what is said here, but where a row says so (joint 40 touches ui/case and edge/words, not these lines). Nothing was run, taken, closed or raised.

**What changed in the entries**
- `vkn739`, `k8jkfx`, `6mfsp9` (fold ct5t4ebc6, item 1300, Bob): on a docket, a document or photo that is public by a member's word alone goes with every person's home address and phone number covered, and the docket tells where anybody can get the original. They stay in sight only where Civicsmith itself finds that it was public. The canon marks it "(not built yet)".
- `7gsw18`, `x25wvn`, `rkzt3a` (c3me3pa5m, item 1301, Bob): the team makes the keyholder's lasting Cloudflare key when it first pastes an AI key, led step by step, and pastes it into the keyholder's own form; the installer never asks for it. "(not built yet)".
- `j5fgvq` (cmhwsdr99, items 1308, 1309, Bob): new. Members may sign in with their own Claude subscription, in Claude Code unmodified; nobody is told to ask Anthropic, and no call is made with that sign-in without Claude Code.
- `5sn82d` (c81jj0de3, items 1292, 1294): the list of kinds for which it is built is longer (conflicts, docket responses, duties, a case's account).

| Notice | Package | Entry | Finding | What shows it | Cited, title of now |
|---|---|---|---|---|---|
| n7d8neja5 | ui/case | vkn739 | **OWED, part of the flaw** | src/docket-stating.ts:329: "anybody can get it" is chosen in place of "none / covered / to cover", so nobody is asked about addresses | yes, docket-sign.ts:160, docket-stating.ts:323 |
| nbbw27b74 | ui/case | k8jkfx | **OWED, part of the flaw** | src/docket-sign.ts:197-203: tells the owner that it goes "with all that it shows"; the same for a photo | yes, but in ceremony-photos.ts:262 alone (the case) |
| np5ktb3p1 | ui/case | 6mfsp9 | **OWED, part of the flaw** | the same two places | yes, docket-stating.ts:322 |
| nfbd4kbjt | edge/words | vkn739 | **OWED, part of the flaw** | codes/slice-docket.ts:159; screens.ts:14006, 14162: words that say it goes with all it says of people. True today, untrue once the rest is built | yes, slice-docket.ts:152 |
| nt9va2cse | slice/docket | vkn739 | **OWED, FLAW** | src/bars.ts:258: `if (printed.is === "public") return null`, so a member's word lifts the bar on uncovered addresses | yes, bars.ts:249 |
| nvwxgcbgs | slice/docket | k8jkfx | **OWED, FLAW** | src/bars.ts:256: the same for a photo, by any `publicBy`, a member's too | yes, bars.ts:24 |
| ngc74s9xm | slice/docket | 6mfsp9 | **OWED, FLAW** | the same; and src/publishing.ts:249-266 gives `publicBy` to the signer alone: the entry never says where the original is | yes, bars.ts:248 |
| ngzezq9mh | slice/docket-signing | vkn739 | **OWED, part of the flaw** | src/prepare.ts:249-256, 420: an owner's own document marked "public" is taken with no word on its addresses | yes, prepare.ts:610, contract.ts:653 |
| n9szgy5tx | slice/docket-signing | k8jkfx | **OWED, part of the flaw** | contract.ts:648, src/prepare.ts:627-632: tells by whose word nothing is covered; a photo goes so | yes, contract.ts:654, originals.ts:73 |
| ny11qpbjf | slice/docket-signing | 6mfsp9 | **OWED** | prepare.ts composes no place of the original into the entry; the owner is told who said so and where before signing (met: prepare.ts:632, placing.ts:781-789) | yes, prepare.ts:248, placing.ts:780 |
| nvef8x1qg | slice/renditions | k8jkfx | **OWED, part of the flaw** | src/marks.ts:99-101: a photo that a member calls public has `by: []`, so its one copy covers nothing, whatever was marked. A docket needs a second, covered copy beside the case's | yes, contract.ts:417, copies.ts:67 |
| nd9hgtg1y | slice/public-docket | k8jkfx | **NOTHING ASKED** by this entry | the format already states a photo's covered copy (src/entry-format.ts:71, `covered`). But it has no field for where the original is, which `6mfsp9` asks and which is not noticed here: it goes with the unit | yes, contract.ts:484, entry-format.ts:69 |
| nggfvbkkt | fleet/keyholder | x25wvn | **OWED, HELD** | contract.ts:732-742 has the two rights and that the wider may be declined (met); but src/settings.ts:54-57 takes the key only as a setting of the installation | yes, contract.ts:760 |
| nrs4r6ptd | fleet/keyholder | rkzt3a | **OWED, HELD** | src/browser.ts:11-16: four forms, none for the lasting key; settings.ts:57 stops the whole keyholder where `KEY_STORE` stands without its token | yes, CLAUDE.md:11 |
| nj1cb581b | slice/ai-accounts | 7gsw18 | **OWED, HELD** | src/places.ts:39 and gateway-keys.ts:27: with no lasting key it answers `key_store_unavailable`, the same as for a store that is down, so no page can lead the team | yes, connect.ts:141 |
| ndp5cf90a | ui/ai | 7gsw18 | **OWED, HELD** | src/giving.ts:55, 197: straight to the AI key; no steps, no button, no word on how far the right reaches | yes, connect.ts:233 |
| nzxtcmm6s | ui/ai | x25wvn | **OWED, HELD** | the same missing steps | yes, connect.ts:327, own.ts:262 |
| n2tp5h0qg | fleet/agent | j5fgvq | **MET** (HELD package) | a program's sign-in goes to the provider's own program alone (src/adapters/programs.ts:74, contract.ts:261-290); the list gives a Claude subscription the way `program`, by `claude-code`, and no other (dist/ai-list/facts/plans.json:171-178) | not cited |
| nv5yx395b | slice/ai-accounts | j5fgvq | **MET** (HELD package) | src/connect.ts:343 opens the sign-in in the provider's program; found no words that forbid it or send anybody to Anthropic | not cited |
| n3r2qc5f8 | slice/ai-catalog | j5fgvq | **MET** (HELD package) | src/words.ts:50 shows a provider's doubtful words; Claude Code has none (fleet/provider-programs/src/programs.ts:155-170, `words: []`), so no doubt is shown | not cited |
| n12gmg13v | slice/ai-use | j5fgvq | **NOTHING ASKED** (HELD package) | it picks which account serves, and has no sign-in and no words on a provider's terms; "own subscription, own use" is `g9d4dd`, cited at src/calls.ts:116 | not cited |
| nmhz80r4f | slice/assistant | 5sn82d | **MET on main already, and still with claude/sm-b18-joint** (HELD package) | the added kinds are kept by other packages; the seam's part is who may see all that a run had read (src/carried.ts:98) and having the words removed (src/forgetting.ts:256); a find's own words: src/finds.ts:140. The joint adds that whoever isn't told a find's words can't remove them (src/expunging.ts:118 there) | not cited, on main or in the joint |

**Counts:** 11 owed for item 1300, 5 owed for item 1301 (held), 4 met, 2 nothing asked.

## What is owed (lines are guesses)
1. **Item 1300, one unit, a FLAW:** a person's home address or phone number goes in sight on a public docket on one member's word. It is known: the canon says "not built yet", and it holds back the first publishing. The ruling and HANDOFF.md section 4 give it to Port #39, after joint 40 and in the case's stack; of its packages only ui/case is in worker.md's list of Port's. Some 450 lines with tests: slice/docket 130 (split first: its contract is 99,147 bytes), slice/renditions 120, slice/docket-signing 60, slice/public-docket 40 (the new field), ui/case 60, edge/words 40.
2. **It reaches two packages with no notice:** ui/document (src/keeping.ts:930-1010, where a photo is marked; edge/words screens.ts:4684 says to leave the areas empty for a photo that anybody can get), and whatever page shows the new field to a reader (ui/published, Port's; not read).
3. **Item 1301, one unit, HELD, no flaw:** some 500 lines: fleet/keyholder 200 (form, key kept sealed, `KEY_STORE` allowed alone), slice/ai-accounts 80, ui/ai 130, edge/words 90. OWED.md:207 gives it to Port #39, before the trial installation.
4. **Seen beside it, HELD, not in any of these notices:** slice/ai-accounts src/connect.ts:275 answers `key_not_found`, "No key was found where one should be", also where the keyholder couldn't look, as in every new copy without the lasting key (dist.md, 22). That is untrue to a member who typed the key at Cloudflare. About 5 lines.
5. **For Arch, a page and no package:** docs/engineering/slices/survey/h-provider-programs/major.md:13 and 39 still say to ask Anthropic in writing, against `j5fgvq`.

# Whoever puts a packet together, or takes its file out, is told where something they may see tells otherwise how a rule in it stood (`nhsgmck2h`)

Read, not run. Lines are of /home/user/sm-b18-joint (CP = packages/slice/counsel-packets); the letter's form is of /home/user/read-letter at `bcbc419d7d`, which is NOT on main yet. **The unit starts once that is on main**, since it rests on it (`isRuleToldOtherwise`, `answers` in `startFilings`).
"Otherwise" is short for: on the day of the act, what the member sees makes the rule stand otherwise than the papers of the determination's own project do (in force, this version, overridden, bound the office), or leaves open what these settle.

## 1. The moments, by the code

| Moment | Code | What is told of a rule's standing today |
|---|---|---|
| The form is filled in | ui/action `counsel-making.ts` `making` | Nothing. There is no dry run of a packet |
| `assemblePacket` | CP `src/assemble.ts` `assembleRun` | Answers the packet as `readPacket` does: per rule Civicsmith's statement or why none (`statesOf`), worked out by the determination's project alone. The page then goes to the packet's own page and reads anew |
| `readPacket`, any version | `src/show.ts` `readRun` -> `shownOf` -> `holdsOf` | The same, and `moved` |
| `packets`, the list | `src/show.ts` `packetsRun` | `moved` alone |
| `exportPacket` | `src/show.ts` `exportRun` -> `outsideOf` | The statement, without `why`; `moved` in the head. The page asks it once "Save as a file" is pressed (`counsel-seen.ts`, `file`) |

`moved` is told by the call's own sight already: a repeal that arrives AFTER a version was made makes it `true` for whoever may see the paper (`stood.ts` `partsOfNorm`, `hasMoved`). It says that something changed, never what; it says nothing of a paper that was there before the version, nor of whether a rule bound the office. So today nobody is told, and the next version, made to have things "as they stand now", clears the only sign.

## 2. Told now, and what isn't kept

- **Where:** on the packet's page, by `readPacket`, for the version asked. That is what one who has just assembled lands on, and it is where the file is taken out. The answer gains `otherwise`, BESIDE `packet` and `versions`, never inside `packet`.
- **Of whom:** only a member's own session (`inSession`) that may act in the packet's project (`actsIn` is `null`: who may take the file out, and without whom nobody assembles) and sees the version whole (`holds` not `null`). For anybody else, an AI included, it is `[]`, always.
- **And per rule:** only where they see the determination's own project in full (`gate`, not `opened`), as for a letter. It is that project, not the packet's, by which "otherwise" is judged.
- **Which rules:** each norm and portion of each determination that the version is about, with a statement or without, since page and file name them all; and, where a template's briefing has its blank `statement` or `norms` filled, those of its action, which may be of determinations that the packet isn't about. Once each by norm and portion. A theory's norm of no determination has no office and no day, so nothing can be asked of it.
- **Read:** `slice/filings` answers it, by a new function beside `statementOutside` over the code that a letter's `rulesOtherwise` has. CP asks it as it asks for the statement, and holds no second copy of the comparison.
- **Not kept, not shown:** no column, pin, version, bundle, edge, `stood`, `moved`, `seen`, item, notice or stamp. `outsideOf` takes `shown.packet` alone, so nothing can reach the file. `assemblePacket`, `packets` and `exportPacket` answer as before. Nothing is refused by it, and nothing records that anybody was told. Colleagues, the lawyer, and the member's own later readers see no trace.

**Bob's open question `qv5na3bvp`** (on `7tkt9r`; should a LETTER to an authority say it?) bears on it so far: `7tkt9r` names counsel packets in one breath with letters, but the question, its options and its recommendation speak of letters alone. In docs/harvest/rulings nothing found settles it for packets (689, 765, 1165 read; 1089 and 1286 are of cases). This unit is the like of its "being built meanwhile": the member is warned, and packet and file say nothing. Under each of his four options such a warning is still right, so nothing here has to be undone, and nothing here claims that a packet should stay silent. Should he answer other than 1, whether a packet follows is asked then: its reader is the team's own lawyer, not an authority, so the answer needn't be the same.

## 3. Who sees what

| Who | The page | `otherwise` | The file |
|---|---|---|---|
| Joined the packet's project, sees the determination's project in full, may see the paper | as before, and the warning | the rules | as before, no word of it |
| The same, but may not see the paper | as before | `[]` | the same text as the first one's, for a version made since the paper came |
| May see the paper; sees the determination only by a published case | as before | `[]` | as before |
| Sees the packet, hasn't joined its project (an administrator too) | as before | `[]` | refused, as before |
| Sees only the packet's head | the head | `[]` | refused, as before |
| Sees the version, but its file is `packet_withheld` | as before, and the warning in the head: they may still make the next version | the rules | refused, as before |
| An AI, or a member's session while away | as before | `[]` | refused, as before |
| Nobody who may see the paper opens the packet | | nobody is warned (the cost of option 1 above) | goes out |

## 4. Contract, words, page, plane

**`slice/filings` (Port's; asked of Port):** `rulesToldOtherwise(filings, ctx, { of: readonly { determination, norm, portion }[], action: ActionId | null, blanks: readonly BlankName[] }) => readonly RuleOtherwise[]`. It adds to `of` what those blanks of a briefing speak of (`carriedBy` for `statement`, `normsNamed` for `norms`), then applies `isOtherwise` and the naming at the end of `rulesOtherwise`, which both then share. It judges no right to act: that is its caller's. About 14 lines in contract.ts, 16 in src/told-otherwise.ts, 1 in CLAUDE.md.

**CP:** `readPacket` answers `{ packet; versions; otherwise: readonly RuleOtherwise[] }` (type of `slice/filings`). Its comment: "and `otherwise`, each rule the version speaks of whose standing on the act's day something tells otherwise that the caller may see, and not everyone in the project of the determination. It is told by the caller's own sight to a member who may take the packet's file out, or make its next version, and sees that project in full, and is empty for anybody else; it stands in no version, file or list, moves none, and refuses nothing." contract.ts ~10, `readRun` with one small function ~22, a row in CLAUDE.md's table 1. No new refusal, no new op, no table.

**Words (edge/words, `action-screens.ts`, both `protected`).** `screen.send.rule-otherwise` and its `-says` can't be used again: they say "this letter", "approving", "sending". Same sentences, two new keys:
- `screen.brief-counsel.rule-otherwise`: "Something that you may see, and not everyone in the project that looked into the act may, disagrees with this packet about a rule, or leaves it in doubt:"
- `screen.brief-counsel.rule-otherwise-says`: "It is about whether the rule was in force on the day, or bound the office. The packet goes by what everyone in that project may see, and neither it nor its file says that anything disagrees. Only members who may see it are told here, and no record is made of that. Words of your own about it could point to where it came from. This alone doesn't stop you from taking the file out or writing the next version."

**The page (ui/action `counsel-packet.ts`; Port's):** one function `otherwiseTold(read)`, the form of `text-approve.ts` (box, the rules as `thing`s of kind `norm` by `citedAs`, the small words), drawn in `head` under `moved`, where one who assembled lands, and in `file` above the form with its press. Nothing at all is drawn for `[]`. `packetFile` isn't touched: it takes `packet` and `holds`, never the answer around them. ~24 lines. ui/matter shows no packet; ui/projects asks only for proposed theories.

**app/plane:** no row. `startFilings` gets `answers` by Port's change, and so does CP's test world (`family.ts`). edge/words: no new code, two entries (~8 lines). One page under docs/engineering/slices/port/owed/ (~20 lines): meets `nhsgmck2h`; must act: none.

**Sizes:** CP ~33 + ~85 of tests; filings ~31; ui/action ~24 + ~35 of tests; edge/words ~8; page ~20. Together ~115 of code and words, ~120 of tests.
**If Port doesn't give the function:** CP takes `answers: NormAnswers` in `CounselPacketsStart` (one row in `compose.ts`, one in `world.ts`, the dependency moves from dev) and repeats `isOtherwise`, ~30 lines more; the rules of a briefing's blanks then go by the action's `states` alone.

## 5. Cases

Made untrue: `packets.cases.ts` lines 223 and 505, which compare the whole answer of `readPacket` (add `otherwise: []`); ui/action `counsel.test.ts` line 65, whose made-up answer lacks the field. All other readers take `.packet` or `.versions` out.
New, CP (`told-otherwise.cases.ts`, a file of its own; `repealedUnseen` as in the letter's cases):
- A version made AFTER a paper limited to another project repealed the rule: ann, who sees it, reads `moved: false` and the rule; bo, who may not, reads `[]`, and all else alike.
- The files of ann and bo, credited to the team, are the same text; neither the hidden policy nor its paper is in it, in ann's packet, in the list, or in anything CP keeps (`w.keeps`).
- A packet about a question alone, whose template's briefing states the action's rule: ann is told; the same with a briefing without that blank: not.
- ann reads `[]` in a packet of a project she sees and hasn't joined; an AI's call over the project reads `[]`.
New, ui/action (`packet-otherwise.test.ts`): with a rule told, the warning stands in the head and before "Save as a file", which stays offered, and so does the next version; with none, neither key is there.

## 6. Decisions

1. **Whoever assembles is told once the version is made, not before.** *Tradeoff:* a version exists by then; but it is inside the team, nothing is sent, and the next can leave the determination out. Telling before would need a dry run of a whole draft.
2. **It stands beside the packet in `readPacket`, not in an op of its own like `beforeApproving`.** *Tradeoff:* a look carries what only the page needs; an op of its own would be one more question for the same page, over the same reading. `assemblePacket` doesn't answer it: whoever calls it otherwise than by the page has to read the packet.
3. **It is told to whoever may act in the packet's project, not only to who made it.** *Tradeoff:* a colleague who only reads is warned too; but any of them may take the file out.
4. **Every rule of a determination counts, also one without a statement.** *Tradeoff:* a warning over a rule of which the packet only gives the name; but the lawyer reads it as a rule the act is judged by.
5. **`slice/filings` answers which rules are told otherwise, for a letter and a packet alike.** *Tradeoff:* it waits for Port; a copy in CP would drift from it.
6. **The warning is drawn twice on the page.** *Tradeoff:* it repeats; but one who assembled lands at the top, and the press for the file is at the foot of a long page.
7. **Packet and file say nothing, and that this is right for good isn't decided here.** *Tradeoff:* the lawyer isn't told that the team's own record holds a doubt.

**Left as it is, and to be judged by the coordinator:** `outsideOf` leaves `moved` in the file, so a file that ann takes of a version OLDER than the paper says `"moved":true` where bo's says `false`. That was so before this unit (so the contract has it: `moved` by the call's sight). It says that something changed and not what, so the page's new words stay true ("neither it nor its file says that anything disagrees"). Whether a file should carry `moved` by one member's sight at all is a flaw notice of its own, if the coordinator agrees; this unit doesn't touch it.

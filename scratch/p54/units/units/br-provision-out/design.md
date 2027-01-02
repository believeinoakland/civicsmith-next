# `nxy87nzpv`: a provision that was entered wrongly can be withdrawn

Paper of a worker of Port #39, 31 December 2026. Read in `/home/user/br-rule-apart` (`claude/br-rule-apart`, over joint 40) and in Port B's paper `b19-versions/paper.md`. Read in the code; no test was run and no code changed. Paths are under `packages/`.
**P**: the provision (portion) withdrawn, say "5", of the rule **R**. "By norms": what `inForce`, `versionInForce`, `overridesAt` and `endOn` of `substrate/norms` answer.

**In short.** It comes to less than about a day, so it goes before the walk. No migration, no new op, one new reason of `InForceReason`. Not every reader takes norms' answer: two would say something firm that is false (section 1, A), and four small ones have to leave a withdrawn provision out or draw it (B). Each is mended in one to fifteen lines. Everything else is right as it stands, because a provision whose passage was expunged is already answered `portion_unknown`, and every reader of its words is written for that.

## 0. The rule by which it works
1. **`portionOf` doesn't answer P** (`portion_unknown`), as it does of one whose passage was expunged. So nobody is ever given its words as the rule's, and no new act can name it.
2. **Norms still knows that "5" was withdrawn**: whether it was in force is `undetermined`, reason `provisionWithdrawn`; only where the *whole* rule surely wasn't in force that day does it stay "not in force", which rests on nothing of P's. Without that exception an old version's withdrawn "5" would unsettle the new version, too (`amongVersions` counts it as one that may cover the day).
3. **`portionsOf` lists it, marked** (`withdrawn`), for the page and for `norm-binding`, which has to tell "withdrawn" from "never entered".

## 1. Every reader
Found by `canon uses` of `portionOf`, `portionsOf`, `forcesOf`, `inForce`, `inForceAt`, `versionInForce`, `endOn`, `inForceTurns`, `overridesAt`, `normsIn`, and by a search for the names, `.portions` and the reasons' keys. `canon uses` lists several packages by their import alone; those were searched by hand.

### A. Would say something firm and false: mended with it
| Reader | Today's path | What it would say | Mend |
|---|---|---|---|
| `norm-binding/src/provisions.ts:35` `provisionsOf` (whom R binds, by which section) | no section named: the section is worked out from the passages of all portions. This is the harm the notice names | binds, or no more, by a wrongly entered section | withdrawn ones left out of the search by passage; one that is **named** stays, and norms answers it. 3 lines |
| the same, where P *is* named and `portionsOf` simply dropped it | falls to the whole law | "binds", firm | so `portionsOf` must list it marked; then `saysBy` gets `ended: not_known`, thus `in_force_undetermined` |
| `norm-answers/src/list.ts:463` `versionOn` | works out by itself from the whole version plus `endOn`, then puts the overrides over it | "overridden" (read as "it stood") for a withdrawn "5" that an override names, where norms says undetermined | one condition beside `textNotHeld`. `aloneOn` itself takes the answer once `endOn` gives it |
| norms' own `versionAt`, `endedAt`, `endOn` | the same corner | the same | in norms |

### B. Reads a list, and has to leave it out or draw it
| Reader | Without a mend | Mend |
|---|---|---|
| `norm-binding/src/reads.ts:38` `readNorm` → every page, picker and AI tool | `ui/question/citing.ts:359`, `ui/matter/making.ts:313, 532`, `ui/subjects` (`standard-parts`, `standard-forms`, `person-rule`, `proceeding-forms`) offer it to choose; `ui/matter/things.ts:98` and `ui/question/targets.ts:162` show its words; the AI is given it | `portions` = those that stand, **by construction right for all of them**; a new field `withdrawnPortions` for a member's own call alone, drawn by R's page alone. What an AI is told gets no new field, so the freeze on that holds |
| `following/src/policy-reads.ts:184` | a policy's every version gets "can't tell" whether a change is held | a filter, 1 line |
| `inquiry/src/asking.ts:48` | a question could be opened on it | a filter, 1 line |
| `norm-answers/src/then.ts:168` `normThen` | undetermined, but by the wrong reason ("no version your team holds settles it") | the check by `portionOf` goes; `inForce` refuses the same cases itself. About 5 lines |

### C. Takes the answer, or no longer finds the words: nothing to change
| Reader | What it says of P |
|---|---|
| **A duty** (`obligations/src/displaced.ts:35` → `held.ts:266`, `force.ts`, `ended.ts`) | source undetermined; the duty stands with that doubt beside it, and a doubt takes no duty away. Grounds and documents (`occurrence-at.ts`, `behind.ts`) name no passage of P. Adopting or changing one on P is refused (`fields.ts:134, 180`) |
| **A limit or a figure** (`rule-stands.ts`; `analysis`) | goes by the whole rule, and the figure comes from the policy's own detail, never from a portion. **Doesn't take the answer:** `analysis/src/compute.ts:279` refuses a threshold only on "not in force", so one naming P is still computed. What it states is true; only the section's name is wrong. Left as it is; 2 lines if the reader wants it refused |
| **A determination** (`norm-answers`: `ruleWords` → `words_unread`) | no list, so no outcome: undetermined at once. The earlier outcome goes to the history and is told as restated (`noted.ts`), and what rested on it falls. No new one can name P (`named.ts`, `judging.ts:144`) |
| **A question's leg** (`question-reading/src/now.ts:92`) | `gone`, so it lowers what the finding is worth; citing it anew is refused |
| **A case being prepared** (`case-checks/src/cited.ts:155`, `settling.ts:358`; `success-records`) | the words can't be stated, so the case can't state the leg or the rule. A leg's "binds" is asked of the *number* and may stay "binds", but never goes out without the words |
| **A published case** | what is published stays. The team is told: every fact of a rule it names moves `standard_misstated` (`moved.ts:254`), as an override does today |
| **Letters, packets, plans** | go by the determination's outcome or the duty; `counsel-packets` asks of whole rules alone |
| `law` (`provision.ts`, `addresses.ts`), `judgments/standing.ts`, `policies` `discretionOf`, `standards/detail.ts:235` | refuse `portion_unknown`. An exception that lies in P makes the reading "limited" |
| `contradiction/src/sight.ts:228` | null, as of one gone |
| search by document, and `normsResting` (limiting a paper) | leave out what is withdrawn already (`find.ts:341`, `standingFacts`) |

### D. Where it stays doubtful
1. **A relation or an override that names "5" and is asked of "5(a)"** (entered by itself, right). A repeal of "5" still ends "5(a)", firm. I leave it: the relation rests on its own cited passage, which gives the law's number, and it can be withdrawn by itself. If the member meant other words by "5", the answer is wrong until they do that. The page says so beside the act.
2. **An adoption that takes in "only provision 5"** still reads "binds" for "5", by the number, with "in force" undetermined beside it.
3. **A breach already pursued on P** stays one until the act reads as followed under a rule that is right (`breach-effects/src/line.ts:89`), as when a rule is corrected today. Its statement isn't made any more.

## 2. The form
- **Table, migration:** none. `WITHDRAWAL` takes any fact's id, `PORTION` has had no unique path since step 3, the export carries both, and `TABLE_OF` knows the kind.
- **Act:** `withdrawFact` ("withdraw_norm_fact"), with its reason. The line that refuses a portion goes (`facts.ts:519`). In the same transaction the standing **force** on "5" is withdrawn with the same reason and told: it is read from P's own words, and else the page, the AI and `forcesOf` would show "requires" for a provision that isn't there.
- **Permission:** any member who sees P's passages, like every other fact; never the AI. **Refusals:** the present ones (`fact_unknown` also for one they can't see, `fact_withdrawn`, `text_malformed`). It isn't refused because something names P: that would lock a wrong passage in exactly where it does harm, and telling what names it could tell of a hidden project.
- **The number stays taken:** `holdPortion` at "5" refuses `portion_held`, also once the withdrawn one's words were expunged (else the path would come free then).
- **Undo:** the same passage and the same requirements may be held at "5" again, and nothing else. That is a new fact; whatever names "5" stands again at once, and by no other words. The force is confirmed anew. No new op; the page offers it as a button on the withdrawn row. A withdrawal is never taken back itself (`vnn0g9`).
- **History:** both rows stay with who, when and why.
- **Someone who can't see the paper** reads as today: `portion_unknown`, or "undetermined" where a package words that. The withdrawal and its reason go only to who sees the portion (`portionSeen`, `factSeen`), and by `readNorm` to a member's own call alone. If they try to hold "5" they get `portion_held`, as today.
- **Purge, expunging, a file that gave way:** as for any withdrawn fact: the passages go from the row, the reason, a member's words, stays. Then the withdrawn one isn't seen, and "5" reads as one never entered.
- **Feed:** `NormChanged` already has `is: "portion"`, `did: "withdrawn"`. `norm-answers` works its determinations anew on any change; `case-checks` tells the case. `determinations/src/moves.ts` gets nothing: the restated outcome tells it (its comment gets three words).
- **Entering the right words** stays a correction of the rule. The page says that and leads there.

## 3. The contract
`size.py` beside this counts it on the file's text. **99,967 today, 99,898 with this: 69 bytes less.** Biome may move a few.

| Item | Bytes | Change |
|---|---|---|
| `HeldPortion` | +61 | `readonly withdrawn: Withdrawal \| null;`, and "and its withdrawal or `null`" |
| `InForceReason` | +72 | `\| { readonly provisionWithdrawn: PortionPath }`, and "the portion withdrawn" in the list |
| `withdrawFact` | +8 | "Withdraws a fact beside a norm, as the caller's act: with a portion, its force. Its path stays taken, and `portionOf` answers none there; whether it was in force is undetermined, but where the whole norm wasn't." in place of the list of kinds and the line `kz2nzc`, which stands at `ForceHeld` |
| `portionOf` | +16 | "none withdrawn" |
| `endOn` | +22 | "or the portion withdrawn" |
| `holdPortion` | −92 | "at the path of one withdrawn, that one's passages alone"; the line `jppjc8` goes (it stands at `declareNorm`, `recordForce` and others) |
| `portionsOf` | −68 | "withdrawn ones too"; `5cajqx` goes (it stands at `portionOf`, to which the comment points) |
| `knownThroughOf` | −88 | `5cajqx` goes, for the same reason |

- The reason holds the path and not the fact's id, since `norm-answers` treats a fact's id that it can't trace to papers as one that doesn't count (`answerCounts`).
- **With Port B's unit** (100,549 before its cuts, about 99,960 after): none of my cuts is one of theirs, so the two together come to **about 99,900**. That is tight, and leaves nothing for a third unit: the next one needs the split first. Both change the comments of `endOn` and the functions `boundedAt`, `endedAt`, `endOn`, `overridesOn`, so theirs goes first and this one is written over it.
- `norm-binding`: 83,301, then about 85,000 with Port B's `mayEndBy` and about 85,300 with `NormRead.withdrawnPortions`.
- **Canon, for Arch:** `vnn0g9` names relations, links, treatments, forces and in-force-through records. It wants "portion", and one sentence: "A portion withdrawn keeps its number: what names it is undetermined, and only the same words may be entered there again."

## 4. The screen
Port B's open branches change only `calculation*.ts` in `ui/subjects`; nothing of this unit is there.
- `standard.ts`: `provisionsOn` gets "Withdraw this" on each row (`withdrawing`, there already) and, beneath, the withdrawn ones, struck, with who, when and why, and "Enter it again as it was"; `whyInForce` gets the reason.
- `standard-provisions.ts`: `portion-says` over the form no longer says that it can't be taken out.
- `ui/matter/src/rule.ts:103`: the reason (the compiler asks for it).
- `edge/words`: about six phrases (`screens.ts`), and `portion_held`, `portion_unknown` in `refusals.ts`. For instance, over the form: "Its number and passage can't be changed. If they are wrong, withdraw the provision; its number can then hold only the same words, and the right ones are entered by correcting the rule." On withdrawing: "Whatever names this provision will read as undetermined. Links and overrides that name it stay, and are withdrawn by themselves."
- `due-working.ts` already falls to "because it can't be told whether it was in force"; left.

## 5. The size
Lines, by eye.
| Package | Code | Tests | New cases, each in a small file of its own |
|---|---|---|---|
| `substrate/norms` | 75 | 170 | withdrawn: undetermined in all four reads, for the date before, in and after R's days; the next version unaffected; an override of it and by it; number taken, also after an expunging; the same words again; the force goes with it; unseen paper; relation, override and force refused |
| `substrate/norm-binding` | 18 | 75 | imposed by a named section withdrawn; by one that only its passage told; `readNorm` for a member and for the assistant |
| `slice/norm-answers` | 10 | 65 | an outcome goes, and is told; an override of the withdrawn section |
| `slice/following`, `slice/inquiry` | 2 | 30 | one each |
| `ui/subjects` | 45 | 50 | the row, the form's words, entering again |
| `ui/matter` | 2 | 6 | the reason |
| `edge/words` | 25 | 0 | its own checks |
| **All** | **about 180** | **about 400** | |

**Runs, each once, by whoever lands it:** the eight packages above. Norms' contract changes in Port B's unit as well, and 97 packages stand on norms (65 directly), so `ci` runs much of the workspace once: in one joint that is paid once, and apart it would be paid twice. Old cases that turn untrue, by a search: norms' `facts.cases.ts:257` (withdrawing a portion is `fact_unknown`), and fixtures of `HeldPortion` and `NormRead` in the tests of `ui/subjects` and `ui/matter`.

**Judgment: under about a day, tests and two readings included.** The writing is small; the runs take most of it, and I measured none. It can go behind Port B's norms part in the same joint. If the joint gets too heavy, there is a smaller part worth having: **without the undo and without `then.ts`** (about 40 lines of code and 60 of tests less); the screen then says that a withdrawal can't be undone but by correcting the rule. I wouldn't cut further: norms without `norm-binding`'s and `norm-answers`' lines would make A's two false statements possible.

## 6. What Bob might want to overturn
1. **One wrong passage still means entering the rule again.** *Tradeoff:* more work for a member; in return no duty, determination or case silently comes to rest on other words.
2. **A withdrawal is not refused while something names the provision, and the page can't list what does.** *Tradeoff:* a member may be surprised by what turns undetermined; but a refusal would keep false words in force, and could tell of a project they can't see.
3. **The same words may be entered again under the number.** *Tradeoff:* what had fallen stands again without anyone looking at it; it rests on exactly what it rested on before.
4. **The provision's confirmed force is withdrawn with it.** *Tradeoff:* undoing a mistake takes a second act.
5. **Links and overrides that name it stay** (section 1, D1). *Tradeoff:* a member has to withdraw them by themselves; but they rest on a passage of their own, and may be right.
6. **A published case stays as published; its owners are told.** *Tradeoff:* the page shows the wrong section's words until they publish a correction, as with every other change today.
7. **The AI isn't told that a provision was withdrawn, only no longer given it.** *Tradeoff:* it can't explain why "5" is missing; the freeze on what it is told holds.

## 7. As built (93d5c202a): where the code said otherwise, and governs
1. **`obligations/src/behind.ts` `portionsIn` had to change** (section 1, C had "nothing to change"). By it `ruleStands` and `standsOn` tell which documents must be seen to be told an answer. It asked `portionOf`, so of a withdrawn provision it named none, and whoever may not see its paper could have been told that it was withdrawn. It now goes by `portionsOf`. So nine packages, not eight.
2. **`HeldPortion.withdrawn` is absent while the portion stands**, not `null`: a `null` would have been a new field in what an AI is given by `readNorm`, against section 1, B. For the same reason `withdrawnPortions` is absent where there is none, or for another call than a member's own.
3. **Section 6, 7 was too firm.** An AI that asks `norm_in_force_at` of the number reads `provisionWithdrawn`, and `readNorm` gave it withdrawn forces with their reasons before this too, so it reads the reason with the force. `portions` alone tells it nothing.
4. **A number in a text kept inside the team** (`norm-answers/src/then.ts`, `restsOnKept`) asked `portionOf` too: the assistant's answer would have turned from "withheld" into "undetermined" by the withdrawal. It goes by the listed portions now.
5. **An override by a withdrawn provision** needs nothing in `versionOn`: norms answers `own` undetermined in `boundedAt`. `versionOn` needs its line only for one that *is* overridden.
6. **A correction whose own "5" was withdrawn** doesn't unsettle the right "5" of the norm it corrects: it is asked whole there, as one that never held a "5" (`askedOfCorrection`).
7. **The outcome is `null` with `words_unread`**, not "undetermined": that is what `norm-answers` states of a rule whose words can't be read, and the earlier outcome is in the history.
8. Sizes: norms' contract 99,937 (paper 99,898), norm-binding's 83,518. No line of the four that Port B cuts was touched.
9. **After the first reading:** section 6, 7 holds after all: an AI is given neither the withdrawn force nor a reason. The force that went with a portion is told only to whoever sees that portion. `norm-answers` answers of a withdrawn portion in `aloneOn` before anything else, since where the whole is itself undetermined (no end stated) an override still made it "stood". `substrate/analysis` refuses a withdrawn portion as a threshold. So ten packages. Norms' contract is 99,968.
10. **After the second reading:** section 1, C ("A limit or a figure") was half right. The figure is true, but the calculation said of a duty of "5" that it was met, firm, by a rule that nobody stands by. It is now read otherwise (`substrate/analysis/src/otherwise.ts`, `withdrawnBy`), and so marked stale as where an override displaces its target. Norms' contract is 99,702.

import re,json
D='/tmp/claude-0/s/952222146101/scratchpad/instance/p16-instance-lists/'
rows=[]
for l in open(D+'below.txt'):
    m=re.match(r'  \w{6}  (\S+?)(?:, which the unit changes)?: (.*)',l)
    if m and m[1]!='kernel/instance': rows.append(f"- `{m[1]}`: "+' '.join(re.findall(r'\b(n[0-9a-z]{8}) \(',m[2])))
print(sum(len(r.split(': ')[1].split()) for r in rows))
body='''A member can now be shown the deadline rules, and the kinds of proceeding, that their team's places give, and choose from them. Until now no op listed them, so working out a due date from a rule meant knowing the rule's key (notice `n7j9tkp30`). This is item 3 under "Queued" of `docs/harvest/HANDOFF.md` (harvest map §6 items 531 and 533).

- **`kernel/instance`:** two new looks for a member's session, each taking nothing: `deadlineRules` (`deadline_rules`) and `proceedingKinds` (`proceeding_kinds`). Both name the places chosen, so a team that chose no place is told from one whose places give nothing.
- **Where the places differ:** the fact is withheld, and what each place says is told with that place's basis. No place's version is chosen. A kind of proceeding with two meanings stands once, with both.
- **`edge/words`:** the words of all the new codes, in the vocabulary `instance`.
- The lists on the screens of `ui/subjects` are still to be built on this. What that takes is in `docs/engineering/slices/port/owed/p16-instance-lists.md`.

## How it was checked

- **Before `main` was merged in:** `pnpm check` passed on both packages (136 tasks).
- **After the merge, which had no conflicts:** it passed again on `edge/words`, the one package that both sides changed (136 tasks), and on `kernel/instance` after the last mend below (9 tasks).
- **New tests:** four in plain Node and two in workerd. The Node ones combine a shipped profile with an altered copy, because the two shipped profiles differ on nothing here.
- The key lists are up to date.

A last reading before landing found two faults in the new code, both mended here:
- A place that writes a period short (`days: 30`) was left out of what the places say when they differ on the time. The test of differing rules now covers it.
- Two profiles that wrote the same later text with its fields in another order could be told as differing, if they also differed in how it is known. No test of its own.

## Contract changes, and who must act

- `kernel/instance`, new: `deadlineRules`, `DeadlineRule`, `RuleAppliesTo`, `RuleTime`, `RuleStart`, `RuleChange`, `PlaceSays`, `RuleDifference`. **`ui/subjects`** must act: the rule in "How this date was worked out" is chosen from the list.
- `kernel/instance`, new: `proceedingKinds`, `ProceedingKind`. **`ui/subjects`** must act: the kind in Proceeding is chosen from the list, and `KINDS` goes.
- No item that stood on `main` has changed. `canon merged --dry-run` raises these two notices and no other.

## Technical decisions, for harvest map §6

**`kernel/instance` lists the deadline rules and the kinds of proceeding of the places chosen** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) Two looks, not one, since each screen asks for one. *Tradeoff:* a screen that wants both asks twice. (2) A fact the places differ on is withheld whole, with what each place says and its basis (`0qst79`): time and start are each one fact, so a `null` part always means that the profile doesn't say. (3) A place that is silent on a fact doesn't differ on it, as `combine` has it, nor does one whose rule is only known in another way; each place's basis is shown. (4) What the list doesn't carry (closures, extensions, the end of the day) is told as `else`, with the law to read. *Tradeoff:* the reader isn't told which point differs; `found/civil-time` alone counts, on the whole rule. (5) `changes` and `onlyOn` are listed, since "10 calendar days" for a records request would mislead from 2027-01-01. (6) A key given to rules for two things is listed as the first, which the acts go by, and `passedOver` names the others. *Tradeoff:* those can't be chosen. (7) A kind of proceeding with two meanings is shown and not offered, since `register_proceeding` refuses it.

## Left open

Nothing that needs a decision, and no question for Bob.

## Known faults

None that this branch brings in or leaves in what it changes. The flaws already on `main` are listed below by their notices.

## Notices

- **Closes** `n7j9tkp30`: the op it asks for is here, and `ui/subjects` is told by the contract notices above.
- **Lands past** `n5e8gs514` on `kernel/instance` and `nth26ce81` on `kernel/store`: both are about how a source's tables travel in a team's copy (item 556), a job of its own. This branch keeps no table.
- **Lands past the rest**, which `edge/words` brings up. They are on packages it only uses, and this branch touches neither their code nor their words:
'''+'\n'.join(r for r in rows if 'kernel/store`' not in r)+'''

🤖 Generated with [Claude Code](https://claude.com/claude-code)
https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
'''
json.dump(dict(title="kernel/instance lists the deadline rules and the kinds of proceeding of the places chosen",head="claude/p16-instance-lists",base="main",body=body),open(D+'pr.json','w'))

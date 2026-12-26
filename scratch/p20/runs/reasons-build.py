# Writes reasons-1.json (Port #18, 25 December 2026): a member's reason that begins with a web address is refused in the packages of the substrate
# that still take one (pv4be6; harvest map §6 item 769 (e); docs/engineering/slices/port/owed/sp-2.md). One chain of three units, claude/rw-1 to -3.
# The words that every unit is given come from small-p18-1.json (sp-2). Run: python3 -I reasons-build.py; then python3 start.py reasons-1.
import json,re
S='/tmp/claude-0/s/095118760139/scratchpad/p18'
base=json.load(open(f'{S}/runs/small-p18-1.json')); sp2=base['chains'][0][1]
def cut(s,a,b,new):
    i=s.index(a); j=s.index(b,i); assert s.count(a)==1,(a,s.count(a)); return s[:i]+new+s[j:]
def notes(flaws,start,sizes):
    t=sp2['notes']
    t=cut(t,'(1) What is on main','(2) No fault',"(1) What is on main: every pull request up to 768, but the held ones, 407 and 410, and what the coordinator names above. What runs beside this unit (`git log --oneline origin/main` tells what has merged): waves 8, 9 and 12, a team's complete copy (claude/tc-*), the division of substrate/money (claude/fg-money-sums, with claude/fg-money in it), item 715 (claude/rs-*), the division of intake/file-safety (claude/fs-*), claude/sp-6 (substrate/analysis and substrate/ties) and the cut of substrate/obligations (claude/cut-obligations). ")
    t=t.replace("of these, `nw503j0v2` is this unit's",f"of these, {flaws} are this unit's"); assert flaws in t
    t=cut(t,'**What this unit starts from:**','See it first (',f'**What this unit starts from:** {start} ')
    t=t.replace(" Technical, items 208 and 243: decided by the discussion session, 25 December 2026, on Bob's answer to `q7mcpz6dz`.",'')
    return t.rstrip()+f" **The rule** is Bob's answer to `q7mcpz6dz`, 25 December 2026, \"As recommended.\" (item 769 (e)): such a reason is refused where nothing could cut it later, and no way to cut one is built. **Sizes:** {sizes} Add as few bytes as hold. "
def landing(closed,past,shared):
    t=sp2['land'].replace('Notices as they stood on 25 December: `nw503j0v2` is closed by this pull request.',f'Notices as they stood on 25 December: {closed} are closed by this pull request. {past}')
    assert closed in t
    return t.rstrip()+f' **Files shared with others:** {shared}'
TASK='''(a) **Every act of these packages that keeps a member's own reason** refuses one for which `beginsWithAddress` of kernel/provenance answers yes, with the code a malformed reason has there today (`text_malformed`) and the same detail. It is done as substrate/norms does it since 766: one `memberReason` beside `memberText` in the package's src/shapes.ts (or where its `memberText` stands), under `canon:pv4be6`, by which every such reason is read, and not once for each act; each package has its own (item 595). A reason that merely contains an address is taken, `null` where an act takes none stays taken, and what is held from before is read and shown as it is. The acts, by the notices: {acts}
The notices were written from reading: go through each package's acts once, and where another keeps a member's reason that nothing can cut later, under this name or another (a note that says why the act is done), it is mended too. What isn't a reason (a statement, a basis, a description, a name) stays as it is; say in the account which you looked at. A reason that the program or the assistant writes is no member's, and is left alone.
(b) {aside}
(c) **The contracts** say it once, in the comment of the type `TextMalformed` where it is declared, in the words of substrate/norms' as far as they fit{types}. No other comment changes.
(d) **edge/words:** {words}
(e) kernel/provenance comes into the manifest and the references of each package whose src/ didn't use it (package.json, tsconfig.json, `pnpm install`), and into no start.
(f) **Tests:** in each package one refused reason, put into a case that stands and does such an act{asidecase}. No more: `beginsWithAddress` has its own tests, and what counts as an address isn't tried again here.
{extra}The unit's page, docs/engineering/slices/port/owed/{short}.md, in the README's form, a few lines: "Met" with the notices; "Must act", checked with `canon merged --dry-run` once committed: each changed item -> none, since whoever passes such a refusal on, or shows it by its code, does so as it is. Say so only once you have looked at who uses them (`canon uses <package>`).
Run whole, once, each by `pnpm check`: the packages changed. Packages changed: {packages}, edge/words, and no other.'''
PROBES="each act that takes a reason, with one that is an address alone, with its scheme and without, in capitals, after spaces, a quote, a bracket or a dash, and with words after it; one with a word before the address, and one with the address in its middle, which must both pass; a refusal that comes after something was written, or that a member who may not see the thing gets in place of the one that tells nothing of it; an act or a proposal taken up by which such a reason still gets in, and one that no notice names; a reason that the program writes, now refused; whether the refusal still tells which field; whether the contract promises it of a package that doesn't do it; the words of edge/words against every cause of the code in each package that has them"
def U(short,name,dirs,flaws,title,read,acts,aside,types,words,extra,start,sizes,past,shared,asidecase,probes=''):
    d=dirs[0]; pk=', '.join(f'substrate/{x}' for x in dirs)
    u={k:sp2[k] for k in ('workers','mode','check','old','make','base')}
    u.update(name=name,short=short,wt=f'/home/user/{short}',branch=f'claude/{short}',dir=f'packages/substrate/{d}',npm=f'@civicsmith/substrate-{d}',
      owed='substrate/('+'|'.join(dirs)+')`',mode=f'a small mend in {len(dirs)} finished packages',title=title,
      read=f'the notices {flaws} whole (`canon notices substrate/<package>`); the entry `pv4be6`; docs/engineering/slices/port/owed/sp-2.md; the diff of pull request 766 in packages/substrate/norms and packages/edge/words (`git log --oneline --grep "#766" origin/main`, then `git show --first-parent -m <merge> -- <folder>`), for the form of all this; of each contract of {pk} its codes and the acts that take a reason, never the whole; '+read,
      notes=notes(flaws,start,sizes),
      task=f'mend one flaw in {len(dirs)} packages ({flaws}): a member\'s reason that begins with a web address is taken, and nothing can cut it later.\n'+TASK.format(acts=acts,aside=aside,types=types,words=words,extra=extra,short=short,packages=pk,asidecase=asidecase),
      probes=PROBES+probes,land=landing(flaws,past,shared))
    return u
ASIDE=lambda ops:f'''**A proposal set aside** ({ops}) keeps its reason unread today. Such a reason is refused as well, before the proposal is looked for, as the package's other acts do; the op's refusals get `TextMalformed`. `parseSettingAside` of kernel/work reads the form and isn't changed.'''
REQ='What the notices of a changed requirement on these packages ask (`nj9e72` and the entries on figures, items 713 and 714) this branch doesn\'t touch. '
WORDS=lambda who:f'''the pair `REASON_TEXT_MALFORMED` that claude/rw-1 made in src/words/refusals.ts is given to {who} in `OWNERS_REFUSALS`, and each package that gets it leaves the list of `text_malformed` in `SAME_CONDITION` (test/read.ts) where it stands there. Where another cause of the code in a package isn't told by the pair, that package has its own words.'''
SH='edge/words src/words/refusals.ts and test/read.ts, by other lines, with claude/fg-money-sums (the words of money for the same cause), claude/cut-obligations (those of obligations) and most units that land now: whoever merges second merges the other in, and one pair of words, `REASON_TEXT_MALFORMED`, stays for all who mean the same. pnpm-lock.yaml by `pnpm install`. '
us=[
U('rw-1','a reason that begins with a web address is refused: time, calendar, organisations, people',['time','calendar','organisations','people'],'`nr029gaa8`, `nheebkqav`, `nrc18v947`, `n05pwe6th` and `nd4abbn9w`',
 "substrate/time, calendar, organisations and people: a member's reason that begins with a web address is refused, since nothing can cut it later",
 'in edge/words `NORM_TEXT_MALFORMED` and `OWNERS_REFUSALS` of src/words/refusals.ts and `SAME_CONDITION` of test/read.ts; of substrate/organisations `SourceLineRow` with `importSourceLines` and its code, and `importSourceRows` of substrate/time',
 '''substrate/time `chooseGoverning`, `correctParticipant`, `mergeEvents`, `splitEvent`, `withdrawEventRelation`, `aliasAct` (src/event-acts.ts); substrate/calendar `placeInStage`, `takeOutOfStage`, `dischargeStage`, `decideQuestion` (src/progressions.ts, src/placings.ts), `withdrawRecurrence` (src/recurrences.ts); substrate/organisations `withdrawLine` (src/line-acts.ts); substrate/people `withdrawIdentityClaim` (src/identity.ts), `withdrawPersonFact` (src/people.ts). That `expunge` and `expungeOfPerson` can take away a whole line, claim or fact on one of four grounds is no cut of its reason.''',
 ASIDE('`setAsideTimeProposal`, `setAsideOrganisationsProposal`'),
 ': substrate/time\'s, which calendar takes from it, and substrate/organisations\', which people takes, and substrate/interest-checks too, whose own mend is claude/rw-3\'s (`n0495kr1t`, open until then)',
 '''one pair of words, `REASON_TEXT_MALFORMED`, beside `NORM_TEXT_MALFORMED` in src/words/refusals.ts, for every package whose `text_malformed` means that the text is empty, longer than fits, or is a reason that begins with a web address; what to do next is to write something, shorten it, or say why before the address is given, and that nothing is ever cut off. Look first whether claude/fg-money-sums or claude/cut-obligations has brought it to main, and take theirs then. It is given to the four packages in `OWNERS_REFUSALS`, and each leaves the list of `text_malformed` in `SAME_CONDITION` (test/read.ts) where it stands there. Where another cause of the code in a package isn't told by the pair, that package has its own words.''',
 '''(g) **`nd4abbn9w`, on `SourceLineRow` of substrate/organisations,** since this unit opens that contract and no other run does: its comment says what `system` and `identifier` are as `importSourceLines` takes them (the id space of the identifier, and its value there in that space's normal form), and that `key` must then tell one source's system from another's, since two may number their rows alike. The comment is brought to the code; no field, code or row changes. slice/follow-readings hands the rows on so already (claude/w8-follow-readings): "Must act" none.
''',
 'origin/main as it is. Nothing is waited for.','substrate/organisations has 92,285 bytes of contract, substrate/time 82,250. Past 95,000 none lands.',
 'claude/fg-money-sums can\'t land before `nr029gaa8` and `nheebkqav` are closed, so land without delay. '+REQ,SH,', and in time and organisations one on a proposal set aside, with its reason refused and with none',
 '; a row of `importSourceLines` written as the comment of `SourceLineRow` now says, against what the code takes'),
U('rw-2','a reason that begins with a web address is refused: entities, contracts, norm-binding, judgments',['entities','contracts','norm-binding','judgments'],'`nwky52gwc`, `nrw7nje68` and `nkknwx6b0`',
 "substrate/entities, contracts, norm-binding and judgments: a member's reason that begins with a web address is refused, since nothing can cut it later",
 'docs/engineering/slices/port/owed/rw-1.md; in edge/words `REASON_TEXT_MALFORMED`, `NORM_TEXT_MALFORMED` and `OWNERS_REFUSALS` of src/words/refusals.ts and `SAME_CONDITION` of test/read.ts',
 '''substrate/entities `withdrawAlias` (src/registry.ts), `withdrawRelation` (src/relations.ts), `withdrawIdentifier` (src/identifiers.ts), `reportWrongResolution` (src/resolve.ts); substrate/norm-binding `recordAdoption`, `recordImposition`, `declareBenchmark`, `withdrawBinding` (src/facts.ts, `reasonOf`) and, of what the assistant proposed, the member's own reason in `acceptNormsProposal` (src/proposals.ts), while the assistant's `why` stays as it is; substrate/judgments `registerProceeding`, `correctProceeding` (src/proceedings.ts): the reasons of `linkJudgment` and `recordTreatment` go to the norms' core, which refuses such a one already. **substrate/contracts has the same flaw and no notice** (read on 25 December, not run): `recordContract` (src/acts.ts) hands its reason to the record, and `withdrawSubcontract` (src/subcontracts.ts) keeps it in its own table, each looking only at its length. See that it is so, and mend it with the others.''',
 ASIDE('`setAsideNormsProposal`'),
 ': substrate/entities\' and substrate/contracts\'. norm-binding and judgments take substrate/norms\', which says it already',
 WORDS('entities and contracts')+' norm-binding and judgments name the cause already, and stay as they are.','',
 'claude/rw-1, whose branch this one is made from.','the four contracts are far from any limit.',REQ+'The flaw in substrate/contracts has no notice: the description names it.',SH,', and in norm-binding one on a proposal set aside, with its reason refused and with none'),
U('rw-3','a reason that begins with a web address is refused: datasets, analysis, ties, interest-checks',['datasets','analysis','ties','interest-checks'],'`n2kv4he5b`, `nttt31fzc`, `nnq934nwd` and `n0495kr1t`',
 "substrate/datasets, analysis, ties and interest-checks: a member's reason that begins with a web address is refused, since nothing can cut it later",
 'docs/engineering/slices/port/owed/rw-1.md; in edge/words `REASON_TEXT_MALFORMED` and `OWNERS_REFUSALS` of src/words/refusals.ts and `SAME_CONDITION` of test/read.ts',
 '''substrate/datasets `adoptBinding`, `writeMoneyFromTable` (src/ingest.ts) and every act that takes a table's `SourceDate` (src/said.ts); substrate/analysis `acceptCalculation` (src/calculations.ts), `unbindWorkbookInput` (src/workbooks.ts), `acceptAnalysisProposal` (src/proposals.ts); substrate/ties `withdrawConnection` (src/asserting.ts), `withdrawStepSource` (src/evidenced.ts), `editSystemRule` (src/rules.ts), `judgeFileMembership`, `withdrawFromTheme` (src/themes.ts and where the notice says); substrate/interest-checks `defineCheck` (src/checks.ts), this one act alone.''',
 ASIDE('`setAsideAnalysisProposal`, `setAsideThemeProposal`'),
 ': substrate/datasets\', which analysis takes from it, and substrate/ties\'. interest-checks takes substrate/organisations\', which says it since claude/rw-1',
 WORDS('the four packages'),'',
 'claude/rw-2, whose branch this one is made from, AND claude/sp-6, which changes substrate/analysis and substrate/ties (`gradeFactsOf`, `connectionsOf`): look first whether it is on main, and if not, merge its branch in once it is pushed, as said above; the landing then waits for it.',
 'substrate/analysis has 74,066 bytes of contract, datasets 69,885, before claude/sp-6.',
 REQ+'`n2wrjj1pq` and `nbfjwbfsj` on substrate/analysis are claude/fg-analysis\'; `n7gpqaq3p` and `nf6my22qp` are claude/sp-6\'s. ',SH+'substrate/analysis and substrate/ties with claude/sp-6, which goes first. ',', and in analysis and ties one on a proposal set aside, with its reason refused and with none'),
]
for u in us:
    s=json.dumps(u,ensure_ascii=False); assert not re.search(r'sp-2`|nw503j0v2|None of them is known|\{\w+\}',s),re.findall(r'sp-2`|nw503j0v2|None of them is known|\{\w+\}',s)
d=dict(base,plan="one flaw in eleven packages of the substrate and substrate/contracts (ruling 531: nothing is installed while a flaw notice is open), mended by Bob's answer to `q7mcpz6dz`, 25 December 2026, \"As recommended.\" (harvest map §6 item 769 (e)): a reason that begins with a web address is refused where nothing could cut it later.",scratch=f'{S}/reasons',chains=[us])
json.dump(d,open(f'{S}/runs/reasons-1.json','w'),ensure_ascii=False,indent=1)
print([u['short'] for u in us],[len(u['task']) for u in us])

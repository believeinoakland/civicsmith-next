Five screens of `ui/case` (canon `h0j44b`), joined in `ui/interface`. The screens go on in the order of `docs/engineering/slices/port/e-ui-port.md` (harvest map §6 item 493). What is owed: `docs/engineering/slices/port/owed/ui-case.md`. Where a screen differs from its drawing, and why: `docs/engineering/slices/port/ui-drawings.md`.

## What is on each screen, and what it lacks

- **Case** (`/app/case/<project>[/<draft>]`, `1xppq4`): a project's drafts and cases, where one is begun; and one draft: its sentences, each with how it is stated and what it rests on; its findings, each with its strength beside the project's bar; what it leaves out and who read that; the bias; the persons it names and why; what it has to disclose; the documents it carries, with looking through each for a home or a telephone number; how members are named; and what it still needs, each with what is done about it. At `/app/case/<ask>` a member says how they want to be named. *Lacks:* "Help me write this" (`slice/assistant`, `ui/ai`); "Show me how" (`ui/wizards`).
- **Review copy** (`/app/review-copy/<project>/<draft>`, `mxpb5m`): the draft as somebody outside is shown it, what it leaves out first; sharing it with one named person, and ending that; saving it as a stamped file; comments, and what readers sent. *Lacks:* a read of what waits of readers (`slice/review-copies`, `nq2tprmth`): it is taken from the member's feed, so a member who is no owner is told only that owners are told.
- **Publication ceremony** (`/app/publish/<project>/<draft>`, `cg6zej`): what would refuse the case, before anything is written; then each thing that becomes permanent, in the drawing's ten steps; preparing; signing with a key of the owner's own, every text shown whole first; and where the signing stands. A member who is no owner asks one to sign. *Lacks:* publishing at a set time (item 82, after the beta); the walk one step at a time (`ui/wizards`).
- **Docket** (`/app/docket/<case>` and `/app/docket/<filing>`, `bpbtr1`): the public entries, what is owed, what was filed, sent or suggested; filing something; and each entry an owner signs, withdrawing an edition and deleting a document among them. *Lacks:* "Place a hold" (`ui/action`); "Help me write this"; stating anew a filing whose words were removed for good (`slice/docket`, `n0tw934wq`); a stated form for what a sent item is about (`slice/docket-inbox`, `n5d9tr7mw`): where it can't be read, the page says that something may be missing.
- **Another team's case** (`/app/imported-case`, `czthvc`): the cases held, and bringing one in by address or from files; one edition: how each finding recreated, its gaps, accepting, keeping, withdrawing and flagging, another lens, doing the work again, and its publisher's docket. *Lacks:* the edition as its publisher laid it out, and a finding's reasons, which no read gives (`slice/import`, `nk605np49`); applying a statement of one's own to a reason, for the same want; "Help me write this".

Outside the package: Question, Project, the project's dashboard, Projects and the queue lead to these screens, and the five ids stand among those a wizard may name (`packages/app/plane/src/screens.ts`). `edge/words` holds the words.

## How it was checked

- A blind check compared the five screens with the canon and the contract. All 32 findings were real, and are mended in fb943e740. A second reader read those mends as the code stands and found seven faults, one of them grave, mended in a5373c300 and in the last commit: whoever was asked how a case names them was told that the address named nothing; an act refused because something had changed had no way on where it stood (on Case, in what is judged of the project's thinking, on an entry of the docket, in a document that is looked through); a detail that somebody took away lost what was typed on it; the words on one contradiction that bears on two findings stood in two forms of one name; a finding ticked and then no longer acceptable was still sent; the ceremony said of a list of people removed for good that nobody is named; and settling a case of a draft set aside could be recorded as told of a court with nothing shown. **Nobody but their writer has read these two commits.**
- `pnpm check` passed for `edge/words`, `ui/case`, `ui/question`, `ui/shell`, `ui/home`, `ui/projects` and `ui/interface` with pull request 995 merged in, and again for `ui/case`, `ui/home` and `ui/interface` on the last commit; `app/plane` was type-checked. Biome is clean and the key lists are current.
- V5 (ticks and marks are of one document as it was shown) and V8's last reading at the press have no test of their own; the same step is tested for V7.
- Another team's case was set beside its drawing, on a desktop in light and dark and on a phone; Case, the ceremony, Docket, a filing and Another team's case were drawn from given readings after the mends.
- **Not checked:** the screens against a running program; Review copy as drawn after the mends, whose tests pass.

## Contract changes

- `ui/case` is new. Who must act: nobody.
- `ui/shell` `ActOptions` gains `warns`, which may be left out: the sentences for an act that can be done again until something else makes it permanent. It opens the full dialog and keeps the act's own weight, so it is done on a phone too. Who must act: nobody.
- `edge/words`: `case-checker` has three vocabularies more; two sentences are corrected. Who must act: nobody.

`canon merged --dry-run` would raise no notice.

## For harvest map §6

The number is to come from the discussion session.

> **Preparing, signing and answering for a case, on five screens** (27 December 2026, technical, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words).
>
> (1) The case and what the key signs are checked as the page opens, after each act and at "Check again", not every 45 seconds. *Tradeoff:* what another member changed shows at the next act; signing refuses it in any case. (2) What is judged or accepted is read once more at the press. *Tradeoff:* the press waits for those reads. (3) A sentence changed by somebody else meanwhile is saved as one more. *Tradeoff:* one of two may have to be taken out. (4) The ceremony is one page. *Tradeoff:* a long one, until its wizard. (5) A review copy's file is one page of the web, in English, its stamp on each printed page. (6) Things opened by their id alone are looked for among the member's own projects or the cases held. *Tradeoff:* one press more. (7) *Reading* of `9xr2xx`: choosing how one is named warns by the full dialog and keeps its weight. (8) A case is brought in beside what is held unless that failed. *Tradeoff:* who knows better presses twice. (9) Of the project's thinking, what no list has isn't judged and stays closed. (10) Files are sent one press each. *Tradeoff:* many presses for a case of many files.
>
> The rest stand in the unit's page, "Decided". The package's entry is folded (`ce6v0sd18`). Nothing else to fold.

## Left open

- Four flaw notices this unit raised, each on a contract beneath, where what a screen can't do is said on it: `nq2tprmth`, `n0tw934wq`, `n5d9tr7mw`, `nk605np49`.
- What ops offer that the canon gives to no screen stands in the unit's page.

**Known faults of what this changes:** none.

**Questions for Bob:** none.

## Notices

**Met by this:** `njmnczmqp`: Case shows what was found of a person in a document, the pages nobody could read and the places under a heading nobody could read, before a member answers. (`nczn60sdx` and `n9v8ndzfs`, on `slice/case-signing`, were met by `askedToSign` and are closed.)

**It lands past these** (item 533). None is open on `ui/case`, `ui/shell`, `ui/home`, `ui/interface` or `edge/words`.

- On packages where this changes only the ways that lead to its screens: `ui/projects`, `npxm65b0r` (a theme's note) and `ngfq61qks` (an owner who stops being one and stays); `ui/question`, `n34gt1tbp`, `ncek6d72v` (what an office is measured against, which waits for `slice/citing`); `app/plane`, only its list of ids, `ns4q2n2nb`, `nzjcd9bs3`, `n3127b7gv`, `nwx14fh45`.
- Whom a norm binds, and what a finding against an office names (items 957, 959 to 961, 976); these screens show what the packages beneath answer, and conclude nothing: `nnap2xyfq`, `nsapf3b8r`, `naa488ms6`, `nnkpxzfxq`, `nb76wtw12`, `nv691neya`, `n9xwqhfc7`, `n8razm03h`, `n9z6dt3m0`, `neb1839tv`, `n0qebwezn`, `n825wgym1`, `nfdyt29y7`, `nww5yax62`, `n72a0thfv`, `nvj9wh8az`.
- Rules on telephone numbers (`vkn739`), of which these screens find none themselves: `n04n9c37c`, `nqtfgkrv0`, `nja4j5qwd`, `n63npa5s1`, `nb021mxsq`, `n4v1a2xx0`, `nvvxm9m1n`, `nrbc6ntyd`, `nch41e74t`.
- A team's copy (`5871np`), which no screen here takes: `nfrv3a7h8`, `nf8wpzdf7`, `ndtz921bd`, `n0djzesdy`, `nz0rwrx20`.
- The note that something read in a letter was removed, which can't show before `registerSentLetters` is called (`n3127b7gv`): `nhr2e48cy`, whose `CandidateShown` Case reads, and will show the note once it is there; `nzq4ww22d`, `ndgxpr5m5`, `n4798yckh`, `n24anftec`, `na68fatab`, `n0ts8gnyx`, `n2vvk3m87`, `nkp2v3dyf`, `nghpmpx7h`, `nb5m4bbkk`, `nsxj7vxta`, `nf2njmtee`, `n0rwsrgd4`, `n8rz1eg7e`, `nbc3z53wx`, `nsq4z07h9`, `ngfy4f4jk`.
- Letters and actions, which no screen here draws: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`, `n4fh9ga3g`, `n30sb1md6`, `nb711pwe9`, `nd7x99v6j`.
- Of other packages beneath, on what this neither changes nor works around: `nzxggwxxq`, `nedtcxjvg`, `n58czv8kk`, `n90cjhnrm`, `n24xd5k4h`, `nb9gm35mw`, `n33c4cax9`, `nkw8ahdeq`, `nppyv3ydv`, `nw7g5vgd9`, `nwf3867d3`, `ne4qycd8t`, `nec51mt2e`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq

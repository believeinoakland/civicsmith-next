import sys
D='docs/engineering/slices/port/owed/'
def ed(f,ps):
    t=open(D+f).read()
    for a,b in ps:
        if t.count(a)!=1: sys.exit((t.count(a),a[:90]))
        t=t.replace(a,b)
    open(D+f,'w').write(t)
def upto(t,a,b):
    i=t.index(a); return t[i:t.index(b,i)]
t=open(D+'six-case-signing-contracts.md').read()
beneath=upto(t,"**Beneath, before this package's code:**","- On paper already, and counted on:")
howmuch=upto(t,"  - How much a call may carry:","  - Whether an act that is never undone")
mask=upto(t,"- `SigningStands`, `CASE_SIGNING_ITEMS`:","- `OpenRequest` is")
ed('six-case-signing-contracts.md',[
("No package has changed. Sizes","No package has changed. What it needs beneath and the papers of wave 13 lacked is written into two of them, `slice-case-preparation.ts` and `slice-case-checks.ts` (\"Owed by others\"). Sizes"),
("| 47,825 | 48,928 |","| 51,415 | 52,521 |"),
("  - C3, `nczn60sdx` (its first point): the signing that a `SigningRef` names is looked for before anything is asked of the prepared case.","  - C3, `nczn60sdx` (its first point): the signing that a `SigningRef` names is looked for before anything is asked of the prepared case, and the same signatures are answered as it stands also where the case was signed again since. A digest of them is kept for good to know them by, given to nobody and never exported; so after a copy is put back they are others."),
("  - C5, `nfkf51p9g`: `ThinkingJudgedSince`.","  - T1, T2: once its hours are over no call carries or publishes, and whoever comes first writes the stop. No file is left behind: one that was ever begun is dropped when its signing stops, `owed` again or not, and while another live signing of the project has it among its own it waits, still named, until that one ends.\n  - C5, `nfkf51p9g`: `ThinkingJudgedSince`. \"Since\" is from the instant read before the case was composed (`PreparedShown.at`), since the thinking is read while it is composed and recorded after."),
(howmuch,"""  - How much a call may carry: at most 2 GiB and 5,000 files, a part in memory at a time. The call must stop by itself, since past its CPU limit an invocation ends with nothing recorded (`hvkc0q`). *The bytes:* at the most the platform allows (300 seconds, `z6j3h0`) 2 GiB needs some 7 MB a second, digest included, and 15 at the 150 that were seen to run. *Not measured* for the digest. *The files:* a call may make 50,000 requests (`subrequests` of `app/plane`), and the last road makes one for each of up to 20,000 files (`readyEdition`). 5,000 at up to four each leave 10,000 for the parts of large files and the checks; a case of 20,000 files takes four calls. *Tradeoff:* each further 2 GiB or 5,000 files costs the signer one more password.
"""),
(mask,"""- `SigningStands`, `CASE_SIGNING_ITEMS`: why a signing stopped is told whole to an owner who may see all of the case. Anyone else is told `not_held` with what changed, as the prepared case tells them itself, `gave_up`, or `case_not_ready` for every other reason alike, and never what failed. Masking one reason alone would show by the fields beside it, or by the case being held still. *Tradeoff:* a member who asks why is told less than `main` told, a key no longer accepted among it, and asks an owner.
"""),
(beneath,"""**Beneath, before this package's code.** Written into the papers of wave 13 by this unit, since nothing here could be kept without them. Whoever makes a contract or code from either paper takes them with it; where that was begun from the paper as it stood at `c3aa3bc9f`, these are to be added:

- `slice/case-preparation`: new `PreparedWithheld` and `preparedWithheld`. Without it nothing can be judged, and no case of a project opened can be signed. What it answers travels in a team's copy for administrators only (`CASE_PREPARATION_PACKAGE`).
- `slice/case-preparation`, `RecheckDetail`: `state` reads `undetermined` where all that stands against the case is that something could not be read, and never where anything was found to fail. Without it a file store that doesn't answer for a moment would stop a signing.
- `slice/case-preparation`, `PreparedShown`, and `slice/case-checks`, `CaseAsked`: the instant a case is prepared is read before it is composed. Without it a thing judged to tell of a source in between would be published for good.
- `slice/case-checks`, `CaseComposed`: new `withheld`, what it gives `thinkingOf`, which `slice/case-preparation` keeps.
"""),
("A judgment made in the very instant a case was prepared counts as made after. A thing that isn't a bundle of the record, or that the caller may not see, is answered by its id alone.","A judgment made in the very instant a case was prepared counts as made after, and takes its time in the transaction that records it. A thing whose id is of no kind the record holds is an act, and is judged by its id alone. One whose id is of such a kind and that the record doesn't give the caller, hidden or absent alike, is `not_judged`, and nothing is recorded of it."),
("`case-signing` 48 (49 bound), one checker","`case-signing` 51 (53 bound), one checker; `case-preparation` 50 (51 bound)"),
("gives the password again for each further 2 gigabytes; otherwise","gives the password again for each further 2 gigabytes or 5,000 files; otherwise"),
("reader for `registerOpened`. Some 30 KB.","reader for `registerOpened`. Some 30 KB."),
("- `slice/case-signing` * -> none: the paper is a document.","- `slice/case-signing`, `slice/case-preparation`, `slice/case-checks` * -> none: the papers are documents."),
])
f=D+'w13-case-preparation-contracts.md'; t=open(f).read(); a="## Owed by others\n" 
print(t.count(a))
if t.count(a)==1:
    t=t.replace(a,"**Added since,** by [`six-case-signing-contracts.md`](six-case-signing-contracts.md), which says why: `preparedWithheld` with `PreparedWithheld`, `CaseComposed.withheld`, and what `RecheckDetail`, `PreparedShown`, `CaseAsked` and `CASE_PREPARATION_PACKAGE` say.\n\n"+a); open(f,'w').write(t)

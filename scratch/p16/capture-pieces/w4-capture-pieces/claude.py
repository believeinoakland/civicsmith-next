import re
R="/home/user/w4-capture-pieces/packages/intake/"
def sections(p):
    c=open(R+p+"/contract.ts").read(); out=[]
    for m in re.finditer(r'^// ---- (.+?) ----$(.*?)(?=^// ---- |\Z)',c,re.M|re.S):
        v=re.findall(r'^export const (\w+)',m[2],re.M)
        if v: out.append(f"**{m[1][0].upper()+m[1][1:].replace('`','`')}:** "+", ".join(f"`{x}`" for x in v)+".")
    return " ".join(out)
D={
"capture":dict(
 what="A document as evidence: the one act by which a file becomes one, and what is stated of it.",
 hold="`CaptureHold`, from `captureHold`, is for `intake/gathering`, `intake/review` and `intake/withholding` alone; `Capturing` is for the packages above. The types and `CAPTURE_LIMITS` of `intake/captured-files` are passed on here for good.",
 rules=["What takes the hold applies no sight, and is told to nobody by itself. One that takes a transaction joins the caller's, awaits nothing, and refuses before it writes. Its caller calls `armCapture` after the commit.",
  "This package alone writes documents to the record, for the three above it too.",
  "It uses none of the three above it. What they do as a file is filed, and as the alarm is armed, comes by `registerFollowsFiling` and `registerWake`.",
  "The contract is near the 90,000 bytes past which one is cut again. Measure before adding to it."],
 deps="`intake/captured-files` (the files and who names each); `intake/attestations` (what is owed over a filing, and its grade note); `kernel/store`, `ops`, `record`, `provenance` (homes and receipts), `authority` (who may contribute, who joined a project), `dimension` (the letters), `grammar`; `found/html-capture` (a page's parts); for types alone, `intake/fetch` and `found/redaction`."),
"gathering":dict(
 what="How documents are brought in: an address, a file a member brings, what a member pulls, an imported case, a register's file; and the parts of a page and the files of an archive.",
 hold="`Gathering` is for the packages that bring documents in or ask how that stands.",
 rules=["Whatever is brought in is filed by `fileDocument` of `intake/capture`, in the same transaction as the request, the upload or the item that brought it.",
  "What the team's own copy did or couldn't do is never told as the source's answer.",
  "The comment on `RequestState` is the one table of a request's states. The code is written to it, and changes after it.",
  "It has the captured bytes by `keptFiles` of `intake/captured-files`, and gives out none of them."],
 deps="`intake/capture` and `intake/captured-files`, beneath it; `intake/fetch` (asking an address); `intake/member-sign-ins` (hand-overs from a member's browser, and the place a document came from); `slice/looks` (the log of looks); `fleet/archive-worker` (an archive too large for the main program); `found/formats`, `formats-container`, `html-capture`, `runtime-limits`; `kernel/store`, `ops`, `record`, `provenance`, `scheduler`, `notice` (`GATHERING_ITEMS`), `authority`, `dimension` (the letters), `grammar`."),
"review":dict(
 what="A held copy read over, and released: what is worked out of it, its set-asides, what members and machines say of it, and its release.",
 hold="`Reviewing` is for the packages that show or weigh held documents.",
 rules=["Nothing of a file is given out before the record says that its document is in use.",
  "Documents and their edges are written by `intake/capture` (`moveDocument`, `setDocumentEdge`), and never here.",
  "What is made of a copy is derived: it is never exported, and `capture-derive` makes it again after `reviewRebuild`. This package alone clears its derived files.",
  "The words of a signed account, and the signature over them, stand in a table of their own, since any may name somebody."],
 deps="`intake/gathering`, `intake/capture` and `intake/captured-files`, beneath it; `intake/attestations` (`attestationsOf`, for `reviewForRelease` and a verdict by a timestamp); `intake/fetch` (`archiveFolder`); `slice/looks` (its frontiers); `found/html-capture`, `recognisers`, `signatures`; `kernel/store`, `ops`, `record`, `provenance`, `scheduler`, `credentials` (`keyStanding`), `authority`, `grammar`."),
"withholding":dict(
 what="What is held back, and what is taken away: limiting, opening and handing on, redacting, expunging, and cutting back the address of a paid result.",
 hold="`WithholdingActs` is for the packages that remove documents, that keep something of them, or that ask who may open one.",
 rules=["Each act is one transaction. It judges the whole before it writes, and calls the packages beneath it and the slots in the order that the contract's head states.",
  "A refusal from below, after something was written, undoes the whole act; in a cut, whose transaction is another's, it throws.",
  "Of a removal on the confidential ground nothing is told but to who could see the removed document. On the others, whoever may act on a document that holds the bytes is told the ground and the date.",
  "It has the captured bytes for the redactor alone, and gives out none of them."],
 deps="`intake/review`, `intake/gathering`, `intake/capture` and `intake/captured-files`, beneath it; `intake/attestations` (`forgetDocument`, `cutAddress`); `slice/looks` (`cutLookAddress`); `found/redaction` (the redactor's types and refusals); `kernel/store`, `ops`, `record`, `provenance`, `scheduler`, `notice` (`WITHHOLDING_ITEMS`), `passages` (what rests on a document), `authority`, `grammar`."),
}
for p,d in D.items():
    old=open(R+p+"/CLAUDE.md").read()
    keys=re.search(r'<!-- canon:keys -->.*?<!-- /canon:keys -->',old,re.S)[0]
    rules="\n".join("- "+r for r in d["rules"])
    open(R+p+"/CLAUDE.md","w").write(f'''# `intake/{p}`

The contract is `contract.ts`; it is this package's only export. {d["what"]} Why capture is divided so is in `docs/engineering/slices/splits/capture.md`.

## Keys this package implements

Generated by `canon package-keys packages/intake/{p}`; never written by hand.

{keys}

## The contract

{d["hold"]} {sections(p)}

A change keeps these:

{rules}

## How it is built

Its code is being written from its contract. Until an item is, the contract binds it to `later("<item>")` of `src/later.ts`, which throws when it is called. `src/declare.ts` has the declaration and the values that the contract states in full; `src/tables.ts` the tables.

## Dependencies

{d["deps"]} No third-party dependency.
''')

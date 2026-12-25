exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture/fix/e1.py').read().split("sub('observed.ts'")[0])
R='/home/user/w4-capture/'
sub(R+'packages/intake/capture/src/state.ts',[
('| a letter              | the first                | another, by a second sighting or `markUnprotected`, and by a mark of a paid result or its taking back | a row of `course` for the first two alone |',
 '| a letter              | the first                | another, by a second sighting, its own or of an archive it was cut from (`below.ts`), or by `markUnprotected`; and by a mark of a paid result or its taking back | a row of `course` for the first two alone |'),
('| what an arrival has   | read from that document  | kept as it last was, by `forgetCaptured` of that document      | `letter`, `letter_by`, `lowered`, `unprotected`, `from_copy`, `public` of the arrival |',
 '| what an arrival has   | read from that document  | kept as it last was, by `forgetCaptured` of that document (`below.ts`) | `letter`, `letter_by`, `lowered`, `unprotected`, `from_copy`, `public` of the arrival |'),
('the same by a purge of it, and is then as it was at the filing |                               |',
 'the same by a purge of it, and is then as that document\'s last arrival left it, a mark of a paid result apart | the same, written at the filing and as an arrival of that document changes it |'),
('From where its bytes came though no arrival says so: `untold`\n//   (`untoldOf` of `ways.ts`).','From which documents its bytes came, at any depth and\n//   whether or not an arrival says so: `above`, written by `putAbove` of `below.ts` alone.'),
('- which arrivals a call is told of: `isReceiptSeen` of `grade.ts`.','- which arrivals a call is told of: `kernel/provenance`, by whether it shows their receipt (`isReceiptSeen` of `grade.ts`);\n//   and which bettered letters: `isSightingTold`, by those.'),
])
sub(R+'packages/intake/capture/CLAUDE.md',[
('`forgetting.ts` removes a document and leaves to others what they have of it;','`below.ts` tells what was cut or made from a document what it becomes as it comes once more, or is removed; `forgetting.ts` removes a document;'),
('must be written to that arrival by `keepForOthers` of `forgetting.ts` too, or it changes once that document is removed.','must be written to that arrival by `below.ts` too, as it changes and as that document is removed (`comingAgain`, `keepForOthers`), or it is lost once that one is expunged or purged.\n- What is owed over an arrival is owed over the document\'s latest receipt, so an arrival goes without a receipt of its own only where that latest one states the same.'),
('A new place that keeps an address is reached by `cutting.ts`,','A new place that keeps an address, an arrival at another address included, is reached by `cutting.ts`,'),
])
sub(R+'docs/engineering/slices/port/owed/w4-capture.md',[
('Written whole on `claude/w4-capture`, by three writers one after another. No item of the contract has changed; bound, it is 88,268 bytes.',
 'Written whole on `claude/w4-capture`, by three writers one after another, and mended after its blind check. One item of the contract has changed, `limitDocuments`; bound, it is SIZE bytes.'),
("so `cutArrivals` gives such a file's receipt too.","so `cutArrivals` gives such a file's receipt too.\n- `intake/withholding`, `limitToProjects`: an open redacted copy is limited with its original whoever holds the copy. `limitDocuments` takes such a copy, and what was cut from a document given, and the judge that `intake/capture` registers with the record allows it."),
('(`upload`, `doorbell`','(`upload`, `doorbell`'),
('*Recommended:* an item that withdraws','A flaw notice stands on `promote` of `kernel/record`. *Recommended:* an item that withdraws'),
("- `intake/capture` * -> none: the items are as they were, now bound to their code.","- `intake/capture` limitDocuments -> none: it takes more than it did, and only `intake/withholding` uses it, which lands with it.\n- `intake/capture` * -> none: the other items are as they were, now bound to their code."),
])
p=R+'docs/engineering/slices/port/owed/w4-capture.md'
s=open(p).read()
i=s.index("- `intake/capture`, `limitDocuments`: it takes"); j=s.index("- `intake/review`: judges the reason")
s=s[:i]+'''- `kernel/provenance`, `cutReceiptAddress`: a receipt that stays at its own address keeps from which address a run made that one, also where the other is the one cut back. A flaw notice stands on it. `cutArrivals` gives such receipts already, each with its own address.
- `intake/gathering`: a filing names as `member` whom its fetch presents as, or nobody; a page's part names an arrival of the page that was fetched, by its member and instant, with `archivedAt` where an archive served that arrival and only there; and what is cut from a limited document, or served with it, is filed `as_source`. `judgeFiling` refuses anything else.
- `intake/gathering`, `intake/review`, `intake/withholding`: an act of a member who is away is refused by them, before they file, cite or cut: `fileDocument`, `fileUnchanged`, `fileCitation` and `cutArrivals` throw for one.
'''+s[j:]
import os
s=s.replace('SIZE',f"{os.path.getsize(R+'packages/intake/capture/contract.ts'):,}")
open(p,'w').write(s)

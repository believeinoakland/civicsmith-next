exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-withholding/edit.py').read().split("sub('src/limiting.ts'")[0])
sub('packages/intake/withholding/test/workers/redacting.cases.ts',[('A submission is classified as fact, analysis or opinion, and as crucial, supporting or minor','Every submission carries its classification and its criticality')])
sub('packages/intake/withholding/contract.ts',[
('''// - A cut: `cutArrivals`, `cutGathered`, `cutReviewed`; and,''','''// - A cut: `cutArrivals`, `cutGathered`, `cutReviewed`; this package's own rows; and,'''),
('''/** Takes documents and a reason, and opens each to the whole team,''','''/** Takes documents, 1 to 200 and none twice, and a reason, and opens each to the whole team,'''),
('''/** Takes limited documents, another member of a project each is limited to,''','''/** Takes limited documents, 1 to 200 and none twice, another member of a project each is limited to,'''),
('''/** Takes documents that are open to the team, projects and a reason,''','''/** Takes documents that are open to the team, 1 to 200 and none twice, projects and a reason,'''),
('''/** Takes a document, places that may need redacting, each with its class and why, and flags them''','''/** Takes a document, places that may need redacting, 1 to 1,000, each with its class and why, all of them together at
 *  most 500,000 bytes as JSON in UTF-8, and flags them'''),
('''/** Takes a flagged document and candidates a member looked at and will not redact, and passes them over.''','''/** Takes a flagged document and candidates a member looked at and will not redact, 1 to 1,000, and passes them over.'''),
('''and why the caller's own last try to have a copy made here
 *  was refused, `null` where it was not.''','''and why the redactor refused the caller's own last try
 *  to have a copy made here, `null` where it did not, whatever else that try ended in.'''),
('''/** Takes a document, its removals and how the copy is made, and carries''','''/** Takes a document, its removals, 1 to 1,000 and together at most 500,000 bytes as JSON in UTF-8, and how the copy is
 *  made, and carries'''),
('''the weighing is then the approving member's.
''','''the weighing is then the approving member's, unless no member had weighed the original.
'''),
('''the addresses beside it (`adjacentFrontier` of `intake/review`),
''','''the addresses beside it (`adjacentFrontier` of `intake/review`), a
 *  reason given with a flagged place, a removal or an approval that is the address and nothing more,
'''),
])
sub('packages/intake/withholding/CLAUDE.md',[
("`made-from.ts`: what goes with a document: an archive's files at any depth, and the copies made of any of them.","`made-from.ts`: what goes with a document: an archive's files at any depth, and the copies made of any of them, limited or open; whoever asks for one kind sorts it out of the whole (`withAll`)."),
("as what can't be told is.","as what can't be told is, and so is one whose original is gone. Whom the caller stands for, since something was handed on to them, is judged of each document by itself."),
("capture gives it the original's letter as it is filed.","capture gives it the original's letter as it is filed. A redaction's row is its original's and an approval's its copy's: each goes with its own document alone, by `removing.ts`, since a litigation hold is asked of one document; of a copy that is gone, the original's row keeps what was removed, why and by whom."),
("it throws where that can't be told, and never cuts another.","it throws where that can't be told, and never cuts another. The captured scheme and host stay whatever a member gives. `cutOwn` cuts the reasons that this package keeps."),
("`intake/addresses` (`readPublicAddress`, for a cut);","`intake/addresses` (`readPublicAddress`) and `found/html-capture` (`normalizeAddress`), for a cut;"),
])

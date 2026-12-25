exec(open('/tmp/claude-0/s/952222146101/scratchpad/small-flaws/sf-captured/edit.py').read().split("sub('src/tables.ts'")[0])
sub('contract.ts',[
("""they came"""*0+"""document says what is wrong with it and not that it waits. `capture-clear`""","""document says what is wrong with it and not that it waits. A file held already whose bytes come again in parts is read
 *  back so too, unless `registerFileUse`'s reader knows of nothing wrong with it. `capture-clear`"""),
("""/** The team's files could not be reached, or the same bytes were just being cleared. Nothing""","""/** The team's files could not be reached, or the same bytes were just being cleared or put again. Nothing"""),
("""`approveRedaction` of `intake/withholding`). Until it is""","""`approveRedaction` of `intake/withholding`); and this package asks it, as the same bytes come again, whether they are
 *  held as altered, by its code `file_altered` (`KeptFiles`). Until it is"""),
("""whether what is held is that digest's bytes, which is
 *  false only where the parts it came in no longer make them (`startCapturedFiles`): `intake/file-safety` then holds it
 *  as altered, and never as waiting.""","""whether what is held is that digest's bytes, which is
 *  false only where they were found not to be and no parts make them (`startCapturedFiles`): `intake/file-safety` then
 *  holds it as altered, and never as waiting, until it is given again as sound."""),
("""One given as
 *  not sound is put again from the next arrival of the same bytes, and is then given again.""","""One given as
 *  not sound, or altered since and held so (`registerFileUse`), is put again from the next arrival of the same bytes, and
 *  is then given again, to be judged anew."""),
("""  The same bytes kept again are kept once, and have that day
 *  anew, though whatever named them lets them go meanwhile. */"""[2:],"""The same bytes kept again are kept once, and have that day
 *  anew, though whatever named them lets them go meanwhile; but a file held as altered is put again from them
 *  (`filesTaken`). Until it is, a read answers the old bytes, or that the files are unavailable. */"""),
])
sub('CLAUDE.md',[
("- Only `settle` changes whether a file is sound, and only `give` gives a position.","- Only `settle` changes whether a file is sound, and only `give` gives a position. `giveAnew` goes before `settle` wherever bytes are found, or said, to be altered.\n- Whether bytes held were altered since is `intake/file-safety`'s fact: `wordOn` asks it as the same bytes come again, and nothing of its answer is kept."),
])

sub('src/keep.ts',[("""  if (now?.state === "unread") return""","""  if (now?.state === "unread" || (isHeld(now) && !isFree(state, capture))) return""")])

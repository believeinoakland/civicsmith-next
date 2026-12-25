exec(open('/tmp/claude-0/s/952222146101/scratchpad/small-flaws/sf-captured/edit.py').read().split("sub('src/tables.ts'")[0])
s=open('src/keep.ts').read()
i=s.index("  state.write((tx) => {\n    if (begunOf(state, begun)?.state !== \"coming\") return;")
s=s[:i]+"  const word = fileOf(state, capture)?.state === \"held\" ? wordOn(state, capture) : null;\n"+s[i:]
a="    const word = file.state === \"held\" ? wordOn(state, capture) : null;\n    if (word === \"altered\")"
assert s.count(a)==1
s=s.replace(a,"    if (word === \"altered\")")
open('src/keep.ts','w').write(s)
sub('src/bytes.ts',[
("""  if (isHeld(fileOf(state, capture)) && bytes.length > 1 && !(await setAside(state, capture, bytes))) return false;
""","""  const file = fileOf(state, capture);
  if (isHeld(file)) {
    if (bytes.length > 1) {
      if (!(await setAside(state, capture, bytes))) return false;
    } else
      state.write((tx) => {
        giveAnew(tx, capture);
        settle(state, tx, file, "altered");
      });
  }
""")])
sub('src/tables.ts',[(""" A file of one byte or none
 *  has no parts: cut off, it is without its bytes until they come again.""",""" A file of one byte or none
 *  has no parts, and is `altered` meanwhile.""")])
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
("""The same bytes kept again are kept once, and have
 *  that day anew, though whatever named them lets them go meanwhile. */""","""The same bytes kept again are kept once, and have
 *  that day anew, though whatever named them lets them go meanwhile; but where those held are altered, they are put in
 *  their place (`filesTaken`). Meanwhile a read answers the old bytes or the new, or that the files are unavailable. */"""),
])
sub('CLAUDE.md',[
("- Only `settle` changes whether a file is sound, and only `give` gives a position.","- Only `settle` changes whether a file is sound, and only `give` gives a position. `giveAnew` goes before `settle` wherever bytes are found, or said, to be altered.\n- Whether bytes held were altered since is `intake/file-safety`'s fact: `wordOn` asks it as the same bytes come again, and nothing of its answer is kept."),
])

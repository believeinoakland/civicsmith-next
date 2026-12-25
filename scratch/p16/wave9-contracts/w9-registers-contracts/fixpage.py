p='docs/engineering/slices/port/owed/w9-registers-contracts.md'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
r("The first half changes if Bob answers `qdh5wvf52` otherwise:","The first half changes if Bob answers `qm0f8pp6d` otherwise (it took the place of `qdh5wvf52`, and until he answers the address stays):")
r("`qdh5wvf52` (the address in the log). One point more is decided and to be raised: a document cut as older because a reading its bringer can't see found the register as held (`OlderFile`, `ReadingCut`).","`qm0f8pp6d` (the address in the log). Raised with this unit, and followed the same way: `q7gmvh76n` on `s2v2jc`, a document cut as older because a reading its bringer can't see found the register as held (`OlderFile`, `ReadingCut`).")
open(p,'w').write(s)

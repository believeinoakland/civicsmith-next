# Did it hold by construction? No, before; now it does for what a drawing carries.
Before (eae68d7ce): twinsOf listed three ties (outermost blip, direct images of one frame, AlternateContent). Leaks seen: a bare sibling in one drawing; unprefixed attribute; o:relid without a listed tie; another letter case; charts, diagrams (relId of the parent part), controls; ODF object folders, a frame in a frame's text box, draw:g; gfxdata; base 64; orphans; thumbnails by type or in Object n/.
Now (src/office-drawings.ts): APART lists what separates, by name space; everything else is one drawing. Why nothing escapes:
1. A picture part in the copy is (a) named by something reached from the package's start, or (b) a stray, dropped. A name is any attribute equal to a relationship id of its part (of the parent's too, unprefixed), or in ODF/SVG any path that resolves. What resolves in no known way makes the part a stray: closed.
2. Each naming place belongs to one drawing. A drawing with a black picture blackens all it names, through satellites, both ways, to a fixed point, and by equal hash.
3. What isn't a part: gfxdata dropped, base 64 of 100+ letters in a black drawing refuses, binData/binary-data refuses always.
4. What isn't a picture (chart, formula, lines) in another branch, frame or object refuses.
Not covered, by its nature: a form in a separate drawing that the file ties to nothing; it is told in `unread`.
Tried: forms.mts (ROOT, N, SEED), ord.mts. 800 files (seeds 913..3652) on the final code, 600 (77..308) on the one before the equal-bytes rule: 0 leaks, 0 separate pictures lost. Refusals all for an ODF object or a picture written in the markup. Same 200 files (seed 913): main 168 of 186 copies leaked, eae68d7ce 162 of 180.
The first run of forms.mts found one fault of the new code (w:drawing taken for office:drawing), mended.

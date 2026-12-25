What goes wrong: a line of a staff roster whose name stands surname first, "Birch, Bo", gives no row and isn't counted in `whole`, so a reading says that it divided and kept whole every line it met when it dropped some. `readStaffRoster` doesn't say that such lines are left out.

What it breaks: 8ghvb1 (undetermined is a first-class answer): the loss is silent. In a comparison of two rosters (`compareStaffRosters`), somebody listed so is neither there nor said to be unread.

How sure: found by the worker of pull request 570 in reading the code; the reader takes "Birch, Bo" for two one-word parts and not for a name.

What mends it: at the least the line is kept whole with why and counted; better, it is read as a name where the jurisdiction or the document's own columns show that order. Recognising such lines also moves which documents pass `ROSTER_SHARE` and `ROSTER_FLOOR`, which the mend has to look at.

Who mends it, and when: a small unit of its own on found/readers-civic, before anything is installed.

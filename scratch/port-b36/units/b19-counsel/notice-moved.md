flaw, on `exportPacket` of `slice/counsel-packets`

**The file of a counsel packet says that something changed by the sight of the member who takes it out, and so tells others of a paper that they may not see.**

`moved` says whether something that a version draws on has changed since it was put together, as far as the call may know (`Eyes.moved`, `hasMoved` in src/stood.ts). On the page that is right: each reader is told by their own sight. But `outsideOf` in src/show.ts leaves `moved` in the file, and `packetFile` of `ui/action` prints the file's exact text at its foot.

Example: version 1 is put together. Later a paper limited to another project shows that a rule in it had been repealed. Ann may see that paper, Bo may not. Ann's file of version 1 has `"moved":true`; Bo's file of the same version has `"moved":false`, and so has Bo's page. Whoever holds Ann's file beside either learns that something changed which is kept from Bo. The lawyer, who is outside the team, reads that something changed, and not what.

It never says what changed, nor whose it is. But a colleague who may not see the paper learns that there is something. Ann isn't told that the file carries it either: the page says of the file that it "holds all that this version holds".

The file already leaves out what is that one call's own: what is told of removals, and why a blank has no value or a norm no statement. `moved` is of the same kind.

To mend: leave `moved` out of what `outsideOf` gives, and name it among what is left out in the comment of `exportPacket`. The member who takes the file out still reads on the page that something changed, and can make the next version first. Cost: a file no longer says that its version is out of date; its version and the day it was made stay in it. The plain words of the file never said it.

A file made before the mend stays as it is, since none is kept.

Found by reading the code, not by a run.

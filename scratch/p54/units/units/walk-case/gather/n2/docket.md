On ui/case `docket`, kind flaw. Walk 2.

**2-3. Weight 2: the same fault as 3-2 above, seen in Case too, so that it weighs 2 and not 3.** In Case, "Drafts and cases", "Edition 1" and "Edition 2" lead to "Can't open this. This address leads nowhere, or to something you can't see." No page of the team leads to an edition of its own case.
Should, by Arch: the address of an edition (`/editions/<n>`) is made in one place. Cause as above, src/parts.ts:67, `publicCase`. By Arch it goes into the landing after item 1392.

**2-17. Weight 4.** As 3-5 above, for a withdrawal: "The entry, whole: {"body":{"kind":"withdrawal","reason":...". And on the same form two sentences about the signer's name say the opposite of each other: "The public docket gives your key and not your name.", then "Your key signs it, under your name." The first is so: the docket says "signed by an owner".
Cause: src/docket-sign.ts says `screen.docket.sign-public`, and the shell's own dialog says `screen.shell.signs` (edge/words outside/screens.ts:633) of every signing alike. Should: what the shell says of a signing is true where the name isn't given.

Found by walking on 1 January 2027, walk 2 of the case (the case undone), on claude/walk-case b5c490602a; the cause was read there and in no test.

**Weight 4. By reading on claude/br-p2-a (640bc20c4a), not run.**

The file of an approved letter calls each document by what `calledOutside` answers, but for those in `unnamed` of the approval, which comes by another op, `readOutgoing`. The page asks both again together, every 45 seconds, so they mostly fit. Where a document is renamed between the two answers, or one of them fails to come while the other does, they don't: a name that the approver took out can stand in the file once `unnamed` no longer has the document, or a new name with an address in it that nobody was asked about. It lasts until both are read again.

Cause: what a document is called, and whether the file may call it so, are two answers. `namedIn` and `fileText` in ui/action src/outgoing.ts can't tell that they are of two moments.

Should: one answer gives both, such as `readOutgoing` giving with an approval's file what each of its documents is called there. The contract of slice/filings has some 700 bytes left.

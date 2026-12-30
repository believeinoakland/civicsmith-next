`madeFrom` answers by each document's first arrival alone. A document that the record held already as a redacted copy, a register's kept part, a page's part or an archive's file with the same bytes was made is a second sighting: its own arrivals name the document it came from (`Arrived.from`), and `madeFrom` of that one leaves it out. So does it of one that `arrivalsUntold` tells of.

What it breaks: `keptFrom` of `intake/text` follows a text that is kept inside the team up and down the line of copies (`5cajqx`, `nzyzy66w2`). Where such a text was declared from a copy that was held already, the original isn't known to be its original, and the assistant is given the text there.

To do: answer from a document every document held whose bytes came of it, by any arrival, and by what no arrival tells, saying how where that is told; in `madeFrom`, or in an item beside it if its other users need the first arrival.

How sure: tried on claude/sm-b4-made, in workerd. A file brought in, and then made again as the approved redacted copy of another: `arrivalsOf` names the original, `madeFrom` of the original is empty. The same of a file that an archive has inside.

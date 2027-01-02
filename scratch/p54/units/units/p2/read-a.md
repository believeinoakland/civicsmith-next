# The fresh reading of A (the screens): d5225c384b, a5fa80ce3a, 211628e23e, 9312f15c73
**No test was run. Nothing of weight 1 or 2 was found.** The contracts were read before the screens and any account. Head now 640bc20c4a, pushed.

## My table against the code
| What the contract has | On the screen |
|---|---|
| A detail in the words or a stake | asked, unticked; goes only as `stays: true`, else the act waits |
| A detail in a document's name | two choices, neither chosen; "taken out" puts it in `unnamed`, and `namedIn` is the one way by which `fileText` and what is left of a file name anything |
| An exhibit that reads as a list | `maySay` `null`: under its refusal, no choice; else the one word offered, with why |
| Details, lists and the letter | one answer (`approving`); a key is words and document, one for each name, so none is sent twice |
| A taking: asked, agreed, open, suspended, stopped, over | each act by `may` alone; asking again is offered for the last three, and never on a hold released |
| A download's part is `null` | "A download", no number |
| An own file: offered, waiting, ready, suspended, over | read by `myLawyersFiles` alone; on the page of every hold or by its own id, never on a hold's page |
| The passphrase | in the instance's memory, which ends with the page; its lock is put in by `first`. No look is given it, no dry run is asked (`dryRun` is false), nothing is written to the device |
| Who opens it | any member signed in; an id they have no part in reads as gone, in the same words |

**The items that eight packages name:** none tells anything hidden. plans, steps and success-records name what the caller has just been judged to see and act in (a step's project only after `positionRefused`); the other five ask the call's own sight, and name nothing where it has none.

## The one minute (Arch's question)
**It can't be tied to the one act** without a changed contract. The judge is given `{ over, about, own, ground }`: of an act on a part that is the project alone, with neither the part nor the act. Giving the part in `about` makes it `untold`, and so locks it. `own` would need the package to know that the project is one member's alone, which only the holds are told. Letting an answer count once would need the judge to write, which `LockJudge` rules out, and would break an act that asks twice in its course (plans, steps, success-records). So one minute stands; the tradeoff is in folds-a.md. The contract's three sentences and the older cases agree; one comment in tables.ts said ten minutes alone, mended.

## Mended, 7e6715c7c9
1. **Weight 3.** An act on things of several projects could be refused over them in turns: each answer named only the last, and the first ran out after a minute. The shell now keeps what every refusal of that act named, and answers for all at once.
2. **Weight 3.** An own file that is over said "You can hand that to the lawyer yourself"; one suspended spoke of "both" and of a stop, neither of them so for one only offered. Each has its own sentence.
3. Weight 4: who may ask left out the third (whoever else may see the hold); "another administrator" to an asker who may be none; "Nothing is agreed to yet" at a member's own file.

## Built, 640bc20c4a (after the merge 7e97e3691e of claude/br-p2-f 8b6cf29475)
- **4d:** the word that `maySay` offers, each with its own sentence and help; sent and shown with `says`. The field is named by the word too, so nothing said of the one stands at the other. The figures' sentence says "seem to": the program vouches for nothing.
- **4e:** the Action dashboard has the To-do; it leads to the packet.
- ui/home counted what is told of locked copies under Investigation; now under Action, beside the holds.

## Outside
Raised on slice/filings `calledOutside`, weight 4: a document's name and `unnamed` are two answers, and a rename between them can put a name into the file that was taken out.

## Notice n8r27qm4s
Met by d5225c384b: the constant sentence says that a lawyer may be given the copy to read, in removing.ts and the other places that say it. Nothing was left to build.

## The cases, traced by hand
details-asked, names-left-out, hold-taking, own-file, letter-owed, rule-otherwise, asked-again, locks and bearing: each made-up answer has the fields of its contract, and each act's arguments fit its parser. Changed: details-asked (`maySay`, `says`, the figures). New: packet-to-do. **Without a case:** several refusals in turn in the shell (1 above), the sentences of 2.

## Checked
Types, with tests: edge/words, ui/shell, ui/action, ui/home, slice/litigation-holds, the eight packages, counsel-packets, filings, held-copies: clean. biome clean; 17 key lists right. Not checked: app/plane.

# The discussion session: handoff

As of 25 December 2026, 01:00 UTC, written by Arch #11 for Arch #12. One page, replaced whole each time. How the session works stands in [`DISCUSSION.md`](DISCUSSION.md); where the port stands, in [`HANDOFF.md`](HANDOFF.md).

**Work moves to another of Bob's accounts,** since this one's weekly quota is nearly used. The new account sees GitHub and the canon, and none of the old sessions, containers or artifacts. Everything of Arch #11's is on `main`.

## Where things stand

- **Building** is by the standard workflow alone. Every package over 100 KB of contract is split, and split again if its build compacts (528, 529). The order is [`splits/ORDER.md`](../engineering/slices/splits/ORDER.md): 14 waves. Waves 1 and 2 are in: wave 2's eight pieces all have their code on `main`, `slice/case-judging` (514) the last. Of wave 3, whose contracts are on `main` and folded, `intake/addresses` (490) and `slice/ai-catalog` (509) have landed, and so have time's reads for the calendar (500), the keyholder's part for a team's own AI (499), and the users of `intake/attestations` and `intake/member-sign-ins` (513). Still to come: the rest of `substrate/time`, `substrate/calendar` and its users, the code of `intake/attestations` (515, open), of `intake/member-sign-ins` and what stays in `intake/fetch`, what the gateway is told of an own AI, `slice/ai-accounts` as cut, and `slice/ai-use`. Bob gave his word for wave 2 and hasn't been asked wave by wave since; he was told that each wave starts when the one before it is ready, unless he says otherwise.
- **Known flaws:** [`port/faults-now.md`](../engineering/slices/port/faults-now.md), each with its notice (531 to 533).
- **Folding for the port:** the porting session tells the discussion session when a family's contracts are on `main`; one worker folds it by the words in `port/owed/w<N>-*-contracts.md` (they win over `splits/wave<N>-canon.md`), one fold a family, before its first piece lands. The folds of waves 2 and 3 are the model: `docs/canon-index/population/rulings/fold-529-*`. The same worker numbers the units' decisions from their pull requests' descriptions.

## To do first

1. **Done:** items [558](rulings/558.md) and [559](rulings/559.md) are folded, and their six questions are marked applied (pull request 502).
2. Look for newer answers: `canon questions answered`, by the time of the answer, against the items. Some 20 older ones there were judged on 24 December to need nothing.
3. Next free item: 587; 569 is kept for whether a team whose work already cites an edition is told when a document is removed from it, which isn't recorded yet. This session gives the numbers out.

## With Bob

- **Open questions in the viewer, none urgent:** `q85w3kpdt`, `qny0exanm`, `q6nvarze9`, `qnyhe57s7`, `qtf3kk4sw`, `qc5c2wp2h`, `qwxyq8vv6`, `q7d14h1n7`, `q3nxh09s0` (which notes about a document's text a member sees), `q7tgj9am9` (a response taken back after it was listed), `q21epqkh7` (who may take an item out of a stage), `qd8st048v` (are members told when a document is removed from an edition their work cites; item 569 is kept for the answer), `qxfnvpth5` (when a document in a published case must be destroyed, does it alone go, or the whole edition), `q3jr50re4` (an administrator's unused invitation when the administrators change).
- **Approved, waiting for his word to start:** measuring the folding once, on some 40 rulings (527).
- **Not decided:** one reading across all packages, for what can't be undone, before a first team uses Civicsmith; whether a design may propose simpler rules to him where one rule makes dozens of cases; `canon notices --below` as a part of `ci` (531).
- **From before:** deleting the branches of the thrown-out packages; a lawyer for the starter letters; an OpenAI account; the pass marks; the signing keys; the procedure guides.
- **The port state page** goes on in the new account: Bob, 25 December, asked that it "be generated and updated under the other account". He attaches the last version, `civicsmith-port-state.html` (as of 24 December, 22:44 UTC). That file never reached Arch #12, so the page was made anew and published on 25 December as the private artifact "Civicsmith port state", slug `80684570-1eb9-48b5-8d60-240d733b95a1`. Each time he says "update port state", a worker updates that same artifact. It keeps the page's form; counts from `main` and GitHub at that moment; doesn't count names that only pass items on as built; shows what is built, moved, written and held, the waves, the known flaws and what needs him; reckons no finishing date; says what it couldn't confirm; and returns the main numbers in 8 lines.

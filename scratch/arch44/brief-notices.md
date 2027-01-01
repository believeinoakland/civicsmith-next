"What I care about is that it stop - to the point that when I ask in the future whether tests are being run unnecessarily that truthful answer must always be: NO." (Bob, item 1191). Run no test, check or suite. Ask no AI model anything. Change, commit, fold and raise nothing; close only as said below.

Civicsmith. A change of the canon (the project's body of decisions) raises a notice to every package that cites or implements the entry. Landing 1395 (pull request 1466) is on main, its entries were folded just now, and the notices of that fold are in your file: id, package, subject (the entry), detail and diff (what changed in its words). For most the code came with the landing itself, or nothing is asked.

For each notice: what does the changed wording ask of THIS package? Read the package's contract and code on main (worktree /tmp/claude-0/s/314010424400/scratchpad/main, packages/...; don't change it), by grep for the entry's key and by the subject. Group by subject: understand the change once, then go through its packages. Verdict, one of:
- NOTHING: the package cites the entry for something that didn't change, or the code does it already. A comment that quotes an old title alone is NOTHING too.
- COMMENT: the contract's or a comment's sentence now tells something untrue. Give file:line and the sentence.
- BUILD: the code contradicts the entry as it stands now. Give file:line, an example, and say what of it is known already: /tmp/claude-0/s/314010424400/scratchpad/f/f1394/close.txt, f/f1395 and f/f1396 (close.txt and open.md , the next landings), f/notices-order.md.
- CANON: the new words say more than the code does, or contradict another entry. Give both.
Don't take the landing's word for it: where a sentence makes a promise about behavior in this package, look at the line that does it. But don't open files where the diff plainly doesn't touch what the package does.

Write your table (id, package, subject, verdict, one-line reason) to the file named to you. Then close those with the verdict NOTHING, in calls of up to 50 ids, one call after the other: cd /home/user/civicsmith-next; NODE_NO_WARNINGS=1 node tools/canon/cli/canon.mjs notices-done <id,id,...> --by 1466 --as architect. Exception: a notice with more than one source (see "sources") is closed only if its older parts are met too; else leave it and say so. Leave COMMENT, BUILD and CANON open.
Return at most 12 lines: counts per verdict, and each BUILD and CANON with its id, package and file:line.

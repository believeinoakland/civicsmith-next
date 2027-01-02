The places a member marks to be covered in a case's document are kept and told as they were sent, so a request made by hand can put words of its own into a passage's name there.

`check_home_details` takes `marked`, each with a `place` whose `extent` is any JSON for its shape. `checkRun` (src/look.ts) hands them to `slice/renditions`, whose redactor reads each place by `readExtent` for itself; what is kept in `LOOK` (`marked`, `covers`) is what was sent. Where the document is said to be a private list no copy is asked for, so no place in it is judged at all. `home_details` answers `marked`, and the case's page says the place's `ref` (`markedAt` in ui/case/src/case-home.ts).

Who can write there: a member of the project who holds contribute, by a request made by hand; no AI. Who is told: the project's members who may see the document. A home address or a telephone number in it isn't cut. No rule of the words of a look reaches it.

It is the same as `n8qqnrppr` on one more keeper: its first step makes `readExtent` give a place's name from the place itself, and changes the packages that kept what was sent; this one was not among them. Found by reading the code, not by a run.

One mend: `checkRun` puts each marked passage back as `readExtent` read it before anything is made of it, and refuses one that it can't read as it refuses a mark that is no place (`detail_unknown`, `marked`). Some 10 lines, in this package alone; `found/passages` moves from its development dependencies to its dependencies. Rows kept already stay.

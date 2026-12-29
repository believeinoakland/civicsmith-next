What goes wrong: a PDF made to use up the reader takes it long. One of 139 KB, whose object streams open into 64 MB of small dictionaries, takes some 30 s of processor time on this machine with pull request 967, and took some 20 s before it, since each object is parsed again whenever it is walked. It ends by itself: the work is bounded by what the file opens into.

What it breaks: the contract's promise that a file is read within its bounds means little if the bound lets a call of the program run past the time that a call has. A reading that is cut off so says nothing of the file.

What to do: keep what an object's walk needs once it was parsed, or count the walking against a bound of its own that ends in the note `over-bound` and an active part `unread`, so that such a file takes a few seconds at most. Ordinary files are far from it.

How likely: only a file made for it. How sure: run by hand, 27 December 2026, in the second reading of pull request 967.

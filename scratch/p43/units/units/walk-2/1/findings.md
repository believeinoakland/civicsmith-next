# Findings, story 1 (copy s1, main at c8aa3b89c5; wide, as ann unless said)

## 1-1. The guides. On "A file or photo" a guide says that the button isn't on the page, while "Add this file" stands there. Weight 3
- Get there: Pier 7 > Add a document > A file or photo > Show me how > Follow the money > Start it > Show me where.
- Stands there: "The button isn't on this page now. Something may have to be opened or chosen first, or this act isn't one you can do." On "From an address" it rings Capture. A budget or a press release on a member's own machine is the plain case of this step.
- Should: the act that brings the budget or the claim in is rung, by file too (a0ngsg, 1sxerg; item 1354).
- Code: ui/wizards/src/library.ts:152, 179, 236, 257 know `capture_address` alone; ui/intake's file form marks its button with no `data-act` or `data-leads` of it. So "Get a record", "Check a claim" and "Follow a proceeding" have it too. No open notice on ui/wizards or ui/intake.
- Picture 1-1-guide-file.png. Nothing logged.

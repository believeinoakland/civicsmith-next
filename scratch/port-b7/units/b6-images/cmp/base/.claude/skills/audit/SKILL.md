---
name: audit
description: Bob's optional conformance audit (harvest map §6 items 95-96). Run only when Bob asks for it.
disable-model-invocation: true
---
# Audit: informs, never edits

Bob starts it on a scope: a package, a wave, or a range of changes.

For each change in scope:
1. Read the change, and `canon show --full` every key it cites, with overlays and reasons.
2. Ask one question: does the code do what the cited entries say, and does it decide anything the canon does not?
3. For a lapse: write a short note to the change's builder, with the file, the line and the key. Where the lapse is a gap or a question for the canon, raise a question on the entry.

Never edit code or canon. Never block a merge. Say nothing about a change with no lapse. End with one line: the changes read and the lapses found.

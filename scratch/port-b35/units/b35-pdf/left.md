# Left by the writer of unit A
## To run (the reader, once)
- pnpm check packages/found/formats-pdf packages/found/reading packages/intake/text
- pnpm once packages/found/redaction/test/find.test.ts
## Then
- In landing.md put the suites' outcome in place of SUITES_RESULT.
## To weigh first
- found/formats-pdf test/work.test.ts, second case: under 200 MiB parsed. By reading, the whole reading parses nothing more there (the links' part has spent its bound, so laidWords throws at its first step); not measured.
- found/redaction find.test.ts, the case of four fonts with two-byte maps: the page's text gains 1,600 "x" after "12 Quay Street"; the pattern has no end mark, so the words found stay.
## Notices to raise after the merge (none raised): for-arch.md's three, and paper-read.md's list
## Unit C: better words for the mark; older papers offered again

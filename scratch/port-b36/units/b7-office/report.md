# b7-office: njx2k57rv
Done: found/redaction reads an office part when it is come to (src/package.ts), one Room of 64 MiB (src/refusal.ts), markup as numbers (src/xml.ts). Rulings, table and comparison with the old code: pr.md here. Harness: cmp/ (contract.ts compares old and new; fuzz.ts; hostile.ts; wc.ts and web.ts for pages and texts), old/ is the code before.
Touched of 1045's files: found/redaction/src/pdf/graph.ts, one line (`deflate` lost its second argument). Its branch as of 43e57611c is merged in.
Open: none known. The 64 MB bound on all parts unpacked together stays, for time and not for memory.

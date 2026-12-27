# Blind reading of 1045
1. HIGH clean/pdf.ts isSingleRevision: a number defined twice, once top level and once in an object stream (or twice in one stream's header), counts as clean: the replaced definition survives (also on main).
2. HIGH formats-pdf xref.ts decodeSync: unpredict now works in place, and an unfiltered xref stream with a predictor is the caller's own file: its bytes are changed.
3. MED clean/pdf.ts: the room measured by old numbers; with an object 0, 9 becomes 10 and the copy is cut or throws.
4. MED clean/pdf.ts marked(): one long Annots/CharProcs/AP list named by many objects is gone through for each: time without bound.
5. MED images.ts jbig2WithoutComments: a view for each segment of 11 bytes; 24 MB of globals => 2.2M views.
6. MED images.ts cleanImage under DCT/JPX: gzip kind etc inflated to 32 MB held in pieces and whole.
7. MED content past 24 MiB answered document-unreadable; contract: document-too-large.
8. LOW redact contentOf joins one part alone (24+24).
9. HIGH jpx.ts imsb loop: no end past the data. POC list repeats all packets. lblock without bound. segments per pass, tile-parts, tag trees: memory.
10. HIGH jbig2.ts: a byte a pixel, each bitmap up to 120 MB, page + region + every symbol held with nothing counted together; refs, segments, widths, tables, exported lists from the file without bound; `push(...250k)` may throw; `[...inSyms, ...newSyms]` for each symbol is quadratic; placing (compose) has no bound on work.

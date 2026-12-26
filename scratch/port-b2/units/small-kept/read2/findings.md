# Blind read of PR 939 (ef2fdc10a, a29a05f47, at 2bf7d1343). By reading the code; nothing was run.

1. DEFECT. packages/substrate/money/src/facts.ts:189 (`isUnquoted`), by 71-81 and `declarationToCite`, packages/substrate/datasets/src/ingest.ts:165.
   A table can be declared from two documents under one key (one key = one set of rows). Datasets keeps its words where ANY declaration
   lies in a kept text (`isTableKept`, datasets.ts:465; its contract 56-57). Money asks only the ONE passage the binding names (the declaration it
   was adopted over, or another in use). So with one declaration open and one kept, read_table and analysis refuse the table's cells to the assistant,
   and read_money_fact, money_of, money_fact_labels, search give openly the printed `asRead`, `asWritten`, identifiers and standing words, the same
   cells to it, without `membersOnly`. Breaks 5cajqx as datasets' contract keeps it; two packages answer one cell two ways.
2. DEFECT. packages/substrate/money/src/facts.ts:132-148 (`sideGrade`), reached by `gradeOf` in factView, by find.ts `ends`, and by analysis' `grade.parties`.
   The parties' grade is taken from the strongest mention of the entity in the fact's own document, with no test of whether that mention is kept.
   The assistant is told connection B/C where the kept text names the entity, testimony D where it doesn't: what ties/src/kept.ts was written to
   withhold. `factUnquoted` leaves `grade` whole and money's rule doesn't list it among what is told. Breaks 5cajqx, 8vc2p7.
3. GAP. packages/substrate/analysis/src/kept.ts:92. `fingerprint` of a kept table is nulled so no digest confirms a guess, but `ref` is returned
   whole and `ref.table` IS that digest (offered.ts:80, fingerprint = row.key). Workbook bindings and a fact's `source.tableRow.table` likewise.
   The contract's sentence (and 'no digest by which a guess could be confirmed') is not kept, though the id can't well be withheld.
4. GAP. packages/substrate/ties/src/kept.ts:57. Only connections `through` an entity are cut. A `shared_identifier` (made only where the value was found in
   both captured texts, evidenced.ts:114) and a `file_member` (inferred from words at its cited passage) go whole to the assistant in the
   page, walk and search though they rest on a kept text, while `connectionsOf`' contract and tool text say one resting on such a text is left out.
5. GAP (undetermined said where it can be told). packages/substrate/money-sums/src/questions.ts:187-189. One untold side opens the whole `parties` dimension: where
   the payers are two different entities and only a payee is kept, the assistant gets 'undetermined' or a list without parties, though
   the record tells it both payers. Against 8ghvb1 / n8e337.
6. GAP (figure misstated). packages/substrate/money/src/kept.ts:55 used by reads.ts:278 and proposals.ts:194. A kept figure in a label or proposal is bare digits, with
   no precision: 'about $2 million' becomes '2000000' and 'USD 2000000', with no field saying it is approximate or rounded. The assistant will state it exactly.
7. GAP (asks per row, not per document). money/src/alike.ts:138 and find.ts: for each table fact looked at, `isUnquoted` runs datasets' whole resolver
   (binding, declarations, standing, date) though Figures already memoizes sight by document|table|binding. read_money_fact over thousands of rows of
   one table asks it once a row, for the assistant only. Also ties/src/derive.ts:296, neighbours.ts:118 and analysis/src/kept.ts:34,124 make `keptFrom` anew per
   entity, per node and kind of a walk, and up to 3 times a calculation (+ once a table), each re-reading all kept norms and copies; money memoizes it by call.
8. GAP (small). packages/substrate/ties/src/derive.ts:311-335. The derivation picks its documents by kept mentions too, so documents named only in a kept text can push open ones out
   of the bound; the assistant then has fewer documents than the bound and `truncated: true`. The cut is real, but contract 'counts for nothing in it' is not so.

Looked at and found sound: member signed in or away, and the scheduler (all three isGivenAll agree with intake/text); mayBeOne/unsaid by untold sides; staleness and
fingerprints by `all`; trial/suggest/export refusals before anything is judged; evaluator drops asRead; search texts; standing words by their own passage; registers'
search/read/between (flag said of files, not of rows found); follow-readings; sweeps; slots filled in compose before first call; empty slots close, not open.

## After reading flb2-kept.md
- Its tradeoffs agree with the contracts except: it says a fact's words go with the table "as substrate/datasets keeps the whole table", which 1 disproves. 2, 4 and 6 aren't named in it at all.
- 3 is its own stated tradeoff (the table key is the id everywhere): what is left is that analysis' contract claims more than is kept, and should say it.
- 5: it accepts "names no parties"; its reason (two different payees must not read as consistent) needs only the untold side left open, not the told one.
- entities' own reads still answer kept references in this tree; the page puts that on claude/sm-b2-x, so ties' promise holds only once that is merged.

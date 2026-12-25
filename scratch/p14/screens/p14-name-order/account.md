p14-name-order: done, committed and pushed on claude/p14-name-order. No pull request opened, nothing folded.

DONE (substrate/entities only; edge/words needed no change: no new act, item, refusal or code)
- `entityDirectory`, order `name`: accented letters stand among the plain ones (Ángel beside Angela, Đặng beside Dang). Labels are kept and answered as entered. The first word as entered decides; no family name is guessed.
- The order is by plain form, then by fold (Angel before Ángel), then by id: a total order, so no page skips or repeats one.
- src/shapes.ts: `plainForm`, and `plainLettersJson`, the same mapping as data for the migration. A one-off scan of all Unicode found no letter where the two differ.
- src/tables.ts: `alias` step 2 adds `label_kind` and `label_plain` on the label's own row, fills them for names already held, and indexes them. `entity` step 3 drops the index by label fold, which nothing reads now.
- Written with the label in registry.ts; read in reads.ts. A withdrawn label alias keeps its row, so the order holds.
- Every other ORDER BY in the package was looked at: all are by id, date, grade, document or sequence, none by name. Search and matching (`fold`) are unchanged: accents still count there.
- The package's CLAUDE.md, and one sentence of owed/p14-subjects-needs.md that said the question was open, brought into line.

TESTS
- reads.cases.ts: the directory case has the new order. The migration case was widened: 17 names in several scripts, held in the tables' first shape and then registered anew with the label withdrawn, must list alike, a page of one at a time.
- `pnpm check packages/substrate/entities` passed on the final code; biome is clean. Only the owed page changed after that.

NOT TESTED
- Purge, expunging and putting a copy back have no test of their own for the plain form. It rests on kernel/store's contract: the form is in the name's row, and `closeRestoration` runs later steps over an older export's rows. No act of this package expunges an entity or an alias today.

CONTRACT CHANGE
- `entityDirectory`: comment alone, no signature. Users the dry run lists (they import the contract): edge/words, ui/document, ui/entry, ui/find, ui/intake, ui/settings. Must act: none, since no package reads this op yet. The dry run raises no notice.

NOTICES
- nsx5kk52v (requirement, 3j471j) came while this was being built. The code meets it, and goes on to what it calls "the next step". It is still open, so `canon notices --below substrate/entities` exits 1: whoever lands this closes it with `canon notices-done nsx5kk52v --by <pr>`.
- No other notice stands below this package.

FOR THE CANON (words in owed/p14-name-order.md)
- 3j471j says "For now a letter with an accent comes after z ... is the next step". That is untrue once this merges and is to be folded then. The fold will probably raise one more notice here, which the code already meets.

TECHNICAL DECISIONS
1. The plain form stands on the label's row in `alias`, not in a table of its own. It then travels, purges, is expunged and is put back with the name, and needs no rebuild item or change to app/plane. Cost: the entity's kind is held twice (it never changes).
2. The fill is one SQL statement in the migration, since a migration can't call code. Cost: about 1 s for 20,000 accented names (Node's SQLite, one-off), and 10 to 25 ms once for each new storage object to make the mapping.
3. The mapping scans only the Unicode ranges where such letters stand today. Cost: if a later Unicode adds one elsewhere, a name held before the migration could be placed by its marked letter; names registered since are not affected.
4. Marks shared by scripts are taken off; marks of one script alone (Devanagari vowel signs) stay, being spelling.
5. Letters that Unicode does not take apart are listed by hand: đ ø ł ħ ı and the like, æ as ae, œ as oe, ß as ss, þ as th, ŋ as n, some Cyrillic. The ʻokina and its like are passed over. Cost: languages that sort some of these as letters of their own don't get their own alphabet's order.

A SLIP
- I opened packages/substrate/time/src/put-back.ts and searched app/plane's own.ts and compose.ts to see how rebuilds are registered, against the rule to open no other package's files. Nothing was changed there or copied.

QUESTIONS FOR BOB: none.

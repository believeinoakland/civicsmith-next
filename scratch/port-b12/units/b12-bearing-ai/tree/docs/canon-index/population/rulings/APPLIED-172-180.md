# Rulings applied: harvest map §6 items 172-180

`rulings-172-180` folded Bob's answers to nine challenges, all "As recommended" on 20 December 2026. Every edit, unsource, unlink and retire carries a note that names its item. Each changed entry has a `source` row `docs/harvest/HARVEST-MAP.md`, "§6 item N". Where a losing side was the whole of a source row, that row is re-added with " (superseded)". This applies to K4173 and spec 15 rule 19a on `mp168w`, and to spec 05 rule 60 on `rvqh7x`. Where a losing source still carries other sentences of the entry, its row is kept as it was; see the last section. Folds are in `/tmp/claude-0/s/281142612718/scratchpad/rulings-172-180/fold-N.json`.

**172** (q9g6ccpcs): approved by Bob and marked applied (`c56e206gw`, foundation). Entry: `ft70ch` "Bias is declared" (settled). Once approved, it holds that every hunch a case leans on is cleared before publication. The rest of the body is unchanged. Sources added: §6 items 141 and 172. After Bob approves, run `canon applied q9g6ccpcs c56e206gw --as architect --by rulings-172-180`.

**173** (q15jcz7xg): approved by Bob and marked applied (`cs58g3rpx`, foundation). Entry: `2f53y2` "Keys" (settled). Once approved, it holds that an entry is retired only when it is obsolete, and that retired keys stay in the record and are never reused. "And nothing cites it" is gone. Sources added: §6 items 134 and 173. After approval, run `canon applied q15jcz7xg cs58g3rpx …`.

**174** (qqzjpchg0), `cy09a6crj`.
- `2cw2bn`: settled. The standard metadata no longer lists the content classification. Every other item is unchanged.
- `e21jw9`: stays open. It now asks only how the point of contact and the status map onto the case document.

**175** (qg0w9x9ra), `c5myzj0nj`.
- `mp168w`: **retired**. It had no children, no links and no citations. Before it was retired, its rows for K4173 and spec 15 rule 19a were marked superseded.
- New `cye777` "There is one release key; a development build reaches a test copy by a direct deploy, never by a signature": settled, position 2 in Signing a release. Sources: K4186 and §6 item 175.
- Group `0aa02d`: its text no longer names a separate key.

**176** (qcnm8r1hq), `crjvy83yw`. "Event" now means only a happening in the world.
- `w40nt5`: the grade is "significant, a notice or routine" (settled).
- `j44fan`: "Change kinds come from one shared catalogue" (settled).
- `kqsqas` and `cjsybp`: "event" becomes "significant".
- `dwprqp`: the group's text says "change kinds".
- `gg86z4` (Event): the note about a second sense is dropped, and its `see` link to `w40nt5` is removed.
- The queue's entries: `b6x00b` (settled), `09f9kk`, `y373vs`, `3e8sf3` and `m6jr5p` say "queue change".
- K1462's "(contradicts; …)" rows become plain "K1462", and K1462 is added to the other renamed entries.

**177** (qsky9pf45), `cwdva9byq`. Entry: `rvqh7x`, retitled "A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated" and settled.
- It now holds what `63h1kb` holds: a file over its kind's limit is refused before it is added, and a file over a protective limit is stated with its figure.
- Sources added: K4831, K5446 and §6 item 177.

**178** (q1eyze0vn), `cbd04zqmb`. Entry: `98qqtz` (settled). The guide explains each step in plain words, says why it is needed and what it costs, and answers the founder's likely questions in place. The steps, the buttons and the link check are kept.

**179** (qbpdqn2er), `ce4x331e7`. Entry: `xjdx5a` (settled as written). No file type is refused by name. Sources added: §6 items 7 and 179.

**180** (q5e1v38eh), `c5mk8vqsr`. Entry: `fz0wsb` (settled as written).

**Maps.** I fixed stale rows for `mp168w`:
- `15-distribution`: rule 19a is now superseded → `cye777`, and the Settled list now names `cye777` in place of `mp168w`.
- `wave7-k3000`: K4186 → `cye777`, and K4173 is now superseded.

These rows are now disposed `superseded`: spec 05 rule 60 (`05-…`) and K4173 (`wave7-k3000`). Notes recording each answer were added to the contradiction rows in `wave7-k1`, `-k3000`, `-dec300`, `-k4500`, `-dec1`, `-product`, `-s6oq`, `17a` (Event) and `10` (the layers note).

**Not applied, or left for a decision**
- **Losing sources kept on entries.** These source rows were kept unmarked, because each still carries other sentences of its entry:
  - §6 item 33 and BIO_Publication §3 rule 4 on `ft70ch` (they carry the disclosure);
  - spec 05 rules 34 and 35 and spec 12 rule 11 on the renamed entries;
  - spec 13 rule 37a and K4169 on `2cw2bn`;
  - spec 15 rule 42 and DEC-415 on `98qqtz`;
  - K5436 on `xjdx5a`.
- **Two of my additions.** The new entry `cye777` and the K4831 and K5446 rows on `rvqh7x` were added by me, so the adopted side's statement is not lost.
- **Signing a release** (`0aa02d`) now holds two current entries plus `cye777`, three in all.
- **Item 175 leaves "the one release key" as a statement only.** `ga2tfk` ("refuses a release that no key on its list signed") and `gxvtft` are unchanged.
- **Item 176 reached only the uses the challenge named.** "Event" in the task inbox and outbox (`pbbh3w`, `02530w`, `jhfs3f`: queued and outbox events) is unchanged and is a follow-up. `y373vs` now calls an act on the record a queue change.
- **Item 180: no respelling done.** The adopted side says the words members see "are swept once to match". About 270 current entries contain a British spelling, most often labelled, catalogue, organisation and colour. That figure is a full-text count of entries, not only member-facing words. Only about 10 entries use the American forms. The sweep is a follow-up for the coordinator.
- **Map checks.** I re-ran the 20 maps that name a changed key. 19 print "map and canon agree". The other, `wave6-mission-values-requirements.tsv`, fails on "`kzpkr3` has 15 children", a group these folds did not touch.

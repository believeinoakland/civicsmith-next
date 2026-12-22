# Canon folds after the contracts of `slice/basis` and `slice/case-document`

22 December 2026, branch `claude/canon-folds-basis`, architecture role. Three of the four folds are made; `19f91f` is not, because it would narrow a rule Bob ruled on. Nothing waits in the viewer. No test was run.

| Entry | Done | Change |
|---|---|---|
| `s4hrd8` | Folded | `crhnsp5te` |
| `fptxxv` | Folded | `crhnsp5te` |
| `sxt8qr` | Folded | `ch02x22e6` |
| `19f91f` | **Not folded**, for Bob | none |

The fold files are `docs/canon-index/population/rulings/fold-basis-a.json` and `fold-basis-b.json`.

## What was folded

- **`s4hrd8`, `kernel/grammar`.** It now also owns "the one order of grades: which of two letters is the weaker, with undetermined below every letter". The scales stay `kernel/dimension`'s. Agrees with `gradeRank` and `weakerGrade` in its contract. The title is unchanged, and does not mention the order.
- **`fptxxv`, `found/passages`.** It now holds the content address, "computed over the capture, the extent's canonical form and the chain's with a hash the caller gives". `slice/content` makes the addresses with it, and keeps the check that an extent resolves. The entry now implements `yvq76s`, so the key list in `packages/found/passages/CLAUDE.md` was generated again. Item 271's opposite placement has a source row marked superseded.
- **`sxt8qr`, what a leg may rest on.** "A published case at a named edition" is now "a named finding of a published case at a named edition", as `LegTarget` has it. The eight kinds are unchanged. It rests on `5ph26k` (a case has no strength of its own) and points to `wv1dww` (such a leg takes the finding's grade and names its edition). Those entries already settle what a member meets. The old requirement behind the entry (inquiry R7) had such a leg name an edition; no ruling of Bob's on this point was found.

`2kkwjm` (`slice/content`) still lists the content address in its contract. That stays true, since it makes the addresses, so it was left alone.

## For Bob: `19f91f`

**In question:** may one package below the edge hold words, namely the fixed words printed inside a published case?

- **The rule now** (Bob, 19 December 2026, "as recommended", item 132; added to on 20 December, items 182 and 186): "Packages return codes. Words are bound only in the edge tier, which alone depends on the words package".
- **The other side:** `slice/case-document` holds the format's fixed words and returns them through `fixedWords`. Its entry `f2amss`, which a session made on 22 December, says "The document's own words are part of the signed format." `g368nz` and `pmnrez` say that a signed record stays in the language, and is read in the form, it was signed in. Neither says where the words live.

**Why it was not folded:** the rule has no exception, and every earlier change to its text was one Bob ruled. A session's entry cannot narrow it (item 208).

**Recommendation: approve the exception.** The words are inside the bytes an owner signs. If they came from the interface's word list, a later change of wording would make an old case read differently or fail its check, and a stranger's checker would need the whole list.

- *Approving means:* a published case's fixed words are kept with its format, and changing one makes a new version of the format. Everything else, the page around the case included, still takes its words at the edge.
- *Rejecting means:* the edge hands the words to the format. `slice/case-document`'s contract changes, and the checker must carry the words another way.

Text ready to fold, added at the end of the body: "One exception: the fixed words of a published format, such as a published case's, are part of the signed text, so they are held with the format and versioned with it. Refusals there are still codes."

Until then, `slice/case-document`'s `CLAUDE.md` calls this "the one stated exception" (and its `contract.ts` "the one exception"), citing `19f91f`, which does not state it.

## Notices the folds raised

The canon raised five requirement notices. No contract changed, so no contract notice was raised. The packages already do what the entries say, so each should close on reading.

| Package | Entry | Notice |
|---|---|---|
| `kernel/grammar` | `s4hrd8` | `nbx7g8z9f` |
| `found/passages` | `fptxxv` | `n6g72bn9c` |
| `found/passages` | `yvq76s` | `nhsf0zb5q` |
| `slice/basis` | `sxt8qr` | `n844ejzrr` |
| `slice/case-document` | `sxt8qr` | `n91rd97w7` |

Nothing in `slice/basis` or `slice/case-document` needs changing for the three folds.

## Text for a harvest map §6 item

> **Three entries brought into line with the contracts of `slice/basis` and `slice/case-document`** (decided by the session under Bob's delegation, item 208; `../engineering/slices/contracts/folds-basis.md`). (1) `kernel/grammar` owns the one order of grades; the scales stay `kernel/dimension`'s (`s4hrd8`). *Tradeoff:* the kernel's lowest package knows that letters have an order, against a stranger's checker carrying a package that needs a store. (2) `found/passages` computes the content address, with the caller's hash, and `slice/content` makes the addresses with it (`fptxxv`); this replaces item 271 on where the address is kept. *Tradeoff:* the chain is given as text, so the type does not stop a caller giving one that is not canonical, against a checker that recomputes an address with no store. (3) A leg on a published case names the finding it relies on, at an edition (`sxt8qr`), since a case has no strength of its own (`5ph26k`). *Tradeoff:* a leg can no longer point at a case as a whole, which could not have been graded. Folded as `crhnsp5te` and `ch02x22e6` (`fold-basis-a.json`, `fold-basis-b.json`).

After the item is written, the three entries want a source row naming it: they now cite `basis-case-document.md`.

## Checked

- Each entry, its history and its sources were read before the fold, and the entries again after it.
- The three population maps that name the changed keys (`08-intent-and-inquiry`, `17d-obligations`, `harvest-map`) were checked again: map and canon agree.

The contracts of the pieces that `intake/acquisition` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 6; harvest map §6 items 525, 528, 529 and 530). Documents alone: nothing under `packages/` changes. The code is then written anew from these papers.

## What it does

- **Three pieces**, made from the contract as pull request 405 has it, with what `main` changed since:
  - `intake/text`: what was read of a document, what wasn't, and the landing of a reading;
  - `intake/interpretation`: what the reader of a document's kind found, which parts were interpreted, proposals, stated readings, and the comparison of two captures;
  - `intake/acquisition`: the reading itself, what waits, requests to read again or transcribe, and calibration.
- **A fourth, short paper**, `intake-file-safety.ts`: what the contract of `intake/file-safety` gains first (`judgeBytes`, `soundSince`, a daily look at altered files).
- **What is owed**, by whom, who takes which handle, the order of the jobs, and the words for the canon: `docs/engineering/slices/port/owed/w6-acquisition-contracts.md`.

Sizes in bytes, measured as the papers stand, and as a contract bound to its code:

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `intake-text.ts` | 87,741 | 89,819 | two |
| `intake-interpretation.ts` | 78,384 | 80,485 | two |
| `intake-acquisition.ts` | 66,248 | 67,689 | one |

`intake-text.ts` stands under 200 bytes below 90,000, so whatever is added to it is measured first. `intake/file-safety` with its additions would be 98,984 of 100,000.

## How it was checked

- By script, each of the 206 items of the source stands in exactly one paper, 167 with their words unchanged but for the handle and the package named; 53 items are new.
- A blind check read the papers. All 25 of its findings were real and were mended. Nobody has read those mends blind.
- The papers were type-checked together, with the additions to `intake/file-safety`: no error in them. `main` was merged in afterward without a conflict, and no contract they import changed with it. The last commit changes comments alone, so the type-check wasn't run again.
- That last commit is this landing's own: it meets the flaw notice `nnht6tt7j`, which came after the check. It hasn't been read blind either.
- No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. What each user changes, and when, is in the page under "Owed by others".

## Technical decisions, as the text of a harvest map §6 item

> **`intake/acquisition` is divided into `intake/text`, `intake/interpretation` and `intake/acquisition`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) Whether stored bytes were altered is `intake/file-safety`'s to say alone. *Tradeoff:* a job before the family, in a contract nearly full. (2) A first reading begun again waits until it has come as far as what had landed. *Tradeoff:* its new text is searched later. (3) A whole reading takes the place only if a failure costs no page its words. *Tradeoff:* that document keeps the older reading. (4) Pages read again land in place, batch by batch. *Tradeoff:* the listener is called about once a page. (5) `startText` and `startInterpretation` answer their hold beside the handle; one slot answers calibration and the order of work. *Tradeoff:* wider than drawn. (6) A telephone number is left out of all that is named, proposed or stated, an office's too. *Reading* of `vkn739` and item 596. *Tradeoff:* an office's number is found in the text alone. (7) A picture's words are interpreted for no name or date, and the part says so. *Tradeoff:* a name only in a picture isn't found as one. (8) `TranscriptionQuote` uses types of `slice/ai-catalog`. *Tradeoff:* one dependency more. (9) Nothing is cut further.

## Questions for Bob

None. Item 596 settles what the lists of names keep.

## Left open

- How `slice/find`'s index keeps units under a new reading id is the point least sure. The third job in the page looks at it before the family lands.
- Before the family's code: the job in `intake/file-safety`; `facts` of a refusal in `kernel/ops`, which stands on `claude/p16-refusal-facts`; and four jobs for users and tests' worlds. The page has the order.
- `ORDER.md`, `splits/README.md` and `splits/acquisition.md` don't have the new figures yet. What changes in each is in the page, for the coordinator. The words for the canon's entries are there for the architecture role.
- Limits that the papers state, each as what a member is told, are in the page: which of several pictures stands where in an office file, cells of very large tables, tables of a damaged older Word file, links whose font states no widths, and pages that a second model answered for.

## Known faults

None in the papers. Four flaws on `main`, in packages this unit doesn't change, were raised as notices:

- `nzb7vvby1` on `intake/captured-files`: a file altered in storage isn't put back when the same bytes arrive again. The document stays held, and says why.
- `ne0rqxjts` on `found/reading`: a page that a model transcribed gets no letter though the model was calibrated. It must be mended before `slice/assistant` fills `registerTranscriber`; until then no page is transcribed.
- `nc94tqyb9` on `found/reading`: a page the PDF worker failed on is told as settled.
- `nwnserc6t` on `found/readers-civic`: a roster's name keeps the comma before its title.

## Notices

None is closed by this pull request. The papers meet these in their words, and the pull request that brings the code closes them: `nr3kac6vw`, `ndm92jdry`, `nnht6tt7j` and `nes5dysmw` on `intake/acquisition`; `nkjmwtz1a` on `intake/text`; `nf9yehsb4` on `intake/interpretation`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn

Civicsmith can fill a passage of a document into a letter that the team sends. When that document is expunged, the passage must go from the team's own copy of the letter too (`xr88q9`, `ej45e4`, item 905). This makes that possible, takes out everything that was read from the letter's old file, and tells whoever may know it that something went.

**No member can do this yet, and that is meant.** The act, `removePassage` of `intake/withholding`, takes a passage only from a letter that `registerSentLetters` says was sent, and `app/plane` doesn't call `registerSentLetters`. Until it does, `removePassage` refuses every document. A test shows it: `intake/withholding`, `test/workers/passages.cases.ts`, "nothing at all while nobody says which those are". The call waits until every package that builds on an older statement hands on the note that something went, and until `slice/filings` offers its letters. It then comes in a pull request of its own (`n3127b7gv`).

## What it does

The letter keeps its id. Its file gives way to a plain text of its words, with a note and the day where the passage stood, by the ground and the member of the other document's expunging and by the letter's own litigation hold. From that moment what was read from the old file counts for nobody:

- **Hidden at once.** Fifteen packages of the substrate follow the letter. No read, count, search or act answers what was read in the old file, though a litigation hold may keep the rows. What is read in the copy stays, from the very millisecond in which the copy took its place.
- **Removed.** Each package's consumer takes it out, on the same ground and by the same member, or once the hold lets it.
- **Told by one shared note** (`removedNotes` of `kernel/passages`): that something read in this letter was removed, and the day. Never the ground, the other document, what it was or how much. Only whoever could see it is told; on a person or an organisation, what went as confidential is told only to whoever could also see the document that was removed (`3d7khy`).
- **An older statement that counts again says so.** Where a later repeal, decision, holder or day went, "in force", "binds", a standing, a sum, a sector or a stage carries the note in itself. The ten packages of the substrate that take such answers as a premise hand it on.
- **Nothing keeps a note:** it is one call's, and is never kept, sealed, digested, compared or published.
- **The letter as it was sent isn't kept again** (item 930), by whoever may see the letter. Its bytes are known by their digest; no digest of a copy that gave way stays.
- **Once nothing was sent after all,** `forgetAsItCame` takes the plain digest of the file that came away too, and a mark under a secret of the team's copy stands in its place. More of the same document can go from the letter later, and what a machine read stays told as that.

**Faults of `main` mended on the way:** a proceeding's number and description were shown to a member who may not see where they were read (`n36ptdmte`); a portion or a provision whose passage was expunged couldn't be held again; `sequence` of time answered by a relation the caller may not see; between a document's deletion and the consumer's run, `staleSince` told nobody what had gone; a proposal that went while a member took it up threw; a body's next meeting outlived what it was read from; in a team's copy put back, a document that had been limited and purged counted as open (`nak4cnqct`, `n3svbmjgc`); and words written on a calculation stayed after its document was expunged, where the calculation also rested on something limited.

## What it cost to read

Blind readings of each unit, then of the whole in two halves, then a short one of the last mends. The whole showed six faults that no unit alone did, all mended here: the letter as sent could be kept again if limited to a project; ordinary reads in fifteen packages went through every row to find that nothing went; every reading of a text scanned its units; a member's own figure in a proposed calculation stayed; a line bounded by an event that went vanished in silence; and a contract's sums changed in silence.

## Contract changes, and who must act

In full under "Must act" in `docs/engineering/slices/port/owed/`: `fl23-g.md`, `flb2-k.md`, `flb2-p1.md`, `flb2-p1w.md`, `flb2-p2.md`, `flb2-q1.md`, `flb2-q2.md`, `flb2-h1.md`, `flb2-h2.md`, `flb2-join.md`. In short:

- **`slice/filings`:** offer the reader of the letters sent; keep with each blank the document whose words it holds; call `removePassage`, and `forgetAsItCame` once every sending is taken back. `PassageGoing.words` takes two more parts, `{ of, again: true }` and `{ machineRead }`; `PassageRemoved.came`, and `came` and `bytes` of `asItCame`, may be `null` after `forgetAsItCame`, and `asItCame` has a new `head`.
- **Hand the note on,** each with its flaw notice, before `registerSentLetters` is called: `slice/determinations`, `following`, `success-records`, `case-checks`, `contradiction`, `contradiction-acts`, `projects`, `escalation`, `action`, `action-keeping`, `action-dates`, `question-reading`, `content`, `case-evidence`, `reevaluation`. All are written or being written. `substrate/datasets` (`n0rwsrgd4`), `substrate/money` (`nghpmpx7h`) and `substrate/obligations` (`nb5m4bbkk`: a duty met by a payment) each owe it in one place more.
- **Show it:** `ui/subjects`, `document`, `projects`, `find`, `settings`, `entry`.

## Technical decisions, for harvest map §6

@@DECISIONS@@

Arch's answers of 26 December stand in these: the note goes to whoever sees the letter; on a person or an organisation, for a confidence, only to who could see the removed document too; "in force" stays, with the note in the answer itself (*tradeoff:* a law may read as in force that the team once knew to be repealed); a search tells nothing; an undecided proposal goes untold.

## Notices

Closed by this: `nesz30c95`, `nd40xjwgh`, `npcgem4bx`, `nrpkym3q3`, `nzqt6b68z`, `nxxtarr6c`, `ndy655zg6`, `nyvvgkc2t`, `n36ptdmte`, `nf9a21q4d`, `nyqcncy6a`, `n2mvhpshq`, `nak4cnqct`, `n3svbmjgc`, `n3c29sf2w`, `n5tc2hjyh`, `nast1mwzd`; and, asking nothing of the code as it is, `n66ak3ejb`, `njc48gssz`, `n46eb42qz`.

Landed past, each on something this doesn't touch or that can't show before `registerSentLetters` is called: `n7wwzdh0k` (`app/plane`), `nedtcxjvg` (`kernel/passages`) and `nzxggwxxq` (`kernel/provenance`), whose units follow this one.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8

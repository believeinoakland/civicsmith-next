# Whoever holds material limited to some projects can share it with more projects that they pick

Item 1096 (Bob, 27 December 2026), its first half: the means to share. The notice that tells a holder which discoverable project could use the material (`173kb6`) is the next pull request (`n7d02th5x` stays open). The design was read by somebody else before any code.

## What changed

- `kernel/record`, `record-forms`, `record-declared`: `widenRestriction` adds projects to those a bundle is limited to. It never takes one away. Each widening is a row of its own with who, when and why (one column more, `added`, with its migration), and a change of a new kind, `widened`, in the feed. Which row counts is said in one place (`STANDS`), for every read.
- `intake/withholding`: the act `shareWithProjects`. The holder alone, in their own session, shares 1 to 200 documents with one or more projects: any they are in, and any discoverable one. A file or a copy named by itself goes alone; an archive goes with its limited files, and any document with the limited covered copies that the holder has. Each keeps its own projects beside those named.
- `intake/withholding` `limitedDocuments`: asks also for one document, or for the caller's own alone.
- `intake/capture` `openDocuments` takes, and must be given, whom to: `null` opens to the team, projects share. `intake/review` `fitLinks` takes links in step with a sharing.
- `substrate/norms`: a policy captured from confidential material goes along once every limited document it was captured from is shared (the consumer `norms-follow-material`).
- `slice/network`: a week not sealed yet isn't told by the projects a document was shared with later; and a sharing is not counted as work.
- `ui/document`: whoever holds a limited document shares it, hands it on or opens it from its page. Anybody else reads whose it is to do so, or that it is nobody's. `ui/projects`: whoever is about to leave a project reads how many confidential pieces limited to it only they can share or open (an owner reads the same number of a member they are about to remove), and sees their own, each with the way to its page. That number was never read before: nothing filled `registerConfidential` of `slice/project-journal`, so the page always said that it couldn't be told. `heldInProject` of `intake/withholding` counts them, and `app/plane` registers it. `edge/words`: the words, two refusals about documents that spoke of a question or left out a case, and seven older sentences that said only a project's members see what is limited to it, which was untrue of the administrators and the founder.

## Decisions (by the session, none of them Bob's words)

1. **Any project the holder may learn of may be picked:** one they are in, or any discoverable one. A discoverable one they are only invited to is offered as well. A hidden project they aren't in is refused exactly as an id of nothing, for the whole act and before any document is judged. That a project is closed isn't told, since the directory doesn't tell it.
2. **Nobody is told of a project they can't see.** The history and the feed leave a sharing out for whoever sees none of the projects it added, after an opening too. Its holder alone is told all the projects it is limited to that anybody may learn of, since they picked them. *Tradeoff:* a member of the first project isn't told that it was shared at all, with a discoverable project either, unless they see that project.
3. **A handing on is judged by the projects the giver sees in full alone,** though they are told more: else its refusal would tell who takes part in a project the giver isn't in. The refusal's words say so: no project "that you can see into".
4. **The covered copies go along,** where they don't when a document is opened: without them the new project could cite only the uncovered original.
5. **A policy follows only where all its limited material was shared,** so that nobody reads the words of a document its holder shared with nobody. No transaction spans the two scopes, so it follows at the next firing; until then it is absent to the new project. The record's feed tells it (search hears that), and the feed of norms does not: told there, a check of a case in the first project was made void with "a rule this case states is held otherwise now", which was untrue and hinted at the other project. *Tradeoff:* `slice/norm-answers` looks at it again within a day and not at once.
6. **A sharing is no work in the weekly seal** (this differs from the design, which would have counted it). A line for it would have told the first project's members that something was done which their own history of the document doesn't show. *Tradeoff:* a week in which a member only shared a document isn't counted for a project. A week that ended before the sharing and wasn't sealed yet leaves that document out for the first project too, as after a limiting: a seal may say less than was done and never more.
7. **A page's own link goes while its two ends are limited to different projects,** and is written again once both are shared, as was so after a limiting: the assistant may be kept from one and not from the other, and the new readers would read there an id kept from them. *Tradeoff:* that page's history then has a version by the holder, seen by the first project too: it tells that a link went, and neither why nor of a project. What is shared together keeps its links, and no version is written.
8. **Opening and then limiting anew to fewer projects still goes round "can't be taken back",** as `72kdx3` allows for an opened document (item 351). A refusal there would be a rule nobody gave, and could tell a later holder of a hidden project.

Beside the design: the new column holds the projects added and not a mark alone, so that history and feed answer from it; no line was needed in `app/plane`, which gave the fence already; `tools/world-capture` takes a fence, and goes by sight where a test's world gives none.

9. **A refusal to limit names what stands in the way only where the member is shown it as outside the projects named.** Until now it named a thing that they read as limited to those projects alone, which told them that it is limited to one they don't see. So too a release tells the project whose owner made it only to who may see that project.
10. **A part kept of a register's file as a document of its own doesn't go along** with that file, as it doesn't when the file is opened: its holder sees it in their list and shares it by itself.

## What changes in the first project after a share

- Its members read the document as before. It is still limited: no outside company, and no case, gets it more freely.
- **If any project it is shared with keeps its material away from AI, the assistant loses the document in the first project too** (`c93069`). The page says so before the act.
- The project's own search no longer finds the cause of a breach that rests on the document, and a blank of a filing resting on it isn't filled by itself any more: both count a thing only where it is limited to that one project. No outcome, page or text already written changes. (`slice/norm-answers` `tellsProject`, `slice/filings` `openToReaders`, Port #30's; both contracts say so, so neither needs a change nor a notice.)
- A check of a case that states the document and says or withholds who gave it is void and is made again, as after any change by which a source may be told otherwise (`attributionsChanged` of `intake/sources` names the document). A name learned from another document may in truth be withheld from then on.
- A litigation hold on the new project covers the document from then on.
- Its own thinking (hypotheses, stances, conclusions, plans) stays with it.

## For the canon (Arch). Nothing must be folded for this to be right

- `jppjc8`, worth a clause: "Where all the limited material it was captured from is shared with more projects, the policy goes along."
- `72kdx3`, worth a clause: "The limited redacted copies made from it that they hold go along when it is shared."
- `t3ek38`, worth a clause: "Sharing a document with more projects is not work."
- To know: once a policy went along, an owner of the new project may release it to the team (`jppjc8`), though the material's holder alone may open that (`72kdx3`). So it is today for every policy limited to several projects.
- To know: decision 8.

## Must act

Nobody (`docs/engineering/slices/port/owed/sm-b10-sharing.md`). No package of Port #30's is changed.

## Tests

New cases: two in `kernel/record`, two in `intake/withholding`, one each in `intake/review`, `substrate/norms` and `kernel/provenance`, two in `ui/document`; assertions added to existing cases in `intake/capture`, `intake/file-safety`, `intake/sources`, `slice/network` and `ui/projects`.

A second reader read the kernel, intake, norms and consumers (`read-a.md`) and mended decisions 5, 7 and 9.

**A litigation hold follows the share.** A document shared with a project under a hold is under that hold too (`zvg7vw`), so expunging it as confidential waits for the hold's end, even where the holder doesn't see that project's hold.

**Read** by two others in halves, whose mends were read by a third.

## Notices it closes (20)

`nkmfgtewz` kernel/record; `n5kj4gng8` kernel/record-forms; `nez62bq8z` kernel/record-declared; `nfd819a5n`, `nsjkknxr0` intake/capture; `n9br3bcqh` intake/review; `n12xg9pfn`, `nv9knvrq5`, `nx2q52s0m` intake/withholding; `n3xhvf144` kernel/provenance; `nmqw9pvtv` substrate/norms; `n9kg4cy3d` intake/sources; `nk4fmhfn7` intake/file-safety; `ndtjzz55v` kernel/members; `n7arsjsqt` ui/document; `nkbrcna63` ui/projects; `nsjs625sc` ui/intake; `nga7rhs6x` app/plane; `n56msfc2m`, `nqawkgfv3` kernel/authority (nothing there cites either entry).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8

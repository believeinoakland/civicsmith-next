Wave 8 of the splits, the first job of `slice/inquiry`'s family (harvest map §6 items 525, 528, 529; `docs/engineering/slices/port/owed/w8-inquiry-contracts.md`, "In what order", 1). No promise changes and no code of inquiry moves.

**What it does**

- `slice/question-reading` and `slice/citing`, which go on passing their items on from `slice/inquiry`, each get their declaration, their readings, which name no table yet, and a start that is given inquiry's handle and answers it as its own.
- `tools/world-questions`, new, beside `tools/world-capture`: `startQuestionFamily`, the one starter of the three for tests. It answers `inquiries`, `reading` and `citing`, the four readers that a world registers, and `openerOf`, a package's hold on the questions it opens. It stands in `pnpm-workspace.yaml`, `biome.json` and the pattern of `ci.yml`.
- `tools/world` takes it: `questionReadingOf`, `citingOf` and `openerOf` beside `inquiriesOf`. `app/plane` calls the two starts, has both packages in its lists, and gives the slots the handle of the package whose item each is.
- A line or two each: the tests' inputs and references of `ui/feed` and `tools/template`, the latter's README, and the list of folders in `move-imports.mjs`.

**How it was checked.** `pnpm check` of `slice/question-reading`, `slice/citing`, `app/plane` and `ui/feed`, each whole, once: all pass. The first two have no tests of their own, since they have no behaviour of their own. The tests' world of `tools/template` was type-checked. No test was added.

**Contract changes, and who must act.** `slice/question-reading` and `slice/citing`: `..._PACKAGE`, `..._READINGS`, `...Start` and `start...` are new, and the handles `QuestionReading` and `Citing` are the types they were. Nobody must act: `app/plane`, the one caller of the starts, is in step here. `canon merged --dry-run`: no contract notice.

**Technical decisions,** as the text of an item of harvest map §6:

> **`slice/question-reading` and `slice/citing` are started before their code moves, and tests start inquiry's family by one starter** (a session, under Bob's delegation). (1) Each start is given what its paper names and can be given truly today, and inquiry's handle, which it answers as its own. Left out until the code lands: `held` and `writing`, whose package isn't there; and of citing `work` and `items`, since a kind is bound to the package that receives or produces it, and that is `slice/inquiry`. *Tradeoff:* the two starts gain these fields at the landing, inside `app/plane` and the starter alone. (2) `startQuestionFamily` of `tools/world-questions` gives back the four readers and the opener beside the handles, where the starters before it leave a world to make them. So a world names neither inquiry's types, items and kinds of work, nor whose reader each is. The world still registers the readers itself, since some leave one out on purpose. *Tradeoff:* a world that needs none of them is handed them all the same. (3) `QUESTION_FAMILY_RESTING` names who says what rests on a document: `slice/inquiry`, also once `slice/question-reading` answers it, since tests give that name (reading). (4) `dependsOn` of the root's own name stays `slice/inquiry`, whose ops `readQuestion` and `restingOn` still are to `kernel/ops`.

**Left open.** The users, in the next unit, and what the landing owes, by name: `docs/engineering/slices/port/owed/w8-question-starts.md`. Known faults of this change: none. Questions for Bob: none.

**Open notices it lands past** (`canon notices --below`), each read; none bears on what this changes:

- `slice/question-reading` (`n0z7gjtzm`, `n2eetcmv6`, `n43xsax0f`, `n4hgn9dvb`, `n5qxb447g`, `n752sbrbx`, `n9b65rsbv`, `n9qxn2dmx`, `ne0nr6ns6`, `nhn8jteb3`, `nmw1tvg87`, `npw5txmee`, `npx7wk97q`, `nrwx5yw1p`, `ntehpppm5`, `nw5e3re0g`, `nwymmdejs`) and `slice/citing` (`n1h83awd4`, `n3xmabdby`, `n56gc3ktg`, `n8k5dsb1q`, `nh3e4mg64`, `nj9nmfnrd`, `njb6thgp1`, `njnq35rhz`, `nmfjrk4g5`, `nqv2548yr`, `nvz5s3pgq`, `nxsdr69fn`): the canon's fold of the split divided the keys and reworded both entries; the landing's, with the code.
- `slice/inquiry` (`nwzbapbnm`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`): flaws mended by the code written anew, at the landing.
- `intake/capture` (`n37hemscx`, `nv22nhc78`), `slice/publication` (`n8a83rg7f`, `n2vk7fsz0`, `n4v0831jb`, `njm2e91yz`, `n7h0qgxn4`), `slice/public-read` (`njxj772mg`, `nacj7yq2f`), `slice/case-document` (`nacsc5zn1`, `npm2gc6pc`), `substrate/analysis` (`na2d546sp`), `slice/case-drafts` (`nk27zmq85`), `slice/contradiction` (`np4yqcjs2`), `slice/import` (`nwvbmjxgc`), `slice/operations` (`naj2pg6qt`): each goes with the split of that package's own family; `app/plane` only starts them.
- `slice/export` (`n3f7kadte`, `ng9whkjat`, `nmdz5sztv`), `slice/restore` (`n049b2t3n`, `neqnpx95g`): the two kinds of a team's copy, with their own unit.
- `slice/case-facts` (`njmxs004w`), `found/calc` (`nyx6sqxfa`): not touched, only used from below.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn

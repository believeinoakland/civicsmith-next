# p14-subjects-1: `ui/subjects` with People and Person

**State.** Built, committed and pushed on claude/p14-subjects-1; no pull request opened. `pnpm check` of ui/subjects, ui/shell, ui/entry, ui/interface and edge/words passed (145 tasks), and Biome is clean. The branch rests on claude/p14-subjects-needs.

**Done**
- `packages/ui/subjects`: `people` at `/app/people` (also `/app/people/offices` and the like) and `person` at `/app/person/<id>`, which opens the kind `entity`: a person, an organization, an office or any other thing. Each part of the page has its own file; CLAUDE.md says how the next screens are added.
- `people` has its place in `WORK` of ui/entry, leading to `/app/people/offices`; `screen.setup.offices-check-until` is gone. Both screens are joined in ui/interface. About 290 sentences are in edge/words.
- Canon: package entry `xqy2n0` folded under `5nqts2` (change cyfs2968e, `fold-431-subjects.json`), implementing `3j471j` and `27322k`; key list written.
- Pages: `owed/p14-subjects-1.md`; `ui-drawings.md` has a `ui/subjects` section with every difference from the drawings.
- Seen in Chromium over made-up answers: both screens at desktop and phone width, an organization, an office, all forms open, and People's offices dark on a phone.

**Contract changes (ui/shell), nobody has to act**
- `GraphThing.name` may be `null`, and the picture then says that there is no name. User: ui/find, which gives a string.
- `day` also shows a month (`2022-03`) or a year. Users: ui/document, ui/find, ui/intake, ui/settings, ui/entry; what they give is drawn as before.

**Notices.** None is open on the five packages, so none was taken. `canon notices --below` lists 50, all on packages this unit doesn't touch; they show because edge/words depends on everything. The pull request has to name them (item 533). Of those packages, the screens here use slice/following (n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p), slice/registers and intake/capture, and none of the acts those notices are on.

**Not proven**
- No act was sent to the real program from these screens. Argument forms that the compiler can't check (validity, basis, claims, relations, what is expunged) were tried once against the real entities and organisations ops in a throwaway probe, since removed. A member's own word and the form of dates were accepted. Whatever cites a passage passed the form checks and stopped at `passages_unreadable`, because that probe had no reader of passages. The walk will be the first to record one.
- `resolve_references`, `testify_resolution`, `follow_subject`, `search` and `register_identifier_subject` follow their contracts' types and were not tried.

**Technical decisions, with tradeoffs**
- One page asks for its parts at once and names each document by a request of its own. Against: some tens of small requests a page; lists are therefore 10 to 50 long, with pages.
- People counts documents from the first 100 of `documents_concerning`, then says "or more". Against: no exact figure beyond that.
- "Today" is the day in the member's own time zone. Against: near midnight it can differ from the team's day.
- The picture walks two steps and shows 40 things at most, saying when it is cut. Against: Explore connections is needed for the rest.
- A date is typed as a day, a month or a year and sent as exact as written. Against: no calendar to pick from.
- A passage is found by searching its words. Against: a document not yet read can be cited only as a whole.
- An event in the picture has no name, only that it is one. Against: the list of events beneath has to be read for more.
- Demand kinds are typed, as in ui/intake, since no op lists them.

**Left out, and owed by others** (each in `owed/p14-subjects-1.md`): questions and projects that name somebody, the project filter and "In your projects" first, when the newest document came, who added a name, the marker of a removal, which offices were seeded; ui/settings' way from Declared bias; the kind `theme` (ui/projects) and `observation` (ui/document).

**Questions**
- None has to go to Bob. `qsxxe19zt` (names with accents in order) is his and open: built as it stands, in `entity_directory` alone.
- Technical, on `3j471j`: the drawing asks a note on who somebody is and why they are followed, and `create_entity` takes none. Recommended: leave it so, since facts then come from documents with a source. Built that way.
- Technical, on `27322k`: the drawing has "Same organization?", and `claim_identity` takes persons alone. Recommended: leave it to persons until the canon asks for organizations. Built that way.

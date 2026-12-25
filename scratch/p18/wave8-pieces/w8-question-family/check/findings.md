# Blind findings: the three pieces of inquiry joined

V1 defect. packages/slice/citing/src/newer.ts:41-52, :77-97, :131-137; packages/slice/citing/src/readings.ts:28-51.
In a team's copy put back a member is told of an intermediate copy that they were never told of, though the newest copy
holds the passage. `changed` pairs a leg newly cited with the newest copy alone, but `KEPT` never leaves, so the feed
"files" (and "facts") is read again from its start, and `served` pairs every leg on an older copy with each copy that
came in, whenever the leg was cited. Shown by a probe (check/probe.cases.ts over the package's own world): three copies
at one address, the leg cited on the first after all three; before: one pairing, the third, `unaffected`; after
putBack + rebuilds + settle: a second pairing with the second copy, `told`, `not_found`. Breaks the contract of
`CITING_ITEMS` ("Of several newer copies held already as a leg is cited, the newest alone is paired with it"), the
comment of `citingRebuild` ("a pairing that is kept already is told no more for that"), 07z04q, rmtb4v.

V2 gap. packages/slice/citing/src/openers.ts:127-131 (`openFor`), with packages/slice/contradiction/src/questions.ts:181;
packages/slice/citing/src/state.ts:344 and the acts without `cites` (legs.ts withdrawRun, changeRun; hunches.ts; grounds.ts;
statements.ts; accounts.ts writeVersionRun; expunging.ts; suggestions.ts setAsideRun); packages/slice/inquiry/src (only
surfaceRun, asking.ts:122, arms). `arm` weighs the wakes of the caller's own package alone. (a) `openFor` writes
`TO_INTERPRET` in the opener's transaction, and nobody arms slice/citing's consumers: contradiction arms its own. (b)
Every change told in the keeper's feed is work for `inquiry-newer` (its wake is "now" whenever the feed has more), yet
those acts of slice/citing say they made none. (c) `question-letters` and `inquiry-cascades` belong to packages that offer
no arm and that no act arms. The alarm is then set only by `heal` at the end of a request. Breaks 9pt351.

V3 gap. packages/app/plane/src/above.ts:88-111. `instanceNamer` answers `title: null` for things that have a title: a
published case (slice/docket's items give the newest edition's title, src/items.ts:121; publication, held in compose,
answers it by the case's id), an imported edition (slice/import/src/items.ts:191,375 give `edition.title`), a follow
(slice/following/src/items.ts:192). `ItemSubject` of kernel/notice: "`null`, which states that the thing has none";
2bsz3c: "An item names its subject's title, or states it has none". The comment of `InstanceNamer` in slice/inquiry was
loosened to fit ("none that its id alone leads to"), and is untrue of these.

V4 gap. packages/slice/question-keeping/src/targets.ts:115-120 (`both`), :150-158 (`legsLimit`);
packages/slice/citing/src/suggested.ts:86-92; packages/slice/question-reading/src/history.ts:51-54. An account suggested
that rests on one document limited to project P and one limited to Q is seen by a member of both (`suggestedSeen` asks each
leg), but `limited` is the intersection, `[]`, which `limitSeen` answers false for every member. Once it is expunged, the
line of its expunging and the earlier line that it was set aside are told to nobody, whoever removed it included. Breaks
`SuggestionActed` ("told to whoever may see the account"), `expungeFromQuestion` ("a line of the history that only those
who could see it are given"), d5kpaf.

V5 gap. packages/slice/citing/src/accounts.ts:216-257 (writeVersionRun), src/moves.ts:140-168. In a copy put back nothing
is owed for the legs of a rejected version (`citingRebuild` counts those that count alone), and `owedOnReturn` owes them as
such a version is moved, accepted or concluded on; but a version written from a rejected one (`derivedFrom`), or narrowed or
moved beside one, carries its other passages into a version that counts and owes none of them. A passage whose interpreting
was still owed as the copy was made is then never handed to intake/interpretation. Breaks `citingRebuild` ("dates never
drawn would else never be"), 6vd4ys.

V6 standard. packages/slice/question-reading/contract.ts:189-190, :384-387; packages/slice/question-reading/CLAUDE.md:44.
Untrue since src/earns.ts:303 asks `connectionsOf` of substrate/ties by its op, under the scheduler's context: the contract
says that connections are read through the registry of dimensions "since the ops of ties and organisations refuse that
context", and that three things alone are read by waiting (a document's connections are a fourth); CLAUDE.md says that the
op of ties refuses the scheduler's call and that the read doesn't say whether a derivation was cut. Breaks t0er24 (a comment
says what is so).

V7 standard. tools/template/README.md:90 names three packages that `startQuestionFamily` starts; it starts four,
`slice/question-keeping` first.

# From the account

A1 gap. packages/slice/citing/src/newer.ts:88-91, with src/pairings.ts:244-263. The account's tradeoff "newest copy alone
for a leg newly cited" takes `newerThan(...)[0]`, which applies no sight and asks nothing of whether that copy can be
compared. Where the newest copy is limited to some projects (or held out of use), the leg is paired with that one alone:
its notice is filtered out by `isDocumentSeen` for whoever cited it, and a copy between that they do see, and that no
longer holds the passage, was never paired. Nobody is told, and `newerCopiesNoticed` answers an empty list, as if nothing
newer stood there. Breaks rmtb4v ("no answer reads 'nothing newer' or 'unaffected' unless the record was read"), 0tm14p;
the tradeoff as the page states it (the newest holds the passage) is another case.

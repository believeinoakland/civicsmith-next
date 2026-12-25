EDIT={}
def e(n,*x): EDIT.setdefault(n,[]).extend(x)
PK="names the package an item now stands in"
e('IMPORT_PACKAGE',("its name, the meaning scope, its tables, its id kinds and its dependencies. Its tables hold what each edition is and what came of checking it, the acts of members on it, and what the publisher's docket was read to say; the files stand in a file store of their own. All are exported, each row of a project's rerun or applied statement marked with the project; what is being brought in, a paused check, a claim and where a docket was read to never are.",
 "its name, the meaning scope, its tables and its dependencies. Its tables hold the acts of members on what is imported, each case's history, and the feeds. All are exported but the last position of each feed and the secret that positions are sealed under, which never are. None tells who gave this team anything, so none is a source's; and none is made from others.",
 "what the tables hold now, and item 556"))
e('ImportStart',(None,"""/** What import is given at startup: its store handle; its holds on ops, the record and the scheduler; what is held, to be read and written; the handles of capture (whether a document filed is held yet) and question reading; the readers of the contribute capability and of the lawful demands this team's jurisdiction profiles list; the clock and the randomness. */
//c kr2j97
export type ImportStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly held: ImportsHeld;
  readonly writing: ImportsHeldWriter;
  readonly capturing: Capturing;
  readonly reading: QuestionReading;
  readonly contribute: ContributeReader;
  readonly demandKnown: KnownDemand;
  readonly clock: Clock;
  readonly randomness: Randomness;
};""","divided: each piece is given what its own code uses; `reading` in place of `inquiries`"))
e('startImport',(None,"""/** Takes what import is given; registers with question reading the reader of accepted findings (`acceptedFindings`), and with `slice/import-keeping` what it does as it is told of a change (`ImportsHeldTold`); provides every op below; and returns the handle and the hold, or refuses. Called once by the composition root, at startup, which then starts `slice/import-arrivals` and `slice/import-lens`; each fills its slot.
 *
 *  **As it is told,** in the same commit, it writes the case's history and the feed (`importChangesAfter`), and has an act that judges the edition read it again (`EditionSeen`). As a check ends it suspends the acceptances of what did not recreate, and brings back those it had suspended of what recreated again. Of a document gone while a litigation hold stood it tells the package that keeps the holds.
 *
 *  Every op that looks admits a member's session and the assistant, which may read what is imported and says whose it is; every authored op, a session of a member who holds contribute; and no machine. No other class of caller is admitted to any. */
//c tzstsc hb48e3 1jm62j 97q32s
export declare const startImport: (
  start: ImportStart,
) => Outcome<
  { readonly importing: Importing; readonly within: ImportHold },
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly package?: string; readonly packageCode?: string }
>;""","divided; answers the hold too; the exception of `stopWatching` went with that op"))
e('TextMalformed',("It is never cut.","It is never cut. Facts tell which text (`field`) and, of one too long, its `size` and the `bound`.","tells what it names"))
e('BringInto',("`apart`, a new one whatever is held, but for that very edition, which is then held already;","`apart`, a new one whatever is held, but for that very edition, which is then held already;","placed here, since `keepEdition` takes it; passed on by `slice/import-arrivals`"))
e('NotCome',("export type NotCome = ","export type NotCome = ","")) if False else None
e('NotCome',("  /** It is larger than this copy takes in. */",'''  /** Its publisher deleted it for cause, by that entry. */
  //c 693q64
  | { readonly why: "deleted_there"; readonly by: EntryRef }
  /** It is larger than this copy takes in. */''',"item 606: a file its publisher deleted from an edition that stands"))
e('EntryKey',("How the key an entry or an edition was signed by stands. A key that is not listed is said wherever the entry is shown and never hides it, since leaving out a real withdrawal would read as silence.",
 "How the key an entry or an edition was signed by stands: the first of these that holds, worked out each time it is asked from the editions held and the keys as last read, and written on nothing. A key that is not listed is said wherever the entry is shown and never hides it, since leaving out a real withdrawal would read as silence.","how a key stands has one holder, and is worked out as it is read"),
 ("The page could not be read.","No page of the team's own was read yet. Another team's page, read since, changes nothing.","the same, said of what is worked out"))
e('PublisherStanding',("the publisher's deletion of it, which takes nothing from the copy held here; and when the docket was last read whole, `null` where it never was, when nothing seen says only that nobody looked.",
 "the publisher's deletion of it, whole, and what it took from it while it stands, `null` for nothing, neither of which takes anything from the copy held here; and when the docket was last read whole, `null` where it never was, when nothing seen says only that nobody looked.","item 606"),
 ("  readonly readAt: Instant | null;","  readonly taken: TakenFromEdition | null;\n  readonly readAt: Instant | null;","item 606"),
 ("// canon:72gswq","//c 9gnsh8\n// canon:72gswq","item 606"))
e('PublisherMove',("A deletion for cause: of one edition, from the publisher's own copy alone; its ground, an order of a court or material unlawful to hold; and the reason published. It is never taken back either, and this team's copy stays: where the ground is the material, whoever accepted or watches is told that, and a member may expunge the copy. With the entry's number,",
 "A deletion of one edition whole, from the publisher's own copy alone, for a court's order that names it; and the reason published. A deletion of one document, by the fingerprint the edition states of it, from one edition or every one through a number, on its ground, a court's order or that it is unlawful to hold; and the reason published: the edition stands, its conclusions unchanged, and is not marked as deleted. Neither is ever taken back, and this team's copy stays: where the ground is the material, whoever accepted or watches is told that, and a member may expunge their copy of it. With the entry's number,","item 606"),
 ('      readonly happened: "deleted";\n      readonly edition: number;\n      readonly ground: DeletionGround["is"];\n      readonly reason: Words;\n    }',
  '      readonly happened: "deleted";\n      readonly edition: number;\n      readonly ground: Extract<DeletionGround["is"], "court_order">;\n      readonly reason: Words;\n    }\n  | {\n      readonly happened: "document_deleted";\n      readonly editions: number | { readonly through: number };\n      readonly material: Sha256Hex;\n      readonly ground: DeletionGround["is"];\n      readonly reason: Words;\n    }',"item 606"),
 ("// canon:mtb4xp","//c 693q64\n// canon:mtb4xp","item 606"))
CHK=None
e('ImportedFinding',("and the flags on it that the call may see, open and cleared.","the flags on it that the call may see, open and cleared; and, of the documents it or one beneath it rests on, those its publisher took from the edition since (`TakenFromEdition`), by their fingerprints. Its mark, its strength and its acceptance change in nothing by that: the check is of the copy held here, which loses nothing by it.","item 606: said wherever the finding stands"),
 ("  readonly flags: readonly Flag[];","  readonly flags: readonly Flag[];\n  readonly taken: readonly Sha256Hex[];","item 606"),
 ("// canon:c0y74n","//c 693q64\n// canon:c0y74n","item 606"))
e('importedDocument',("for the edge, which draws the case from the facts by the format's own page and never from bytes another team wrote.","for `slice/import-lens`, and for the edge, which draws the case from the facts by the format's own page and never from bytes another team wrote.","a new user"))
e('Acceptance',("A newer edition, or a withdrawal or a deletion by the publisher, ends nothing, nor does a gap found by a later check: it is raised (`raised`, `unstated`) until a member keeps the acceptance, with a reason and the gaps stated, or withdraws it.",
 "What the publisher does later ends nothing (`PublisherMove`), nor does a gap found by a later check: it is raised (`raised`, `unstated`) until a member keeps the acceptance, with a reason and the gaps stated, or withdraws it.","a document deleted is raised too"),
 ("Accepting makes no finding stronger or weaker. */",'''Accepting makes no finding stronger or weaker.
 *
 *  | From | By | To |
 *  |---|---|---|
 *  | none, withdrawn | `acceptImported` | in force |
 *  | in force | a check by which it did not recreate | suspended |
 *  | suspended | a check by which it recreated again | in force |
 *  | in force | `keepAcceptance`, with something raised | in force, that raised no longer |
 *  | in force, suspended | `withdrawAcceptance` | withdrawn |
 *  | any | `expungeImported`, of its edition | gone, but for the line of the history |
 *  | any | `expungeImported`, of its words | as it was, its words answering that they were expunged | */''',"a table of what goes through several states"))
e('acceptImported',("An edition its publisher has withdrawn or deleted can be accepted, by a member who has read that it was.","An edition its publisher has withdrawn or deleted, or took a document from, can be accepted, by a member who has read that: `seen` is of what they were shown (`PublisherStanding`), so they are told before the act, and not again.","item 606, `9gnsh8`"),
 ("// canon:hb48e3","//c 9gnsh8\n// canon:hb48e3","item 606"))
e('ImportAct',('readonly what: Exclude<ExpungedPlace["at"], "applied">;','readonly what: ExpungedPlace["at"] | "docket_entry";',"the acts of expunging are three"),
 ("No act of a project's is among them, and so none about an applied statement, its reason's expunging included: that is said where the statement is (`Weighed`).","No act of a project's is among them, and none about a statement applied under this team's own lens, which is said where the statement is (`Weighed` of `slice/import-lens`).",PK))
e('ExpungedPlace',("its issue and the reason it was cleared with","its issue and the reason it was cleared with",""),) if False else None
e('ExpungedPlace',(", or the reason of an applied statement, by its id; or what its publisher said beside its editions: an entry of its docket, by number, with every move drawn from it, or what its page says of itself. One document","; or what its publisher's page says of itself. An entry of its docket is expunged by `expungeDocketEntry` of `slice/import-arrivals`, and the reason of an applied statement by `expungeAppliedWords` of `slice/import-lens`. One document","the acts of expunging are three"),
 ("what a member wrote here: an acceptance's words, a flag's issue and the reason it was cleared with (the words","what a member wrote here: an acceptance's words, or a flag's issue and the reason it was cleared with (the words",""),
 ("(`BringingFor`, `completeWith`)","(`openBringing` and `completeWith` of `slice/import-arrivals`)",PK),
 ('  | { readonly at: "applied"; readonly application: string }\n','',"the acts of expunging are three"),
 ('  | { readonly at: "docket_entry"; readonly entry: number }\n','',"the acts of expunging are three"))
e('NothingThere',("or it is of a project, or is a flag, that the call may not see.","or it is of a project, or is a flag, that the call may not see.","")) if False else None
e('expungeImported',("`null` for what its publisher said beside its editions; what goes;","`null` for what its publisher says of itself; what goes;","the acts of expunging are three"),
 ("its text, its files, its check and every word written on it;","its text, its files, its check and every word written on it, in `slice/import-lens` too (`registerWrittenOn`), of which the answer tells nothing;","the slot"))
e('importsExpungedUnderHold',("in order, for the package that keeps the holds: a document gone from an edition here since it was expunged where it is filed is among them.","in order, for the package that keeps the holds: a document gone from an edition here since it was expunged where it is filed is among them. `over` is what the hold was asked of, by which its placers are found: `null`, any hold in the team, since what is imported belongs to no project.","`over`, as `slice/standing-acts` has it"),
 ('    readonly hold: "in_place" | "unknown";','    readonly over: null;\n    readonly hold: "in_place" | "unknown";',"`over`"))
e('acceptedFindings',("registers with inquiry:","registers with `slice/question-reading`:",PK))
e('AcceptedWorkFacts',("What the member said they checked is not here: it stays inside the team.","`raised` is what stands raised on the acceptance, and `taken` what its publisher took from the edition of what the finding rests on, kept since or not. What the member said they checked is not here: it stays inside the team.","item 606: said wherever the finding stands"),
 ("  readonly raised: readonly PublisherMove[];","  readonly raised: readonly PublisherMove[];\n  readonly taken: readonly Sha256Hex[];","item 606"),
 ("// canon:c0y74n","//c 693q64\n// canon:c0y74n","item 606"))
e('acceptedWork',("what the call may see of `slice/inquiry`'s questions.","what the call may see of the team's questions.","the read of them is `slice/question-reading`'s"))
e('importChangesAfter',("In the same commit as a move, this package also sets off the record's cascade,","In the same commit as a move, `slice/import-keeping` also sets off the record's cascade,",PK),
 ("those a withdrawal names, the one a deletion names, or every one older than a new edition; so no question resting on another is flagged. An acceptance withdrawn or suspended, a gap found and an expunging are no cause of a cascade: this feed alone tells of them.",
 "those a withdrawal names, the one deleted whole, or every one older than a new edition; so no question resting on another is flagged. A document deleted from an edition that stands, an acceptance withdrawn or suspended, a gap found and an expunging are no cause of a cascade: this feed alone tells of them, of the first to the same members as of a withdrawal.","item 606, and `qd8st048v` as recommended"),
 ("// canon:c0y74n","//c 693q64\n// canon:c0y74n","item 606"))

e('IMPORT_READINGS',("What import's rows name, for an export: each file of an imported case, by its digest.","What import's rows name, for an export: nothing. The files of a case are named by the rows of `slice/import-keeping`.","the files went with the editions"))
e('EditionGone',("What is left of an expunged edition:","What is left of an expunged edition:","")) if False else None
e('importedDocument',("Takes the handle,","Takes the reading handle,","the handle of the package it stands in"),("  importing: Importing,","  held: ImportsHeld,","the handle of the package it stands in"))
e('importsResting',("Takes the handle,","Takes the reading handle,","the handle of the package it stands in"),("(importing: Importing)","(held: ImportsHeld)","the handle of the package it stands in"))
e('EditionExpunged',("`importedCase` gives by whom, when and on what ground","`importedCase` of `slice/import` gives by whom, when and on what ground",PK))
e('ImportedMaterial',("(`fileMaterials`)","(`fileMaterials` of `slice/import`)",PK))
e('importedMaterials',("(`fileMaterials`)","(`fileMaterials` of `slice/import`)",PK))
e('FileOverLimit',("A file is larger than may be taken in.","A file is larger than may be taken in. As a refusal it tells the file's `size` and the `bound` as facts.","tells what it names"))
e('EditionShown',("how the check was run: by which checker, when, against keys read when, at what address and whether a member gave that or the case itself, with those of which it could not be told whether they were revoked, or why none were; and how long each list of the case as a whole is, which `importedCheck` reads; all `null` until it is checked;","how the check was run, `null` until it is checked;","the check's own facts are `CheckInHand` of `slice/import-keeping`, with these words"))
e('EditionShown',('  readonly check:\n    | (Pick<CaseCheck, "checker" | "notJudged"> & {\n        readonly lists: Readonly<Record<CheckList, number>>;\n        readonly at: Instant;\n        readonly keys:\n          | {\n              readonly readAt: Instant;\n              readonly address: string;\n              readonly givenBy: "member" | "case";\n              readonly revocationUntold: readonly SshPublicKey[];\n            }\n          | { readonly none: KeysUncompared };\n      })\n    | null;\n','  readonly check: CheckInHand | null;\n','its type stands with the check'))
D3="divided: two of the four consumers are `HeldCaseConsumer` of `slice/import-keeping`, with their costs"
e('ImportConsumer',("What import registers with the scheduler.","What this package registers with the scheduler.",D3),
 (" `import-check`: no request; the work of checking the case once, and again when files are added or a member asks. `import-file`: no request; each document of the case is filed as a capture, and is then scanned and read as any other."," What follows of a case kept, its check and the filing of its documents, makes no request (`slice/import-keeping`).",D3),
 ('''  /** Checks each edition brought in, pausing and going on where it stood. */
  // canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
  | "import-check"
  /** Files the case's documents and observations with capture, where they are to be filed (`importedMaterials`); removes
   *  from here, by withholding's feed, those that were expunged there; and removes the files that nothing here names any
   *  longer. */
  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  | "import-file"
'''.replace('\n   *  ',' '),'',D3))
e('BringingFailure',("None but `edition_differs`, `case_disagrees`, `document_altered` and the checker's own says anything of the case.","None but `edition_differs`, `case_disagrees`, `document_altered` and the checker's own says anything of the case.","")) if False else None
e('FilesOverLimit',("It never ends one from an address.","It never ends one from an address. As a refusal it tells the `bound` as a fact.","tells what it names"))
e('BringingStanding',("it has ended, or takes no files.","it has ended, or takes no files. A fact tells its `state`, as `Bringing` has it.","tells what it names"))
e('PieceMalformed',("The piece is not the next one, or not of its size.","The piece is not the next one, or not of its size. Facts tell the place (`index`) and the `size` of the one that is next.","tells what it names"))
e('FilesIncomplete',("A file is not whole.","A file is not whole, or none was given. Facts name each such `file` by its place.","tells what it names"))
e('Bringing',("held already, or had files added;","held already, or had files added;",None)) if False else None
e('Bringing',("and the projects it fits where one is to be named. */",'''and the projects it fits where one is to be named.
 *
 *  | From | By | To |
 *  |---|---|---|
 *  | none | `importFromAddress` | coming; or done at once, where all of the edition is held |
 *  | none | `openBringing` | taking files |
 *  | none | `completeWith` | being checked |
 *  | taking files | `finishFiles` | coming |
 *  | taking files | seven days with nothing new | failed, `files_never_came` |
 *  | coming | its files have come, or never will | being checked: the edition is kept, or one held is added to |
 *  | coming | the edition is held, and lacks none of them | done |
 *  | coming | a failure (`BringingFailure`) | failed; all it had brought is let go |
 *  | taking files, coming | `stopBringing` | stopped, likewise |
 *  | coming, and waiting | `takeUpBringing` | coming, done for that member |
 *  | failed, from an address | `takeUpBringing` | coming, from its beginning |
 *  | being checked | the check it asked for ends (`CheckOutcome` of `slice/import-keeping`) | done |
 *  | being checked, done | the edition is expunged | failed, `edition_expunged` |
 *
 *  The last two are written nowhere: how the check stands is read each time, so nothing is said to be done, or to have recreated, that was not checked. */''',"a table of what goes through several states; how the check came out has one holder"))
e('EntrySeen',("What it says is that team's statement, never evidence. */",'''What it says is that team's statement, never evidence.
 *
 *  | From | By | To |
 *  |---|---|---|
 *  | none | a reading of the docket | verified, refused or withheld, as it is judged |
 *  | refused, withheld | a later reading | any of the three, judged again |
 *  | verified | a later reading | verified, with the text first read; another text of its number is refused |
 *  | verified | a later entry that takes it back | the same, `takenBack` |
 *  | verified | `expungeDocketEntry` | expunged; what the publisher did by it stands |
 *
 *  What a verified entry did to editions is recorded once, in the commit that keeps it (`recordMove` of `slice/import-keeping`). */''',"a table of what goes through several states"),
 ("and how a key stands is told by the last page of keys read and the last check.","and how its key stands is worked out as it is told (`EntryKey`).","how a key stands has one holder"))
e('DocketRead',("newer than any held or announced,","newer than any held or announced,",None)) if False else None
HA="the handle of the package it stands in"
e('importsStandingBehind',("(importing: Importing)","(arrivals: ImportArrivals)",HA))
e('armImports',("(importing: Importing)","(arrivals: ImportArrivals)",HA))
e('AcceptanceRaisedCode',("by a court's order or because its material is unlawful to hold: the item says which.","whole, by a court's order that names it.","item 606"),
 ('  | "deleted_by_publisher"','  | "deleted_by_publisher"\n  /** Its publisher deleted a document from it, on a ground the item says; the edition stands. */\n  //c 693q64\n  | "document_deleted_by_publisher"',"item 606"))
e('ACCEPTANCE_RAISED',("It says how many of the team's questions that the reader may see rest on it.","It says how many of the team's questions that the reader may see rest on it; and, of a document deleted, that the edition's conclusions weren't changed, and which edition to rely on instead (`TakenFromEdition` of `slice/import-keeping`).","item 606, `9gnsh8`"),
 ("// canon:4k6wt1","//c 9gnsh8\n// canon:4k6wt1","item 606"))
e('registerProjects',("the reader `slice/projects` offers","the reader `slice/project-stances` offers (`importReader`)","the drawing of projects"),("(importing: Importing,","(lens: ImportLens,",HA))
e('Weighed',("which of the case's statements this side holds too; and what this side applied.","which of the case's statements this side holds too; what this side applied; and how the edition stands with its publisher, so that what it took back is said beside what is weighed.","item 606: said wherever a finding stands"),
 ("  readonly against: readonly {","  readonly publisher: PublisherStanding;\n  readonly against: readonly {","item 606"))
e('AppliedHere',("and who applied it, when, and why. */",'''and who applied it, when, and why.
 *
 *  | From | By | To |
 *  |---|---|---|
 *  | none | `applyOwnStatement` | applied, and bears while its statement is in force on this side |
 *  | applied | `takeOffStatement` | taken off, and in no answer |
 *  | applied, taken off | `expungeAppliedWords` | as it was, its words answering that they were expunged |
 *  | any | the edition is expunged | gone with it | */''',"a table of what goes through several states"))
e('LegNotThere',("The finding has no such leg.","The finding has no such leg. Facts tell the `leg` asked for and how many `legs` it has.","tells what it names"))
e('StatementNotHeld',("or not one the case prints that this side holds too.","or not one the case prints that this side holds too. A refusal tells the `statement` as a fact.","tells what it names"))
e('readRerun',("the lenses compared, and each finding of the edition in the case's order.","the lenses compared, how the edition stands with its publisher, and each finding of the edition in the case's order.","item 606: said wherever a finding stands"),
 ("    readonly lenses: LensesCompared;","    readonly lenses: LensesCompared;\n    readonly publisher: PublisherStanding;","item 606"))
KP="(`IMPORT_LIMITS.files` of `slice/import-keeping`)"
e('FilesOverLimit',("(`IMPORT_LIMITS.files`)",KP,PK))
e('BringingFailure',("did not come in `IMPORT_LIMITS.waitDays`.","did not come in `IMPORT_LIMITS.waitDays` of `slice/import-keeping`.",PK))
e('importFromAddress',("(`NotCome`)","(`NotCome` of `slice/import-keeping`)",PK))
e('openBringing',("(`PublisherShown`)","(`PublisherShown` of `slice/import-keeping`)",PK))
e('BRINGING_ENDED',("It offers `importedEdition`, or `takeUpBringing`.","It offers `importedEdition` of `slice/import`, or `takeUpBringing`.",PK))
e('ACCEPTANCE_RAISED',("It leaves by `keepAcceptance` or `withdrawAcceptance`;","It leaves by `keepAcceptance` or `withdrawAcceptance` of `slice/import`;",PK))

e('Flag',("which discloses it while it is open.","which discloses it in these words while it is open.","the words are what a case prints (understanding, `AcceptedWorkFacts.openIssues`)"))

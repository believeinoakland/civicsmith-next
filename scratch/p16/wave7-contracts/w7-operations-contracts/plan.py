DIVIDED={'OPERATIONS_PACKAGE','OPERATIONS_READINGS','Operating','operationsRebuild','OperationsStart','RegistrationRefused','OperationsConsumer','startOperations','OPERATIONS_ITEMS'}
WHOLE=set()
MOVED={'RecheckCode':'standing-acts'}
WATCH=['CannotTell','SweepCondition','watchedReader','actsResting']
SA="`slice/standing-acts`'"; OP="`slice/operations`'"; SW="`slice/sweeps`'"
q='names the package that has it now'
EDITS={
# ---- standing-acts
'ActId':[('in a member\'s own as `checkNow` says. No fetch',f"in a member's own as {OP} `checkNow` says. No fetch",q),
 ('which is then said (`Look.movedTo`)',"which is then said\n   *  (`Look.movedTo` of `slice/operations`)",q)],
'OPERATIONS_BUNDLES':[("its changes kept in\n *  its history. A watch or a request is `standing` or `stopped`; a sweep moves as `SweepState` says. Entering","its changes kept in\n *  its history. The three belong to this package, since the record lets a type's owner alone write its bundles, and\n *  judges by what that owner registers: so every write of an act is made here. Each moves as `ActState` says. Entering",'whose the types are; `ActState` has the states'),
 ("record answers it as an id not held. */","record answers it as an id not held. The record judges nothing of an act that only its kind knows. */",'how a type\'s judge is asked')],
'Frequency':[("(`registerMeetingClock`)","(`registerMeetingClock` of `slice/operations`)",q)],
'Behind':[("one in a member's own (`checkNow`) as that member","one in a member's own (`checkNow` of `slice/operations`) as that member",q)],
'FieldsRefused':[("`checkStanding` says which",f"{SW} `checkStanding` says which",q)],
'ProjectStandingReader':[],
'registerProjectStanding':[("investigation's sake (`WatchBasis`)","investigation's sake (`WatchBasis` of `slice/operations`)",q)],
'ActEntry':[("""that time. It is written once, when the act runs again, so that no gap in its looks or runs goes unexplained; what
 *  keeps it from running now is `Running`.""","""that time. It is written once, when the act runs again or a member looks there and then, since its turns are counted
 *  from that look, so that no gap in its looks or runs goes unexplained; what keeps it from running now is `Running`.""",'a look at a member\'s word also moves the next turn, and the turns missed before it were told nowhere'),
 ("""`words_expunged` says that every reason written before it, and all that the act said before it, was expunged
 *  (`expungeStandingWords`), and on what ground: an earlier `stopped` then reads""","""`words_expunged` says that every reason written before it, and all that the act said before it, was expunged
 *  (`expungeStandingWords`), on what ground, and whether the `whole` of the act went; an earlier `stopped` then reads""",'the whole of an act can be expunged'),
 ("""readonly did: "words_expunged"; readonly ground: ExpungeGround["ground"] }""","""readonly did: "words_expunged"; readonly what: "earlier" | "whole"; readonly ground: ExpungeGround["ground"] }""",'the same')],
'actHistory':[("answers what was done to it, newest first. Admitted","answers what was done to it, newest first; of an act\n *  expunged whole too, to whoever sees its project and the document it was judged against as it went, which is\n *  kept for this; one removed from the record since keeps nobody from it. Admitted",'the whole of an act can be expunged')],
'StandingWordsItem':[(" *  - a pause of unattended"," *  - the `whole` of an act: what it says now too, its title and its addresses among it;\n *  - a pause of unattended",'the whole of an act can be expunged'),
 ("a proposal of the assistant's","a proposal (`slice/sweeps`) of the assistant's",q),("watched for a project (`declineWatch`)","watched for a project (`declineWatch` of `slice/operations`)",q),
 ("  | { readonly pausedAt: string }","  | { readonly whole: string }\n  | { readonly pausedAt: string }",'the whole of an act can be expunged')],
'expungeStandingWords':[("""stands for whom it stood for; a run of a sweep under way is cut where `instead` is given, as at any change. What it
 *  says now beside its title and description, such as a term or an address, directs what is fetched, and is first
 *  changed by `changeRequest` or `changeSweep`; this then removes what it was. A proposal expunged goes whole, is open
 *  no more and is never taken up. What the system did stays, its looks and runs with the addresses they asked, which
 *  `slice/looks` keeps as well.""","""stands for whom it stood for; a run of a sweep under way is cut where `instead` is given, as at any change. Whether
 *  `instead` may stand is judged by the act's kind, as any title or description of its is (`ActKindSpec.faults`), and is
 *  refused where the kind has no such text. What it says now beside its title and description, such as a term or an
 *  address, directs what is fetched, and is first changed by `changeRequest` of `slice/operations` or `changeSweep` of
 *  `slice/sweeps`; this then removes what it was. What the system did stays, its looks and runs with the addresses they
 *  asked, which `slice/looks` keeps as well. A proposal expunged goes whole, is open no more and is never taken up.
 *
 *  Of the whole of an act all that goes too, with what it says now and every address in its looks, runs and requests, in
 *  `slice/looks` and `intake/gathering` as well. Each row of the log stays, in its place, and says when a look was made and
 *  what came of it; only its addresses go out of it. That the project's members ended a watch of the address is still
 *  known, by a digest (`StoppedByMember` of `slice/operations`). The act ends there, for everybody, and is never set going again: it is
 *  in no list, count, item or search, and every act and read answers `act_unknown` of it but `actHistory`, which still
 *  says who did what to it and when, this act last. Nobody is sent a notice. The documents it brought in are the team's
 *  and stay, each with the address it was captured at, until it is expunged itself; so a screen shows them before the
 *  act, since nothing here names them after it.""",'the whole of an act can be expunged, as decided of a follow (`qny0exanm`); how `instead` is judged'),
 ("""a hold on the act, or on the project of a proposal
 *  or a declining, and any hold in the team for what belongs to no project.""","""a hold on the act, or on the project of a proposal
 *  or a declining, and any hold in the team for what belongs to no project, a watch or a request for the team at large among it.""",'an act that belongs to no project')],
'standingWordsExpungedUnderHold':[(""" *  words here while a litigation hold stood, or could not be asked, in order,""",""" *  words of an act of any kind, a pause, a proposal or a declining while a litigation hold stood, or could not be asked, in order,""",'covers all three kinds'),
 ("""placer and the administrators: that it was made, in which project (`null` for none), on what ground, by whom and
 *  when, and never of what.""","""placer and the administrators: that it was made, in which project (`null` for none), what the hold was asked of
 *  (`over`: the act, or a proposal's or a declining's project; `null` where any hold in the team covers it), by which
 *  its placers are found, on what ground, by whom and when, and never of what.""",'whose hold it was could not be told, as in `n78qx3m7p` of slice/following'),
 ("    readonly project: Id<string> | null;\n","    readonly project: Id<string> | null;\n    readonly over: Id<string> | null;\n",'the same')],
'TakenUp':[('Uptake<StandingProposal>["uptake"]','Uptake<JsonValue>["uptake"]','what is proposed is `slice/sweeps`\'; the three words are the same')],
'OPERATIONS_TEAM_TEXTS':[("for the composition root to register there:","for the composition root to register there, each only where the package of its kind is started:",'an act whose kind no package supplies is in no search'),
 ("of what operations holds as a search","of what a standing act holds as a search",q),
 ("(`DocumentLimited`, `actsResting`),\n *  which every read","(`DocumentLimited` and\n *  `actsResting` of `slice/operations`), which every read",q)],
'standingBehind':[],
'StandingWordsExpunged':[],
'RecheckCode':[],
# ---- operations
'OPERATIONS_READINGS':[],
'operationsRebuild':[],
'OperationsConsumer':[("The first four fetch, and want no wake while fetching is paused; the\n *  fifth fetches","The first three fetch, and want no wake while fetching is paused; the\n *  fourth fetches",'the sweeps\' is out'),
 ("""  /** Runs the sweeps that are due. */
  // canon:39a4cx — Keep named requests and ratified sweeps running
  | "gathering-sweep"
""","",'`slice/sweeps` has it'),
 ("""  /** Settles looks that waited for a safety check or a reading, and goes on with runs that waited for a listing
   *  page. */""","""  /** Settles looks that waited for a capture, a safety check or a reading, and asks anew once a day what the document
   *  a watch is judged against is. */""",'the runs are `slice/sweeps`\'')],
'FoundUnchanged':[],
'FoundChanged':[("`intake/acquisition`'s `compareCaptures`","`intake/interpretation`'s `compareCaptures`",q),
 ("so the difference is reported as one.","so the difference is reported as one: as where text is missing from either, since what was not read may differ. Met again, such a version is compared anew, for more of it may be read by then.",'`compareCaptures` answers `undetermined` where text is missing on either side (wave 6)')],
'FoundNotSent':[],
'Look':[("""and raises nothing more until it serves something new, or goes back to that version and changes again. An archive's
 *  copy no newer than the version judged against is no change of the source: it is kept, and flags and tells nothing.""","""and raises nothing more until it serves something new, or goes back to that version and changes again. An archive's
 *  copy no newer than the version judged against is no change of the source: it is kept, and flags and tells nothing.
 *  One that the archive took since the source last served another version, and that holds the version judged against,
 *  shows that the source went back to it (`CopyServed` of `intake/capture`), as the source's own answer would.""",'that a source went back is told where only an archive shows it (`njh20b4hs`)')],
'looksFor':[("A sweep's looks are in its runs.",f"A sweep's looks are in its runs ({SW} `sweepRuns`).",q)],
'watchDocument':[("so does its history. That another","so does its history. It does so though it was\n *  judged, while it was stopped, against a document the caller may not see: which that was is not said. That another",'an address has one watch in each project, so a limited document must not keep it from standing again'),
 ("this act; it is due at once.","this act; it is due at once, unless what is held is an application's shell (`Schedule`).",'a shell has no turn'),
 ("which may propose one (`proposeStanding`)","which may propose one (`proposeStanding` of `slice/sweeps`)",q)],
'watchedReader':[("""the one to the other reached the source and found it unchanged; `false`""","""the one to the other reached the source itself, never an archive's copy, and found it unchanged; `false`""",'the first route is the team\'s own watching; an archive\'s copy is the third route, and `intake/review`\'s to weigh (`n59vp8q4c`)')],
'NamedRequest':[],
'resumeRequest':[("and a sweep by `ratifySweep`","and a sweep by `ratifySweep` of `slice/sweeps`",q)],
'registerRestingSources':[],
'StoppedByMember':[("which stays stopped until one of them asks again. */","which stays stopped until one of them asks again. So it is too where\n *  they expunged all of a watch of that address (`expungeStandingWords` of `slice/standing-acts`): for this the address\n *  is kept, for the project, as a digest alone, until one of them has it watched. */",'an expunging of the whole must not have the address asked again')],
'watchInvestigation':[("it changes nothing and answers the same.","it changes nothing and answers the same.\n *\n *  The member must take part in the project. Contribute is asked only where a watch would have to be stood up, and then\n *  a refusal writes nothing; a call that stops watches and stands none up, as with no document, is never refused for\n *  want of it.",'when contribute is asked'),
 ("NotASession | ProjectUnknown | NotJoined>","NotASession | CapabilityMissing | ProjectUnknown | NotJoined>",'no watch is made that `makeAct` wouldn\'t make for the member'),
 ("don't run (`browser_unread`). That cannot","don't run (`browser_unread`). That cannot",'')],
'watchReader':[],
'OneWatchReader':[("or `null` for\n *  an id that names no watch.","or `null` for\n *  an id that names no watch, or one expunged whole.",'the whole of an act can be expunged')],
'newsAfter':[],
'SourceNews':[],
# ---- sweeps
'Sweep':[],
'ratifySweep':[("reversible: `stopAct` takes it","reversible: `slice/standing-acts`' `stopAct` takes it",q)],
'SweepState':[],
'DueAct':[],
'dueSlate':[("/** Takes a position (or `null`) and a limit, and answers what is due now, the longest due first, as the call may see\n *  it:","/** Takes a project (`null` for any), a position (or `null`) and a limit, and answers what is due now, the longest due\n *  first, as the call may see it:",'a project\'s own had to be picked from each page of the team\'s (OWED.md, p11-ui-intake)'),
 ("{ readonly after: string | null;","{ readonly project: string | null; readonly after: string | null;",'the same'),
 ("ArgumentsMalformed | PositionMalformed","ArgumentsMalformed | ProjectUnknown | PositionMalformed",'the same')],
'proposeStanding':[],
'acceptStanding':[("as `watchDocument`,\n *  `plantRequest` or `draftSweep` would, answering the act: the uptake is kept in its history (`ActEntry`) and","as `watchDocument` or\n *  `plantRequest` of `slice/operations`, or `draftSweep`, would, answering the act: the uptake is kept in its history\n *  (`ActEntry` of `slice/standing-acts`) and",q),
 ("Admitted as they are. */","Admitted as they are.\n *\n *  What is taken up, edited or in the member's own words too, is of the kind proposed, and for the same\n *  project, or for none as it was: another project is refused `project_unknown`, and another kind\n *  `arguments_malformed`. Else a proposal that everybody sees could\n *  leave their list for an act they may not see. For another project the member asks by an act of their own. */",'a proposal could be closed by an act that those who see it may not see, as `npsqh258p` says of a follow')],
'takeOutOfForce':[],
}
EDITS['watchInvestigation'].pop()
HEAD={
'standing-acts':"""// The contract of `slice/standing-acts`: what a watch, a named request and a sweep have in common as acts by which the
// system fetches on its own. It keeps the one table of them, and answers alone, of all three kinds, who may see an
// act, who is behind it, whether its turn has come, and whether it runs or why not. Here an act is stopped and taken
// over, and its history read; here are the one pause of unattended fetching, the addresses that are closed, and the
// act by which words that may not be held are taken out.
// It knows no address asked, no look and no page of a list. What a watch or a named request is, and what a look found,
// are `slice/operations`'; sweeps, what is proposed and the slate of what is due are `slice/sweeps`'. The two write an
// act only through this contract, by the hold each gets for the kinds it registers (`registerActKind`), in a
// transaction it gives, and no hold makes an act that a member could not have made.
// It lives in the corpus. An act made for a project is seen only by those who see that project, and every read below
// answers a call that may not see an act as though it had never been made.""",
'operations':"""// The contract of `slice/operations`: watched addresses and named requests. A member asks that a document's address be
// watched, or names a document to be fetched; the system then asks those addresses on its own and nothing else, as the
// member behind each. What a look found is recorded: the same, changed, gone, moved, or what could not be told and
// why.
// It also stands a watch up for each source of an investigation, and says which sources nobody watches.
// That an act stands, whose it is, whether it runs, the pause and the addresses closed are `slice/standing-acts`';
// sweeps and proposals are `slice/sweeps`'.
// Finding a change is mechanical, and what it means is never said here. Bytes come through `intake/gathering`, and
// nothing in them is read before file safety releases them, so a look that brought new bytes is settled in two steps.
// It lives in the corpus. An act made for a project is seen only by those who see that project, and every read below
// answers a call that may not see an act as though it had never been made. What a look finds of the source itself,
// such as another version or a removal, is evidence and the team's (`Look`); whose look found it is not told.""",
'sweeps':"""// The contract of `slice/sweeps`: sweeping listing pages for documents. A member drafts a sweep of them and a
// project's owner puts it in force; the system then reads the pages at its cadence, and fetches what matches within
// its budget, as the member behind it. Each run is kept, with what it read, fetched and passed over. Here too are what
// is proposed for watching, requesting or sweeping, and the slate of all that is due.
// That a sweep stands, whose it is, whether it runs and the pause are `slice/standing-acts`'; watches, named requests
// and what a look found are `slice/operations`'.
// It lives in the corpus. A sweep is seen only by those who see its project, and every read below answers a call that
// may not see one as though it had never been made.""",
}
LAYOUT={
'standing-acts':[
 ('ids, and the bundles of the three acts','WATCH_ID NAMED_REQUEST_ID SWEEP_ID WatchId NamedRequestId SweepId ActId OPERATIONS_BUNDLES'),
 ('binding','STANDING_ACTS_PACKAGE STANDING_ACTS_READINGS StandingActs standingActsRebuild StandingActsStart RegistrationRefused StandingActsConsumer startStandingActs'),
 ('shared by the ops','ActUnknown ProjectUnknown ActMovedOn ActStanding AddressClosed PositionMalformed ReasonMalformed REASON_MAX OPERATIONS_PAGE_MAX PauseNow OperationsPage Frequency FREQUENCIES INTERVAL_HOURS Behind NotRunning Running'),
 ("an address's own frequency",'FrequencyReason FrequencySet'),
 ('what is wrong with a request or a sweep','STANDING_LIMITS FieldFault FieldFinding FieldsRefused'),
 ('where an act stands','ActKind ActState TakenUp StandingAct'),
 ('what each kind of act supplies','ActPace ActMove ActKindSpec SlotFilled ActKindHold registerActKind'),
 ('writing an act, for the package of its kind','ActUptake makeAct ActChange reviseAct ActGoing setGoing haltAct ActLine noteOn ActTurn TurnOf noteTurn closeAddress armActs'),
 ('reading acts, for the packages of their kinds','actSeen actHeld actRunning ActsAsked actsInOrder dueActs actFetches projectJoined fieldFaults addressKey'),
 ('stopping, taking over, history','stopAct takeOverAct ActEntry actHistory'),
 ('words that may not be held','StandingWordsItem NothingToExpunge StandingWordsExpunged expungeStandingWords StandingWordsPosition standingWordsExpungedUnderHold WordsHeld WordsSource registerWords'),
 ('the pause','FetchingPaused FetchingStands pauseFetching resumeFetching PauseHeld fetchingPauses fetchingPause'),
 ('the slots, and what the other packages read','ProjectStandingReader registerProjectStanding WorkOrder registerWorkOrder standingBehind OPERATIONS_TEAM_TEXTS addressClosed'),
 ('what members are told','ActPausedCode ActStoppedCode RecheckCode STANDING_ACTS_ITEMS'),
],
'operations':[
 ('binding','OPERATIONS_PACKAGE OPERATIONS_READINGS Operating operationsRebuild OperationsStart RegistrationRefused OperationsConsumer startOperations'),
 ('what a look found','FoundUnchanged FoundChanged FoundFirst FoundWaiting CannotTell FoundIndeterminate FoundRemoved FoundNotFollowed FoundUnreachable FoundHeldBack FoundNotTaken FoundNotSent Found REMOVAL_WINDOW_HOURS Look looksFor ActEnded Looked checkNow takeVersion VersionUnknown'),
 ('watched addresses','QUIET_LOOKS Schedule WatchBasis WatchEnd Watch NoPublicAddress DayRefused DocumentLimited watchDocument changeWatch setWatchEnd NoProject AddressUnwatchable setFrequency watches readWatch'),
 ('named requests','RequestFields NamedRequest plantRequest changeRequest resumeRequest namedRequests readNamedRequest'),
 ('sources a finding or an objective rests on','RestsOn RestingSource RestingReader registerRestingSources ProposedWatch proposedWatches declineWatch AlsoWatchedReader registerAlsoWatched StoppedByMember InvestigationSource watchInvestigation'),
 ('for the package that sweeps, and keeps proposals','WatchOrRequest StandingRefused judgeStanding standAsked AddressCame askAddress captureCame documentWaits FoundCounts foundCounts archiveDueFrom'),
 ('the other slots, and what the packages above read','MeetingClock registerMeetingClock watchedReader NewsPosition SourceNews newsAfter actsResting OneWatchReader watchReader'),
 ('what members are told','SourceMovedCode SourceUnwatchedCode OutOfReachCode ArchiveDueCode OPERATIONS_ITEMS'),
],
'sweeps':[
 ('binding','SWEEPS_PACKAGE SWEEPS_READINGS Sweeps sweepsRebuild SweepsStart RegistrationRefused SweepsConsumer startSweeps'),
 ('what is wrong with a request or a sweep','checkStanding'),
 ('sweeps','SweepState SweepFields Ratified TakenOut SweepCondition SILENT_RUNS YIELD_ANOMALY Sweep draftSweep changeSweep ratifySweep sweeps readSweep LinkSkipped LinkPassed ListingRead LinkFetched RunEnded SweepRun sweepRuns RunUnknown sweepPassedOver'),
 ('what is due','DueAct dueSlate'),
 ('proposals','StandingProposal StandingWork STANDING_WORK askForStanding proposeStanding openStandingProposals ProposalUnknown acceptStanding declineStanding'),
 ('for the packages above','takeOutOfForce'),
 ('what members are told','SWEEPS_ITEMS'),
],
}
K='@civicsmith/kernel-'; I='@civicsmith/intake-'
def mods(m,names): return {n.split(' as ')[-1]:(m,)+((n.split(' as ')[0],) if ' as ' in n else ()) for n in names.split(',')}
MODULE={}
for m,n in [('@civicsmith/found-formats','FormatKey'),('@civicsmith/found-recognisers','ChangeKind,Significance'),
 (I+'capture','Capturing,DocumentUnknown,FilesUnavailable,InformationId,OverLimit,Weighing'),
 (I+'fetch','AddressCode,AddressNotCovered,AllowanceSpent,ArchiveSaveChoice,CoolingOff,FailureReason,Fetching,OrderCode,OwnHost,SourceReason,Through'),
 (I+'file-safety','FileSafety'),(I+'gathering','BrowserStopped,CaptureStopped,CaptureRequest,CaptureRequestId,FormatNotTaken,Gathering,PageAs,StandingOrder'),
 (I+'review','Reviewing,WatchedReader'),(I+'text','TextKeeping'),(I+'interpretation','Interpreting'),
 (K+'authority','ActiveMemberReader,ArgumentsMalformed,CapabilityMissing,ContributeReader,CustodyReader,NotAnAdministrator,NotAnOwner,NotASession,NotJoined,PauseKind,PauseReader,PositionReader,ProjectReader'),
 (K+'grammar','Branded,Id,IdKind,Instant,JsonValue,ObjectTypeName,Outcome'),(K+'notice','AnyOp,ItemHold,ItemKind'),
 (K+'ops','CallContext,DryRunMismatch,ForeignCode,Op,OpNameTaken,OpNotOwned,PackageOps,StandingCheckMismatch'),
 (K+'provenance','Provenance'),(K+'record','BundleType,BundleView,RecordHold,StateName,VersionKey'),(K+'scheduler','SchedulerHold'),
 (K+'store','Actor,Clock,CorpusScope,ExpungeGround,GroundIncomplete,HoldAnswer,HoldInPlace,HoldUnknown,OwnerReadings,OwnerRebuild,PackageDeclaration,PackageStore,Transaction'),
 (K+'work','Acceptance,OpenProposal,OpenProposalsAsked,ProposalHeld,ProposalSetAside,Proposed,RouteAbsent,SettingAside,Uptake,WorkHold,WorkKind,WorkProposalId,WorkRequestId'),
 ('@civicsmith/slice-looks','DemandKindUnlisted,KnownDemand,Looks')]: MODULE.update(mods(m,n))
MODULE.update({'LimitReader':(I+'withholding','RestingReader'),'WithholdingActs':(I+'withholding',)})

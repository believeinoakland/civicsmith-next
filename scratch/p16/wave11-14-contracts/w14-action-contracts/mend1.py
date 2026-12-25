import sys;sys.path.insert(0,sys.path[0]);from mend import *
# V1
after("K",""") => { readonly action: ActionId; readonly project: Id<string> | null } | null;
""","""
/** Takes the hold, the call's context and an act's id from outside, a promise's among them, and returns the act and the
 *  action it was done on; or `null`, alike, for an id that names no act kept here, as an act on a date or a hold, and
 *  for an act on an action that the call may not see. It answers at once. By it an act that names only what somebody
 *  wrote finds its action: `endPromise` of `slice/action`, and `expungeFromAction` of `slice/action-dates`. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:yw3b6b — A hidden project answers as an id that names nothing
export declare const actionOfAct: (
  held: HeldActions,
  ctx: CallContext,
  act: unknown,
) => { readonly act: ActionActId; readonly action: ActionId } | null;
""")
code("A","  actionOf,\n","  actionOf,\n  actionOfAct,\n")
# V2
code("A","  NothingThere,\n  OverrideGround,","  NothingThere,\n  OverrideGround,\n  OwnActionKind,")
code("A","  entryOf,\n  linkedTo,","  entryOf,\n  kindNow,\n  linkedTo,")
doc("K","The kinds whose rules this package keeps.","The kinds whose rules the product keeps itself. What a package above asks of a kind it asks of `kindNow`: whether it is one of these (`own`), and whether it seeks evidence.")
# V4
doc("K","| an entry taken back, the action not having ended | any | what the entries left and the moves since come to; `planned` where nothing sent is left and no member moved it |",
 "| the one thing sent, taken back | `planned`, `active`, `awaiting` | `planned`, though a member had moved it; what is recorded from then on counts from there |\n// | any other entry, taken back | `planned`, `active`, `awaiting` | what the entries left and the moves come to |")
doc("K","where nothing sent is left the action may be addressed anew","once nothing sent is left the action may be addressed anew")
doc("A","An action that has not ended stands as the entries left put it: `planned` again where nothing sent is left, when it may be addressed anew.","An action that has not ended is `planned` again where this was the one thing sent, though a member had moved it, and may be addressed anew; else it stands as the entries left and its moves put it.")
# V5
doc("K","Something named holds no words any more, or never did, or the caller may not see it; the items name each.","Something named never held words here, or the caller may not see it; the two answer alike, and the items name each. It is no answer for words that were removed already: they are passed over, so that an act stopped midway can be repeated.")
# V9
code("K","/** Words of an action expunged while a litigation hold covered them,","""/** Takes the hold and an entry, and returns it as `responsesAfter` gives it, with its place in that feed; or `null` for
 *  one that is no reply, or was taken back. It answers at once, so that whoever recorded a reply can hand it on.
 *  Internal: it applies no sight, and names hidden projects. */
// canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
export declare const responseOf: (held: HeldActions, entry: EntryId) => ResponseRecorded | null;

/** Words of an action expunged while a litigation hold covered them,""")
code("A","  projectActions,\n  responsesAfter,","  projectActions,\n  repliesMarked,\n  responseOf,\n  responsesAfter,")
doc("D","it is given that act's own context and the reply.","it is given that act's own context and the reply (`responseOf` of `slice/action`).")
# V10
code("A",") => Outcome<true, AddresseeRefused | EntityUnknown | TextMalformed>;",") => Outcome<true, AddresseeRefused | EntityUnknown | TextMalformed, OffendingItems>;")
code("A",") => Outcome<ActionId, ActRefused | StatedRefused>;",") => Outcome<ActionId, ActRefused | StatedRefused, OffendingItems>;")
code("A",") => Outcome<true, ActRefused | EntryUnknown>;",") => Outcome<true, ActRefused | EntryUnknown, OffendingItems>;")
code("D",") => Outcome<EntryId, ActRefused | SentRefused>;",") => Outcome<EntryId, ActRefused | SentRefused, OffendingItems>;")
code("D",") => Outcome<ClockBasis, BasisMalformed | RuleUnknown | EventUnknown | EntityUnknown | VenueUnknown | EntryUnknown>;",""") => Outcome<
  ClockBasis,
  BasisMalformed | RuleUnknown | EventUnknown | EntityUnknown | VenueUnknown | EntryUnknown,
  OffendingItems
>;""")
code("D","  ForeignCode,\n  Op,","  ForeignCode,\n  OffendingItems,\n  Op,")
code("A","    readonly refusedFor: readonly StatedRefused[];","    readonly refusedFor: readonly WouldRefuse<StatedRefused>[];")
code("A","  ActionUnknown | PositionCode | TextMalformed\n>;","  ActionUnknown | PositionCode | TextMalformed,\n  OffendingItems\n>;")
code("A","  PackageOps,\n} from \"@civicsmith/kernel-ops\";","  PackageOps,\n  WouldRefuse,\n} from \"@civicsmith/kernel-ops\";")
doc("A","every code it would be refused with, not the first alone; its kind, or `null`;","every code it would be refused with, not the first alone, each with what it concerns (rule: what a refusal tells); its kind, or `null`;")
# V11
doc("K","A reply or a silence answers the sending it names, else the last that was sent before it and counts;","A reply or a silence answers the sending it names, else the last that counts of those sent no later than it came, whenever each was recorded, and none where there is none;")
doc("K","`answers` as `null` is the last sending that counts.","`answers` is `null` where none was named: which sending it answers then follows from the rule (which entries count).")
doc("A","the entry it answers, or `null` for the last sent;","the entry it answers, or `null` where none is named, when it answers the last sending no later than it came that counts;")
# V12
doc("K","and what would tell of a source (`tellsOfSource`) is withheld, and said to be;","and what would tell of a source is withheld, and said to be: `tellsOfSource` is asked of each act whose words would be shown, by its id, and of each thing named;")
# V7
code("K","/** Something that happened to an action: what,","""@@/** Something that happened to an action: what,""")
T["K"]=T["K"].replace("@@","")
code("K","/** Takes the hold and an entry, and returns it as `responsesAfter`","""/** Takes the hold, an entry to go on after, or `null` for the start, and a limit, and returns the replies that stand and
 *  are marked as pressure now, as they were recorded or since, each with its action, that one's project or `null`, and
 *  the kind; and the entry to go on after, or `null` when none follows. It goes by what is held, not by what happened, so
 *  that every one is found, in a team's copy put back too. It is for `slice/litigation-holds`. Internal: it applies no
 *  sight. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export declare const repliesMarked: (
  held: HeldActions,
  after: EntryId | null,
  limit: number,
) => {
  readonly marked: readonly {
    readonly entry: EntryId;
    readonly action: ActionId;
    readonly project: Id<string> | null;
    readonly kind: PressureKind;
  }[];
  readonly next: EntryId | null;
};

/** Takes the hold and an entry, and returns it as `responsesAfter`""")
code("H","// Rule: how a legal threat stands. For the To-do,","""// Rule: where pressure is found. A mark stays where it was made, and how it stands is asked there at every look: of a
// reply, of `slice/action` (`repliesMarked`, `entryOf`); of a filing, of `slice/docket` (`pressureOf`). Which filings bear
// one is told by the docket's feed alone (`docketMovedAfter`), so that is kept here; what `action-holds` has not read of
// the feed yet a look reads itself, so that a mark is listed from the moment it is made. When a team's copy is put back
// the feed is read again from its start. So no legal threat that nobody answered is lost from the list or the To-do.
//
// Rule: how a legal threat stands. For the To-do,""")
doc("H","It reads what was expunged under a hold, from each source registered, and keeps what is owed of telling it;","It reads what was expunged under a hold, from each source registered, and keeps what is owed of telling it; reads which filings the docket marked as pressure;")
i=T["H"].index("export type LitigationHoldsConsumer")
T["H"]=T["H"][:i]+"// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives\n"+T["H"][i:]
doc("H","each source's feed is read from where it ends then, so that nothing old is told again.","the feed of each source of removals is read from where it ends then, so that nothing old is told again; and the docket's feed from its start, by which every filing marked as pressure is found again (rule: where pressure is found). It is put back after the docket and the actions.")
# hidden holds in the state of a threat
code("H","""marked as legal again it reads what it did before |
""","""marked as legal again it reads what it did before |
//
// A hold that the call may not see counts for nothing in what that call is told or refused of a threat: to it the threat
// reads as if that hold had not been placed. So `stands` never tells of a hold on something hidden.
""")
doc("H","The pressure is no legal threat, or a hold prompted by it stands.","The pressure is no legal threat, or a hold prompted by it, which the call may see, stands.")
# V3
doc("H","A hold on another case of the project stops nothing; and what is `untold` is told as not known","What is `kept` in any other way, as by a hold on another case of the project or as a thing of no project, stops nothing; and what is `untold` is told as not known")
doc("H","`true` where a hold is on the project, on that very case or on an action it states, or reaches something it carries otherwise than as a hold on another case of the project; `null` where that can't be told of one of them and no other is held.","`true` where a hold reaches one of these as `named`, or is on that very case, and what is `kept` in any other way stops nothing (rule: what a hold reaches); `null` where that can't be told of one of them and no other is held.")
# V6
doc("H","| a hold's own words, its notices among them | itself, while it stands | named |",
"| a hold's own words, its notices among them | itself, while it stands | named |\n// | | any other hold that reaches what this one was placed on, a case by its project too, whether this one stands or was released | as it reaches that |\n// | that no hold was needed, with why | what reaches the pressure of which it was said: that reply's action, that filing, or that pressure recorded outside any action | as it reaches that |")
doc("H","`over` is the pressure or the hold whose words went.","`over` is what the hold was asked of: the pressure or the hold whose words went; or, of a reason that none was needed, the reply, the filing or the pressure of which it was said.")
# V8
W1="Whoever sees one and may not see something it names, what prompted a hold among it, is told that something is withheld (`withheld`), and not what or how many. "
doc("H","What can't be told is said to be so, and never read as \"none\".",W1+"What can't be told is said to be so, and never read as \"none\".")
doc("H","and, once released, by whom, when and why. Nothing says","once released, by whom, when and why; and whether anything of it is withheld from the call. Where that is what prompted it, `from` is `null` and `withheld` is `true`. Nothing says")
code("H","""  readonly released: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
};""","""  readonly released: { readonly by: Actor; readonly at: Instant; readonly why: Written } | null;
  readonly withheld: boolean;
};""")
doc("H","or nobody has said; `null` for pressure of another kind.","or nobody has said; `null` for pressure of another kind; and whether anything it names is withheld from the call.")
code("H","""  readonly hold: "stands" | "released" | "not_needed" | "nobody_said" | null;
};""","""  readonly hold: "stands" | "released" | "not_needed" | "nobody_said" | null;
  readonly withheld: boolean;
};""")
doc("D","What can't be told, a hold among it, is said to be so, and never read as \"none\".","Whoever sees a date and may not see something it names, a passage, an event or a step among it, is told that something is withheld (`withheld`), and not what or how many. What can't be told, a hold among it, is said to be so, and never read as \"none\".")
doc("D","and the day the caller asked to be reminded, theirs alone, or `null`.","the day the caller asked to be reminded, theirs alone, or `null`; and whether anything of it is withheld from the call. Where that is something the basis names, `basis` and `due` are `null` and the date reads `undetermined`, since the day could tell what is withheld.")
code("D","  readonly basis: AsJson<ClockBasis>;\n  readonly due: AsJson<DueDate> | null;","  readonly basis: AsJson<ClockBasis> | null;\n  readonly due: AsJson<DueDate> | null;")
code("D","  readonly reminder: string | null;\n};","  readonly reminder: string | null;\n  readonly withheld: boolean;\n};")
doc("D","its rule, its event or its calendar can't be read, or doesn't settle a day","its rule, its event or its calendar can't be read, or doesn't settle a day; or something its basis names is withheld from the call")
save()

def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:80])
        s=s.replace(a,b)
    open(path,'w').write(s)
sub('packages/found/civil-time/src/rules.ts',[
("""/** A due date with its basis kind; law sets only a rule's. */
// canon:f1g411 — Every due date carries its basis kind from the start
/** What sets a stated""","""/** What sets a stated"""),
("""} as const satisfies Readonly<Record<StatedBy, DueSetBy>>;
const COUNTED""","""} as const satisfies Readonly<Record<StatedBy, DueSetBy>>;
/** What sets a date that is counted. */
const COUNTED"""),
("""export function setBy(
""","""/** What sets a due date, by its basis kind and whose day it is where one is stated. */
export function setBy(
"""),
("""export function due(q: DueQuery): DueAnswer {
""","""/** A due date with what sets it: a rule counted, a date stated, or a lead counted back from an event. */
// canon:f1g411 — Every due date carries its basis kind from the start
export function due(q: DueQuery): DueAnswer {
"""),
])
c='packages/substrate/calendar/'
sub(c+'contract.ts',[
("import type {\n  BasisKind,\n  DateTime,\n  DueAnswer,\n","import type {\n  DateTime,\n  DueAnswer,\n  DueSetBy,\n"),
("""/** What a due date is counted from, by its basis kind: a rule (the profiles' or another's, by its key in the
 *  jurisdiction's deadlines, from an anchor that is a date or an event's when, on an office's calendar or at a venue,
 *  or `null` for the jurisdiction's own calendar); the body's own stated date with its citation; the team's own date;
 *  or a lead before an event, with why. */
""","""/** What a due date is counted from, by its basis kind: a rule (the profiles' or another's, by its key in the
 *  jurisdiction's deadlines, from an anchor that is a date or an event's when, on an office's calendar or at a venue,
 *  or `null` for the jurisdiction's own calendar); a day that a law or an order states itself (`statedBy` is `law`),
 *  which is a rule's too, its `anchor` being that very day, from which nothing is counted, with its citation; the body's
 *  own stated date with its citation; a day that a report recommends (`statedBy` is `report`), told as the report's and
 *  set by no law, with its citation; the team's own date; or a lead before an event, with why.
 *
 *  That what is cited is a law, an order or a report is the asker's word: calendar holds no source of a duty, and
 *  whoever holds the duty judges it. */
"""),
("""      readonly office: EntityId | Venue | null;
    }
  | { readonly basis: "commitment"; readonly date: When; readonly cites: CitedPassage }
""","""      readonly office: EntityId | Venue | null;
    }
  | {
      readonly basis: "rule";
      readonly statedBy: "law";
      readonly anchor: { readonly at: When };
      readonly cites: CitedPassage;
    }
  | { readonly basis: "commitment"; readonly date: When; readonly cites: CitedPassage }
  | {
      readonly basis: "commitment";
      readonly statedBy: "report";
      readonly date: When;
      readonly cites: CitedPassage;
    }
"""),
("""/** Nothing is owed: the event the due date is counted from, or the one a lead comes before, was canceled. With the
 *  basis kind asked, and whether a rule would have set the date. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type NothingOwed = {
  readonly nothingOwed: "event_canceled";
  readonly basisKind: BasisKind;
  readonly lawSet: boolean;
};
""","""/** Nothing is owed: the event the due date is counted from, or the one a lead comes before, was canceled. With what
 *  would have set the date (`found/civil-time`'s `DueSetBy`). */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export type NothingOwed = { readonly nothingOwed: "event_canceled" } & DueSetBy;
"""),
(""" *  local fact's confirmation read from calendar's own record, and answers the due date with its basis kind, its trace
 *  and whether law sets it (only a rule does), or undetermined with why. Counted""",""" *  local fact's confirmation read from calendar's own record, and answers the due date with its basis kind, its trace
 *  and whether law sets it (only a rule does), or undetermined with why. A day stated is answered as it is, with whose
 *  it is (`statedBy`) and its citation in its trace: no rule, office or calendar is read for it. Counted"""),
("""/** The due date as an op for members and the assistant: proposed from a rule and the anchor named, for a member to
 *  adopt in the owning package's one act; no deadline is invented. It writes nothing. */
""","""/** The due date as an op for members and the assistant: proposed from a rule and the anchor named, or from any other
 *  form of `DueAsk`, for a member to adopt in the owning package's one act; no deadline is invented. It writes
 *  nothing. */
"""),
("""confirmation, their confirmation lapsed or never made, or disputed: the facts each registered source's live
 *  deadlines are counted on (its rule's calendar, through the governing lines), and of""","""confirmation, their confirmation lapsed or never made, or disputed: the facts each registered source's live
 *  deadlines are counted on (its rule's calendar, through the governing lines; none for a day stated), and of"""),
])
sub(c+'src/due.ts',[
("""  type DueAnswer,
  due,
  type Lead,
  localDay,
  type Office,
""","""  type DueAnswer,
  due,
  type Lead,
  localDay,
  type Office,
  setBy,
"""),
("""    basisKind: "rule",
    lawSet: true,
  }) as DueAnswer;

/** An answer undetermined because the date counted from is not held. */
const anchorUndetermined = (basisKind: DueAnswer["basisKind"], lawSet: boolean): DueAnswer =>
  ({
    undetermined: true,
    code: "anchor_undetermined",
    why: { code: "anchor_open_end", fills: {} },
    basisKind,
    lawSet,
  }) as DueAnswer;
""","""    ...setBy({ basis: "rule" }),
  }) as DueAnswer;

/** An answer undetermined because the date counted from is not held. */
const anchorUndetermined = (basis: "rule" | "dependency"): DueAnswer =>
  ({
    undetermined: true,
    code: "anchor_undetermined",
    why: { code: "anchor_open_end", fills: {} },
    ...setBy({ basis }),
  }) as DueAnswer;
"""),
("""const anchorPostponed = (basisKind: "rule" | "dependency"): DueAnswer =>
  ({
    undetermined: true,
    code: "anchor_undetermined",
    why: { code: "anchor_postponed", fills: {} },
    basisKind,
    lawSet: basisKind === "rule",
  }) as DueAnswer;
""","""const anchorPostponed = (basis: "rule" | "dependency"): DueAnswer =>
  ({
    undetermined: true,
    code: "anchor_undetermined",
    why: { code: "anchor_postponed", fills: {} },
    ...setBy({ basis }),
  }) as DueAnswer;
"""),
("""  event: EventId,
  basisKind: "rule" | "dependency",
)""","""  event: EventId,
  basis: "rule" | "dependency",
)"""),
("""  if (view.status === "canceled")
    return { settled: { nothingOwed: "event_canceled", basisKind, lawSet: basisKind === "rule" } };
  if (view.putOff) return { settled: anchorPostponed(basisKind) };
  if (view.when === null) return { settled: anchorUndetermined(basisKind, basisKind === "rule") };
""","""  if (view.status === "canceled") return { settled: { nothingOwed: "event_canceled", ...setBy({ basis }) } };
  if (view.putOff) return { settled: anchorPostponed(basis) };
  if (view.when === null) return { settled: anchorUndetermined(basis) };
"""),
("""  const factOf = factReader(state, seen);
  const jurisdiction = jurisdictionGoverned(state);
  if (ask.basis === "rule") {
""","""  if (ask.basis === "window") return accept(due(ask));
  // A day stated is counted from nothing, so no rule, calendar or event is read for it.
  if ("cites" in ask) {
    const citation = ask.cites as unknown as JsonValue;
    if (ask.basis === "rule")
      return accept(due({ basis: "rule", statedBy: ask.statedBy, date: ask.anchor.at, citation }));
    const { basis, date } = ask;
    return accept(due("statedBy" in ask ? { basis, statedBy: ask.statedBy, date, citation } : { basis, date, citation }));
  }
  const factOf = factReader(state, seen);
  const jurisdiction = jurisdictionGoverned(state);
  if (ask.basis === "rule") {
"""),
("""  if (ask.basis === "commitment")
    return accept(due({ basis: "commitment", date: ask.date, citation: ask.cites as unknown as JsonValue }));
  if (ask.basis === "window") return accept(due({ basis: "window", date: ask.date }));
""",""),
("""  if (value.basis === "commitment" && keysAre(value, ["basis", "date", "cites"])) {
    const cites = passage(value.cites);
    if (cites === null) return "arguments_malformed";
    const date = whenOf(state, value.date);
    return date === null ? "date_malformed" : { basis: "commitment", date, cites: cites as CitedPassage };
  }
""","""  if (value.basis === "rule" && keysAre(value, ["basis", "statedBy", "anchor", "cites"])) {
    const cites = passage(value.cites) as CitedPassage | null;
    const { statedBy, anchor } = value;
    if (statedBy !== "law" || !isObject(anchor) || !keysAre(anchor, ["at"]) || cites === null)
      return "arguments_malformed";
    const at = whenOf(state, anchor.at);
    return at === null ? "date_malformed" : { basis: "rule", statedBy, anchor: { at }, cites };
  }
  if (value.basis === "commitment" && keysAre(value, ["basis", "date", "cites"], ["statedBy"])) {
    const cites = passage(value.cites) as CitedPassage | null;
    const { basis, statedBy } = value;
    if (cites === null || ("statedBy" in value && statedBy !== "report")) return "arguments_malformed";
    const date = whenOf(state, value.date);
    if (date === null) return "date_malformed";
    return statedBy === "report" ? { basis, statedBy, date, cites } : { basis, date, cites };
  }
"""),
("""    if (deadline.ask.basis !== "rule" && deadline.ask.basis !== "dependency") continue;
""","""    // A day stated is counted on no fact.
    if ("cites" in deadline.ask || deadline.ask.basis === "window") continue;
"""),
("""    if (deadline.ask.basis !== "rule") continue;
""","""    if (!("rule" in deadline.ask)) continue;
"""),
])
sub(c+'src/model-uses.ts',[
("""        record("The body's own stated date.", {
          basis: word("Always commitment.", ["commitment"]),
          date: dateTime("The date it stated."),
          cites: passage("The passage that states it."),
        }),
""","""        record("A day that a law or an order states itself.", {
          basis: word("Always rule.", ["rule"]),
          statedBy: word("Always law.", ["law"]),
          anchor: record("The day.", { at: dateTime("The day it states. Nothing is counted from it.") }),
          cites: passage("The passage of the law or the order that states it."),
        }),
        record("The body's own stated date.", {
          basis: word("Always commitment.", ["commitment"]),
          date: dateTime("The date it stated."),
          cites: passage("The passage that states it."),
        }),
        record("A day that a report recommends, which no law sets.", {
          basis: word("Always commitment.", ["commitment"]),
          statedBy: word("Always report.", ["report"]),
          date: dateTime("The day it recommends."),
          cites: passage("The passage of the report that states it."),
        }),
"""),
])

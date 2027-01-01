// One thing filed on a case's docket, by itself: what it states, what keeps it from being published, what was done with
// it, and what a member or an owner does with it next.

import { codeWord } from "@civicsmith/edge-words";
import type { DeclinedFor, FilingStated, PlacingBar, PressureKind } from "@civicsmith/slice-docket";
import {
  act,
  called,
  day,
  expunged,
  facts,
  field,
  form,
  gap,
  grade,
  layout,
  link,
  list,
  press,
  row,
  said,
  section,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { movedSince } from "./case-writing.ts";
import { contactsShown, withLooked } from "./docket-contacts.ts";
import { filingStands } from "./docket-filed.ts";
import {
  caseIdOf,
  type DocketView,
  documentsBeside,
  editionSaid,
  entryAt,
  entrySaid,
  type Filing,
  filingAt,
  finished,
  itemNamed,
  mayFile,
  messagesNamed,
  owns,
  type Restating,
  statedIn,
} from "./docket-seen.ts";
import { preparing, publicReason, reasonGiven } from "./docket-sign.ts";
import { beginsAs, beginsKept, gotAt, type Preset, printedSaid, stated, statingForm } from "./docket-stating.ts";
import { OPS, type Taken } from "./ops.ts";
import {
  asked,
  byAndWhen,
  contributes,
  courtOver,
  documentAmong,
  formOf,
  line,
  member,
  missing,
  note,
  orNull,
  sentences,
  small,
  space,
  told,
  valueIn,
  way,
} from "./parts.ts";
import { groundOf, removing } from "./removing.ts";
import { soldText } from "./sold-text.ts";

const DECLINED = [
  "redacted",
  "nothing_to_disclose",
  "expunged",
  "not_listed",
] as const satisfies readonly DeclinedFor[];
const PRESSURES = ["legal", "retaliation", "discrediting", "other"] as const satisfies readonly PressureKind[];
/** The bars for which a receipt is what can be listed; and those that hold a receipt back too. */
const RECEIPT: readonly PlacingBar[] = ["names_private_person", "tells_home_details", "holds_whole_standard"];
const NO_RECEIPT: readonly PlacingBar[] = [
  ...(["document_limited", "document_gone", "source_protected", "sender_withdrew", "expunged"] as const),
];
/** Whether its entry was taken back by a later one: it waits for an owner again, as `slice/docket` has it. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
const isBack = ({ stands }: Filing): boolean => "takenBackBy" in stands && stands.takenBackBy !== null;
/** Whether an owner may list it, or decline that. */
const isToPlace = (one: Filing): boolean => one.stands.is === "to_place" || isBack(one);
/** Whether it can still be changed or taken back. */
const isOpen = (one: Filing): boolean => isToPlace(one) || one.stands.is === "record_only";

const yes = (is: boolean): View => said(is ? "screen.docket.yes" : "screen.docket.no");

/** The messages in the inbox that name the number its sender has of a response, until it is listed or a withdrawal of it
 *  stands: any of them may take it back. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function messagesSaid(view: DocketView, { kind, stands, withdrawn }: Filing): View | null {
  const isListed = "entry" in stands && stands.takenBackBy === null;
  if (kind !== "response" || isListed || withdrawn !== null) return null;
  const named = valueIn(asked(view.readings.filingNamed))?.each[0];
  if (named === undefined || named.is === "waiting") return null;
  const messages = valueIn(named)?.messages ?? [];
  if (messages.length === 0) return named.is === "read" ? null : note("screen.docket.messages-unread");
  return layout("note", said("screen.docket.messages-name"), messagesNamed(messages));
}

/** What a filing states, field by field. */
function says(states: FilingStated, { item }: Filing): View {
  const outside = "from" in states ? states : null;
  const ours = "says" in states ? states : null;
  const all: (readonly [Parameters<typeof said>[0], ViewPart] | null)[] = [
    ["screen.docket.edition", editionSaid(states.edition)],
    outside === null
      ? null
      : [
          "screen.docket.from",
          line(strong(called(outside.from.name)), said(codeWord("public-docket", outside.from.who))),
        ],
    outside === null
      ? null
      : [states.kind === "response" ? "screen.docket.received" : "screen.docket.made-public", day(outside.received)],
    states.kind === "outcome"
      ? ["screen.docket.outcome", line(said(codeWord("public-docket", states.outcome)), day(states.on))]
      : null,
    ours === null ? null : ["screen.docket.says", written(ours.says)],
    states.kind !== "reaction"
      ? null
      : [
          "screen.docket.summary",
          states.summary === null ? said(codeWord("docket", "summary_missing")) : written(states.summary.words),
        ],
    states.kind === "reaction" && states.summary?.drafted != null
      ? ["screen.docket.began-as", said("screen.case.began-machine")]
      : null,
    ours?.drafted != null ? ["screen.docket.began-as", said("screen.case.began-machine")] : null,
    [
      "screen.docket.origin-is",
      outside?.origin != null || ours?.origin != null
        ? called(outside?.origin ?? ours?.origin ?? "")
        : said(item === null || states.kind === "reaction" ? "screen.docket.origin-none" : "screen.docket.origin-sent"),
    ],
    outside === null ? null : ["screen.docket.contests", yes(outside.contests)],
    outside === null ? null : ["screen.docket.names-private", yes(outside.namesPrivatePerson)],
    "homeDetails" in states ? ["screen.docket.home", said(codeWord("docket.home-details", states.homeDetails))] : null,
    ours === null || ours.printed === null
      ? null
      : [
          "screen.docket.printed",
          line(
            ours.printed.is === "public" ? said(codeWord("docket.home-details-printed", "public")) : null,
            ours.printed.is === "public" ? called(gotAt(ours.printed.where)) : null,
            printedSaid(ours.printed),
          ),
        ],
    states.kind === "response" && states.inPlaceOf !== null
      ? ["screen.docket.in-place-of", way(filingAt(states.inPlaceOf), "screen.docket.in-place-of-open")]
      : null,
    outside === null ? null : ["screen.docket.where", said(codeWord("docket", outside.where.on))],
    outside?.where.on === "both" ? ["screen.docket.note", written(outside.where.note)] : null,
    ["screen.docket.why", written(states.reason)],
  ];
  return facts(all.filter((one) => one !== null));
}

/** The files to be opened for a standard that is sold, where that is what keeps it from being published: this one with
 *  those that are public there already, or each of those by itself; and a member's word on them. */
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
function looksWanted(view: DocketView, one: Filing): View | null {
  if (!one.bars.includes("standard_not_looked_for") || one.document === null) return null;
  const held = documentsBeside(asked(view.readings.filing));
  const others = one.lookWith.map(String);
  const isEach = one.lookTold.includes("each_alone");
  // A word that wants a file this reader may not see would answer nothing.
  const may = contributes(view) && !one.lookTold.includes("one_not_yours");
  return section(
    "screen.docket.look",
    layout(
      "stack",
      may ? courtOver(view, OPS.saySoldText) : null,
      ...one.lookTold.map((code) => note(codeWord("docket.look-told", code))),
      others.length === 0 ? null : list(others.map((document) => documentAmong(held, document))),
      !may
        ? null
        : isEach
          ? together(
              ...others.map((document) =>
                layout("stack", strong(documentAmong(held, document)), soldText(view, held, [document])),
              ),
            )
          : soldText(view, held, [one.document, ...others], one.lookLacking),
    ),
    { means: "screen.docket.look-means" },
  );
}

/** What it is, whole: its document with its grade, what it states, and what keeps it from being published. */
export function filingShown(view: DocketView, one: Filing): View {
  const states = statedIn(one);
  const documents = documentsBeside(asked(view.readings.filing));
  // What was found in one that is listed already, or declined, keeps nothing back: it stands with the finds alone.
  const bars = one.bars.filter((bar) => isOpen(one) || (bar !== "contact_unsaid" && bar !== "contacts_not_looked"));
  return together(
    layout(
      "box",
      small(filingStands(caseIdOf(view), one)),
      one.stands.is === "declined" || one.stands.is === "taken_back"
        ? layout(
            "stack",
            one.stands.is === "declined" ? small(said(codeWord("docket", one.stands.because))) : null,
            one.stands.reason === null ? expunged : written(one.stands.reason),
            small(byAndWhen(one.stands.by, one.stands.at)),
          )
        : null,
      isBack(one) ? note("screen.docket.listed-back") : null,
      one.owed ? note("screen.docket.owed-say") : null,
      small(said(codeWord("docket", one.found)), called(" "), said("screen.docket.filed-by"), space, byWhom(one)),
      one.withdrawn === null ? null : note("screen.docket.sender-withdrew-say"),
      one.withdrawn === null ? null : small(said("screen.docket.sender-withdrew"), space, day(one.withdrawn)),
      // What to do before it is listed is said for as long as it isn't.
      one.senderUntold
        ? note(isOpen(one) ? "screen.docket.sender-untold" : "screen.docket.sender-untold-listed")
        : null,
      one.withdrawnOnce ? note("screen.docket.withdrawn-once") : null,
      messagesSaid(view, one),
    ),
    section(
      "screen.docket.document",
      one.document === null
        ? note("screen.docket.document-none")
        : layout(
            "sheet",
            row({
              mark: withIcon("document"),
              words: strong(documentAmong(documents, one.document)),
              beneath: line(
                one.grade === null ? null : grade({ scale: "capture", letter: one.grade }),
                one.archived === null ? said("screen.docket-public.archived-none") : called(one.archived),
              ),
              says: one.item === null ? null : small(said("screen.docket.sent-as"), space, itemNamed(one.item)),
            }),
          ),
    ),
    section(
      "screen.docket.stated",
      states !== null
        ? says(states, one)
        : layout("stack", one.removed === null ? gap("withheld") : removedSaid(one), keptSaid(one)),
    ),
    bars.length === 0
      ? null
      : section("screen.docket.bars", list(bars.map((bar) => said(codeWord("docket", bar)))), {
          means: "screen.docket.bars-means",
        }),
    contactsShown(view, one, isOpen(one) && mayFile(view)),
    looksWanted(view, one),
    one.pressure === null
      ? null
      : section(
          "screen.docket.pressure",
          layout(
            "stack",
            strong(said(codeWord("docket.pressure-kind", one.pressure.kind))),
            one.pressure.note === null ? null : written(one.pressure.note),
            small(byAndWhen(one.pressure.by, one.pressure.at)),
          ),
        ),
  );
}
const byWhom = ({ by, at }: Filing): View => line(member(by), byAndWhen(null, at));
const removedSaid = ({ removed }: Filing): View => {
  const gone = removed as unknown as { readonly by: string; readonly at: string } | null;
  return layout("stack", expunged, gone === null ? null : small(byAndWhen(gone.by, gone.at)));
};

/** What is known of it still where its words are gone or are told to nobody. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const keptSaid = ({ edition, kept, kind }: Filing): View =>
  facts([
    ["screen.docket.edition", editionSaid(edition)],
    ...(kept === null
      ? []
      : ([
          ["screen.docket.from", said(codeWord("public-docket", kept.who))],
          [kind === "response" ? "screen.docket.received" : "screen.docket.made-public", day(kept.received)],
          ["screen.docket.contests", yes(kept.contests)],
          ["screen.docket.where", said(codeWord("docket", kept.goes))],
        ] as const)),
  ]);
/** Whether the redacted copy that stood in its document's place was removed, so that it is stated anew on another. */
const wantsCopy = ({ document, bars }: Filing): boolean => document === null && bars.includes("document_gone");

/** Everything done with it, the first first; and last, that a later entry of the docket took its listing back, which is no
 *  act on the filing. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const history = (view: DocketView, { history: all, stands }: Filing): View =>
  section(
    "screen.docket.history",
    layout(
      "sheet",
      ...all.map((one, at) =>
        row({
          key: `act-${at}`,
          mark: withIcon("clock"),
          words: strong(said(codeWord("docket.filing-act.did", one.did))),
          beneath: byAndWhen(one.by, one.at),
          says: one.reason === null ? null : written(one.reason),
        }),
      ),
      "takenBackBy" in stands && stands.takenBackBy !== null
        ? row({
            key: "act-back",
            mark: withIcon("signed"),
            words: strong(said("screen.docket.history-back")),
            beneath: link(entryAt(caseIdOf(view), stands.takenBackBy), entrySaid(stands.takenBackBy)),
          })
        : null,
    ),
  );

// ---- what an owner publishes of it ----

/** Listing it whole, as received without its text, or as withdrawn: each only where it can be. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export function publishing(view: DocketView, one: Filing): View | null {
  if (owns(view) !== true || !isToPlace(one)) return null;
  const { filing, bars, withdrawn } = one;
  const whole = bars.length === 0;
  const receipt =
    withdrawn === null && bars.some((bar) => RECEIPT.includes(bar)) && !bars.some((bar) => NO_RECEIPT.includes(bar));
  return section(
    "screen.docket.publish",
    layout(
      "stack",
      one.document === null ? null : note("screen.docket.publish-look"),
      whole
        ? preparing(view, "filing", {
            ...{ label: "screen.docket.prepare", means: "screen.docket.prepare-means", fields: null },
            asked: () => ({ place: "filing", filing }),
          })
        : null,
      withdrawn !== null && one.owed
        ? preparing(view, "withdrawn", {
            ...{ label: "screen.docket.say-withdrawn", means: "screen.docket.say-withdrawn-means", fields: null },
            asked: () => ({ place: "response_withdrawn", filing }),
          })
        : null,
      receipt
        ? preparing(view, "receipt", {
            label: "screen.docket.receipt",
            means: "screen.docket.receipt-means",
            fields: (of) =>
              together(note("screen.docket.receipt-ask"), publicReason(of, "screen.docket.receipt-reason-help")),
            asked: (given, of) => {
              const reason = reasonGiven(given, of);
              return typeof reason === "string" ? { place: "receipt", filing, reason } : reason;
            },
          })
        : null,
      whole || receipt || (withdrawn !== null && one.owed) ? null : note("screen.docket.publish-not-yet"),
    ),
    { means: "screen.docket.publish-means" },
  );
}

// ---- what is done with it ----

const opening = (view: DocketView, one: Filing, at: "restate" | "decline" | "back" | "press"): View => {
  const LABEL = {
    restate: ["screen.docket.restate", "screen.docket.restate-means"],
    decline: ["screen.docket.decline", "screen.docket.decline-means"],
    back: ["screen.docket.take-back-filing", "screen.docket.take-back-filing-means"],
    press: ["screen.docket.press", "screen.docket.press-means"],
  } as const;
  const isHere = at === "restate" ? view.memory.restating !== null : view.memory.open === at;
  return press({
    key: at,
    label: isHere ? "screen.case.leave-it" : LABEL[at][0],
    means: isHere ? "screen.case.leave-it-means" : LABEL[at][1],
    ...(isHere && { tone: "quiet" as const }),
    does: () => {
      const states = statedIn(one);
      view.remember({
        open: isHere ? null : at,
        // Opened over another reading of it, it is another form, which begins with what stands then.
        restating:
          isHere || at !== "restate"
            ? null
            : {
                ...{ form: `restate-${one.seen}`, edition: one.edition, seen: one.seen },
                begins: states === null ? beginsKept(one) : beginsAs(states),
              },
      });
    },
  });
};

/** Stating it anew, over how it stood when the member read it. The form holds what it stated then, and says so where it
 *  was changed since. */
// canon:343836 — A write over a stale base is never silently applied
function restating(view: DocketView, one: Filing, { form: at, begins, edition, seen }: Restating): View {
  const { chosen, starts } = begins;
  const takesCopy = one.document !== null || wantsCopy(one);
  const preset: Preset = {
    ...{ at, case: one.case, kind: one.kind, picks: false, rests: takesCopy },
    // What was sent stays on the edition it was sent about.
    ...(one.item !== null && { edition }),
    // The choices stand as they were stated, there to be seen, until the member makes others.
    ...{ chosen: { ...chosen, edition: String(edition) }, starts, told: true },
  };
  const [why, copy] = [`${formOf(view, at)}-why`, `${formOf(view, at)}-copy`];
  const restated = view.memory.restating;
  return form(
    one.seen === seen || restated === null
      ? null
      : movedSince(() => view.remember({ restating: { ...restated, seen: one.seen } }), "screen.docket.filing-moved"),
    statingForm(view, preset),
    !takesCopy
      ? null
      : field({
          name: copy,
          label: wantsCopy(one) ? "screen.docket.copy-wanted" : "screen.docket.copy",
          help: "screen.docket.copy-help",
          takes: "line",
        }),
    field({
      ...{ name: why, label: "screen.docket.restate-why", help: "screen.docket.restate-why-help" },
      ...{ takes: "lines", ownWords: true, most: 2000 },
    }),
    layout(
      "acts",
      act(OPS.restateFiling, {
        reason: "own",
        args: (given) => {
          const next = stated(view, preset, given);
          if ("missing" in next) return next;
          if (given.typed(why).trim() === "") return missing("screen.docket.restate-why-needed");
          const its = takesCopy ? orNull(given.typed(copy)) : null;
          if (its === null && wantsCopy(one)) return missing("screen.docket.copy-needed");
          return {
            ...{ filing: one.filing, seen, states: withLooked(next, statedIn(one)), why: given.typed(why).trim() },
            copy: its,
          } as unknown as Taken<"restateFiling">;
        },
        ...told(view, OPS.restateFiling),
        then: () => view.remember({ ...finished(view, at), open: null, restating: null }),
      }),
    ),
  );
}

function declining(view: DocketView, one: Filing): View {
  const of = formOf(view, "decline");
  const gone = one.states === null && one.removed !== null;
  // What the docket owes is declined for the parts taken out alone, and what states nothing any more for that alone.
  const all = DECLINED.filter((why) =>
    gone
      ? why === "expunged"
      : why !== "expunged" &&
        (why === "redacted" ||
          (!(one.owed && one.kind !== "disclosure") &&
            (why === "nothing_to_disclose") === (one.kind === "disclosure"))),
  );
  return form(
    field({
      name: of,
      label: "screen.docket.decline-why",
      takes: { one: all.map((value) => ({ value, words: said(codeWord("docket", value)) })) },
      choices: "plain",
    }),
    layout(
      "acts",
      act(OPS.declineFiling, {
        args: ({ chosen, reason }) => {
          const because = chosen(of);
          return because === null
            ? missing("screen.docket.decline-why-needed")
            : ({ filing: one.filing, seen: one.seen, because, reason } as unknown as Taken<"declineFiling">);
        },
        ...told(view, OPS.declineFiling),
        then: () => view.remember({ ...finished(view, "decline"), open: null }),
      }),
    ),
  );
}

/** Marking it as pressure on the team, or taking the mark off, whatever became of it since. */
// canon:2ch1t7 — Pressure is evidence
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
function pressing(view: DocketView, one: Filing): View {
  const [of, why] = [formOf(view, "press"), `${formOf(view, "press")}-why`];
  const NONE = "none";
  return form(
    field({
      name: of,
      label: "screen.docket.press-kind",
      takes: {
        one: [
          ...PRESSURES.map((value) => ({ value, words: said(codeWord("docket.pressure-kind", value)) })),
          ...(one.pressure === null ? [] : [{ value: NONE, words: said("screen.docket.press-off") }]),
        ],
      },
      choices: "plain",
    }),
    field({
      ...{ name: why, label: "screen.docket.press-note", help: "screen.docket.press-note-help" },
      ...{ takes: "lines", ownWords: true, most: 2000 },
    }),
    layout(
      "acts",
      act(OPS.markPressure, {
        reason: "own",
        args: ({ chosen, typed }) => {
          const kind = chosen(of);
          if (kind === null) return missing("screen.docket.press-needed");
          if (typed(why).trim() === "") return missing("screen.docket.press-note-needed");
          return {
            ...{ filing: one.filing, pressure: kind === NONE ? null : kind, note: typed(why).trim() },
          } as unknown as Taken<"markPressure">;
        },
        ...told(view, OPS.markPressure),
        then: () => view.remember({ ...finished(view, "press"), open: null }),
      }),
    ),
  );
}

/** Removing what the filing states for good, or the notes on its marks of pressure alone. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
function removingWords(view: DocketView, one: Filing, at: "filing" | "pressure"): View {
  const place = { at, filing: one.filing } as Taken<"expungeFromDocket">["places"][number];
  return removing(view, at, {
    label: at === "filing" ? "screen.docket.remove-all" : "screen.docket.remove-pressure",
    says: at === "filing" ? "screen.docket.remove-says" : "screen.docket.remove-pressure-says",
    act: act(OPS.expungeFromDocket, {
      key: at,
      reason: "asked",
      args: (given) => {
        const why = groundOf(view, given);
        return "missing" in why ? why : { places: [place], ...why, reason: given.reason };
      },
      then: ({ written: { stillInInbox } }) => view.remember({ removing: null, ground: null, stillInInbox }),
    }),
  });
}

/** What a member may do with it as it stands, and who may. */
export function workOn(view: DocketView, one: Filing): View | null {
  const { me, memory } = view;
  const mine = owns(view) === true;
  const may = mayFile(view);
  const states = statedIn(one);
  const gone = states === null && one.removed !== null;
  const mayTakeBack = isOpen(one) && may && (mine || (one.by === me?.member && !one.owed));
  // A response its sender took back is told of by an entry where the docket owes it.
  const mayDecline = isToPlace(one) && mine && !(one.owed && one.withdrawn !== null);
  const mayRestate = isOpen(one) && may;
  if (!may && !mine) return null;
  return section(
    "screen.docket.work",
    layout(
      "stack",
      courtOver(
        view,
        ...(mayRestate ? [OPS.restateFiling] : []),
        ...(mayDecline ? [OPS.declineFiling] : []),
        ...(mayTakeBack ? [OPS.takeBackFiling] : []),
        ...(may ? [OPS.markPressure] : []),
      ),
      one.stands.is === "placing" ? note("screen.docket.placing-say") : null,
      one.stands.is === "record_only" && mine ? note("screen.docket.record-only-say") : null,
      gone && isOpen(one) ? note("screen.docket.gone-say") : null,
      wantsCopy(one) && isOpen(one) ? note("screen.docket.copy-gone") : null,
      layout(
        "acts",
        mayRestate ? opening(view, one, "restate") : null,
        mayDecline ? opening(view, one, "decline") : null,
        mayTakeBack ? opening(view, one, "back") : null,
        may ? opening(view, one, "press") : null,
      ),
      memory.restating !== null && mayRestate ? restating(view, one, memory.restating) : null,
      memory.open === "decline" && mayDecline ? declining(view, one) : null,
      memory.open === "back" && mayTakeBack
        ? form(
            one.owed ? note("screen.docket.take-back-owed") : null,
            layout(
              "acts",
              act(OPS.takeBackFiling, {
                args: ({ reason }) => ({ filing: one.filing, seen: one.seen, reason }),
                ...told(view, OPS.takeBackFiling),
                then: () => view.remember({ open: null }),
              }),
            ),
          )
        : null,
      memory.open === "press" && may ? pressing(view, one) : null,
      memory.stillInInbox.length === 0
        ? null
        : layout(
            "note",
            sentences(said("screen.review-copy.still-in-inbox"), ...memory.stillInInbox.map((id) => itemNamed(id))),
          ),
      may && states !== null ? removingWords(view, one, "filing") : null,
      may && one.pressure !== null && one.pressure.note !== null ? removingWords(view, one, "pressure") : null,
    ),
  );
}

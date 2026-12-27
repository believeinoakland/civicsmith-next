// What the team has on its own shelf of a case's docket: what was filed and how it stands, filing something, what somebody
// outside sent and waits, and what was suggested.

import { codeWord } from "@civicsmith/edge-words";
import type { FilingStated } from "@civicsmith/slice-docket";
import {
  act,
  called,
  day,
  expunged,
  field,
  form,
  gap,
  layout,
  link,
  machineWork,
  moment,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import {
  aboutIn,
  caseIdOf,
  type DocketView,
  documentsBeside,
  editionSaid,
  entryAt,
  entrySaid,
  filingAt,
  finished,
  fromIn,
  itemNamed,
  mayFile,
  owns,
  pickedIn,
  type Sent,
  type Suggested,
  statedIn,
  suggestionOf,
  UNCLEAR,
} from "./docket-seen.ts";
import { cameGiven, type Preset, stated, statingForm, whichArrival } from "./docket-stating.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  asked,
  byAndWhen,
  courtOver,
  documentAmong,
  formOf,
  isUnread,
  line,
  member,
  missing,
  note,
  orNull,
  sentences,
  small,
  told,
  turning,
  unreadSaid,
  valueIn,
} from "./parts.ts";
import { groundOf, removing } from "./removing.ts";

type Shown = Answer<"filings">["items"][number];

// ---- one filed thing, in a line ----

/** What a filing is called: whom it is from, or its kind where nobody is told. */
export function filingNamed(one: Pick<Shown, "kind" | "states">): View {
  const from = fromIn(statedIn(one));
  return from === null ? said(codeWord("docket", one.kind)) : called(from.name);
}
/** How it stands, with the entry that lists it. */
export function filingStands(of: string, { stands }: Pick<Shown, "stands">): View {
  const word = said(codeWord("docket.filing-stands.is", stands.is));
  return "entry" in stands
    ? line(
        word,
        link(entryAt(of, stands.entry), entrySaid(stands.entry)),
        stands.takenBackBy === null
          ? null
          : sentences(
              said("screen.docket-public.taken-back"),
              link(entryAt(of, stands.takenBackBy), entrySaid(stands.takenBackBy)),
            ),
      )
    : word;
}
const PRESSED = { as: "attention" } as const;
/** What marks a filing apart: that the docket owes it, that it was marked as pressure, that its sender took it back. */
const marks = (one: Shown): readonly (View | null)[] => [
  one.owed ? tag("screen.docket.owed-tag", { as: "strong" }) : null,
  // canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
  one.pressure === null ? null : tag(codeWord("docket.pressure-kind", one.pressure.kind), PRESSED),
  one.withdrawn === null ? null : sentences(said("screen.docket.sender-withdrew"), day(one.withdrawn)),
];

function filedRow(view: DocketView, one: Shown): View {
  const states = statedIn(one);
  const received = states !== null && "received" in states ? states.received : null;
  return row({
    key: one.filing,
    mark: withIcon(one.stands.is === "placed" ? "signed" : "document"),
    words: line(
      received === null ? null : strong(day(received)),
      strong(link(filingAt(one.filing), filingNamed(one))),
      said(codeWord("docket", one.kind)),
      states === null ? null : editionSaid(states.edition),
    ),
    beneath: line(filingStands(caseIdOf(view), one), ...marks(one)),
    says: together(
      one.document === null ? null : small(documentAmong(documentsBeside(asked(view.readings.filed)), one.document)),
      small(
        said(codeWord("docket", one.found)),
        called(" "),
        said("screen.docket.filed-by"),
        called(" "),
        member(one.by),
        called(" · "),
        moment(one.at),
      ),
      states === null ? small(one.removed === null ? gap("withheld") : expunged) : null,
    ),
  });
}

/** Everything filed on the case, the newest first. */
// canon:cn9keg — The docket has three shelves
export const filed = (view: DocketView): View =>
  section(
    "screen.docket.filed",
    state(asked(view.readings.filed), ({ given: { items, next } }) => [
      items.length === 0 && view.memory.filedOn.length === 0
        ? note("screen.docket.filed-none")
        : layout("sheet", ...items.map((one) => filedRow(view, one))),
      turning("filed", view.memory.filedOn, next, (filedOn) => view.remember({ filedOn })),
    ]),
    { means: "screen.docket.filed-means" },
  );

/** What was marked as pressure, of what is listed above. */
// canon:3r4djs — How responses are found and placed after publication
export function pressures(view: DocketView): View | null {
  const read = asked(view.readings.filed);
  if (read.is !== "read") return null;
  const { items, next } = read.value.given;
  const marked = items.flatMap((one) => (one.pressure === null ? [] : [{ one, pressure: one.pressure }]));
  const partly = next !== null || view.memory.filedOn.length > 0;
  if (marked.length === 0 && !partly) return null;
  return section(
    "screen.docket.pressure",
    layout(
      "stack",
      marked.length === 0
        ? null
        : layout(
            "sheet",
            ...marked.map(({ one, pressure }) =>
              row({
                key: `pressure-${one.filing}`,
                mark: withIcon("flagged"),
                words: line(
                  strong(moment(pressure.at)),
                  said(codeWord("docket.pressure-kind", pressure.kind)),
                  sentences(said("screen.docket.marked-by"), member(pressure.by)),
                ),
                beneath: link(filingAt(one.filing), filingNamed(one)),
                says: pressure.note === null ? null : written(pressure.note),
              }),
            ),
          ),
      partly ? small(said("screen.docket.pressure-part")) : null,
      note("screen.docket.pressure-hold"),
    ),
    { means: "screen.docket.pressure-means" },
  );
}

// ---- filing ----

/** Filing something that the record holds. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
export function filing(view: DocketView): View | null {
  if (!mayFile(view)) return null;
  const document = pickedIn(view, "new");
  const preset: Preset = { at: "new", case: caseIdOf(view), picks: true };
  return section(
    "screen.docket.file",
    form(
      courtOver(view, OPS.fileToDocket),
      statingForm(view, preset),
      whichArrival(view, preset),
      layout(
        "acts",
        act(OPS.fileToDocket, {
          reason: "own",
          args: (given) => {
            const states = stated(view, preset, given);
            if ("missing" in states) return states;
            const came = cameGiven(view, preset, given);
            if (came !== null && typeof came === "object" && "missing" in came) return came;
            return {
              states,
              rests: document === null ? null : { document: document.id, came },
            } as unknown as Taken<"fileToDocket">;
          },
          refused: ({ code }) => {
            if (code === UNCLEAR && document !== null) view.remember({ unclear: { at: "new", document: document.id } });
          },
          ...told(view, OPS.fileToDocket),
          then: () => view.remember(finished(view, "new")),
        }),
      ),
      small(said("screen.docket.file-says")),
    ),
    { means: "screen.docket.file-means" },
  );
}

// ---- what somebody outside sent ----

const CLASSES = ["fact", "analysis", "judgment"] as const;
const WEIGHTS = ["supporting", "crucial"] as const;
const EVIDENCE = ["document", "recording", "witness_account"] as const;
const LETTERS = { B: "screen.add.letter-b", C: "screen.add.letter-c" } as const satisfies Record<string, Phrase>;

/** What the member says of the file itself, which becomes a document of the record. */
const fileStated = (of: string): View =>
  together(
    field({
      name: `${of}-letter`,
      label: "screen.add.letter",
      takes: { one: Object.entries(LETTERS).map(([value, words]) => ({ value, words: said(words) })) },
      choices: "plain",
    }),
    field({
      name: `${of}-evidence`,
      label: "screen.add.kind",
      takes: { one: EVIDENCE.map((value) => ({ value, words: said(codeWord("provenance", value)) })) },
      choices: "menu",
    }),
    field({
      name: `${of}-class`,
      label: "screen.add.class",
      takes: { one: CLASSES.map((value) => ({ value, words: said(codeWord("capture", value)) })) },
      choices: "menu",
    }),
    field({
      name: `${of}-weight`,
      label: "screen.add.weight",
      takes: { one: WEIGHTS.map((value) => ({ value, words: said(codeWord("capture", value)) })) },
      choices: "menu",
    }),
  );

/** Opening the form of something sent or suggested, and closing it. What is typed anywhere stays as it is. */
const opening = (view: DocketView, at: string, label: Phrase, means: Phrase): View => {
  const isOpen = view.memory.opened === at;
  return press({
    key: at,
    label: isOpen ? "screen.case.leave-it" : label,
    means: isOpen ? "screen.case.leave-it-means" : means,
    ...(isOpen && { tone: "quiet" as const }),
    does: () => view.remember({ opened: isOpen ? null : at }),
  });
};

/** Filing one of them. Whatever its sender claims, a member says what it is, on the edition it was sent about. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
function filingSent(view: DocketView, one: Sent, edition: number, claims: boolean): View {
  const at = `sent-${one.item}`;
  const isOwner = owns(view) === true;
  const preset: Preset = {
    ...{ at, case: caseIdOf(view), edition, picks: false, rests: true },
    ...(claims && !isOwner && { kind: "response" as const }),
    ...(one.words !== null && { starts: { name: one.words } }),
  };
  const of = formOf(view, at);
  return form(
    claims ? note(isOwner ? "screen.docket.sent-claims-owner" : "screen.docket.sent-claims") : null,
    note("screen.docket.sent-look"),
    fileStated(of),
    statingForm(view, preset),
    layout(
      "acts",
      act(OPS.fileSubmission, {
        key: one.item,
        reason: "own",
        args: (given) => {
          const [letter, evidence, classification, criticality] = ["letter", "evidence", "class", "weight"].map(
            (what) => given.chosen(`${of}-${what}`),
          );
          if (letter == null) return missing("screen.add.letter-needed");
          if (evidence == null || classification == null || criticality == null)
            return missing("screen.docket.weighing-needed");
          const states = stated(view, preset, given);
          return "missing" in states
            ? states
            : ({
                item: one.item,
                stated: { evidence, letter, weighing: { classification, criticality } },
                states,
              } as unknown as Taken<"fileSubmission">);
        },
        ...told(view, OPS.fileSubmission),
        then: () => view.remember(finished(view, at)),
      }),
    ),
  );
}

/** Saying that a claim of standing isn't so, or that it is no response. An owner's act, since a true one would be owed. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
function settingAside(view: DocketView, one: Sent): View {
  const name = `aside-${one.item}`;
  const of = formOf(view, name);
  const why = one.fileStayed
    ? (["file_stayed", "not_from_them"] as const)
    : (["not_from_them", "no_response", "sent_before"] as const);
  return form(
    field({
      name: of,
      label: "screen.docket.claim-why",
      takes: { one: why.map((value) => ({ value, words: said(codeWord("docket-inbox", value)) })) },
      choices: "plain",
    }),
    layout(
      "acts",
      act(OPS.setClaimAside, {
        key: one.item,
        tone: "quiet",
        args: ({ chosen, reason }) => {
          const because = chosen(of);
          return because === null
            ? missing("screen.docket.claim-why-needed")
            : ({ item: one.item, because, reason } as unknown as Taken<"setClaimAside">);
        },
        ...told(view, OPS.setClaimAside),
        then: () => view.remember(finished(view, name)),
      }),
    ),
  );
}

function sentRow(view: DocketView, one: Sent, about: NonNullable<ReturnType<typeof aboutIn>>): View {
  const claims = about.as !== "other";
  const [at, aside] = [`sent-${one.item}`, `aside-${one.item}`];
  const may = mayFile(view);
  const { opened } = view.memory;
  return row({
    key: one.item,
    mark: withIcon("capture"),
    words: line(
      strong(one.words === null ? said("screen.docket.sent-no-name") : written(one.words)),
      itemNamed(one.item),
    ),
    beneath: line(
      sentences(said("screen.docket.sent-says"), said(codeWord("docket-inbox", about.as))),
      editionSaid(about.edition),
      moment(one.received),
    ),
    says: together(
      one.fileStayed ? small(said("screen.inbox.file-stayed")) : null,
      layout(
        "acts",
        may && !one.fileStayed ? opening(view, at, "screen.docket.sent-file", "screen.docket.sent-file-means") : null,
        claims && owns(view) === true
          ? opening(view, aside, "screen.docket.claim-aside", "screen.docket.claim-aside-means")
          : null,
        !claims && may
          ? act(OPS.discardItems, {
              ...{ key: one.item, label: "screen.inbox.discard", tone: "quiet" },
              args: ({ reason }) => ({ items: [one.item], reason }),
              ...told(view, OPS.discardItems),
            })
          : null,
      ),
      opened === at && !one.fileStayed ? filingSent(view, one, about.edition, claims) : null,
      opened === aside ? settingAside(view, one) : null,
    ),
  });
}

/** What was sent to this case's docket and waits for a member, those who claim standing first. */
export function sentHere(view: DocketView): View {
  const { claiming, sending, claims } = view.readings;
  const reads = [asked(claiming), asked(sending)];
  const all = reads.flatMap((one) => valueIn(one)?.items ?? []);
  const here = all.flatMap((one) => {
    const about = aboutIn(one);
    return about?.case === caseIdOf(view) ? [{ one, about }] : [];
  });
  const isWhole = reads.every((one) => valueIn(one)?.next === null) && all.every((one) => aboutIn(one) !== null);
  const set = valueIn(asked(claims));
  return section(
    "screen.docket.sent",
    layout(
      "stack",
      here.length > 0 && mayFile(view)
        ? courtOver(view, OPS.fileSubmission, OPS.discardItems, ...(owns(view) === true ? [OPS.setClaimAside] : []))
        : null,
      ...reads.map((one) => unreadSaid(one)),
      here.length > 0
        ? layout("sheet", ...here.map(({ one, about }) => sentRow(view, one, about)))
        : isWhole
          ? note("screen.docket.sent-none")
          : null,
      reads.every(({ is }) => is === "read") && !isWhole ? small(said("screen.docket.sent-more")) : null,
      isUnread(asked(claims)) ? unreadSaid(asked(claims)) : null,
      set === null || set.items.length === 0
        ? null
        : subsection(
            "screen.docket.claims-aside",
            layout(
              "sheet",
              ...set.items.map((one) =>
                row({
                  key: `claim-${one.item}`,
                  mark: withIcon("sever"),
                  words: line(strong(said(codeWord("docket-inbox", one.because))), itemNamed(one.item)),
                  beneath: byAndWhen(one.by, one.at),
                  says: together(
                    one.reason === null ? expunged : written(one.reason),
                    one.reason === null ? null : removingInbox(view, { at: "claim", item: one.item }),
                  ),
                }),
              ),
            ),
            set.next === null ? null : small(said("screen.docket.more")),
          ),
    ),
    { means: "screen.docket.sent-means" },
  );
}

// ---- what was suggested ----

/** Removing for good why a claim was set aside, or a suggestion. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function removingInbox(view: DocketView, place: Taken<"expungeFromDocketInbox">["places"][number]): View | null {
  if (!mayFile(view)) return null;
  const key = JSON.stringify(place);
  return removing(view, key, {
    act: act(OPS.expungeFromDocketInbox, {
      key,
      reason: "asked",
      args: (given) => {
        const why = groundOf(view, given);
        return "missing" in why ? why : { places: [place], ...why, reason: given.reason };
      },
      then: () => view.remember({ removing: null, ground: null }),
    }),
  });
}

/** Taking up a suggestion, which files it as the member's own statement. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:5sn82d — The assistant never writes a member's reason, and never hides why it thought there was one
function takingUp(view: DocketView, one: Suggested): View {
  const its = suggestionOf(one);
  const from = its.from as unknown as { readonly name: string; readonly who: string; readonly grant?: unknown };
  const at = `take-${one.id}`;
  const preset: Preset = {
    chosen: { who: from.who, ...(from.grant !== undefined && { grant: String(from.grant) }) },
    ...{ at, case: its.case, kind: its.kind, edition: its.edition, picks: false, rests: true },
    machine: one.machine,
    starts: { name: from.name, ...(its.summary !== null && { summary: its.summary }) },
  };
  return form(
    statingForm(view, preset),
    whichArrival(view, preset),
    layout(
      "acts",
      act(OPS.takeUpResponse, {
        key: one.id,
        reason: "own",
        args: (given) => {
          const states = stated(view, preset, given);
          if ("missing" in states) return states;
          const came = cameGiven(view, preset, given);
          if (came !== null && typeof came === "object" && "missing" in came) return came;
          const now = {
            ...its,
            from: fromIn(states as FilingStated),
            summary: states.kind === "reaction" ? (states.summary?.words ?? null) : its.summary,
          };
          const isSame = JSON.stringify(now.from) === JSON.stringify(its.from) && now.summary === its.summary;
          return {
            ...{ proposal: one.id, states, came },
            taken: isSame ? { uptake: "as_proposed" } : { uptake: "edited", content: now },
          } as unknown as Taken<"takeUpResponse">;
        },
        refused: ({ code }) => {
          if (code === UNCLEAR) view.remember({ unclear: { at, document: String(its.document) } });
        },
        ...told(view, OPS.takeUpResponse),
        then: () => view.remember(finished(view, at)),
      }),
    ),
  );
}

/** What was suggested as a response to this case and waits; and asking for some to be looked for, where that is
 *  offered. */
// canon:3r4djs — How responses are found and placed after publication
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:3f1ekm — Every journey and screen is designed both ways, with and without the assistant
export function suggested(view: DocketView): View | null {
  const read = asked(view.readings.suggested);
  const all = valueIn(read)?.given ?? [];
  const here = all.filter((one) => suggestionOf(one).case === caseIdOf(view));
  const asks = mayFile(view) && view.offers(OPS.askForResponses);
  if (here.length === 0 && !asks && !isUnread(read)) return null;
  return section(
    "screen.docket.suggested",
    layout(
      "stack",
      here.length > 0 && mayFile(view) ? courtOver(view, OPS.takeUpResponse, OPS.setResponseAside) : null,
      isUnread(read) ? note("screen.case.suggested-unread") : null,
      ...here.map((one) => {
        const its = suggestionOf(one);
        const at = `take-${one.id}`;
        const from = its.from as unknown as { readonly name: string };
        const body = [
          paragraph(line(strong(called(from.name)), said(codeWord("docket", its.kind)), editionSaid(its.edition))),
          small(documentAmong(documentsBeside(read), its.document)),
          layout("small", said("screen.docket.suggested-why"), called(" "), written(its.why)),
          its.summary === null ? null : written(its.summary),
          mayFile(view)
            ? layout(
                "acts",
                opening(view, at, "screen.docket.take-up", "screen.docket.take-up-means"),
                act(OPS.setResponseAside, {
                  ...{ key: one.id, tone: "quiet", reason: "asked" },
                  args: ({ reason }) => ({ proposal: one.id, reason: orNull(reason) }),
                  ...told(view, OPS.setResponseAside),
                }),
              )
            : null,
          view.memory.opened === at ? takingUp(view, one) : null,
          removingInbox(view, { at: "suggestion", suggestion: one.id }),
        ];
        return one.machine
          ? machineWork(byAndWhen(null, one.at), ...body)
          : layout(
              "box",
              small(said("screen.case.suggested-by-member"), called(" "), byAndWhen(null, one.at)),
              ...body,
            );
      }),
      all.length >= 200 ? small(said("screen.case.suggested-more")) : null,
      asks && here.length === 0 ? courtOver(view, OPS.askForResponses) : null,
      asks
        ? layout(
            "acts",
            act(OPS.askForResponses, {
              reason: "none",
              args: () => ({ case: caseIdOf(view) }),
              ...told(view, OPS.askForResponses),
            }),
          )
        : null,
    ),
    { means: "screen.docket.suggested-means" },
  );
}

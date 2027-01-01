// The inbox: what somebody who is no member handed in, and what a member does with it.

import { codeWord } from "@civicsmith/edge-words";
import type { AlreadyHeld, Captured, CapturePage } from "@civicsmith/intake-capture";
import type { Gatekeeper, InboxItem, SourceExpunged, TurnedAway } from "@civicsmith/intake-inbox";
import type { WaitingView } from "@civicsmith/intake-safe-views";
import type { SourcePartStanding } from "@civicsmith/intake-source-parts";
import type { Source } from "@civicsmith/intake-sources";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { InquiryPage, QuestionListed } from "@civicsmith/slice-question-reading";
import {
  type Ask,
  act,
  called,
  day,
  each,
  empty,
  facts,
  field,
  figure,
  fileAddress,
  fold,
  form,
  heading,
  layout,
  link,
  list,
  look,
  moment,
  origin,
  type Phrase,
  paragraph,
  press,
  type Reading,
  type RowParts,
  row,
  rows,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  strong,
  tag,
  thing,
  together,
  turnedAway,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { questionChosen, UNBEGUN, type Weighed, weighing, whichQuestion } from "./adding.ts";
import { LETTERS } from "./bring.ts";
import { broughtIn } from "./came.ts";
import { type From, shown } from "./file.ts";
import { askNames, type Given, type GivenNamed, givenName, itemName } from "./given-names.ts";
import { known } from "./known.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  documentAt,
  earlierMissing,
  pageAt,
  partMayHold,
  projectNamed,
  type Standings,
  sizeOf,
  type Turned,
  turning,
  type WithProjects,
  withProjects,
} from "./parts.ts";
import { type Ground, groundOf, grounds } from "./removing.ts";

type Reads = {
  readonly inbox: WithProjects<CapturePage<InboxItem>>;
  readonly gatekeeper: Gatekeeper;
  readonly turnedAway: readonly TurnedAway[];
  readonly item: WithProjects<InboxItem>;
  readonly view: WaitingView;
  readonly questions: InquiryPage<QuestionListed>;
  readonly projects: readonly ProjectStanding[];
  readonly source: Source;
  readonly others: Given;
  readonly othersNamed: GivenNamed;
  /** The items whose numbers a message gives, and each of them. */
  readonly names: {
    readonly given: { readonly names: readonly string[] };
    readonly each: readonly Reading<InboxItem>[];
  };
  readonly parts: SourcePartStanding;
};
type Order = "received" | "status" | "secret" | "project";
type Memory = {
  readonly order: Order;
  readonly which: InboxItem["status"] | "all";
  readonly turned: Turned;
  /** The source whose other material the member asked to see. */
  readonly source: string | null;
  readonly turnedOthers: Turned;
  readonly from: From | null;
  readonly weighed: Weighed;
  readonly ground: Ground | null;
  readonly filed: Captured | AlreadyHeld | null;
  /** What still holds the file of the item that was removed here. */
  readonly stillHeld: SourceExpunged["stillHeld"] | null;
};
type Inbox = ScreenView<Reads, Memory>;

const PAGE = 25;
const NAMED = 100;
const space = called(" ");

// ---- what came ----

const itemNamed = (item: InboxItem): View =>
  thing({
    kind: "inbox_item",
    id: item.item,
    name: itemName(item),
    card: [itemName(item), said("screen.inbox.card"), moment(item.received)],
  });

/** Whether nothing but a member's recording it ends an item: a source took back what they had agreed to. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
const isWithdrawal = ({ answer }: InboxItem): boolean => answer?.answer === "withdraw";

/** What was last done with an item, by whom, when and why. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
function handled(
  { handled: done, expunged, document, project }: InboxItem,
  standings: Standings,
): readonly (View | null)[] {
  return [
    done === null
      ? null
      : together(
          said(codeWord("inbox", done.act)),
          called(", "),
          "member" in done.by
            ? said({ key: "screen.inbox.by", values: { member: done.by.member } })
            : said("screen.inbox.by-gatekeeper"),
          called(", "),
          moment(done.at),
        ),
    // canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
    done !== null && "gatekeeper" in done.by
      ? together(origin({ by: "machine" }), space, said(codeWord("inbox", done.by.gatekeeper)))
      : null,
    done?.reason ? written(done.reason) : null,
    expunged === null
      ? null
      : together(
          said({ key: "screen.inbox.removed-by", values: { member: expunged.by } }),
          called(", "),
          moment(expunged.at),
          called(". "),
          said(codeWord("store", expunged.ground.ground)),
        ),
    document === null ? null : documentAt(document, "screen.inbox.its-document"),
    project === null ? null : together(said("screen.inbox.for-project"), space, projectNamed(project, standings)),
  ];
}

/** That what an item held stayed behind, where a copy of the team's record was put back. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
const stayed = ({ fileStayed, status }: InboxItem): View | null =>
  fileStayed && status !== "expunged" ? paragraph(said("screen.inbox.file-stayed")) : null;

const answered = ({ answer }: InboxItem): View | null =>
  answer === null ? null : said(answer.answer === "consent" ? "screen.inbox.agreed" : "screen.inbox.took-back");

function itemRow(item: InboxItem, standings: Standings): RowParts & { readonly key: string; readonly pick?: View } {
  const waits = item.status === "new";
  const name = itemNamed(item);
  return {
    key: item.item,
    words: together(
      // canon:tgj7tp — The doorbell's inbox, as members see it
      waits ? strong(name) : name,
      item.words === null ? null : [called(" · "), written(item.words)],
    ),
    beneath: [
      waits ? tag("screen.inbox.new", { as: "strong" }) : tag(codeWord("inbox", item.status), { as: "faint" }),
      moment(item.received),
      item.file === null ? null : sizeOf(item.file.bytes),
      // canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
      item.pseudonym === null ? null : together(said("screen.inbox.secret-of"), space, called(item.pseudonym)),
      ...handled(item, standings),
    ],
    says: [
      stayed(item),
      answered(item) === null ? null : paragraph(answered(item)),
      item.holdsPublication ? turnedAway(said("screen.inbox.holds-publication")) : null,
    ],
    ...(waits && !isWithdrawal(item) ? { pick: itemName(item) } : { mark: withIcon("document") }),
  };
}

// ---- the list ----

const ORDERS: readonly (readonly [Order, Phrase])[] = [
  ["received", "screen.inbox.sort-newest"],
  ["status", "screen.inbox.sort-status"],
  ["secret", "screen.inbox.sort-secret"],
  ["project", "screen.inbox.sort-project"],
];
const SHOWN = ["new", "handled", "discarded", "expunged"] as const satisfies InboxItem["status"][];

function listed({ readings, memory, remember }: Inbox): View {
  return together(
    layout(
      "columns",
      field({
        name: "order",
        label: "screen.inbox.sort",
        takes: { one: ORDERS.map(([value, words]) => ({ value, words: said(words) })) },
        choices: "menu",
        atOnce: {
          stands: memory.order,
          choose: (value) => {
            const [order] = ORDERS.find(([one]) => one === value) ?? ORDERS[0] ?? ["received"];
            remember({ order: order as Order, turned: [] });
          },
        },
      }),
      field({
        name: "which",
        label: "screen.inbox.show",
        takes: {
          one: [
            { value: "all", words: said("screen.inbox.show-all") },
            ...SHOWN.map((value) => ({ value, words: said(codeWord("inbox", value)) })),
          ],
        },
        choices: "menu",
        atOnce: {
          stands: memory.which,
          choose: (value) => remember({ which: SHOWN.find((one) => one === value) ?? "all", turned: [] }),
        },
      }),
    ),
    state(
      readings.inbox,
      ({ items, next, standings }) =>
        together(
          rows({
            name: "inbox",
            rows: items.map((one) => itemRow(one, standings)),
            hold: {
              acts: (picked) =>
                act(OPS.discardItems, {
                  args: ({ reason }) => ({ items: picked, reason }),
                  label: "screen.inbox.discard",
                  names: (item) => {
                    const one = items.find((other) => other.item === item);
                    return one === undefined ? null : itemName(one);
                  },
                }),
            },
            empty: empty("screen.inbox.none-on-page"),
          }),
          turning("inbox", memory.turned, next, (turned) => remember({ turned })),
        ),
      {
        none: ({ items }) => items.length === 0 && memory.turned.length === 0,
        empty: empty(memory.which === "all" ? "screen.inbox.none" : "screen.inbox.none-such"),
      },
    ),
    layout("small", said("screen.inbox.kept")),
  );
}

/** What stands guard at the door: the gatekeeper, which an administrator turns on, and how much was turned away. */
// canon:xs06z7 — A gatekeeper that dismisses obvious spam and flooding is optional, and its work is labeled as machine work
// canon:54cr6t — Knocks turned away are counted as totals only
const door = ({ readings, me }: Inbox): View =>
  section(
    "screen.inbox.door",
    together(
      state(readings.gatekeeper, ({ on, by, at }) =>
        layout(
          "sheet",
          row({
            mark: withIcon("machine"),
            words: together(
              strong(said("screen.inbox.gatekeeper")),
              space,
              tag(on ? "screen.inbox.on" : "screen.inbox.off", { as: on ? "good" : "plain" }),
            ),
            beneath:
              by === null || at === null
                ? null
                : [said({ key: "screen.inbox.set-by", values: { member: by } }), moment(at)],
            says: said("screen.inbox.gatekeeper-says"),
            end: me?.administrator
              ? act(OPS.setGatekeeper, {
                  args: () => ({ on: !on }),
                  label: on ? "screen.inbox.turn-off" : "screen.inbox.turn-on",
                })
              : null,
          }),
        ),
      ),
      state(
        readings.turnedAway,
        (days) =>
          fold(
            "turned-away",
            { key: "screen.inbox.turned-away", values: { count: days.reduce((all, { count }) => all + count, 0) } },
            layout(
              "sheet",
              ...days.map(({ day: on, count, whileFull }) =>
                row({
                  key: on,
                  words: day(on),
                  beneath:
                    whileFull === 0
                      ? null
                      : said({ key: "screen.inbox.turned-away-full", values: { count: whileFull } }),
                  end: figure(count),
                }),
              ),
            ),
          ),
        { none: (days) => days.length === 0, empty: layout("small", said("screen.inbox.turned-away-none")) },
      ),
    ),
  );

// ---- one item ----

/** A field that offers the projects the member has joined, by which the item is then sorted. */
// canon:tgj7tp — The doorbell's inbox, as members see it
function whichProject(projects: Inbox["readings"]["projects"]): View | null {
  if (projects?.is !== "read") return null;
  const own = projects.value.filter(({ position, active }) => position !== "invited" && active !== false);
  if (own.length === 0) return null;
  return field({
    name: "project",
    label: "screen.inbox.which-project",
    help: "screen.inbox.which-project-help",
    takes: {
      one: [
        { value: "", words: said("screen.inbox.no-project") },
        ...own.map(({ project, name }) => ({ value: project, words: called(name) })),
      ],
    },
    choices: "menu",
  });
}
/** Moving a knock into the record, which vouches for nothing. */
// canon:zs2kg2 — Inbox
// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
function moving(view: Inbox, { item }: InboxItem): View {
  const { memory, readings } = view;
  return section(
    "screen.inbox.move-section",
    layout(
      "panel",
      form(
        paragraph(said("screen.inbox.move-says")),
        earlierMissing(readings.parts),
        field({
          name: "letter",
          label: "screen.add.letter",
          help: "screen.add.letter-help",
          takes: { one: Object.entries(LETTERS).map(([value, words]) => ({ value, words: said(words) })) },
          choices: "plain",
        }),
        ...weighing(view, true),
        whichQuestion("question", readings.questions),
        whichProject(readings.projects),
        layout("small", said("screen.inbox.move-sight")),
        layout(
          "acts",
          act(OPS.pullItem, {
            on: item,
            args: ({ chosen, reason }) => {
              const letter = chosen("letter");
              if (letter !== "B" && letter !== "C") return { missing: "screen.add.letter-needed" };
              const { classification, criticality, evidence } = memory.weighed;
              return {
                item,
                stated: {
                  evidence,
                  letter,
                  weighing: { classification, criticality },
                  purpose: { question: questionChosen(chosen("question")), project: chosen("project") || null },
                  limitedTo: null,
                },
                reason,
              };
            },
            label: "screen.inbox.move",
            tone: "primary",
            then: ({ written: came }) => view.remember({ filed: came.filed }),
          }),
        ),
      ),
    ),
  );
}

// canon:1s31s9 — Before a verdict a file is looked at only in safe view, marked as not yet checked
const looking = ({ readings, memory, remember }: Inbox, { item }: InboxItem): View =>
  section(
    "screen.file.safe-view",
    together(
      layout("small", said("screen.inbox.view-says")),
      state(readings.view, (seen) =>
        together(
          paragraph(tag("screen.file.unchecked-tag", { as: "attention", means: "screen.file.unchecked-means" })),
          shown(
            {
              address: fileAddress("waiting_view", { item }),
              make: () => act(OPS.askWaitingView, { args: () => ({ item }), label: "screen.file.make-view" }),
              from: memory.from,
              turn: (from) => remember({ from }),
            },
            seen,
          ),
        ),
      ),
    ),
  );

/** What else came with the same secret, and how far its giver is known. */
// canon:8wv430 — A knocker's secret shows several knocks are one source's, and proves possession, never identity
function fromSame({ readings, memory, remember }: Inbox, { item, source, pseudonym }: InboxItem): View | null {
  if (source === null) return null;
  return section(
    "screen.inbox.others",
    together(
      memory.source === null
        ? null
        : [
            state(readings.source, known),
            state(
              readings.others,
              ({ items, next }) =>
                together(
                  layout(
                    "sheet",
                    ...items
                      .filter((one) => one.item !== item)
                      .map(({ item: other, document, at }) => {
                        const named = givenName(readings.othersNamed, { item: other, document });
                        return row({
                          key: `${other} ${document}`,
                          mark: withIcon("document"),
                          words: named ?? moment(at),
                          beneath: named === null ? null : moment(at),
                          end:
                            other !== null
                              ? link(screenAddress(AT.inbox, { subject: other }), said("screen.intake.open-it"))
                              : document === null
                                ? null
                                : documentAt(document),
                        });
                      }),
                  ),
                  turning("others", memory.turnedOthers, next, (turnedOthers) => remember({ turnedOthers })),
                ),
              {
                none: ({ items }) => items.every((one) => one.item === item) && memory.turnedOthers.length === 0,
                empty: empty("screen.inbox.others-none"),
              },
            ),
          ],
      layout("note", said(pseudonym === null ? "screen.inbox.no-secret" : "screen.inbox.same-secret")),
      memory.source === null && pseudonym !== null
        ? layout(
            "acts",
            press({
              label: "screen.inbox.see-others",
              means: "screen.inbox.see-others-means",
              does: () => remember({ source }),
            }),
          )
        : null,
      layout(
        "sheet",
        row({
          mark: withIcon("subject"),
          words: said("screen.inbox.source-says"),
          end: link(screenAddress(AT.source, { subject: source }), said("screen.inbox.open-source")),
        }),
      ),
    ),
  );
}

function what({ readings }: Inbox): View {
  return state(readings.item, (item) =>
    layout(
      "box",
      paragraph(
        item.status === "new"
          ? tag("screen.inbox.new", { as: "strong" })
          : tag(codeWord("inbox", item.status), { as: "faint" }),
      ),
      facts([
        ["screen.inbox.received", moment(item.received)],
        ...(item.file === null ? [] : [["screen.inbox.size", sizeOf(item.file.bytes)] as const]),
        ...(item.words === null ? [] : [["screen.inbox.note", written(item.words)] as const]),
        // canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
        ...(item.contact === null
          ? []
          : [
              [
                "screen.inbox.contact",
                [written(item.contact), layout("small", said("screen.inbox.contact-stays"))],
              ] as const,
            ]),
        ...(item.pseudonym === null
          ? []
          : [
              [
                "screen.inbox.secret",
                [called(item.pseudonym), called(". "), said("screen.inbox.secret-says")],
              ] as const,
            ]),
        ...(item.answer === null
          ? []
          : [
              [
                "screen.inbox.answer",
                [answered(item), space, item.answer.to === "everything" ? said("screen.inbox.of-everything") : null],
              ] as const,
            ]),
      ]),
      stayed(item),
      item.words === null ? null : layout("small", said("screen.inbox.note-says")),
      ...handled(item, item.standings).map((one) => (one === null ? null : paragraph(one))),
      item.holdsPublication ? turnedAway(said("screen.inbox.holds-publication")) : null,
    ),
  );
}

/** What was sent before whose number a message gives, as a response that it may take back: each leads to its own page. */
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function namesSent({ readings: { names } }: Inbox): View | null {
  if (names === undefined || names.is === "waiting") return null;
  if (names.is !== "read") return layout("note", said("screen.inbox.names-unread"));
  const { given, each: sent } = names.value;
  if (given.names.length === 0) return null;
  return layout(
    "note",
    said("screen.inbox.names-sent"),
    list(
      given.names.map((id, nth) => {
        const one = sent[nth];
        return one?.is === "read"
          ? itemNamed(one.value)
          : link(screenAddress(AT.inbox, { subject: id }), said("screen.intake.open-it"));
      }),
    ),
  );
}

function done(view: Inbox, item: InboxItem): View | null {
  const { memory, remember, readings } = view;
  const on = item.item;
  if (item.status === "expunged") return null;
  const discards = item.status === "new" && !isWithdrawal(item);
  return section(
    "screen.inbox.else",
    together(
      item.status === "new" && item.answer?.answer === "consent" ? earlierMissing(readings.parts) : null,
      layout(
        "acts",
        item.kind === "answer" && item.status === "new"
          ? act(OPS.recordAnswer, { on, args: ({ reason }) => ({ item: on, reason }), tone: "primary" })
          : null,
        discards
          ? act(OPS.discardItems, {
              on,
              args: ({ reason }) => ({ items: [on], reason }),
              label: "screen.inbox.discard",
              names: () => itemName(item),
            })
          : null,
        item.status === "discarded" ? act(OPS.returnItem, { on, args: ({ reason }) => ({ item: on, reason }) }) : null,
      ),
      discards || item.status === "discarded" ? layout("small", said("screen.inbox.kept")) : null,
      item.kind === "answer"
        ? null
        : fold(
            "remove",
            "screen.inbox.remove",
            together(
              paragraph(said("screen.inbox.remove-says")),
              item.document === null
                ? null
                : paragraph(
                    said("screen.inbox.remove-document"),
                    space,
                    documentAt(item.document, "screen.inbox.its-document"),
                  ),
              partMayHold(readings.parts),
              ...grounds("item", memory.ground, (ground) => remember({ ground })),
              layout(
                "acts",
                act(OPS.expungeItem, {
                  on,
                  args: (given) => {
                    const ground = groundOf("item", memory.ground, given);
                    return "missing" in ground ? ground : { item: on, ground, reason: given.reason };
                  },
                  reason: "asked",
                  then: ({ written: came }) => remember({ stillHeld: came.stillHeld }),
                }),
              ),
            ),
          ),
    ),
  );
}

/** What still holds the file of an item that was just removed, so that nothing stays in silence. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
const stillHeld = ({ memory }: Inbox): View | null => {
  const { items, documents } = memory.stillHeld ?? { items: [], documents: [] };
  if (items.length + documents.length === 0) return null;
  return layout(
    "box",
    paragraph(strong(said("screen.inbox.still-held"))),
    list([
      ...documents.map((document) => documentAt(document)),
      ...items.map((item) => link(screenAddress(AT.inbox, { subject: item }), said("screen.inbox.still-held-item"))),
    ]),
  );
};

/** One item, as far as it can be read. */
function one(view: Inbox): View {
  const { readings, memory } = view;
  const item = readings.item?.is === "read" ? readings.item.value : null;
  const name = item === null ? said("screen.inbox.one") : itemName(item);
  return together(
    layout("top", link(screenAddress(AT.inbox), said("screen.inbox.all"))),
    heading("screen.inbox.purpose", { thing: name, card: [said("screen.inbox.card")] }, said("screen.inbox.one-lede")),
    what(view),
    item?.kind === "knock" ? namesSent(view) : null,
    memory.filed === null ? null : broughtIn(memory.filed),
    stillHeld(view),
    ...(item === null
      ? []
      : [
          item.file !== null && !item.fileStayed && (item.status === "new" || item.status === "discarded")
            ? looking(view, item)
            : null,
          item.kind === "knock" && !item.fileStayed && item.status === "new" ? moving(view, item) : null,
          done(view, item),
          fromSame(view, item),
        ]),
  );
}

// ---- the screen ----

// canon:zs2kg2 — Inbox
export const inbox: Screen<Reads, Memory> = {
  id: "inbox",
  at: AT.inbox,
  frame: "working",
  title: "screen.inbox.title",
  place: "queue",
  opens: ["inbox_item"],
  memory: {
    order: "received",
    which: "all",
    turned: [],
    source: null,
    turnedOthers: [],
    from: null,
    weighed: UNBEGUN.weighed,
    ground: null,
    filed: null,
    stillHeld: null,
  },
  asks: ({ subject }, memory): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
    const others = (source: string) => look(OPS.givenBy, { source, after: pageAt(memory.turnedOthers), limit: PAGE });
    const asked: { [K in keyof Reads]?: Ask<Reads[K]> } =
      subject === null
        ? {
            inbox: withProjects(
              look(OPS.inbox, {
                kind: null,
                status: memory.which === "all" ? null : memory.which,
                order: memory.order,
                descending: memory.order === "received" || memory.order === "secret",
                after: pageAt(memory.turned),
                limit: PAGE,
              }),
              ({ items }) => items.map(({ project }) => project),
            ),
            gatekeeper: look(OPS.gatekeeper, {}),
            turnedAway: look(OPS.knocksTurnedAway, {}),
          }
        : {
            item: withProjects(look(OPS.inboxItem, { item: subject }), ({ project }) => [project]),
            view: look(OPS.waitingView, { item: subject, from: memory.from }),
            projects: look(OPS.ownProjects, {}),
            questions: look(OPS.questions, { states: null, about: null, project: null, after: null, limit: NAMED }),
            parts: look(OPS.sourcePartStanding, {}),
            names: each(look(OPS.messagesNaming, { of: subject }), ({ names }) =>
              names.map((item) => look(OPS.inboxItem, { item })),
            ),
            ...(memory.source !== null && {
              source: look(OPS.source, { source: memory.source }),
              others: others(memory.source),
              othersNamed: each(others(memory.source), askNames),
            }),
          };
    return asked as { readonly [K in keyof Reads]: Ask<Reads[K]> };
  },
  draw: (view) =>
    view.address.subject === null
      ? together(
          heading(
            "screen.inbox.purpose",
            "screen.inbox.title",
            together(said("screen.inbox.lede"), space, link("/hand-over", said("screen.inbox.see-doorbell"))),
          ),
          listed(view),
          door(view),
        )
      : one(view),
};

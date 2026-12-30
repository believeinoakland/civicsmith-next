// Where a document's text is missing or poor: having it read again, having pages transcribed by a model, typing what a
// page says, and deciding on what was proposed of it.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import {
  act,
  called,
  facts,
  field,
  fold,
  form,
  layout,
  machineWork,
  moment,
  origin,
  outward,
  paragraph,
  press,
  type RowParts,
  refusal,
  row,
  said,
  setAside,
  state,
  subsection,
  together,
  turnedAway,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { pieceOpened } from "./citing.ts";
import { OPS } from "./ops.ts";
import { joined, line, placeOf, space, turning, WHOLE_DOCUMENT } from "./parts.ts";
import { type DocumentView, type Memory, type Reads, type Text, turnedIn, turner } from "./seen.ts";
import { statedOf, statesFigures, whatIsRead } from "./stating.ts";

// ---- reading it again ----

/** Whose act reading again is, by whose words its refusals are said. */
const READS = "@civicsmith/intake-acquisition";

/** What of a document is asked to be read again. */
export const rereadAsked = (document: string, what: NonNullable<Memory["reread"]>) => ({
  document,
  what:
    what === "pictures"
      ? ({ again: "pictures", pictures: "unread" } as const)
      : what === "unread"
        ? ({ again: "unread" } as const)
        : ({ again: "whole" } as const),
});

/** Why it can't be read again, by the owner's word for it, else as any refusal is said. */
function cannotAgain(why: { readonly code: string }): View {
  const word = foreignCodeWord(READS as never, why.code);
  return word === null
    ? refusal({ refusal: why, op: { name: OPS.readAgain.name, owner: READS } as never })
    : turnedAway(said("screen.document.reread-refused"), space, said(word));
}

/** What the member may have read again, and, once they chose, what that takes. */
// canon:9ckwj8 — Read a document's extracted text and ask for a re-read
function again(view: DocumentView, document: string): View | null {
  const { memory, remember, readings, offers } = view;
  if (!offers(OPS.readAgain)) return null;
  const { reread } = memory;
  return fold(
    "read-again",
    "screen.document.reread",
    layout(
      "stack",
      layout("note", said("screen.document.reread-says")),
      field({
        name: "reread",
        label: "screen.document.reread-what",
        takes: {
          one: [
            { value: "unread", words: said("screen.document.reread-unread") },
            { value: "pictures", words: said("screen.document.reread-pictures") },
            { value: "whole", words: said("screen.document.reread-whole") },
          ],
        },
        choices: "plain",
        atOnce: {
          stands: reread ?? "",
          choose: (value) => remember({ reread: value === "unread" || value === "pictures" ? value : "whole" }),
        },
      }),
      reread === null
        ? null
        : state(readings.rereading, ({ each: [asked], all, seen }) =>
            // Why it would be refused is said before a reason is written, and the act is then not there to press.
            // canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
            asked?.outcome.ok === false
              ? cannotAgain(asked.outcome)
              : together(
                  layout(
                    "small",
                    line(
                      all.pages === null
                        ? said("screen.document.reread-pages-untold")
                        : said({ key: "screen.document.reread-pages", values: { pages: all.pages } }),
                      all.pictures === 0
                        ? null
                        : said({ key: "screen.document.reread-count-pictures", values: { pictures: all.pictures } }),
                      all.about === null
                        ? null
                        : said({ key: "screen.document.reread-about", values: { seconds: Math.ceil(all.about) } }),
                    ),
                  ),
                  all.stales ? layout("note", said("screen.document.reread-stales")) : null,
                  act(OPS.readAgain, {
                    key: document,
                    args: ({ reason }) => ({ documents: [rereadAsked(document, reread)], seen, reason }),
                    then: () => remember({ reread: null }),
                  }),
                ),
          ),
    ),
  );
}

// ---- having pages transcribed ----

type Quoted = Reads["transcribing"]["quote"];

/** What asking would take: what money can be told, how much is asked, and what neither says. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
function costShown({ takes }: Quoted): View {
  if (!takes.known) return undetermined(said("screen.document.transcribe-no-estimate"));
  const { from, tokens, money, callsWithoutMoney } = takes;
  const told = money.map(({ low, high }) =>
    called(`${low.amount === high.amount ? low.amount : `${low.amount}–${high.amount}`} ${low.currency}`),
  );
  const untold =
    money.length === 0 ? "screen.document.transcribe-no-money" : "screen.document.transcribe-part-no-money";
  return line(
    joined([
      ...told,
      ...(money.length === 0 || callsWithoutMoney.high > 0 ? [said(untold)] : []),
      said(codeWord("ai-catalog", from)),
    ]),
    tokens === null
      ? null
      : said({ key: "screen.document.transcribe-tokens", values: { low: tokens.low, high: tokens.high } }),
  );
}

/** Which AI would read the pictures, who receives them, and what it would take. One the list no longer names is told by
 *  its id, so that it is never left unsaid who receives them. */
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
function quoted(quote: Quoted, { providers, entries }: Reads["ais"], language: string): View {
  const [provider, host] = [String(quote.recipient.provider), String(quote.recipient.host)];
  const name = (id: string): View => {
    const named = providers.find((one) => String(one.provider) === id)?.name;
    return called(named?.[language] ?? named?.en ?? Object.values(named ?? {})[0] ?? id);
  };
  return facts([
    [
      "screen.document.transcribe-ai",
      called(entries.find(({ ai }) => ai.ai === quote.ai)?.ai.name ?? String(quote.ai)),
    ],
    [
      "screen.document.transcribe-receives",
      provider === host
        ? name(provider)
        : together(name(provider), called(", "), said("screen.document.transcribe-host"), space, name(host)),
    ],
    ["screen.document.transcribe-takes", costShown(quote)],
  ]);
}

/** Having a model write down what pictures of pages say. Their pictures leave the team, so what it takes and that are
 *  shown before anything is sent. */
// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
function transcribed(view: DocumentView, document: string): View | null {
  const { memory, remember, readings, offers, liking } = view;
  if (!offers(OPS.transcribePages) || readings.unread.is !== "read") return null;
  const pages = readings.unread.value.items.flatMap((one) => (one.of === "page" ? [one.page] : []));
  if (pages.length === 0) return null;
  const { transcribe } = memory;
  return fold(
    "transcribe",
    "screen.document.transcribe",
    state(readings.payers, ({ accounts }) => {
      const on = accounts.filter((one) => one.on);
      if (on.length === 0) return layout("note", said("screen.document.no-ai-account"));
      return layout(
        "stack",
        layout("note", outward, space, said("screen.document.transcribe-says")),
        field({
          name: "transcribe-pages",
          label: "screen.document.which-pages",
          takes: {
            any: pages.map((page) => ({
              value: String(page),
              words: said({ key: "screen.document.page", values: { page: page + 1 } }),
            })),
          },
          choices: "plain",
        }),
        field({
          name: "transcribe-by",
          label: "screen.document.which-account",
          takes: { one: on.map(({ account, name }) => ({ value: account, words: called(name) })) },
          choices: "menu",
        }),
        layout(
          "acts",
          press({
            label: "screen.document.see-cost",
            means: "screen.document.see-cost-means",
            does: ({ ticked, chosen }) => {
              const [asked, account] = [ticked("transcribe-pages").map(Number), chosen("transcribe-by")];
              remember({ transcribe: asked.length === 0 || account === null ? null : { pages: asked, account } });
            },
          }),
        ),
        transcribe === null
          ? null
          : state(readings.transcribing, ({ pages: count, quote, seen }) =>
              // Who receives the pictures is known before the act is there to press.
              state(readings.ais, (ais) =>
                layout(
                  "box",
                  paragraph(said({ key: "screen.document.transcribe-count", values: { count } })),
                  quoted(quote, ais, liking.language),
                  act(OPS.transcribePages, {
                    on: document,
                    args: ({ reason }) => ({ document, ...transcribe, project: null, seen, reason }),
                    then: () => remember({ transcribe: null }),
                  }),
                ),
              ),
            ),
      );
    }),
  );
}

// ---- typing what a page says ----

/** Typing a part oneself, into an empty field: a machine's reading of it is never put there. */
// canon:315838 — Type a transcription of a part, and have a second member attest it
function typing(view: DocumentView, document: string, text: Text): View | null {
  const { memory, offers } = view;
  if (!offers(OPS.typePart)) return null;
  const pages = text.reading?.pages ?? null;
  // Of what was never read, how many pages it has isn't told, and there is no passage to choose.
  const unread = text.state.text === "not_read" || text.state.text === "waiting";
  const { passage } = memory;
  return fold(
    "type",
    "screen.document.type",
    form(
      layout("note", said("screen.document.type-says")),
      pages !== null || unread
        ? field({
            name: "type-page",
            label: "screen.document.type-page",
            ...(pages === null && { help: "screen.document.type-page-untold" }),
            takes: "number",
          })
        : passage === null
          ? layout("small", said("screen.document.type-whole"))
          : layout("small", said("screen.document.type-chosen"), space, placeOf(passage.place)),
      field({ name: "typed", label: "screen.document.type-words", takes: "lines", ownWords: true }),
      act(OPS.typePart, {
        on: document,
        args: ({ typed }) => {
          const words = typed("typed");
          const page = Number(typed("type-page"));
          if (pages !== null && !(Number.isInteger(page) && page >= 1 && page <= pages))
            return { missing: { key: "screen.document.type-page-needed", values: { pages } } };
          const onPage = pages !== null || (unread && typed("type-page").trim() !== "");
          if (onPage && !(Number.isInteger(page) && page >= 1)) return { missing: "screen.document.type-page-number" };
          if (words.trim() === "") return { missing: "screen.document.type-words-needed" };
          const place = onPage
            ? { kind: "pdf-page", ref: `page ${page}`, page: page - 1 }
            : ((unread ? null : passage?.place) ?? WHOLE_DOCUMENT);
          return { document, place, typed: words };
        },
      }),
    ),
  );
}

/** What members typed so far, each with whether another has checked it, and the way to check it. */
function typings(view: DocumentView): View | null {
  const { memory, remember, readings, me } = view;
  return state(readings.typings, ({ items, next }) => {
    const turned = turnedIn(memory, "typings");
    if (items.length === 0 && turned.length === 0) return together();
    const shown = items.map(({ content, by, at, attestedBy }): RowParts => {
      const opened = memory.open?.is === "piece" && memory.open.address === content.address;
      return {
        key: `typing-${content.address}`,
        mark: withIcon("signed"),
        words: together(
          placeOf(content.place),
          called(", "),
          said({ key: "screen.document.typed-by", values: { member: by } }),
          space,
          moment(at),
        ),
        beneath: said(attestedBy === 0 ? "screen.document.typed-unchecked" : "screen.document.typed-checked"),
        end: press({
          key: content.address,
          // Whoever typed it can't check it.
          label: by === me?.member ? "screen.document.see-own-typing" : "screen.document.see-typing",
          means: by === me?.member ? "screen.document.see-own-typing-means" : "screen.document.see-typing-means",
          on: opened,
          does: () => remember({ open: opened ? null : { is: "piece", address: content.address } }),
        }),
        ...(opened && { says: pieceOpened(view) }),
      };
    });
    return subsection(
      "screen.document.typings",
      layout("sheet", ...shown.map(row)),
      turning("typings", turned, next, turner(view, "typings")),
    );
  });
}

// ---- what was proposed ----

const accepting = (proposal: string): View =>
  act(OPS.acceptReading, {
    on: proposal,
    args: () => ({ proposal, taken: { uptake: "as_proposed" as const } }),
  });

/** Those that members set aside, apart, each to be taken up as an open one is. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function asideProposals(view: DocumentView): View | null {
  const read = view.readings.proposalsAside;
  const turned = turnedIn(view.memory, "proposalsAside");
  const { items, next, called: named } = read.is === "read" ? read.value : { items: [], next: null, called: undefined };
  const isUnread = read.is === "refused" || read.is === "unreached";
  const ways = turning("proposals-aside", turned, next, turner(view, "proposalsAside"));
  return setAside(
    "proposals",
    items.map(({ id, proposal, machine, by, aside, taken }) => ({
      key: id,
      ...(machine && { mark: origin({ by: "machine" }) }),
      words: whatIsRead(proposal.proposes, named),
      by: aside === undefined ? null : { who: called(String(aside.by)), at: aside.at },
      reason: aside?.reason ?? null,
      says: machine ? null : layout("small", said("screen.question.suggested-by"), space, called(String(by))),
      ...(taken !== undefined && { taken: { by: called(String(taken.by)), at: taken.at } }),
      act: layout("acts", accepting(id)),
    })),
    {
      rest: isUnread
        ? state(read, () => null)
        : ways === null
          ? null
          : layout("stack", layout("small", said("screen.shell.aside-more")), ways),
    },
  );
}

/** Every reading of it that was proposed and nobody has decided on, and at the foot those set aside. */
function proposals(view: DocumentView): View {
  const aside = asideProposals(view);
  const alone = aside === null ? together() : subsection("screen.document.proposals", aside);
  const open = view.readings.proposals;
  // Those set aside aren't lost with the open ones where those can't be read.
  if (open.is !== "read")
    return together(
      state(open, () => null),
      alone,
    );
  return state(open, ({ items, next, called: named }) => {
    const turned = turnedIn(view.memory, "proposals");
    if (items.length === 0 && turned.length === 0) return alone;
    const each = items.map((one) => {
      const body = [
        whatIsRead(one.proposal.proposes, named),
        layout(
          "acts",
          accepting(one.id),
          act(OPS.declineReading, { on: one.id, args: ({ reason }) => ({ proposal: one.id, reason }) }),
        ),
      ];
      return one.machine
        ? machineWork(together(said("screen.document.proposed-on"), space, moment(one.at)), ...body)
        : layout(
            "box",
            one.by === null
              ? null
              : paragraph(
                  said({ key: "screen.document.proposed-by", values: { member: one.by } }),
                  space,
                  moment(one.at),
                ),
            ...body,
          );
    });
    return subsection(
      "screen.document.proposals",
      layout("stack", ...each),
      turning("proposals", turned, next, turner(view, "proposals")),
      aside,
    );
  });
}

/** What can be done where its words are missing or poor. */
export function mending(view: DocumentView, { document, capture }: HeldDocument, text: Text): View {
  return together(
    ...(capture === null
      ? []
      : [again(view, document), transcribed(view, document), typing(view, document, text), typings(view)]),
    proposals(view),
    statedOf(view),
    capture === null ? null : statesFigures(view, document, text),
  );
}

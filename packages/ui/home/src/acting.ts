// What the acts on items need of a screen: what it reads and remembers for them, and the notice that stands before a
// member's first act of a kind. The queue and the home take it alike.

import { askPersons, type Chosen } from "@civicsmith/ui-apart";
import type { FeedItem } from "@civicsmith/ui-feed";
import {
  type Ask,
  each,
  layout,
  look,
  type Reading,
  type RefOf,
  type RefusalCame,
  type ScreenView,
  type SendStep,
  said,
  taken,
  type View,
} from "@civicsmith/ui-shell";
import type { Item } from "./item.ts";
import { type Answer, OPS } from "./ops.ts";

type Beside<Given, Each> = { readonly given: Given; readonly each: readonly Reading<Each>[] };

/** What was read to be compared: the words cited, or those of a newer copy from where it is most like them. */
export type Words =
  | { readonly of: "cited"; readonly cited: Answer<"readContent"> }
  | { readonly of: "newer"; readonly newer: Answer<"readText"> };
/** What the record holds of a document that is compared, by which it is named. */
export type Named = { readonly of: "named"; readonly held: Answer<"heldDocument"> };
/** The newer copies noticed for one passage; and beside them the words cited, then those of each copy that has a place
 *  like it (`placeIn`), in their order, and last what names the document cited and each copy. */
export type Copies = Beside<Answer<"newerCopiesNoticed">, Words | Named>;
type Survives = Answer<"newerCopiesNoticed">[number]["survives"];
type Place = Extract<Survives, { readonly at: unknown }>["at"];
/** Where a newer copy has the passage or what is most like it, `null` where nowhere, where it stands as it stood, or
 *  where that can't be told. */
export const placeIn = ({ survives }: { readonly survives: Survives }): Place | null =>
  survives !== null && "at" in survives ? survives.at : null;

/** What is read for the acts. All but the first is asked only while a member is at an act that needs it. */
export type ActsReads = {
  readonly court: Answer<"courtNotice">;
  /** The question whose citation is compared, with what is noticed for each of its passages. */
  readonly copies?: Beside<Answer<"readQuestion">, Copies>;
  /** The escalation whose next stage is being answered. */
  readonly stage?: Answer<"readEscalation">;
  /** What is followed and not being read, by which one tells whether other work relies on it. */
  readonly follows?: Answer<"follows">;
  /** The watch that a member would stop, which tells whether other work relies on it. */
  readonly watch?: Answer<"readWatch">;
  /** The persons in no public role whom an act was refused for, and what tells each from another of their name. */
  readonly persons?: Beside<Answer<"personsNamed">, Chosen>;
  /** The members whose handle begins as was typed. */
  readonly handles?: Answer<"membersByHandle">;
};

/** What stands open beneath an item, since it has to be read before the act. */
type Opened =
  | { readonly is: "compared"; readonly item: string; readonly question: string; readonly documents: readonly string[] }
  | { readonly is: "stage"; readonly item: string; readonly escalation: string }
  | { readonly is: "follow"; readonly item: string }
  | { readonly is: "watch"; readonly item: string; readonly watch: string };
export type ActsMemory = {
  readonly opened: Opened | null;
  /** Whether the program refused to move a citation until the member says that they know the copy is limited to some. */
  readonly isLimited: boolean;
  /** Which act was refused for whom it names, and who they are. */
  readonly naming: { readonly of: string; readonly about: readonly string[] } | null;
  /** How the handle being typed begins, `null` before one is. */
  readonly handle: string | null;
};
export const AT_NO_ACT: ActsMemory = { opened: null, isLimited: false, naming: null, handle: null };

/** A screen, as the acts take it. */
export type ActsView = Pick<ScreenView<ActsReads, ActsMemory>, "liking" | "me" | "offers" | "readings"> & {
  readonly memory: ActsMemory;
  readonly remember: (change: Partial<ActsMemory>) => void;
};

/** The passages of a question that are in one of these documents. */
export const passagesIn = ({ basis }: Answer<"readQuestion">, documents: readonly string[]) =>
  basis.legs.flatMap(({ leg, target }) =>
    target.kind === "content" && documents.includes(String(target.document))
      ? [{ leg: String(leg), document: String(target.document), address: String(target.address) }]
      : [],
  );

/** How many pieces of a newer copy's text are read from where it is most like what is cited. */
const PIECES = 3;
const HANDLES = 20;
/** The most follows looked through for the one to be stopped. */
const FOLLOWS = 100;
export const asksForActs = (
  { opened, naming, handle }: ActsMemory,
  now: () => number,
): { readonly [K in keyof ActsReads]: Ask<ActsReads[K]> } => ({
  court: look(OPS.courtNotice, {}),
  ...(opened?.is === "compared" && {
    copies: each(look(OPS.readQuestion, { question: opened.question }), (question) =>
      passagesIn(question, opened.documents).map(({ leg, document, address }) =>
        each(
          look(OPS.newerCopiesNoticed, { question: opened.question, version: null, leg }),
          (all): Ask<Words | Named>[] =>
            all.length === 0
              ? []
              : [
                  taken(look(OPS.readContent, { document, address }), (cited) => ({ of: "cited" as const, cited })),
                  ...all.flatMap((copy) => {
                    const place = placeIn(copy);
                    return place === null
                      ? []
                      : [
                          taken(
                            look(OPS.readText, { document: copy.document, from: { place }, limit: PIECES }),
                            (newer) => ({ of: "newer" as const, newer }),
                          ),
                        ];
                  }),
                  ...[document, ...all.map((copy) => String(copy.document))].map((one) =>
                    taken(look(OPS.heldDocument, { document: one }), (held) => ({ of: "named" as const, held })),
                  ),
                ],
        ),
      ),
    ),
  }),
  ...(opened?.is === "stage" && { stage: look(OPS.readEscalation, { escalation: opened.escalation }) }),
  ...(opened?.is === "follow" && {
    follows: look(OPS.follows, {
      which: "not_running",
      of: null,
      project: null,
      about: null,
      after: null,
      limit: FOLLOWS,
    }),
  }),
  ...(opened?.is === "watch" && { watch: look(OPS.readWatch, { watch: opened.watch }) }),
  ...(naming !== null && {
    persons: askPersons(
      look(OPS.personsNamed, { text: "", subjects: naming.about.map((entity) => ({ entity })) }),
      now,
    ),
  }),
  ...(handle && { handles: look(OPS.membersByHandle, { beginning: handle, after: null, limit: HANDLES }) }),
});

/** What tells an item's fields from another's. An item's id may hold a space, which no field's name may. */
export const nameOf = ({ id }: Pick<Item, "id">): string => encodeURIComponent(id);

/** The project an act on an item is taken for: the one it is filed under, else the nearest that it bears on. */
export const projectOf = ({ case: of, homes }: Item): string | null =>
  of !== null && of !== "installation" && of.kind === "project"
    ? of.id
    : (homes.cases.find(({ kind }) => kind === "project")?.id ?? null);

/** The acts an item leads to, the one it leads with first. */
// canon:mfwwz0 — The options on an item come from the part of the system that raised it, never from the screen
// canon:aaf77f — A surface never infers a To-do's resolving act from its class
export const leadsTo = ({ door, options }: Pick<FeedItem, "door" | "options">) => [
  ...(Array.isArray(door) ? (door as FeedItem["options"]) : []),
  ...options,
];

// ---- what a court can reach ----

const isUntold = ({ court }: ActsView["readings"], { name }: { readonly name: string }): boolean =>
  court.is === "read" && court.value.tell === true && !court.value.told.some(({ occasion }) => occasion === name);
/** That a court can reach what is not public, once above several acts, while the member did one of them never yet. An act
 *  that isn't offered to them isn't drawn, and tells nothing here. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
export const courtBefore = (view: ActsView, ops: readonly { readonly name: string }[]): View | null =>
  ops.some((op) => view.offers(op) && isUntold(view.readings, op))
    ? layout("note", said("screen.setup.court-says"))
    : null;
const telling = async ({ name }: { readonly name: string }, send: SendStep): Promise<void> => {
  await send(OPS.toldOfCourt as RefOf<never>, { occasion: name } as never);
};
/** What the press of such an act also does: it keeps that the member was told. */
export const toldOf = (view: ActsView, op: { readonly name: string }) =>
  isUntold(view.readings, op)
    ? {
        next: (_answer: unknown, _given: unknown, send: SendStep): Promise<void> => telling(op, send),
      }
    : {};

/** The same of an act taken for each of several: once for them all. */
export const toldOfEach = (view: ActsView, op: { readonly name: string }) =>
  isUntold(view.readings, op) ? { once: (send: SendStep): Promise<void> => telling(op, send) } : {};

/** What an act does once it was refused for want of saying that somebody it names is meant: whom, is then asked. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export const asksWhom = ({ memory, remember }: ActsView, of: string) => ({
  refused: ({ code, items = [] }: RefusalCame): void => {
    if (code !== "person_unacknowledged") return;
    const known = memory.naming?.of === of ? memory.naming.about : [];
    remember({ naming: { of, about: [...new Set([...known, ...items])] } });
  },
});

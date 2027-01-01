// What these screens share: their addresses, what somebody or something of the record is called, words a member wrote, the
// notice of what a court can reach, and the pages of a list.

import type { Written } from "@civicsmith/slice-action";
import {
  type Ask,
  called,
  each,
  expunged,
  gap,
  type Liking,
  layout,
  link,
  loading,
  look,
  type Missing,
  machineWork,
  moment,
  type Phrase,
  press,
  type Reading,
  type RemovedFrom,
  removedSaid,
  type SendStep,
  said,
  screenAddress,
  taken,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";

/** The address parts of each screen. */
export const AT = {
  actions: ["app", "actions", ":subject"],
  start: ["app", "start-action", ":subject"],
  requestRecords: ["app", "request-records", ":subject"],
  startAndSend: ["app", "start-and-send", ":subject", ":within"],
  action: ["app", "action", ":subject"],
  hold: ["app", "litigation-hold", ":subject"],
  holdNotice: ["app", "hold-notice", ":subject"],
  counsel: ["app", "brief-counsel", ":subject"],
  /** A screen of `ui/intake`, as its contract states it. */
  add: ["app", "add", ":subject"],
} as const satisfies Readonly<Record<string, readonly string[]>>;

/** What is asked only at times, as it stands: still awaited where it was asked just now. */
export const asked = <T>(reading: Reading<T> | undefined): Reading<Exclude<T, undefined>> =>
  (reading ?? { is: "waiting" }) as Reading<Exclude<T, undefined>>;
export const isUnread = (reading: Reading<unknown> | undefined): boolean =>
  reading?.is === "refused" || reading?.is === "unreached";
export const valueOf = <T>(reading: Reading<T> | undefined): Exclude<T, undefined> | null =>
  reading?.is === "read" ? ((reading.value ?? null) as Exclude<T, undefined> | null) : null;
/** What was asked only at times, or `undefined` where it wasn't. */
export const maybe = <T>(reading: Reading<T> | undefined): Reading<Exclude<T, undefined>> | undefined =>
  reading as Reading<Exclude<T, undefined>> | undefined;
/** A verdict, or while what it is drawn from is from before an act of this member's, that it is being read again. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const asNow = (reading: Reading<unknown> | undefined, verdict: Phrase): Phrase =>
  reading?.is === "read" && reading.again === true ? "screen.shell.since-read" : verdict;
/** What was read together with more that was asked of it, alone. */
export const givenOf = <G>(reading: Reading<{ readonly given: G } | undefined> | undefined): Reading<G> | undefined =>
  reading?.is === "read"
    ? reading.value === undefined
      ? undefined
      : { is: "read", value: reading.value.given }
    : reading;

/** An answer with what was asked by it: each read, refused or still coming by itself. */
export type Bundle<T, R extends object> = {
  readonly given: T;
  readonly more: { readonly [K in keyof R]: Reading<R[K]> };
};
/** Asks for one thing, and then, by its answer, for several more under names of their own. */
export function bundled<T, R extends object>(
  ask: Ask<T>,
  then: (given: T) => { readonly [K in keyof R]: Ask<R[K]> },
): Ask<Bundle<T, R>> {
  const asks = (given: T): readonly Ask<unknown>[] => Object.values(then(given));
  return taken(each(ask, asks), ({ given, each: came }) => ({
    given,
    more: Object.fromEntries(Object.keys(then(given)).map((name, nth) => [name, came[nth]])) as Bundle<T, R>["more"],
  }));
}

/** An ask with what the ids its answer names are called. */
export const labelledEach = <T>(ask: Ask<T>, ids: (answer: T) => readonly string[]) =>
  each(ask, (answer) => {
    const all = [...new Set(ids(answer))];
    return all.length === 0 ? [] : [look(OPS.labelsOf, { ids: all })];
  });

export type Zone = Reading<Answer<"teamZone">> | undefined;
/** A day that a member gave, as an act on an action takes one: with the time zone of the team's place, without which a day
 *  is no moment; or why it can't be told yet. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export function whenDay(
  zone: Zone,
  day: string,
): { readonly at: { value: string; precision: "day"; zone: string } } | Missing {
  const held = valueOf(zone)?.zone ?? null;
  return held !== null
    ? { at: { value: day, precision: "day", zone: held } }
    : {
        missing:
          zone === undefined || zone.is === "waiting" ? "screen.subject.zone-waiting" : "screen.subject.zone-needed",
      };
}

/** The day of an instant at the team's place; by UTC while the team has stated no zone, or while that isn't read. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export const dayAt = (at: string | number, zone: string | null | undefined): string =>
  new Date(at).toLocaleDateString("en-CA", { timeZone: zone ?? "UTC" });

export const space = called(" ");
/** Several said one after another, a separator between each two. */
export const joined = (all: readonly (View | null)[], by = ", "): View => {
  const shown = all.filter((one) => one !== null);
  return together(...shown.flatMap((one, at) => (at === 0 ? [one] : [called(by), one])));
};
const DAY = /^\d{4}-\d{2}-\d{2}$/;
type Values = Readonly<Record<string, string | number | boolean | null>>;
/** The values of an item's sentence, a day among them written out as the member's language writes one: the packages give
 *  each as `YYYY-MM-DD`, and a sentence takes no more than text. */
export const daysWritten = (values: Values, language: string): Values =>
  Object.fromEntries(
    Object.entries(values).map(([name, value]) => [
      name,
      typeof value === "string" && DAY.test(value) && !Number.isNaN(Date.parse(value))
        ? new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(Date.parse(value))
        : value,
    ]),
  );

/** Small facts of one line. */
export const line = (...all: readonly (View | null)[]): View => joined(all, " · ");
/** Sentences one after another. */
export const sentences = (...all: readonly (View | null)[]): View => joined(all, " ");
export const small = (...given: readonly ViewPart[]): View => layout("small", ...given);
export const note = (...given: readonly ViewPart[]): View => layout("note", ...given);

/** By whom something was done, where that is told, and when. */
export const byAndWhen = ({ by, at }: { readonly by: string | null; readonly at: string }): View =>
  line(by === null ? null : said({ key: "screen.project.by", values: { member: by } }), moment(at));

/** Words as an act takes them, a member's own. */
export const worded = (words: string) => ({ words: words.trim(), drafted: null });
/** The same where they may be left out: `null` for none. */
export const wordedOrNone = (words: string) => (words.trim() === "" ? null : worded(words));
/** Words a member wrote on an action, or that they were removed for good. */
// canon:2fvj3r — Expunging
export const wordsOf = ({ words }: Pick<Written, "words">): View => (words === null ? expunged : written(words));

/** What says that words began as the assistant's draft, or `null` where they didn't. */
export const draftWord = ({ drafted }: Pick<Written, "drafted">): Phrase | null =>
  drafted === null ? null : drafted.edited ? "screen.send.machine-edited" : "screen.send.machine-draft";
/** What is drawn of such words, marked as the assistant's where they began as its draft. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function asDrafted(words: Pick<Written, "drafted">, body: View): View {
  const mark = draftWord(words);
  return mark === null ? body : machineWork(said(mark), body);
}

// ---- pages of a list ----

/** The positions a member has turned to in a list, the last being the page before them; none for its first page. */
export type Turned = readonly string[];
export const pageAt = (turned: Turned): string | null => turned.at(-1) ?? null;
/** The ways to the next page of a list and back, where there is one. `name` tells the list from another here. */
export function turning(name: string, turned: Turned, next: string | null, turn: (to: Turned) => void): View | null {
  if (next === null && turned.length === 0) return null;
  const way = (label: Phrase, icon: "back" | "next", to: Turned): View =>
    press({ key: name, label, means: "screen.intake.page-means", icon, tone: "quiet", does: () => turn(to) });
  return layout(
    "acts",
    turned.length === 0 ? null : way("screen.intake.page-back", "back", turned.slice(0, -1)),
    next === null ? null : way("screen.intake.page-next", "next", [...turned, next]),
  );
}

// ---- what things are called ----

export type Labels = Answer<"labelsOf">;
/** Somebody or something of the registry by its label. Without one it says why: its name is still being read, couldn't be
 *  read, or the record holds none. */
export function subjectNamed(labels: Reading<Labels> | undefined, id: string): View {
  const label = valueOf(labels)?.find((one) => String(one.id) === id)?.label ?? null;
  const name =
    label !== null
      ? called(label)
      : labels === undefined || labels.is === "waiting"
        ? loading
        : said(isUnread(labels) ? "screen.action.name-unread" : "screen.action.name-none");
  return thing({ kind: "entity", id, name, card: [name, said("screen.find.kind-subject")] });
}
/** A project by its name, where it is among the reader's own; else that it is one. */
export function projectNamed(own: Reading<Answer<"ownProjects">> | undefined, id: string): View {
  const name = valueOf(own)?.find(({ project }) => String(project) === id)?.name;
  const shown = name === undefined ? said("screen.project.title") : called(name);
  return thing({ kind: "project", id, name: shown, card: [shown, said("screen.projects.card")] });
}

/** What a part needs that writes a day out in the member's language. */
export type InLanguage = { readonly liking: Pick<Liking, "language"> };
/** That something it was read in was removed, and when, beside what may lack it; `null` where nothing was. */
// canon:tnxf4b — The removal of cited material is never silent
export const wentFrom = ({ liking }: InLanguage, removed: readonly RemovedFrom[]): View | null =>
  removedSaid(
    removed,
    (letter) => screenAddress(["app", "document", ":subject"], { subject: letter }),
    liking.language,
  );

// ---- choices taken from readings ----

/** What is said of choices taken from readings, each with whether it is known to be of a part alone: in the place of the
 *  choices, where none is there and one of the readings hasn't come or can't be had, so that nobody is told that there
 *  is none; and beside them, where some may be missing. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function choicesOf(...all: readonly (readonly [Reading<unknown> | undefined, isPart: boolean])[]) {
  const beside = all.some(([one]) => isUnread(one))
    ? small(said("screen.project.choices-unread"))
    : all.some(([, isPart]) => isPart)
      ? small(said("screen.project.choices-part"))
      : null;
  return { beside, instead: all.some(([one]) => one === undefined || one.is === "waiting") ? loading : beside };
}

// ---- who may act ----

/** The way to briefing a lawyer on an action or a project, or, with neither, to every packet. */
// canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
export const toCounsel = (subject: string | null, given?: { readonly as: "button" }): View =>
  link(screenAddress(AT.counsel, { subject }), withIcon("next", said("screen.brief-counsel.title")), given);

type Me = { readonly active: boolean; readonly capabilities: readonly string[] } | null;
/** Whether a member may act on an action of a project, or of none: no op of an action says on what it acts, so the shell
 *  can't judge it, and an act the program would refuse isn't drawn. A member who may contribute acts on one of no project;
 *  on a project's, whoever has joined it. */
export const mayAct = (me: Me, own: Reading<Answer<"ownProjects">> | undefined, project: string | null): boolean =>
  me?.active === true &&
  me.capabilities.includes("contribute") &&
  (project === null ||
    (valueOf(own) ?? []).some(
      (one) => String(one.project) === project && (one.position === "owner" || one.position === "joined"),
    ));

// ---- what a court can reach ----

type Notice = Reading<Answer<"courtNotice">>;
const isUntold = (notice: Notice, act: string): boolean =>
  notice.is === "read" && notice.value.tell === true && !notice.value.told.some(({ occasion }) => occasion === act);
/** The same words once above several acts, such as those of a list's rows, while the member did one of them never yet. */
export const courtBeforeAny = (notice: Notice, ...acts: readonly string[]): View | null =>
  acts.some((act) => isUntold(notice, act)) ? note(said("screen.setup.court-says")) : null;
/** That a court can reach what is not public, once, before a member's first act of a kind, where the team chose so: what
 *  stands beside the act, and the step by which its press records that it was told. `act` is the op's name. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
export function courtBefore(notice: Notice, act: string) {
  return {
    note: courtBeforeAny(notice, act),
    after: isUntold(notice, act)
      ? {
          next: async (_answer: unknown, _given: unknown, send: SendStep): Promise<void> => {
            await send(OPS.toldOfCourt, { occasion: act });
          },
        }
      : {},
  };
}

/** That something is kept back from this reader, and never what. */
export const withheldSaid = (): View => gap("withheld");
/** "Undetermined", with one of an owner's reasons, each of which begins with "because". */
export const untold = (why: Phrase): View => undetermined(said(why));

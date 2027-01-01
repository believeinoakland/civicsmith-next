// What these screens share: their addresses, what each thing is called, words a member wrote, the notice of what a
// court can reach, a finding as a case has it, and what a case still needs.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { MemberFacts } from "@civicsmith/kernel-authority";
import type { Axis, Bar, FrozenStrength } from "@civicsmith/slice-basis";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { CaseMoment, Credit, Material } from "@civicsmith/slice-case-facts";
import { caseAddress, editionAddress } from "@civicsmith/ui-published";
import {
  called,
  day,
  field,
  gap,
  grade,
  identifier,
  type Liking,
  layout,
  link,
  loading,
  type Missing,
  moment,
  type Phrase,
  paragraph,
  press,
  type Reading,
  type RemovedFrom,
  removedSaid,
  type SendStep,
  said,
  screenAddress,
  state,
  strength,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";

/** The address parts of each screen. */
export const AT = {
  case: ["app", "case", ":subject", ":within"],
  reviewCopy: ["app", "review-copy", ":subject", ":within"],
  ceremony: ["app", "publish", ":subject", ":within"],
  docket: ["app", "docket", ":subject"],
  imported: ["app", "imported-case", ":subject", ":within"],
} as const satisfies Readonly<Record<string, readonly string[]>>;
/** The address of one of these about a project and one of its drafts. */
export const at = (screen: "case" | "review-copy" | "publish", project: string, draft?: string): string =>
  ["/app", screen, project, ...(draft === undefined ? [] : [draft])]
    .map((one, place) => (place === 0 ? one : encodeURIComponent(one)))
    .join("/");
/** The docket of a published case, inside the team. */
export const docketOf = (id: string): string => `/app/docket/${encodeURIComponent(id)}`;
/** Another team's case as this team holds it, or one edition of it; without either, those held. */
export const importedAt = (id?: string, edition?: number): string =>
  [
    "/app/imported-case",
    ...(id === undefined ? [] : [encodeURIComponent(id)]),
    ...(edition === undefined ? [] : [edition]),
  ]
    .map(String)
    .join("/");
/** The public page of a published case, or of one edition of it. The address is made by `ui/published` alone, whose
 *  screens stand there. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
export const publicCase = (id: string, edition?: number): string =>
  edition === undefined ? caseAddress(id) : editionAddress({ case: id, edition });
/** One act of an office beside its rules, as the team has it (`ui/matter` states it). */
export const matterAt = (determination: string): string =>
  screenAddress(["app", "matter", ":subject"], { subject: determination });
/** The facts a case's text states: its last line holds them alone (`writeCaseDocument` of `slice/case-document`). */
export function factsIn(text: string): CaseDocument {
  const whole = text.trimEnd();
  return JSON.parse(whole.slice(whole.lastIndexOf("\n") + 1)) as CaseDocument;
}
/** The declared bias as a project has it (`ui/settings` states it). */
export const biasOf = (project: string): string => `/app/bias/${encodeURIComponent(project)}`;
export const isDraft = (id: string): boolean => id.startsWith("DRAFT-");
/** Whether an address names a published case, which stands elsewhere. */
export const isElsewhere = (id: string): boolean => id.startsWith("CASE-");
/** Whether an address may be of what one member is asked, which names no project, since they may not take part in it. Its
 *  id is opaque, so its form is never judged: any id but a project's, a draft's or a case's is asked for as one, and a
 *  refusal tells that it is none. */
export const isAsk = (id: string): boolean => id !== "" && !isDraft(id) && !id.startsWith("PROJ-") && !isElsewhere(id);

/** That something read in a letter was removed, beside what may lack it. */
export const wentFrom = (
  { liking }: { readonly liking: Pick<Liking, "language"> },
  removed: readonly RemovedFrom[],
): View | null =>
  removedSaid(
    removed,
    (letter) => screenAddress(["app", "document", ":subject"], { subject: letter }),
    liking.language,
  );

// ---- small ways of putting words together ----

export const space = called(" ");
/** Several said one after another, a separator between each two. */
export const joined = (all: readonly (View | null)[], by = ", "): View => {
  const shown = all.filter((one) => one !== null);
  return together(...shown.flatMap((one, place) => (place === 0 ? [one] : [called(by), one])));
};
/** Small facts of one line. */
export const line = (...all: readonly (View | null)[]): View => joined(all, " · ");
/** Sentences one after another. */
export const sentences = (...all: readonly (View | null)[]): View => joined(all, " ");
export const small = (...all: readonly (View | null)[]): View => layout("small", ...all);
export const note = (words: Phrase): View => layout("note", said(words));
/** Whose word the amount of a side is, where the words cited for it, or for the figure it rests on, were found not to have
 *  it; `null` for any other side. */
export const enteredSaid = ({ notInText, beneathNotInText }: Entered): Phrase | null =>
  notInText === true
    ? "screen.published.side-amount-entered"
    : beneathNotInText === true
      ? "screen.published.side-amount-entered-beneath"
      : null;
export type Entered = { readonly notInText?: boolean; readonly beneathNotInText?: boolean };
/** What one side of a contradiction says, and whose word that is where nothing cited has it. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export const sideSays = (side: { readonly says: string } & Entered): View => {
  const entered = enteredSaid(side);
  return sentences(written(side.says), entered === null ? null : said(entered));
};
/** What is asked only at times, as it stands: still awaited where it was asked just now. */
export const asked = <T>(reading: Reading<T> | undefined): Reading<Exclude<T, undefined>> =>
  (reading ?? { is: "waiting" }) as Reading<Exclude<T, undefined>>;
export const valueIn = <T>(reading: Reading<T> | undefined): Exclude<T, undefined> | null =>
  reading?.is === "read" ? (reading.value as Exclude<T, undefined>) : null;
/** Whether a reading is from before an act of this member's, and is being read again. */
export const isAgain = (reading: Reading<unknown> | undefined): boolean =>
  reading?.is === "read" && reading.again === true;
/** A verdict, or while what it is drawn from is from before an act of this member's, that it is being read again. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const asNow = (reading: Reading<unknown> | undefined, verdict: Phrase): Phrase =>
  isAgain(reading) ? "screen.shell.since-read" : verdict;
export const isUnread = (reading: Reading<unknown> | undefined): boolean =>
  reading?.is === "refused" || reading?.is === "unreached";
/** What a member typed, `null` where that is nothing. */
export const orNull = (typed: string): string | null => typed.trim() || null;
export const missing = (what: Phrase): Missing => ({ missing: what });
/** A member by their handle, which leads to their page. */
export const member = (handle: string): View =>
  thing({ kind: "member", id: handle, name: called(handle), card: [called(handle)] });
/** By whom something was done, where that is told, and when. */
export const byAndWhen = (by: string | null, when: string | null): View =>
  line(by === null ? null : together(said("screen.case.by"), space, member(by)), when === null ? null : moment(when));

/** The same after words that end in "by" already. */
export const whoAndWhen = (by: string, when: string): View => line(member(by), moment(when));

/** Whether something is still coming or couldn't be read, said in its place; `null` where it is there. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const unreadSaid = (reading: Reading<unknown>): View | null =>
  reading.is === "read" ? null : state(reading, () => null);
/** What is said of choices taken from readings, each with whether it is known to be of a part alone: in the place of
 *  the choices, where none is there and a reading hasn't come or can't be had; and beside them, where some may be
 *  missing. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function choicesOf(...all: readonly (readonly [Reading<unknown> | undefined, isPart: boolean])[]) {
  const beside = all.some(([one]) => isUnread(one))
    ? small(said("screen.project.choices-unread"))
    : all.some(([, isPart]) => isPart)
      ? small(said("screen.project.choices-part"))
      : null;
  return { beside, instead: all.some(([one]) => (one?.is ?? "waiting") === "waiting") ? loading : beside };
}

// ---- the fields of a form ----

/** How often each form was done with here, by its name. Its fields begin empty again only once it is done itself, so what
 *  stands typed in another stays. */
export type Done = Readonly<Record<string, number>>;
type Filled = { readonly memory: { readonly done: Done } };
/** What the fields of a form are named by. */
export const formOf = ({ memory: { done } }: Filled, form: string): string => `${form}-${done[form] ?? 0}`;
/** What is remembered once a form was sent or given up. */
export const formDone = ({ memory: { done } }: Filled, form: string): { readonly done: Done } => ({
  done: { ...done, [form]: (done[form] ?? 0) + 1 },
});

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

/** A project by its name, which leads to its page. */
export const projectNamed = (id: string, name: string): View =>
  thing({ kind: "project", id, name: called(name), card: [called(name), said("screen.projects.card")] });
/** A question by its words, or as one whose words couldn't be told here. */
export const questionNamed = (id: string, words: string | null): View => {
  const name = words === null ? said("screen.document.a-question") : written(words);
  return thing({ kind: "question", id, name, card: [name, said("screen.project.question-card")] });
};
/** What a document that the record holds is called: the name it came with; else its address and when it came in, since a
 *  page fetched twice has one address; else how a source not captured is described. */
export function heldCalled({
  name,
  address,
  entered,
  uncaptured,
}: Pick<HeldDocument, "name" | "address" | "entered" | "uncaptured">): View {
  const its = name?.trim();
  if (its) return called(its);
  if (address) return line(called(address), moment(entered));
  return uncaptured ? called(uncaptured) : said("screen.intake.no-name");
}
/** What a document that a case states is called: its title; else the address it was fetched from and when it came in, as
 *  the case has them; else no more than that it is a document. */
export function materialCalled({ title, origin, custody }: MaterialTold): View {
  if (title !== null) return called(title);
  if (!origin) return said("screen.document.a-document");
  const last = custody.at(-1);
  const when = last !== undefined && "at" in last ? last.at : null;
  return line(called(origin), when === null ? null : when.length > 10 ? moment(when) : day(when));
}
type MaterialTold = Pick<Material, "title" | "origin" | "custody">;
/** A document among those asked for by their ids, by what it is called. */
export const documentAmong = (each: readonly Reading<HeldDocument>[], id: string): View => {
  const held = each.flatMap((one) => (one.is === "read" ? [one.value] : [])).find(({ document }) => document === id);
  return thing({
    kind: "document",
    id,
    name: held === undefined ? said("screen.document.a-document") : heldCalled(held),
    card: [...(held?.address ? [identifier(held.address)] : []), said("screen.intake.document-card")],
  });
};
/** When something was, as a case states it: its instant, or, by its day alone, some time on that day. */
export const caseWhen = (when: CaseMoment | string): View =>
  when.length > 10 ? moment(when) : sentences(said("screen.published.some-time"), day(when));
/** A date of the world, as finely as it is held, with the zone it is read in where it gives a time. */
export const worldTime = (when: {
  readonly value: string;
  readonly precision: string;
  readonly zone?: string | null;
}) =>
  when.precision === "day"
    ? day(when.value)
    : when.precision === "edtf"
      ? called(when.value)
      : called(`${when.value.replace("T", " ")} ${when.zone ?? ""}`.trim());
/** Who did something, as they chose to be credited. */
export const credited = (credit: Credit): View =>
  "name" in credit
    ? called(credit.name)
    : said(credit.level === "team" ? "screen.published.credit-team" : "screen.published.credit-project");

// ---- who the reader is in the project ----

type Standing = { readonly readings: { readonly standing: Reading<Answer<"projectStanding">> } };
export const positionOf = ({ readings: { standing } }: Standing) => valueIn(standing)?.position ?? null;
/** Whether the reader works in the project; an administrator who takes no part, or somebody only invited, does not. */
// canon:a1sssq — An invited member sees the skeleton; a joined one works
export const isIn = (view: Standing): boolean => ["joined", "owner"].includes(positionOf(view) ?? "");
/** Whether the reader may write in the team's record at all. */
// canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
export const contributes = ({ me }: { readonly me: MemberFacts | null }): boolean =>
  me?.capabilities.includes("contribute") === true;
export const isOwner = (view: Standing): boolean => positionOf(view) === "owner";

// ---- what a court can reach ----

type Court = { readonly readings: { readonly court: Reading<Answer<"courtNotice">> } };
type Named = { readonly name: string };
const isUntold = ({ readings: { court } }: Court, op: Named): boolean =>
  court.is === "read" && court.value.tell === true && !court.value.told.some(({ occasion }) => occasion === op.name);
/** That a court can reach what is not public, once above acts that the member did one of never yet, where the team chose
 *  that its members are told. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
export const courtOver = (view: Court, ...ops: readonly Named[]): View | null =>
  ops.some((op) => isUntold(view, op)) ? note("screen.setup.court-says") : null;
/** What the press of such an act also does: records that the member was told. */
export const told = (
  view: Court,
  op: Named,
): { readonly next?: (answer: unknown, given: unknown, send: SendStep) => Promise<void> } =>
  isUntold(view, op)
    ? {
        next: async (_answer, _given, send) => {
          await send(OPS.toldOfCourt, { occasion: op.name });
        },
      }
    : {};

// ---- a finding as a case has it ----

export const AXES = ["capture", "connection", "testimony"] as const satisfies readonly Axis[];
const RAISED: Readonly<Record<Axis, Phrase | null>> = {
  capture: "screen.project.raise-capture",
  connection: "screen.project.raise-connection",
  testimony: null,
};

/** A bar, the project's unless `whose` says otherwise: a letter on each axis it sets, and that it leaves the other
 *  unset. */
// canon:qf0mbd — A project's bar is a grade for capture and one for connection, with testimony shown beside them
export const barSaid = (bar: Bar | null, whose: Phrase = "screen.published.bar"): View =>
  bar === null
    ? said("screen.published.bar-none")
    : sentences(
        said(whose),
        joined(
          (["capture", "connection"] as const).map((axis) =>
            sentences(
              said(codeWord("basis", axis)),
              bar[axis] === null ? said("screen.published.bar-unset") : called(bar[axis] ?? ""),
            ),
          ),
        ),
      );

/** A finding's letters side by side, each axis with its own, testimony only where there is any. */
// canon:w0jrwn — Strength is shown on three axes side by side, never merged into one score
export const badgesOf = (strength: FrozenStrength): readonly View[] =>
  AXES.filter((axis) => axis !== "testimony" || strength.testimony.state !== "unrated").map((axis) => {
    const one = strength[axis];
    return one.state === "graded"
      ? grade({
          scale: axis,
          letter: one.letter,
          ...(one.sourceWithheld && { because: paragraph(said("screen.published.source-withheld")) }),
        })
      : sentences(
          said(codeWord("basis", axis)),
          one.state === "unrated" ? gap("unrated") : undetermined(said("screen.published.axis-undetermined")),
        );
  });

/** One finding's strength as this case counts it, beside the project's bar: its grades side by side, never one for the
 *  case. `below` are the axes on which one the case rests on falls short, `null` where that isn't known; a supporting one
 *  is held to no bar, and is never told as though it met one. */
// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
// canon:5ph26k — A case has no strength of its own
export function pairOf(given: {
  readonly role: "relied_on" | "supporting";
  readonly strength: FrozenStrength;
  readonly bar: Bar | null;
  readonly below: readonly Axis[] | null;
}): View {
  const { role, below, bar } = given;
  const isShort = role === "relied_on" && below !== null && below.length > 0;
  return strength({
    grades: badgesOf(given.strength),
    phrase: line(
      role === "supporting"
        ? said("screen.case.not-held-to-bar")
        : bar === null
          ? null
          : below === null
            ? undetermined(said("screen.case.bar-untold"))
            : isShort
              ? sentences(said("screen.project.short-on"), joined(below.map((axis) => said(codeWord("basis", axis)))))
              : said("screen.case.meets-bar"),
      barSaid(bar),
    ),
    weakest: isShort
      ? sentences(
          ...below.map((axis) => {
            const how = RAISED[axis];
            return how === null ? null : said(how);
          }),
        )
      : null,
  });
}

/** What a finding is to the case, chosen by the member and by nobody for them. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const roleField = (name: string): View =>
  field({
    name,
    label: "screen.case.role",
    help: "screen.case.role-help",
    takes: {
      one: (["relied_on", "supporting"] as const).map((role) => ({
        value: role,
        words: said(codeWord("case-document", role)),
      })),
    },
    choices: "plain",
  });

/** A way on, in a line. */
export const way = (address: string, words: Phrase): View => link(address, said(words));

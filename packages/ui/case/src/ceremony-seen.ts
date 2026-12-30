// What the publication ceremony reads and remembers; and what is known in it of the case being published: how it was
// checked, whether it stands prepared, and how its signing went.

import type { DocumentShown, PhotoStands } from "@civicsmith/slice-case-check-forms";
import type { OpenedTo } from "@civicsmith/slice-project-stances";
import {
  type Address,
  type Ask,
  called,
  each,
  look,
  type OpRef,
  type Phrase,
  type Reading,
  refreshed,
  type ScreenView,
  type SendStep,
  said,
  thing,
  type View,
} from "@civicsmith/ui-shell";
import type { MemberKey } from "@civicsmith/ui-signing";
import { type Against, askAgainst, isDocument } from "./against-seen.ts";
import type { Beside } from "./case-seen.ts";
import * as onCase from "./case-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, documentAmong, isOwner, pageAt, type Turned, valueIn } from "./parts.ts";
import { documentsNoticed } from "./rules-seen.ts";

export type Checked = Answer<"checkCase">;
export type Prepared = Answer<"preparedCases">["items"][number];
export type PreparedWhole = Answer<"readPrepared">;
export type ToSign = Answer<"whatToSign">;
export type Signing = Answer<"signings">["items"][number];
export type Judged = Answer<"thinkingJudged">[number];
export type { OpenedTo };

/** The lists that hold a project's thinking, by the op that answers each. */
export const LISTS = ["stances", "milestones", "reports", "accounts"] as const;
export type List = (typeof LISTS)[number];
export type Thoughts = Answer<List>;
/** A page of one of them: how each thing on it is judged, and then its words, read after that. */
export type Thought = Beside<Thoughts, Beside<readonly Judged[], Thoughts>>;

/** Beside what the parts of Case read (`Reads` of `case-seen.ts`), whose sections stand here too. */
export type Reads = onCase.Reads & {
  /** What an AI suggested against the claims of the case, as far as this owner may see it; nothing for anybody else. */
  readonly against?: Against;
  readonly roster: Answer<"keyRoster">;
  readonly people: Answer<"participants">;
  /** The project's prepared cases; and of the latest one of this draft, its text with what its owner is shown, and what
   *  the reader's key would sign, where they prepared it and it is held. */
  readonly prepared: Beside<Answer<"preparedCases">, PreparedWhole | ToSign>;
  /** Of the latest one of this draft, where another prepared it and it may still be signed: what `readPrepared` gives of
   *  it, with the contradictions and documents that its notices name, and the requests for comment still open; nothing for
   *  one who may not see all of it. */
  readonly theirs?: Beside<Answer<"preparedCases">, Beside<PreparedWhole, Named> | Answer<"openRequests">>;
  readonly signings: Answer<"signings">;
  /** Whether the owners are asked to sign the draft's case, by whom and since when. */
  readonly signAsked?: Answer<"askedToSign">;
  /** Asked where the address names a prepared case alone: those of each project the member takes part in. */
  readonly whoseCase?: Beside<Answer<"ownProjects">, Answer<"preparedCases">>;
  /** The photo a member opened, with its marks. */
  readonly photo?: Answer<"photoMarks">;
  /** Asked where the prepared case opens the project's thinking: a page of each list of it. */
  readonly thinking?: Beside<Answer<"preparedCases">, Thought>;
};

/** A key at hand, and the name of its file, `null` for one that has none. */
export type Held = { readonly key: MemberKey; readonly file: string | null };
/** What this browser keeps for the member: not looked at yet; a key, or none; or why that can't be told. */
export type Kept =
  | { readonly is: "unread" }
  | { readonly is: "read"; readonly held: Held | null }
  | { readonly is: "refused"; readonly why: Phrase };

export type Memory = onCase.Memory & {
  /** Whether the owner chose to prepare the case themself, in place of the one that another prepared. */
  readonly anew: boolean;
  /** How far the project's thinking is to be opened, `null` until the owner chose, which leaves it closed. */
  readonly opens: OpenedTo | null;
  readonly photo: string | null;
  readonly turned: Readonly<Partial<Record<List, Turned>>>;
  readonly kept: Kept;
  /** Which key was chosen to sign with, by its public half, or a file's. */
  readonly with: string | null;
  readonly kind: MemberKey["kind"] | null;
  readonly made: Held | null;
  readonly registered: boolean;
  /** What came of the last press beside a key. */
  readonly told: { readonly words: Phrase; readonly good: boolean } | null;
};
export const NOTHING: Memory = {
  ...onCase.NOTHING,
  anew: false,
  opens: null,
  photo: null,
  turned: {},
  kept: { is: "unread" },
  with: null,
  kind: null,
  made: null,
  registered: false,
  told: null,
};
export type CeremonyView = ScreenView<Reads, Memory>;

export const isPrepared = (id: string): boolean => id.startsWith("PREP-");
const MOST = onCase.MOST;
/** How much of each list of a project's thinking is shown at once. */
const THOUGHTS = 50;

/** Whether the member works in one of their projects, and is not only invited. */
export const takesPart = ({ position }: Answer<"ownProjects">[number]): boolean =>
  position === "joined" || position === "owner";
/** The latest prepared case of a draft, whatever came of it. */
export const latestOf = ({ items }: Answer<"preparedCases">, draft: string | null): Prepared | null =>
  items.find((one) => one.draft === draft) ?? null;
export const isMine = (one: { readonly by: string }, me: { readonly member: string } | null): boolean =>
  one.by === me?.member;
/** Whether a prepared case may still be signed: it is held, or whether it is can't be told. */
export const isStillOpen = ({ state: { is } }: Prepared): boolean => is === "held" || is === "undetermined";
const isTheirs = (one: Prepared, me: { readonly member: string } | null): boolean =>
  isStillOpen(one) && !isMine(one, me);

/** What of a check, or of a prepared case, names what is read beside it. */
type Noticed = Pick<Checked, "wants" | "notices" | "documents">;
type Named = Answer<"readCandidate"> | Answer<"heldDocument">;
/** Asks for the contradictions and the documents that these name, in the order `candidatesRead` and `wantedRead` of
 *  `case-seen.ts` have them. */
const askNamed = (checked: Noticed): readonly Ask<Named>[] => [
  ...onCase.candidatesOf(checked).map((candidate) => look(OPS.readCandidate, { candidate })),
  ...onCase.heldEach(documentsIn(checked)),
];

/** The documents of a case as it was checked, those something is wanted of first, as `candidatesOf` and `wantedOf` of
 *  `case-seen.ts` have them; none of its observations, which no document's read answers. */
const documentsIn = (checked: Noticed): readonly string[] =>
  documentsNamed(checked).filter((one) => !onCase.isObservation(one));
/** One left out that has no name in the case, and is a document: it is called as the team has it. */
const isLeftUnnamed = (
  one: Checked["notices"][number],
): one is Extract<Checked["notices"][number], { readonly notice: "evidence_left_out" | "support_left_out" }> =>
  (one.notice === "evidence_left_out" || one.notice === "support_left_out") &&
  one.thing === null &&
  isDocument(String(one.of));
const documentsNamed = (checked: Noticed): readonly string[] => [
  ...onCase.wantedOf(checked),
  ...checked.documents.map(({ document }: DocumentShown) => document as string),
  ...checked.notices.flatMap((one) =>
    "document" in one
      ? [one.document as string]
      : one.notice === "republishes"
        ? (one.documents as readonly string[])
        : one.notice === "judge_by_reading" && "document" in one.what
          ? [one.what.document as string]
          : isLeftUnnamed(one)
            ? [String(one.of)]
            : one.notice === "suggestion_aside"
              ? one.rests.map(String).filter(isDocument)
              : [],
  ),
  ...documentsNoticed(checked.notices),
];

/** The things of a project's thinking on a page of a list, by the ids they are judged by: the act that wrote it, or, of
 *  a question, its own. */
export const idsOn = (page: Thoughts): readonly string[] =>
  (page.items as readonly unknown[]).flatMap((one) => thingsOf(one).map(({ id }) => id));

type Words = { readonly act: string; readonly words: string | null };
type Item = {
  readonly question?: string | null;
  readonly words?: string;
  readonly state?: string;
  readonly stands?: unknown;
  readonly conclusion?: { readonly act: string; readonly claim: string | null } | null;
  readonly aside?: { readonly why: Words } | null;
  readonly name?: Words;
  readonly text?: Words;
  readonly answers?: readonly { readonly answer: Words }[];
};
/** One thing of a list that a reader may judge: its id, its words, `null` where they are gone, and whose list it is. */
export type Thing = { readonly id: string; readonly words: string | null; readonly question: boolean };
/** What of an item of one of these lists a member wrote. */
export function thingsOf(item: unknown): readonly Thing[] {
  const one = item as Item;
  const from = (words: Words | null | undefined): readonly Thing[] =>
    words == null ? [] : [{ id: words.act, words: words.words, question: false }];
  const stands = one.stands as { readonly why?: Words | null } | null | undefined;
  return [
    ...(one.question != null && one.words !== undefined
      ? [{ id: one.question, words: one.words, question: true }]
      : []),
    ...(one.conclusion == null ? [] : from({ act: one.conclusion.act, words: one.conclusion.claim })),
    ...from(one.aside?.why),
    ...(one.question != null && typeof stands === "object" ? from(stands?.why) : []),
    ...from(one.name),
    ...from(one.text),
    ...(one.answers ?? []).flatMap(({ answer }) => from(answer)),
  ];
}

/** What a member shared of their own opens to the team at most, so it is judged only where the case does that. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export const listsFor = (opens: OpenedTo): readonly List[] =>
  opens === "closed" ? [] : opens === "public" ? ["stances", "milestones"] : LISTS;

/** Reads a page of one of these lists, by `read`. */
function pageOf<T>(
  read: (op: OpRef<never, never, never, "look">, args: object) => T,
  project: string,
  list: List,
  turned: Turned,
): T {
  const page = { project, after: pageAt(turned), limit: THOUGHTS };
  const more = { stances: { states: null }, milestones: {}, reports: { question: null }, accounts: { kinds: null } };
  return read(OPS[list] as never, { ...page, ...more[list] });
}
/** The same page read once more as a step of an act. */
export const sendThoughts = (send: SendStep, project: string, list: List, turned: Turned): Promise<Thoughts> =>
  pageOf((op, args) => send(op, args as never) as Promise<Thoughts>, project, list, turned);

function thoughts(project: string, preparation: string, list: List, turned: Turned): Ask<Thought> {
  const read = (): Ask<Thoughts> =>
    pageOf((op, args) => look(op, args as never) as Ask<Thoughts>, project, list, turned);
  // The words are read once more after the stamps, so that nobody's judgment passes to words they did not read.
  return each(read(), (first) => {
    const things = [...new Set(idsOn(first))].slice(0, MOST);
    return things.length === 0
      ? []
      : [each(look(OPS.thinkingJudged, { project, preparation, things }), () => [read()])];
  });
}

type Asks = { readonly [K in keyof Reads]: Ask<Reads[K]> };
export function asks(address: Address, memory: Memory, me: { readonly member: string } | null): Asks {
  const [project, draft] = [onCase.projectOf(address), onCase.draftOf(address)];
  const { standing, drafts, court, draft: whole, copy, questions, stances, lens, ruled } = onCase.asks(address, memory);
  const all = look(OPS.preparedCases, { project, after: null, limit: MOST });
  if (isPrepared(project))
    return {
      whoseCase: each(look(OPS.ownProjects, {}), (own) =>
        own.filter(takesPart).map((one) => look(OPS.preparedCases, { project: one.project, after: null, limit: MOST })),
      ),
    } as unknown as Asks;
  return {
    standing,
    drafts,
    court,
    roster: look(OPS.keyRoster, { member: me?.member ?? null }),
    people: look(OPS.participants, { project }),
    ...(whole !== undefined && { draft: whole }),
    ...(copy !== undefined && { copy }),
    ...(questions !== undefined && { questions }),
    ...(stances !== undefined && { stances }),
    ...(lens !== undefined && { lens }),
    ...(ruled !== undefined && { ruled }),
    ...(draft !== null && {
      against: askAgainst(project, draft),
      signAsked: refreshed(look(OPS.askedToSign, { project, draft })),
      check: each<Checked, Named>(look(OPS.checkCase, { project, draft, opens: memory.opens ?? "closed" }), askNamed),
      theirs: each<Answer<"preparedCases">, Beside<PreparedWhole, Named> | Answer<"openRequests">>(all, (page) => {
        const latest = latestOf(page, draft);
        if (latest === null || !isTheirs(latest, me) || latest.unseen) return [];
        const named = { project, preparation: latest.preparation };
        return [
          each<PreparedWhole, Named>(look(OPS.readPrepared, named), (whole) => askNamed(noticedIn(whole))),
          look(OPS.openRequests, named),
        ];
      }),
    }),
    // Not asked again by itself, as the drafts are: each answer checks the whole case.
    prepared: each<Answer<"preparedCases">, PreparedWhole | ToSign>(all, (page) => {
      const latest = latestOf(page, draft);
      if (latest === null) return [];
      const named = { project, preparation: latest.preparation };
      return [
        look(OPS.readPrepared, named),
        ...(latest.state.is === "held" && isMine(latest, me) ? [look(OPS.whatToSign, named)] : []),
      ];
    }),
    signings: refreshed(look(OPS.signings, { project, after: null, limit: MOST })),
    ...(memory.photo !== null && { photo: look(OPS.photoMarks, { document: memory.photo }) }),
    ...(draft !== null && {
      thinking: each(all, (page) => {
        const latest = latestOf(page, draft);
        return latest === null || latest.state.is !== "held" || latest.unseen
          ? []
          : listsFor(latest.opens).map((list) =>
              thoughts(project, latest.preparation, list, memory.turned[list] ?? []),
            );
      }),
    }),
  } as Asks;
}

/** What a prepared case tells whoever reads it, nothing being wanted of them. */
const noticedIn = ({ notices, documents }: PreparedWhole): Noticed => ({
  ...{ wants: [], notices: notices ?? [], documents: documents ?? [] },
});

// ---- where the case stands ----

export const checkedIn = ({ readings: { check } }: CeremonyView): Checked | null => valueIn(check)?.given ?? null;

/** The latest prepared case of the draft: not known yet, or can't be read; none; or it, as its own read tells it now. */
export function preparedIn({ readings: { prepared }, address }: CeremonyView): Reading<Prepared | null> {
  if (prepared.is !== "read") return prepared;
  const latest = latestOf(prepared.value.given, onCase.draftOf(address));
  // Beyond the page that was read there may be one still.
  if (latest === null && prepared.value.given.next !== null) return { is: "unreached" };
  const [read] = prepared.value.each;
  return { is: "read", value: read?.is === "read" ? (read.value as PreparedWhole) : latest };
}
/** The case that another prepared and that may still be signed: an owner agrees to it or not, unless they chose to prepare
 *  the draft themself; `null` for no such case, and until it is known. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export function theirsIn(view: CeremonyView): Prepared | null {
  const one = valueIn(preparedIn(view));
  return one !== null && isTheirs(one, view.me) && isOwner(view) && !view.memory.anew ? one : null;
}
/** The requests for comment still open that an owner who agrees is shown. */
export const theirRequests = ({ readings: { theirs } }: CeremonyView): Reading<Answer<"openRequests">> | undefined =>
  valueIn(theirs)?.each[1] as Reading<Answer<"openRequests">> | undefined;
/** The page as an owner reads the case that another prepared: whatever it tells by the check of a draft it tells of that
 *  very text, with nothing wanted of the reader. What can't be read of it is told so, and never taken from the draft. */
// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export function asTheirs(view: CeremonyView, draft: onCase.Draft): CeremonyView {
  const read = valueIn(view.readings.theirs)?.each[0] as Reading<Beside<PreparedWhole, Named>> | undefined;
  const of = (check: Reading<Beside<Checked, Named>>): CeremonyView => ({
    ...view,
    readings: { ...view.readings, check: check as NonNullable<CeremonyView["readings"]["check"]> },
  });
  if (read?.is !== "read") return of(read ?? { is: "waiting" });
  const { given: whole, each: named } = read.value;
  if (whole.notices === null) return of({ is: "unreached" });
  const checked: Checked = {
    ...{ ready: false, foreseen: true, faults: [], ...noticedIn(whole) },
    ...{ bar: whole.bar, findings: whole.weighed ?? [], concerns: checkedIn(view)?.concerns ?? [] },
    ...{ over: "" as Checked["over"], stands: draft.stands, replaces: null },
  };
  return of({ is: "read", value: { given: checked, each: named } });
}
/** Whether the reader looks at the draft as they would prepare it themself, though another's case may still be signed. */
export function isAnew(view: CeremonyView): boolean {
  const one = valueIn(preparedIn(view));
  return one !== null && isTheirs(one, view.me) && isOwner(view) && view.memory.anew;
}
/** The same with its text and what its owner is shown, `null` where that isn't read, or is of the case that the reader
 *  would replace. */
export function wholeIn(view: CeremonyView): PreparedWhole | null {
  const { prepared } = view.readings;
  if (isAnew(view)) return null;
  const [read] = valueIn(prepared)?.each ?? [];
  return read?.is === "read" ? (read.value as PreparedWhole) : null;
}
/** What the reader's key would sign of it, `undefined` where that isn't asked, since they didn't prepare it. */
export const toSignIn = ({ readings: { prepared } }: CeremonyView): Reading<ToSign> | undefined =>
  valueIn(prepared)?.each[1] as Reading<ToSign> | undefined;

/** The last signing of the draft's case: of its latest prepared case, or of an earlier one that is still under way. */
export function signingIn(view: CeremonyView): Reading<Signing | null> {
  const { signings, prepared } = view.readings;
  if (signings.is !== "read") return signings;
  if (prepared.is !== "read") return prepared as Reading<never>;
  const draft = onCase.draftOf(view.address);
  const theirs = prepared.value.given.items.filter((one) => one.draft === draft).map((one) => String(one.preparation));
  const all = signings.value.items.filter((one) => theirs.includes(String(one.preparation)));
  const found = all.find(({ stands }) => stands.is === "publishing") ?? all[0] ?? null;
  return found === null && signings.value.next !== null ? { is: "unreached" } : { is: "read", value: found };
}

/** What the owner is shown of the case: of the text that was prepared, where they may read that, else of the draft. */
export function noticesIn(view: CeremonyView): Checked["notices"] | null {
  return wholeIn(view)?.notices ?? checkedIn(view)?.notices ?? null;
}
/** The photos the case carries, each with what holds of it. */
export const photosIn = (view: CeremonyView): ReadonlyMap<string, PhotoStands> =>
  new Map(
    (checkedIn(view)?.documents ?? []).flatMap(({ document, photo }: DocumentShown) =>
      photo === null ? [] : [[document as string, photo] as const],
    ),
  );
/** A document or an observation of the case by its name, which the draft's copy gives where it isn't read by itself. */
export function materialNamed(view: onCase.CaseView, id: string): View {
  if (onCase.isObservation(id)) {
    const name = said("screen.find.kind-observation");
    return thing({ kind: "observation", id, name, card: [name] });
  }
  const read = onCase.wantedRead(view);
  const title = onCase.evidenceOf(view)?.materials?.find(({ document }) => document === id)?.title ?? null;
  return title === null || read.some((one) => one.is === "read" && one.value.document === id)
    ? documentAmong(read, id)
    : thing({ kind: "document", id, name: called(title), card: [called(title), said("screen.intake.document-card")] });
}
export const documentsShown = (view: CeremonyView): Checked["documents"] | null =>
  wholeIn(view)?.documents ?? checkedIn(view)?.documents ?? null;

/** What an op on the draft names it by. */
export const which = ({ address }: Pick<CeremonyView, "address">) => ({
  project: onCase.projectOf(address),
  draft: onCase.draftOf(address) ?? "",
});
export const draftIn = ({ readings }: CeremonyView) => asked(readings.draft);

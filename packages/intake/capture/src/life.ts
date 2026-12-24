// The life of a request to capture, as one table: where one may stand, what may happen to it there, and for each of
// these where it then stands, what every count becomes, what is let go, and what is told. Nothing here reads or writes:
// `settle.ts` does what a line says, and is the one place that writes a request's row. A test walks every line.
import type { OrderCode, SaysAsked } from "@civicsmith/intake-fetch";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { RequestRow, UntoldLook } from "./tables.ts";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// ---- where a request stands ----

/** Where a request stands, read from its row by `placeOf`. The first four have nothing in yet; those of `_parts` have
 *  their document in, and its parts still to come.
 *  - `due`: it waits, for its turn or whatever it was put off for, and the alarm takes it from `until_at` on.
 *  - `work`: a call has its claim. Once that has run out, the alarm takes it again.
 *  - `login`: what is left can only be asked for signed in, so it waits for its member or its run, and for no instant.
 *  - `to_file`: a run fetched it signed in, and the alarm has only to judge and file it.
 *  - The others are over. What was withdrawn may have its document in.
 *
 *  That a request is paused is no place: it is judged at each reading, by whether its member is there. */
export type Place =
  | "due"
  | "work"
  | "login"
  | "to_file"
  | "due_parts"
  | "work_parts"
  | "login_parts"
  | "captured"
  | "refused"
  | "expired"
  | "withdrawn";

export function placeOf(row: RequestRow): Place {
  const { state, document, claim_mark, until_at } = row;
  if (state === "refused" || state === "expired" || state === "withdrawn") return state;
  if (claim_mark !== null) return document === null ? "work" : "work_parts";
  if (state === "needs_login") return document === null ? "login" : "login_parts";
  if (document !== null) return until_at === null ? "captured" : "due_parts";
  return state === "working" ? "to_file" : "due";
}
/** Whether a request whose document is in still brings in the rest of it. That the document still lacks parts says
 *  nothing of it, since another request may bring those in. One that rests because its member has left counts: whoever
 *  takes it over goes on with it. */
export const brings = (row: RequestRow): boolean => row.document !== null && placeOf(row).endsWith("_parts");
/** Whether what is left of the request can only be asked for signed in: also where its document came so and the place is
 *  no longer named, as when another member took it over. */
export const signedIn = (row: RequestRow): boolean =>
  row.public_only === false || (row.sign_place !== null && row.public_only !== true);
/** Whether what a run fetched signed in is here, and wants nothing more of the source: the alarm judges and files it. */
export const isForAlarm = (row: RequestRow): boolean =>
  row.asked_by === "run" && row.document === null && (row.step === "keep" || row.step === "file");

// ---- the counts ----

/** What is counted of a request, and how many times make an end of it. Each goes back with what it counts, so that only
 *  those with nothing between them add up; the lines below say where. */
export const LIMITS = {
  /** Calls that were cut off at it, or threw, in a row: the text of `CaptureStopped`. */
  died: 3,
  /** Visits opened for a rendering in one call. */
  visit: 3,
  /** Times the source failed, until the document is in. */
  failed: 3,
  /** The browser's stops as the address was fetched, and as the page was rendered. */
  stopped_fetch: 3,
  stopped_render: 3,
  /** Times the team's files were away, until the document is in. */
  store: 3,
  /** Calls that read one body: two hours of it. */
  read: 12,
  /** Bodies begun anew that got all of those calls again. A source that sends another each time it is asked for the rest
   *  would otherwise be read for ever. */
  anew: 3,
  /** A mark: what the source called unchanged is held no more, so the address is asked whole. */
  whole: 1,
  /** Times its page, asked for again for its parts alone, didn't come. What is counted of a part is the part's own
   *  (`part-life.ts`). */
  page: 3,
} as const;
export type Count = keyof typeof LIMITS;
export const triesOf = (row: RequestRow, count: Count): number => row.tries?.[count] ?? 0;
/** Whether what is counted has come to its end already. */
export const spent = (row: RequestRow, count: Count): boolean => triesOf(row, count) >= LIMITS[count];
/** Whether once more brings it to its end. */
export const isLast = (row: RequestRow, count: Count): boolean => triesOf(row, count) + 1 >= LIMITS[count];

/** The count of the browser's stops at the step a request is at, `null` at one that needs no browser. */
export const stopsAt = ({ step }: Pick<RequestRow, "step">): Count | null =>
  step === "fetch" ? "stopped_fetch" : step === "render" ? "stopped_render" : null;

// ---- what happens to it, and what each says ----

type Is<K extends keyof RequestRow> = Pick<RequestRow, K>;
type Nothing = Readonly<Record<never, never>>;
/** What each event brings with it. `answer` is what is told where it is the end. */
export type Given = {
  asked: { readonly signs: boolean };
  login_given: Is<"expires">;
  tried_again: Nothing;
  taken: Claimed;
  /** `at_part`: the call was at a part of its page, of which that is counted. */
  cut_off: Claimed & { readonly answer: C.NotCaptured; readonly at_part: boolean };
  /** `met`: the look of a call that asked the source nothing before it threw. */
  threw: { readonly met: UntoldLook | null; readonly answer: C.NotCaptured; readonly at_part: boolean };
  leaves: Nothing;
  read_on: Nothing;
  /** `answer`: what whoever asks there and then is told in place of waiting, where that is so of what holds it. */
  held: Is<"browser"> & {
    readonly met: UntoldLook | null;
    readonly until: Instant;
    readonly word: OrderCode | null;
    readonly answer: C.NotCaptured | null;
    readonly inAlarm: boolean;
  };
  /** `met`: the look of a call that asked an archive in the source's place, and the source nothing. */
  login_needed: { readonly met: UntoldLook | null; readonly word: OrderCode | null };
  order_refused: { readonly word: OrderCode };
  source_failed: { readonly met: UntoldLook; readonly answer: C.NotCaptured };
  /** `met`: the look of a call whose browser stopped before it asked the source anything. */
  browser_stopped: { readonly met: UntoldLook | null; readonly answer: C.NotCaptured };
  store_away: { readonly answer: C.NotCaptured };
  unrendered: { readonly answer: C.NotCaptured };
  nothing_to_take: { readonly answer: C.NotCaptured };
  visit_unknown: Nothing;
  copy_gone: Nothing;
  bytes_lost: Nothing;
  /** `met`: the look of a call that asked the source nothing, whose body an archive sends in its place. */
  body_begins: Is<"visit" | "trying"> & { readonly met: UntoldLook | null };
  body_kept: Is<"served" | "visit">;
  body_whole: Is<"served">;
  source_unchanged: Is<"served">;
  judged: Is<"step" | "served">;
  rendered: Is<"served">;
  visit_opened: Is<"visit">;
  came_in: Is<"arrived">;
  filed: Is<"document" | "public_only"> & { readonly parts: boolean };
  part_settled: Nothing;
  page_failed: Nothing;
  page_reopened: Is<"visit">;
  page_came: Is<"visit">;
  parts_done: Nothing;
  withdrawn: Nothing;
  taken_over: { readonly member: Actor };
  expired: Nothing;
  /** `refusal`: as it was, without where a redirect or a login's page is, which may hold the words that are cut. */
  address_cut: Is<"address" | "address_norm" | "refusal">;
  page_cut: Nothing;
  document_gone: Nothing;
  unchanged_gone: Nothing;
  login_refused: { readonly before: RequestRow; readonly word: OrderCode };
  never_asked: Nothing;
};
/** `signs`: the call is signed in. The place is then its own, and else as it was. */
type Claimed = Is<"claim_mark" | "claim_until" | "sign_place" | "trying"> & { readonly signs: boolean };
export type Happening = keyof Given;
/** What any of them may bring, as the facts below read it. */
type Any = Partial<Is<keyof RequestRow>> &
  Tried & {
    readonly signs?: boolean;
    readonly inAlarm?: boolean;
    readonly parts?: boolean;
    readonly at_part?: boolean;
    readonly until?: Instant;
    readonly word?: OrderCode | null;
    readonly answer?: C.NotCaptured | null;
    readonly before?: RequestRow;
  };

/** What a line may turn on, beside where the request stands. */
const FACTS = {
  given_login: (_row, { signs }) => signs === true,
  /** What is left is its member's or its run's to ask for, and this call is not signed in. */
  // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
  wants_login: (row, { signs }) => signedIn(row) && !isForAlarm(row) && signs !== true,
  comes_publicly: (row) => !signedIn(row),
  stands_for_login: (row) => signedIn(row) || row.state === "needs_login",
  died_last: (row) => isLast(row, "died"),
  was_at_a_part: (_row, { at_part }) => at_part === true,
  /** Whoever asked there and then is told what holds it: a member signed in, whose call alone may ask; and another
   *  package's act, which has a cadence of its own. */
  asker_is_told: (row, { answer, inAlarm }) =>
    answer != null && (signedIn(row) || (row.asked_by === "act" && inAlarm !== true)),
  /** What was to ask signed in ended as it was used, by when the source may have been asked. */
  may_have_asked: (_row, { mayHaveAsked }) => mayHaveAsked !== false,
  /** Nobody is there to ask again signed in. */
  source_failed_last: (row) => signedIn(row) || isLast(row, "failed"),
  browser_stopped_last: (row) => {
    const count = stopsAt(row);
    return count !== null && isLast(row, count);
  },
  /** What a run fetched signed in is kept already, and waits as any other does. */
  store_away_last: (row) => (signedIn(row) && !isForAlarm(row)) || row.asked_by === "act" || isLast(row, "store"),
  at_rendering: (row) => row.step === "render",
  only_a_shell: (row) => row.served?.answer === "served" && row.served.shell === true,
  read_before: (row) => triesOf(row, "read") > 0 && !spent(row, "anew"),
  parts_to_come: (_row, { parts }) => parts === true,
  /** Its end is in the feed of ends, whose readers may be still to come to it. */
  end_is_told: (row) => row.end_n !== null,
  login_was_wanted: (_row, { before }) => before !== undefined && placeOf(before) === "login",
} satisfies Readonly<Record<string, (row: RequestRow, given: Any) => boolean>>;
export type Fact = keyof typeof FACTS;

/** What a line says a count becomes: one more, or none. `stopped` is that of the step it is at. */
type Becomes = "up" | "none";
/** One line: from any of these places, and where the facts hold, to another. What it doesn't name stays as it is. */
export type Line = {
  /** `none`: there is no request yet. */
  readonly from: readonly (Place | "none")[];
  readonly when?: readonly Fact[];
  /** `due`, `work` and `login` are those of `_parts` where its document is in. `rest`: `due`; but where it is signed in,
   *  `login`, or `to_file` where the alarm can do what is left. `before`: as it stood before the login was given.
   *  `gone`: only its end is kept, for the feed; `none`: nothing. */
  readonly to: "same" | "due" | "work" | "login" | "rest" | "before" | "gone" | "none" | Over;
  /** From when the alarm may take it: `until` as given, and a minute on at the least, since an instant that is past
   *  would have it asked again and again; `kept`, as it was; or so long, by how often what this line counts has been. */
  readonly waits?: "now" | "until" | "kept" | readonly number[];
  /** `all`: every count is none. */
  readonly counts?: Readonly<Partial<Record<Count | "stopped", Becomes>>> | "all";
  /** What of its files is let go: what the source sent, and what its rendering loaded. */
  readonly lets?: readonly ("bytes" | "loads")[];
  /** The columns that become what the event brings, and those that become this. */
  readonly takes?: readonly (keyof RequestRow)[];
  readonly sets?: Partial<RequestRow>;
  /** What it is told with, of what the event brings: a word of fetch's, or what is answered at the end. */
  readonly tells?: "word" | "answer";
  /** What was said of the browser is told on, or what is said of it now; else nothing is. */
  readonly browser?: "kept" | "given" | "browser_down";
  /** Nobody is told now of the attempt of the call that is at it. The one to tell of, if the request ends before there
   *  is another, is kept (`attemptToTell`): `met` where the event says what this one met, and else `to_tell`. */
  readonly attempt?: "to_tell" | "met";
  /** What the log is told where nothing came in. `attempt`: how the one to tell of came out (`attemptToTell`), when it
   *  was made and by whom; and where the call that ends it, or that fetched what it ends with, asked the source nothing,
   *  how that came out, and beside it the one that may have asked. `untold`: the one to tell of, of which nobody was told. */
  readonly look?: "attempt" | "untold";
  /** Its member has an item of it, where no call of theirs brought it here. */
  readonly item?: true;
  /** It goes on after an end or a stop: that is no news to its member any more. */
  readonly goesOn?: true;
  /** Where it was signed in, and how its document came, are its own no more. */
  readonly forgets?: "sign_in";
  /** It brings in no more of its page's parts: they are told as not held, for this reason, unless another request does. */
  readonly givesUp?: "fetch_failed" | "address_cut_back";
};
type Over = "captured" | "refused" | "expired" | "withdrawn";

const AT_WORK = ["work", "work_parts"] as const;
const NOTHING_IN = ["due", "work", "login", "to_file"] as const;
const PARTS = ["due_parts", "work_parts", "login_parts"] as const;
/** A call that got to its end: none was cut off in a row any more, and what is counted within one call is over. */
const RESTED = { died: "none", visit: "none" } as const;
/** The end of what brought nothing in, told by what the event says. */
const REFUSED = {
  from: ["work"],
  to: "refused",
  counts: "all",
  lets: ["bytes", "loads"],
  tells: "answer",
  look: "attempt",
  item: true,
} as const satisfies Line;
/** The end of what a request did for its page's parts. */
const NO_MORE_PARTS = { to: "captured", counts: "all", givesUp: "fetch_failed" } as const;
/** A page that can't be shown is captured as it was served, unless that is only a shell. */
// canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
const AS_SERVED = { from: ["work"], to: "same", attempt: "to_tell", sets: { step: "file" } } as const;
/** Nothing it had fetched is used further. */
const FROM_THE_START = { step: "fetch", visit: null } as const;
const ANEW = { lets: ["bytes", "loads"], forgets: "sign_in", goesOn: true } as const;
const CLAIMS = ["claim_mark", "claim_until", "sign_place", "trying"] as const;
const ASKED_AGAIN = { from: ["work"], to: "same", sets: FROM_THE_START, lets: ["bytes", "loads"] } as const;
const HANDED_ON = { counts: { visit: "none" }, takes: ["member"], forgets: "sign_in", goesOn: true } as const;

/** The table. Of the lines of one event the first that fits is taken; where none fits, the event can't be. */
export const LIFE = {
  // ---- asked for, and asked for again ----
  asked: {
    signed_in: { from: ["none"], when: ["given_login"], to: "login" },
    for_its_turn: { from: ["none"], to: "due", waits: "now" },
  },
  /** By its member, or its run. What was fetched as it needed a login stays, and so do its counts. A call that was at it
   *  signed in, and whose claim ran out, is told as cut off first (`goesOnSigned`), or nothing would count it. */
  // canon:drdgpk — Supply your own source login so a refused capture can succeed
  login_given: {
    goes_on: { from: ["login", "login_parts"], to: "login", takes: ["expires"], goesOn: true },
    anew: {
      from: ["due", "work", "refused", "expired", "withdrawn"],
      when: ["comes_publicly"],
      to: "login",
      counts: "all",
      takes: ["expires"],
      sets: FROM_THE_START,
      attempt: "to_tell",
      ...ANEW,
    },
  },
  tried_again: {
    its_turn: {
      from: ["refused"],
      to: "due",
      waits: "now",
      counts: "all",
      sets: { ...FROM_THE_START, there: false },
      ...ANEW,
    },
  },
  /** The login was refused before anybody was asked. */
  login_refused: {
    still_wanted: { from: ["login"], when: ["login_was_wanted"], to: "before", tells: "word" },
    as_before: { from: ["login", "login_parts"], to: "before" },
  },
  /** The order of a request just made was refused before anybody was asked: there is none to be told of later. */
  never_asked: { removed: { from: ["due", "login", "refused"], to: "none", lets: ["bytes", "loads"] } },

  // ---- a call takes it, and how the call ends ----
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  taken: {
    begins: {
      from: ["due", "login", "to_file", "due_parts", "login_parts"],
      to: "work",
      counts: { visit: "none" },
      takes: CLAIMS,
    },
  },
  /** The call that had it left no word, and its claim ran out. Three in a row: what it asks for may be what ends them.
   *  One that was at a part of its page is counted there, and the others go on. */
  // canon:amzw46 — A claim carries its time and expires by itself
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  cut_off: {
    given_up: { ...REFUSED, when: ["died_last"] },
    at_a_part_signed_in: {
      from: ["work_parts"],
      when: ["was_at_a_part", "wants_login"],
      to: "login",
      counts: { visit: "none" },
      item: true,
    },
    at_a_part: {
      from: ["work_parts"],
      when: ["was_at_a_part"],
      to: "work",
      counts: { visit: "none" },
      takes: CLAIMS,
    },
    page_given_up: { from: ["work_parts"], when: ["died_last"], ...NO_MORE_PARTS },
    wants_login: {
      from: AT_WORK,
      when: ["wants_login"],
      to: "login",
      counts: { died: "up", visit: "none" },
      attempt: "to_tell",
      item: true,
    },
    again: {
      from: AT_WORK,
      to: "work",
      counts: { died: "up", visit: "none" },
      attempt: "to_tell",
      takes: CLAIMS,
    },
  },
  /** It is put off, so that it holds no other back. */
  threw: {
    given_up: { ...REFUSED, when: ["died_last"] },
    at_a_part: {
      from: ["work_parts"],
      when: ["was_at_a_part"],
      to: "rest",
      waits: [5 * MINUTE],
      counts: { visit: "none" },
      item: true,
    },
    page_given_up: { from: ["work_parts"], when: ["died_last"], ...NO_MORE_PARTS },
    put_off: {
      from: AT_WORK,
      to: "rest",
      waits: [5 * MINUTE, 10 * MINUTE],
      counts: { died: "up", visit: "none" },
      attempt: "met",
      item: true,
    },
  },
  /** The call's time is over, or the rest isn't its to do. */
  leaves: { rest: { from: AT_WORK, to: "rest", waits: "now", counts: RESTED, attempt: "to_tell", item: true } },
  /** The call's time is over as a body comes, which the next takes up where this one left it. */
  read_on: {
    rest: {
      from: ["work"],
      to: "rest",
      waits: "now",
      counts: { ...RESTED, stopped: "none", read: "up" },
      attempt: "to_tell",
      item: true,
    },
  },

  // ---- what stands in its way ----
  /** A host, a browser that is away or full, a pause of all that is unattended, or an act whose member has left. The
   *  source was asked nothing, so none of it is counted. */
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  held: {
    told: { ...REFUSED, when: ["asker_is_told"] },
    waits: {
      from: AT_WORK,
      to: "rest",
      waits: "until",
      counts: RESTED,
      attempt: "met",
      tells: "word",
      browser: "given",
      item: true,
    },
  },
  /** The login there was is refused, or the source asks for one. */
  // canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
  login_needed: {
    ended_in_use: {
      from: ["work"],
      when: ["may_have_asked"],
      to: "login",
      counts: RESTED,
      tells: "word",
      attempt: "to_tell",
      item: true,
    },
    waits: { from: AT_WORK, to: "login", counts: RESTED, tells: "word", attempt: "met", item: true },
  },
  /** There is no right left to ask by. */
  // canon:rsmtt6 — The instance fetches only what the record's own state authorizes
  order_refused: {
    ended: { ...REFUSED, tells: "word", look: "untold" },
    parts: { from: ["work_parts"], ...NO_MORE_PARTS },
  },
  source_failed: {
    shell: { ...REFUSED, when: ["at_rendering", "source_failed_last", "only_a_shell"] },
    as_served: { ...AS_SERVED, when: ["at_rendering", "source_failed_last"], attempt: "met" },
    ended: { ...REFUSED, when: ["source_failed_last"] },
    again: {
      from: ["work"],
      to: "rest",
      waits: [HOUR, DAY],
      counts: { ...RESTED, stopped: "none", failed: "up" },
      attempt: "met",
      item: true,
    },
  },
  browser_stopped: {
    shell: { ...REFUSED, when: ["at_rendering", "browser_stopped_last", "only_a_shell"] },
    as_served: { ...AS_SERVED, when: ["at_rendering", "browser_stopped_last"] },
    ended: { ...REFUSED, when: ["browser_stopped_last"] },
    again: {
      from: ["work"],
      to: "rest",
      waits: [10 * MINUTE],
      counts: { ...RESTED, stopped: "up" },
      attempt: "to_tell",
      browser: "browser_down",
      item: true,
    },
  },
  /** The team's files. The bytes are asked for again. */
  store_away: {
    ended: { ...REFUSED, when: ["store_away_last"] },
    again: {
      from: ["work"],
      to: "rest",
      waits: [10 * MINUTE],
      counts: { ...RESTED, stopped: "none", store: "up" },
      attempt: "to_tell",
      item: true,
    },
  },
  unrendered: {
    shell: { ...REFUSED, when: ["only_a_shell"] },
    as_served: AS_SERVED,
  },
  /** The source refused, or what it sent is not taken. */
  // canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
  nothing_to_take: { ended: REFUSED },

  // ---- a step is done ----
  /** Fetch no longer knows the page it is to render: the page is asked for again. */
  visit_unknown: { asked_again: { ...ASKED_AGAIN, counts: { visit: "up" } } },
  copy_gone: { asked_whole: { ...ASKED_AGAIN, counts: { whole: "up" } } },
  /** What was kept can't be gone on with, or isn't this call's to go on with. */
  bytes_lost: { asked_again: ASKED_AGAIN },
  /** The calls that read the body before say nothing of this one. */
  body_begins: {
    after_another: {
      from: ["work"],
      when: ["read_before"],
      to: "same",
      counts: { anew: "up", read: "none" },
      attempt: "to_tell",
      lets: ["bytes"],
      takes: ["visit", "trying"],
    },
    first: { from: ["work"], to: "same", attempt: "to_tell", lets: ["bytes"], takes: ["visit", "trying"] },
  },
  body_kept: { piece: { from: ["work"], to: "same", attempt: "to_tell", takes: ["served", "visit"] } },
  body_whole: {
    to_judge: { from: ["work"], to: "same", counts: { stopped: "none" }, takes: ["served"], sets: { step: "keep" } },
  },
  source_unchanged: {
    to_file: {
      from: ["work"],
      to: "same",
      counts: { stopped: "none" },
      attempt: "to_tell",
      takes: ["served"],
      sets: { step: "file" },
    },
  },
  judged: { goes_on: { from: ["work"], to: "same", takes: ["served", "step"] } },
  rendered: {
    to_file: {
      from: ["work"],
      to: "same",
      counts: { stopped: "none" },
      attempt: "to_tell",
      takes: ["served"],
      sets: { step: "file" },
    },
  },
  /** This asks the source nothing, so it is no attempt. */
  visit_opened: { again: { from: ["work"], to: "same", counts: { visit: "up" }, takes: ["visit"] } },
  /** The arrival is named first: a page's parts are begun by it, in the same commit. */
  came_in: { named: { from: ["work"], to: "same", takes: ["arrived"] } },
  /** For whoever waits for its end, this is it, though parts are to come. */
  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  filed: {
    parts_to_come: {
      from: ["work"],
      when: ["parts_to_come"],
      to: "work",
      counts: "all",
      takes: ["document", "public_only"],
      sets: { step: "parts", served: null, trying: null, untold: null },
      item: true,
    },
    whole: {
      from: ["work"],
      to: "captured",
      counts: "all",
      lets: ["loads"],
      takes: ["document", "public_only"],
      item: true,
    },
  },

  // ---- a page's parts ----
  /** The call that is at it settled one: that gets on, so none before it was cut off in a row with what comes. */
  part_settled: { gets_on: { from: ["work_parts"], to: "same", counts: { died: "none" } } },
  page_failed: { counted: { from: ["work_parts"], to: "same", counts: { page: "up" } } },
  page_reopened: { visit: { from: ["work_parts"], to: "same", counts: { page: "none" }, takes: ["visit"] } },
  page_came: { visit: { from: ["work_parts"], to: "same", counts: { page: "none" }, takes: ["visit"] } },
  /** Nothing of the page is left to come, whichever request brought in the last; or this one can bring in no more. */
  parts_done: { ended: { from: PARTS, ...NO_MORE_PARTS } },

  // ---- what is done to it from outside, whoever is at work ----
  // canon:nnapet — The store is accretive
  withdrawn: {
    nothing_in: {
      from: NOTHING_IN,
      to: "withdrawn",
      counts: "all",
      lets: ["bytes", "loads"],
      look: "untold",
    },
    parts: { from: PARTS, ...NO_MORE_PARTS, to: "withdrawn" },
  },
  /** What was fetched as the member who left is theirs, and so is where they signed in. What they tried last is told as
   *  theirs now, and what is to be told from then on is of whoever has it. */
  // canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
  taken_over: {
    signed_in: {
      from: ["work", "login"],
      when: ["stands_for_login"],
      to: "login",
      look: "untold",
      sets: { ...FROM_THE_START, there: false, untold: null },
      ...HANDED_ON,
      lets: ["bytes", "loads"],
    },
    its_turn: {
      from: ["due", "work"],
      to: "due",
      waits: "kept",
      look: "untold",
      sets: { ...FROM_THE_START, there: false, untold: null },
      ...HANDED_ON,
      lets: ["bytes", "loads"],
    },
    parts_signed_in: {
      from: ["work_parts", "login_parts"],
      when: ["stands_for_login"],
      to: "login",
      sets: { visit: null, there: false },
      ...HANDED_ON,
    },
    parts: {
      from: ["due_parts", "work_parts"],
      to: "due",
      waits: "kept",
      sets: { visit: null, there: false },
      ...HANDED_ON,
    },
  },
  /** A run's, whose day is over, and at which no call is any more. What it waited for is told with it. */
  // canon:3n1hvc — An assistant run waiting on an expiring request is woken once, on the alarm that expires it
  expired: {
    nothing_in: {
      from: NOTHING_IN,
      to: "expired",
      counts: "all",
      lets: ["bytes", "loads"],
      browser: "kept",
      look: "untold",
    },
    parts: { from: ["login_parts", "work_parts"], ...NO_MORE_PARTS },
  },
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  address_cut: {
    nothing_in: {
      from: NOTHING_IN,
      to: "withdrawn",
      counts: "all",
      lets: ["bytes", "loads"],
      takes: ["address", "address_norm"],
      sets: { cut: true },
      look: "untold",
    },
    parts: {
      from: PARTS,
      ...NO_MORE_PARTS,
      lets: ["loads"],
      takes: ["address", "address_norm"],
      sets: { cut: true },
      givesUp: "address_cut_back",
    },
    over: {
      from: ["captured", "refused", "expired", "withdrawn"],
      to: "same",
      lets: ["loads"],
      takes: ["address", "address_norm", "refusal"],
      sets: { cut: true },
    },
  },
  /** Its page was cut at another address, and what the call has in hand would write that back. Nothing went wrong. */
  page_cut: {
    signed_in: { from: ["work_parts"], when: ["stands_for_login"], to: "login", counts: { visit: "none" }, item: true },
    its_turn: { from: ["work_parts"], to: "due", waits: "now", counts: { visit: "none" } },
  },
  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  document_gone: {
    end_kept: {
      from: [...PARTS, "captured", "withdrawn"],
      when: ["end_is_told"],
      to: "gone",
      lets: ["loads"],
      givesUp: "fetch_failed",
    },
    removed: {
      from: [...PARTS, "captured", "withdrawn"],
      to: "none",
      lets: ["loads"],
      givesUp: "fetch_failed",
    },
  },
  /** The document its source called unchanged is no more. */
  unchanged_gone: { asked_again: { from: ["due", "work"], to: "same", sets: { step: "fetch", served: null } } },
} as const satisfies { readonly [E in Happening]: Readonly<Record<string, Line>> };

// ---- what a line makes of a row ----

/** The event's line that fits, and what it makes of the request's columns: `null` where it leaves no request. `ends`:
 *  this is its end, for whoever reads the feed of ends. `ended`: the attempt whose coming out the log is told of by a
 *  line that looks (`attempt`), `null` where that is the call's own, which asked its source nothing. `owed`: the
 *  attempt that the log is told of beside that, as it was kept. Its place in that feed, and what of its files, its
 *  page's plan and the log goes with the line, are for whoever writes it. */
export type Moved = {
  readonly name: string;
  readonly line: Line;
  readonly ends: boolean;
  readonly ended: UntoldLook | null;
  readonly owed: UntoldLook | null;
  readonly to: Partial<RequestRow> | null;
};

const later = (now: number, milliseconds: number): Instant => instantAt(now + milliseconds, "millisecond");
const NO_CLAIM = { claim_mark: null, claim_until: null, trying: null } as const;
/** What a request that is over keeps nothing of. */
const OVER = {
  ...NO_CLAIM,
  until_at: null,
  visit: null,
  served: null,
  tries: null,
  sign_place: null,
  untold: null,
} as const satisfies Partial<RequestRow>;
/** What is left of a request whose document was expunged: that it ended, how, and who asked. */
const ONLY_ITS_END = {
  ...OVER,
  state: "captured",
  refusal: null,
  browser: null,
  address: "",
  address_norm: "",
  document: null,
  arrived: null,
  question: null,
  project: null,
  run_project: null,
  weighing: null,
  formats: null,
  look: null,
  expires: null,
  cut: true,
} as const satisfies Partial<RequestRow>;
/** What a request's end was. One whose document came in ended so, whatever became of the rest of it. */
export const endTold = (row: RequestRow): RequestRow["state"] => {
  if (row.document !== null) return "captured";
  const at = placeOf(row);
  return at === "refused" || at === "expired" || at === "withdrawn" ? at : (row.end_was ?? row.state);
};

/** Each count as the line leaves it, those that are none left out. */
function countsAfter(row: RequestRow, counts: Line["counts"]): RequestRow["tries"] {
  if (counts === "all") return null;
  const tries: Record<string, number> = { ...row.tries };
  for (const [named, becomes] of Object.entries(counts ?? {})) {
    const count = named === "stopped" ? stopsAt(row) : (named as Count);
    if (count === null) continue;
    if (becomes === "none") delete tries[count];
    else tries[count] = (tries[count] ?? 0) + 1;
  }
  return Object.keys(tries).length === 0 ? null : tries;
}
/** What is known of the attempt of the call that is at a request, as something happens to that. `mayHaveAsked`: whether
 *  it may have asked the source, which it may wherever nothing is said of it, but where its own look says that it didn't
 *  (`UntoldLook.held`), as once an archive answered it in the source's place, or where it goes on with that archive's
 *  copy. `met`: its look, where it is known what it met. */
export type Tried = { readonly mayHaveAsked?: boolean; readonly met?: UntoldLook | null };
/** Whether the source may have been asked, by what an answer of fetch's says outright. Nothing is read from what it was
 *  refused for, and an archive asked in the source's place is not the source. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
export const mayHaveAsked = ({ source }: SaysAsked): boolean => source.asked !== "no";
/** Whether the step a request is at asks its source for the document; the others go on with what was fetched. */
export const asksSource = ({ step }: Pick<RequestRow, "step">): boolean => step === "fetch" || step === "render";
/** Which attempt of a request is the one to tell the log of, by its look, of those that nobody was told of: the last that
 *  may have asked the source, however it came out; and one that was held back before it asked only where there is none
 *  such. Nothing else says which it is, when it was made or who made it, for whatever the log is told of an attempt that
 *  brought nothing in.
 *
 *  At a step that asks the source, that is the attempt of the call at it now. One that goes on with what was fetched
 *  asks nobody, and the attempt is that which fetched it. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
export function attemptToTell(
  { step, trying, untold }: Pick<RequestRow, "step" | "trying" | "untold">,
  { mayHaveAsked = trying?.held !== true, met = null }: Tried,
): UntoldLook | null {
  const asks = asksSource({ step });
  if (!mayHaveAsked && (asks || met !== null))
    return met === null || (untold !== null && untold.held !== true) ? untold : { ...met, held: true };
  if (met !== null) return met;
  return asks ? (trying ?? untold) : (untold ?? trying);
}
/** From when it is due, where the line says so. */
function dueFrom(row: RequestRow, { waits, counts }: Line, { until }: Any, now: number): Instant {
  const at = (instant: Instant | null | undefined, soonest: number): Instant =>
    instant != null && Date.parse(instant) > soonest ? instant : later(soonest, 0);
  if (waits === "until") return at(until, now + MINUTE);
  if (waits === "kept") return at(row.until_at, now);
  if (waits === undefined || waits === "now") return later(now, 0);
  const [up] = Object.entries(counts === "all" ? {} : (counts ?? {})).filter(([, becomes]) => becomes === "up");
  const count = up?.[0] === "stopped" ? stopsAt(row) : ((up?.[0] ?? null) as Count | null);
  const times = count === null ? 0 : triesOf(row, count);
  return later(now, waits[Math.min(times, waits.length - 1)] ?? 0);
}
const restsAs = (row: RequestRow): "due" | "login" | "to_file" =>
  !signedIn(row) ? "due" : isForAlarm(row) ? "to_file" : "login";

/** The columns that say where a request stands, once it goes there. */
function standing(row: RequestRow, line: Line, given: Any, now: number): Partial<RequestRow> {
  const to = line.to === "rest" ? restsAs(row) : line.to;
  const said = {
    refusal: line.tells === undefined ? null : (given[line.tells] ?? null),
    browser:
      line.browser === "kept"
        ? row.browser
        : line.browser === "given"
          ? (given.browser ?? null)
          : (line.browser ?? null),
  };
  switch (to) {
    case "due":
      return {
        ...NO_CLAIM,
        ...said,
        state: row.document === null ? "waiting" : "captured",
        until_at: dueFrom(row, line, given, now),
      };
    case "to_file":
      return { ...NO_CLAIM, ...said, state: "working", until_at: dueFrom(row, line, given, now) };
    case "login":
      return { ...NO_CLAIM, ...said, state: "needs_login", until_at: null };
    case "work":
      // A document that is in keeps its word, whoever is at it: `captured`, or `needs_login` for its parts.
      if (row.document !== null) return { ...said, until_at: null };
      return { ...said, state: given.document == null ? "working" : "captured", until_at: null };
    case "captured":
    case "refused":
    case "expired":
    case "withdrawn":
      return { ...OVER, ...said, state: to };
    case "before":
      return asBefore(row, line, given, now);
    case "gone":
      return ONLY_ITS_END;
    default:
      return {};
  }
}
/** A request as it stood before a login was given that was refused before anybody was asked. What it had fetched was let
 *  go where it went on otherwise than with that, so it asks for that again; and a call that was at it lost its claim to
 *  this one, and leaves the rest to the next. */
function asBefore(row: RequestRow, line: Line, given: Any, now: number): Partial<RequestRow> {
  const { before } = given;
  if (before === undefined) throw new TypeError("capture: a login is refused of a request that was not there before");
  const { state, until_at, refusal, browser, tries, sign_place, public_only, expires } = before;
  const { ended_at, ended_unattended, end_was } = before;
  const was = { refusal, browser, tries, sign_place, public_only, expires, ended_at, ended_unattended, end_was };
  const at = placeOf(before);
  const rests = at === "work" ? standing(before, RESTS_NOW, {}, now) : { state, until_at };
  return { ...was, ...rests, ...(line.tells === "word" ? { refusal: given.word ?? null } : {}) };
}
const RESTS_NOW = { from: AT_WORK, to: "rest", waits: "now" } as const satisfies Line;

/** What an event makes of a request as it stands, `null` for one there is none of yet; or `null` where the table has no
 *  line for that. `away`: no call of its member's brought it about. `asked`: whether the call that is at the request may
 *  have asked its source, left out where that call doesn't say it (`Tried`). */
export function move<E extends Happening>(
  held: RequestRow | null,
  event: E,
  given: Given[E],
  { now, away, asked }: { readonly now: number; readonly away: boolean; readonly asked?: boolean },
): Moved | null {
  const lines: Readonly<Record<string, Line>> = LIFE[event];
  const brought: Any = { ...given, ...(asked === undefined ? {} : { mayHaveAsked: asked }) };
  const at = held === null ? "none" : placeOf(held);
  const row = held ?? NOT_YET;
  const found = Object.entries(lines).find(
    ([, { from, when = [] }]) => from.includes(at) && when.every((fact) => FACTS[fact](row, brought)),
  );
  if (found === undefined) return null;
  const [name, line] = found;
  const { to: goes, takes = [], sets = {}, lets = [], counts } = line;
  // What brought nothing in ends as it is over; and anything else, as its document comes.
  const ends = row.document === null && (brought.document != null || OVERS.has(goes));
  const last = attemptToTell(row, brought);
  const heldBack = asksSource(row) && !(asked ?? row.trying?.held !== true);
  // What an archive served in the place of its source ends as the attempt that fetched it, which asked the source nothing.
  const fetchedBy = asksSource(row) || row.served?.answer !== "served" ? null : (row.served.attempt ?? null);
  const looks = line.look === "attempt";
  // A call that says itself that it asked nobody ends so now; one that left no word did as it was made.
  const ownEnd = asked === undefined ? row.trying : null;
  const ended = !looks ? null : heldBack ? ownEnd : (fetchedBy ?? last);
  // Beside one that asked the source nothing and is told as it came out, the attempt it would else have hidden.
  const hides = looks && (heldBack || fetchedBy !== null) && row.untold?.held !== true;
  const owed = line.look === "untold" ? last : hides ? row.untold : null;
  if (goes === "none") return { name, line, ends, ended, owed, to: null };
  const stands = standing(row, line, brought, now);
  const waitsForMember = stands.state === "needs_login" && row.asked_by === "member" && away;
  const to: Partial<RequestRow> = {
    ...(line.attempt === undefined ? {} : { untold: last }),
    ...Object.fromEntries(takes.map((column) => [column, brought[column] ?? null])),
    ...sets,
    // The source is to be asked again, by the call that is at it.
    ...("step" in sets && sets.step === "fetch" && row.trying?.held === true ? { trying: unheld(row.trying) } : {}),
    ...(lets.includes("bytes") ? { served: null } : {}),
    ...(line.forgets === undefined
      ? {}
      : { sign_place: null, ...(row.document === null ? { public_only: null } : {}) }),
    ...(counts === undefined ? {} : { tries: countsAfter(row, counts) }),
    ...stands,
    ...(line.goesOn === true
      ? { ended_at: null, ended_unattended: false, end_was: row.end_n === null ? null : endTold(row) }
      : {}),
    ...(ends || (line.item === true && waitsForMember)
      ? { ended_at: later(now, 0), ended_unattended: line.item === true && away }
      : {}),
    // The end it comes to now is the one that is told.
    ...(ends ? { end_was: null } : {}),
  };
  return { name, line, ends, ended, owed, to };
}
const unheld = ({ look, who }: UntoldLook): UntoldLook => ({ look, who });
const OVERS: ReadonlySet<string> = new Set<Over>(["captured", "refused", "expired", "withdrawn"]);
const NOT_YET = {
  document: null,
  until_at: null,
  tries: null,
  asked_by: null,
  trying: null,
  untold: null,
} as unknown as RequestRow;

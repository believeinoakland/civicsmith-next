// An act as the member meets it: whether it is there, how it is pressed, what it would refuse, and what came of it.

import { actWords, removesForGood, type Said } from "@civicsmith/edge-words";
import type { ActNeeds, OpDescription } from "@civicsmith/kernel-ops";
import type { Given, Missing, Reading, RefusalCame, RefusalShown, SendStep, SignsIn, ViewPart } from "../contract.ts";
import { type Bearing, bearingAsked, bearingOf, isAnswered, sayBearing } from "./bearing.ts";
import { weightMark, weightMeans } from "./kit/marks.ts";
import { couldNotRead, refusal } from "./kit/states.ts";
import { type Came, mayPass, type Program, RETRIED, refusalFrom, refusalsFrom, saysSessionOver } from "./reach.ts";
import { type Tells, tellingAsked } from "./telling.ts";
import {
  type AnyActOptions,
  type Content,
  contentOf,
  element,
  guidance,
  icon,
  nothing,
  type Offers,
  type Phrase,
  parts,
  sayIt,
  several,
} from "./view.ts";
import {
  asAsked,
  asksReason,
  forGood,
  frictionOf,
  heldOnPhone,
  mayBeStep,
  mayGoUnsaid,
  neverUndoneHere,
  notTheirs,
  shownWeight,
} from "./weight.ts";

type Unread = Extract<Reading<unknown>, { readonly is: "refused" | "unreached" }>;
/** What is known of what an open act would refuse: its op has no dry run; it is being asked; something has to be given
 *  before it can be asked; it could not be read; or what came. */
type Foresight =
  | { readonly is: "none" | "asking" }
  | { readonly is: "missing"; readonly missing: Phrase }
  | { readonly is: "unread"; readonly reading: Unread }
  | { readonly is: "read"; readonly refusals: readonly RefusalCame[] };

/** Where one act stands on the screen before the member. */
type Standing = {
  open: boolean;
  busy: boolean;
  answered: "no" | "for_now" | "for_good";
  foresight: Foresight;
  /** Which dry run this is, so that what comes back for an earlier one is dropped. */
  look: number;
  /** The refusal; the op that refused, the act's own or a step's; and whether nothing was changed, which is not so once
   *  a step was done. */
  refused: { readonly came: RefusalCame; readonly op: OpDescription | null; readonly whole: boolean } | null;
  /** Whether a step was done that leaves something behind. Where the act is done too, a new standing takes this one's
   *  place. */
  partly: boolean;
  unreached: boolean;
  missing: Phrase | null;
  /** Whether that was found only once the act was under way, by what it does first: it can't be worked out anew. */
  missedLate: boolean;
  receipt: { readonly by: string; readonly at: string } | null;
  /** Of an act on a set, the items refused, each with why. */
  itemsRefused: readonly { readonly item: string; readonly refusal: RefusalCame }[];
  /** Of an act sent for each of several, how many were done of how many, where the program did not answer for one. */
  cut: { readonly done: number; readonly all: number } | null;
  reason: string;
  password: string;
  /** Whether the act was refused for want of the password, which its op asks by its arguments. */
  wantsPassword: boolean;
  /** What the member said of an act that removes something for good: whether that tells who a source is. It is kept as the
   *  act is refused, since it is sent again, and forgotten once it is done or left. */
  tells: Tells | null;
  /** The disputes of which the member has to say whether this act bears on them. */
  bearing: Bearing | null;
  /** What a hold was asked over at each such refusal of the act, where the refusal names it: the act itself may name a part
   *  alone, and may be refused over one thing after another, of which some answers are heard for a minute. */
  askedOver: readonly string[];
};
const begun = (): Standing => ({
  open: false,
  busy: false,
  answered: "no",
  foresight: { is: "none" },
  look: 0,
  refused: null,
  partly: false,
  unreached: false,
  missing: null,
  missedLate: false,
  receipt: null,
  itemsRefused: [],
  cut: null,
  reason: "",
  password: "",
  wantsPassword: false,
  tells: null,
  bearing: null,
  askedOver: [],
});

/** How long an answered button says so before it is ready again, in milliseconds. */
const ANSWERED_FOR = 2_000;
/** How long the member has to have given nothing more before a dry run is asked again. */
const SETTLED_AFTER = 400;

/** Where a step of an act was refused or not answered: the act stops there. */
class Stopped extends Error {
  readonly came: Exclude<Came, { readonly is: "read" }>;
  readonly op: OpDescription | null;
  constructor(name: string, came: Exclude<Came, { readonly is: "read" }>, op: OpDescription | null) {
    super(`a step of an act was not done: ${name}`);
    this.came = came;
    this.op = op;
  }
}

/** Lets a step go that was not done after an act that was: the act stands whatever came of it. */
const unlessStopped = (error: unknown): void => {
  if (!(error instanceof Stopped)) throw error;
};

/** What an act's answer gave of something the screen asks (`answers`), and how much the screen had asked as the act was
 *  sent. */
export type AlsoAnswered = NonNullable<ReturnType<NonNullable<AnyActOptions["answers"]>>> & { readonly since: number };

/** What the member did, by which everything is read again: an act, one of which a part was not done, or a look. */
export type Did = "act" | "part" | "look";

/** What the acts of one screen are pressed against. */
export type ActDesk = {
  readonly program: Program;
  readonly offers: () => Offers | null;
  readonly needsOf: (target: { readonly kind: string; readonly id: string }) => Reading<readonly ActNeeds[]>;
  readonly given: (own: { readonly reason: string; readonly password: string }) => Given;
  readonly phone: () => boolean;
  readonly moment: (at: string) => string;
  readonly redraw: () => void;
  /** After an act was answered: everything the screen reads is read again, but what the answer itself gave of it. */
  readonly settled: (also: AlsoAnswered | null, did: Did) => void;
  /** Whether a field of the screen's is for words of the member's own: a password never is. */
  readonly isForWords: (name: string) => boolean;
  /** Before that, what an act that changed something took from those fields, by their names. */
  readonly took: (words: ReadonlyMap<string, string>) => void;
  /** How much the screen has asked until now. */
  readonly asks: () => number;
  /** The same after an act that was not done though a step of it was; what the member typed in secret stays. */
  readonly reread: () => void;
  readonly sessionOver: () => void;
  readonly signedIn: (device: SignsIn, opens: string | null) => void;
  readonly signedOut: () => void;
  readonly pressed: (op: string, answered: boolean, key?: string) => void;
  readonly sound: (kind: "press" | "refused") => void;
  readonly later: (run: () => void, after: number) => void;
  /** What tells this screen's acts from those of another on the same page. */
  readonly screen: string;
};

const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null;
const textIn = (value: unknown, name: string): string | null => {
  const held = isObject(value) ? value[name] : null;
  return typeof held === "string" ? held : null;
};

/** What of a set was refused, as an answer given item by item says it. */
function refusedOf(written: unknown): Standing["itemsRefused"] {
  if (!Array.isArray(written)) return [];
  return written.flatMap((one: unknown) => {
    const item = textIn(one, "item");
    const outcome = isObject(one) ? one.outcome : null;
    const refusal = isObject(outcome) && outcome.ok === false ? refusalFrom(outcome) : null;
    return item === null || refusal === null ? [] : [{ item, refusal }];
  });
}

/** What the program wrote, as the answer to an act holds it. */
const writtenIn = (op: OpDescription, answer: unknown): unknown =>
  op.nature === "authored" && isObject(answer) ? answer.written : answer;

/** Whether an act that answers item by item did none of them: nothing was written, so nothing is told as recorded. */
// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
function didNone(op: OpDescription, answer: unknown): boolean {
  const written = writtenIn(op, answer);
  return (
    (op.applies === "proceed_and_report" || op.applies === "item_by_item") &&
    Array.isArray(written) &&
    written.length > 0 &&
    written.every((one: unknown) => isObject(one) && isObject(one.outcome) && one.outcome.ok === false)
  );
}

// canon:my39fm — A member can tell, before acting, which application mode an act has
const MODES: Readonly<Record<Exclude<OpDescription["applies"], "one">, Phrase>> = {
  all_or_nothing: "screen.shell.applies-all-or-nothing",
  proceed_and_report: "screen.shell.applies-proceed",
  item_by_item: "screen.shell.applies-item-by-item",
};

/** What the shell asks of the member for an act: a reason; their password, which its op asks for or takes among its
 *  arguments, and one that asks by its arguments is asked for only once the program said so; and at every removal for
 *  good whether what goes tells who a source is. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
const asksOf = (op: OpDescription, options: AnyActOptions, at: Standing) => ({
  reason: asksReason(op, options.reason),
  password: options.password === true || op.asksPassword === "always" || at.wantsPassword,
  warns: options.warns !== undefined,
  tells: removesForGood(op),
});

const sameWords = (one: readonly Phrase[], other: readonly Phrase[]): boolean =>
  JSON.stringify(one) === JSON.stringify(other);

const missingIn = (args: unknown): Phrase | null =>
  isObject(args) && "missing" in args ? ((args as Missing).missing as Phrase) : null;

export class Acts {
  readonly #desk: ActDesk;
  readonly #standing = new Map<string, Standing>();
  /** A number for each act, for the ids of its fields. */
  readonly #numbers = new Map<string, number>();
  /** The acts of the drawing under way, as the screen gives them in it. */
  readonly #drawn = new Map<
    string,
    { readonly op: OpDescription; readonly options: AnyActOptions; readonly opens: readonly Phrase[] }
  >();
  /** The objects of which this drawing has said that what their acts need could not be read. */
  readonly #unread = new Set<string>();

  constructor(desk: ActDesk) {
    this.#desk = desk;
  }

  #at(key: string): Standing {
    const held = this.#standing.get(key) ?? begun();
    this.#standing.set(key, held);
    return held;
  }

  /** Whether a member is in the middle of an act, so that nothing is drawn anew beneath them. */
  get underway(): boolean {
    return [...this.#standing.values()].some(({ open, busy }) => open || busy);
  }

  /** Whether an act stands open with a reason that the member wrote. */
  get holdsReason(): boolean {
    return [...this.#standing].some(([key, at]) => at.open && at.reason.trim() !== "" && this.#drawn.has(key));
  }

  /** Forgets the passwords typed, and what was said of sources, as the screen is taken away. */
  forgetSecrets(): void {
    for (const at of this.#standing.values()) Object.assign(at, { password: "", tells: null });
  }

  /** Begins a drawing of the screen: the acts drawn from here on are its own. */
  begin(): void {
    this.#drawn.clear();
    this.#unread.clear();
  }

  /** The member gave something more, by which what an open act would refuse may be another. */
  givenMore(): void {
    const lacking = [...this.#standing.values()].filter(({ missing }) => missing !== null);
    for (const at of lacking) if (at.missedLate) at.missing = null;
    if (
      lacking.length > 0 ||
      [...this.#drawn.values()].some(({ options, opens }) => !sameWords(opens, this.#forGood(options)))
    )
      this.#desk.redraw();
    for (const [key, at] of this.#standing) {
      if (!at.open || at.busy || at.foresight.is === "none") continue;
      at.look += 1;
      const { look } = at;
      if (at.foresight.is === "read" || at.foresight.is === "unread") {
        at.foresight = { is: "asking" };
        this.#desk.redraw();
      }
      this.#desk.later(() => {
        if (at.look === look) void this.#foresee(key);
      }, SETTLED_AFTER);
    }
  }

  /** What an act does for good here, with what the member has given, where its op doesn't everywhere. */
  #forGood(options: AnyActOptions): readonly Phrase[] {
    return options.forGood?.(this.#desk.given({ reason: "", password: "" })) ?? [];
  }

  /** Draws the act of that name in that place, or nothing where it is not the member's to take. */
  draw(name: string, options: AnyActOptions, place: string): Content {
    const offered = this.#desk.offers()?.get(name);
    if (offered === undefined) return nothing;
    const opens = this.#forGood(options);
    const weighed = asAsked(offered, options.reason);
    const op = opens.length === 0 ? weighed : neverUndoneHere(weighed);
    const labeled = typeof options.label === "string" ? options.label : (options.label?.key ?? "");
    const key = JSON.stringify([place, name, options.on ?? "", labeled, options.key ?? ""]);
    if (this.#drawn.has(key)) throw new Error(`two acts of ${name} stand alike on one screen: give one a key`);
    this.#drawn.set(key, { op, options, opens });
    const words = actWords(op);
    const label = options.label ?? words?.label;
    if (label === undefined) throw new Error(`the word list has no name for the act ${name}`);

    const does = several(
      words === null ? nothing : sayIt(words.does),
      ...[...opens, ...(options.warns ?? [])].flatMap((one) => [{ is: "text", text: " " } as const, sayIt(one)]),
    );
    const at = this.#standing.get(key);
    // What is missing is said as it is now, so that the line goes, or says what is next, as the member gives it.
    if (at !== undefined && at.missing !== null && !at.missedLate && !at.busy)
      at.missing = this.#judge(() => this.#lacking(at, op, options));
    const needs = this.#needsOf(op, options);
    const free = needs.is === "read" && needs.value?.length === 0;
    const larger = this.#desk.phone() && heldOnPhone(op, options.phone === "larger");
    // An act under way, or just done, keeps its button: what it wrote may be why it can't be taken again.
    if ((free && !larger) || at?.busy === true || (at !== undefined && at.answered !== "no"))
      return this.#button(key, op, options, label, does);

    const instead = this.#instead(op, options, label, needs, free ? does : null);
    const came = at === undefined ? [] : this.#cameOf(at, op, options);
    if (instead.length === 0 && came.length === 0) return nothing;
    return element(
      "span",
      { class: "mk-actwrap" },
      [
        element("div", { class: "cs-reason" }, instead.length === 0 ? [element("b", {}, [sayIt(label)])] : instead, {
          key: "instead",
        }),
        element("div", { class: "mk-slot" }, came, { key: "beside" }),
      ],
      { key },
    );
  }

  /** What stands in the place of an act's button: why the object as it stands would refuse it; that this could not be
   *  read; or where the act is finished, where `does` says what it does. Nothing where it is not the member's to take, or
   *  that is not known yet. */
  #instead(
    op: OpDescription,
    options: AnyActOptions,
    label: Phrase,
    needs: Reading<readonly RefusalCame[] | null>,
    does: Content | null,
  ): readonly Content[] {
    if (needs.is === "waiting") return [];
    if (needs.is !== "read") {
      if (needs.is === "refused" && notTheirs(needs.refusal.code)) return [];
      const object = `${op.target} ${options.on}`;
      if (this.#unread.has(object)) return [];
      this.#unread.add(object);
      return [contentOf(couldNotRead("screen.shell.acts-unread", needs))];
    }
    // canon:v00sb1 — A pre-flight that is a good guess is worse than none
    if (needs.value === null || needs.value.some(({ code }) => notTheirs(code))) return [];
    const named = element("b", {}, [sayIt(label)]);
    if (does === null) return [named, ...needs.value.map((one) => this.#refusal(op, options, one, false))];
    return [named, element("p", {}, [does]), element("p", {}, [sayIt("screen.shell.larger-screen")])];
  }

  /** What the object as it stands would have the act refuse; `null` where the act is not among those the object has for
   *  the caller. */
  #needsOf(op: OpDescription, options: AnyActOptions): Reading<readonly RefusalCame[] | null> {
    if (op.target === null || options.on === undefined) return { is: "read", value: [] };
    const needs = this.#desk.needsOf({ kind: op.target, id: options.on });
    if (needs.is !== "read") return needs;
    const own = needs.value.find((one) => one.op.name === op.name);
    return { is: "read", value: own === undefined ? null : refusalsFrom(own.refusals) };
  }

  #refusal(op: OpDescription | null, options: AnyActOptions, came: RefusalCame, act: boolean): Content {
    const names = options.names as RefusalShown["names"];
    return contentOf(refusal({ refusal: came, op, act, ...(names !== undefined && { names }) }));
  }

  #button(key: string, op: OpDescription, options: AnyActOptions, label: Phrase, does: Content): Content {
    const at = this.#at(key);
    const weight = shownWeight(op);
    const outside = op.weight?.effectOutside === true;
    // canon:4fd37n — Every act's button says what the act does and how it fits first, with its weight after
    // canon:zwsd4k — The scale is explained once, the first time a member opens a marked button's explanation
    const says = guidance(
      // An op that only reads has no words of its own for what it does.
      actWords(op) === null
        ? element("b", {}, [sayIt(label)])
        : several(element("b", {}, [sayIt(label)]), { is: "text", text: ": " }, does),
      ...(weight === "reversible" ? [] : [weightMeans(weight)]),
      ...(op.weight?.neverUndone === true ? [sayIt("mark.never-undone.means")] : []),
      ...(outside ? [sayIt("mark.outward.means")] : []),
      ...(op.applies !== "one"
        ? [sayIt(MODES[op.applies])]
        : options.every === undefined
          ? []
          : [sayIt(MODES.item_by_item)]),
    );
    const button = element(
      "button",
      {
        type: "button",
        class: "cs-btn",
        "data-act": op.name,
        "data-key": options.key ?? null,
        "data-tone": options.tone ?? null,
        "data-weighed": weight !== "reversible",
        "data-done": at.answered !== "no",
        "aria-busy": at.busy ? "true" : null,
        "aria-expanded": at.open ? "true" : null,
        disabled: at.answered === "for_good",
        "data-home": true,
      },
      [
        ...(options.icon === undefined ? [] : [icon(options.icon)]),
        ...(outside ? [icon("outward")] : []),
        sayIt(label),
        weightMark(weight),
      ],
      { key: "press", tip: says, on: { click: () => this.#press(key, op, options) } },
    );
    return element(
      "span",
      { class: "mk-actwrap" },
      [button, element("div", { class: "mk-slot" }, this.#beside(key, op, options, label, does), { key: "beside" })],
      { key },
    );
  }

  /** What came of an act: what is still missing, that it was not answered, the refusal, or the receipt. */
  #cameOf(at: Standing, op: OpDescription, options: AnyActOptions): readonly Content[] {
    return [
      ...(at.missing === null ? [] : [element("p", { class: "cs-state", role: "alert" }, [sayIt(at.missing)])]),
      ...(at.unreached
        ? [
            element("p", { class: "cs-state", "data-state": "failed", role: "alert" }, [
              sayIt("screen.shell.act-unanswered"),
            ]),
          ]
        : []),
      ...(at.refused === null ? [] : [this.#refusal(at.refused.op, options, at.refused.came, at.refused.whole)]),
      // canon:3y9hax — Every button answers a press in four states: pressed, working, answered, refused
      ...(at.partly && !at.busy
        ? [
            element("p", { class: "cs-state", "data-state": "failed", role: "alert" }, [
              sayIt("screen.shell.act-partly"),
            ]),
          ]
        : []),
      ...(at.cut === null
        ? []
        : [
            element("p", { class: "cs-state", "data-state": "failed", role: "alert" }, [
              sayIt({ key: "screen.shell.act-cut", values: at.cut } satisfies Said),
            ]),
          ]),
      ...at.itemsRefused.map(({ item, refusal: one }) => {
        const named = options.names?.(item) as ViewPart | undefined;
        return element("div", {}, [...parts(named), this.#refusal(op, options, one, false)]);
      }),
      ...(at.receipt === null
        ? []
        : [
            // canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
            element(
              "p",
              { class: "cs-state", "data-state": "done", role: "status", tabindex: "-1", "data-home": true },
              [
                sayIt({
                  key: "screen.shell.receipt",
                  values: { member: at.receipt.by, at: this.#desk.moment(at.receipt.at) },
                } satisfies Said),
              ],
            ),
          ]),
    ];
  }

  /** What an open act says of what it would refuse. */
  // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
  #foreseen(
    at: Standing,
    op: OpDescription,
    options: AnyActOptions,
    asks: { readonly reason: boolean; readonly password: boolean },
  ): readonly Content[] {
    const { foresight } = at;
    switch (foresight.is) {
      case "none":
        return [];
      case "asking":
        return [
          element("p", { class: "cs-state", "data-state": "loading", role: "status" }, [
            sayIt("screen.shell.foreseeing"),
          ]),
        ];
      case "missing":
        // Said from what the member has given by now, and not from when it was last asked.
        return at.missing === null && this.#judge(() => "missing" in this.#argsOf(at, options))
          ? [element("p", { class: "cs-state", role: "status" }, [sayIt(foresight.missing)])]
          : [];
      case "unread":
        return [contentOf(couldNotRead("screen.shell.unforeseen", foresight.reading))];
      case "read":
        // What the reason or the password would be refused for is not said before one is written.
        return foresight.refusals
          .filter(
            ({ code }) =>
              !(asks.reason && code.startsWith("reason_")) && !(asks.password && code.startsWith("password_")),
          )
          .map((one) => this.#refusal(op, options, one, false));
    }
  }

  /** What stands beside the button: the reason asked, the dialog, what it would refuse, or what came of it. */
  #beside(key: string, op: OpDescription, options: AnyActOptions, label: Phrase, does: Content): readonly Content[] {
    const at = this.#at(key);
    const asks = asksOf(op, options, at);
    const came = this.#cameOf(at, op, options);
    if (!at.open) return came;

    const number = this.#numbers.get(key) ?? this.#numbers.size + 1;
    this.#numbers.set(key, number);
    const id = `act-${this.#desk.screen}-${number}`;
    const close = (): void => this.#close(key);
    const typed = (name: "reason" | "password") => (_: Event, field: HTMLElement) => {
      at[name] = (field as HTMLInputElement).value;
      if (at.missing !== null) this.#desk.redraw();
    };
    const fields = [
      ...(at.bearing === null ? [] : [bearingAsked(at.bearing, id, () => this.#desk.redraw())]),
      ...(asks.tells
        ? [
            tellingAsked(at.tells, id, (tells) => {
              at.tells = tells;
              this.#desk.redraw();
            }),
          ]
        : []),
      ...(asks.reason
        ? [
            // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
            element("div", { class: "cs-field" }, [
              element("label", { for: `${id}-reason` }, [sayIt("screen.shell.reason")]),
              element("span", { class: "help", id: `${id}-help` }, [sayIt("screen.shell.reason-help")]),
              element(
                "textarea",
                {
                  id: `${id}-reason`,
                  class: "cs-input rec",
                  "aria-describedby": `${id}-help`,
                  "data-first": !asks.tells,
                  value: at.reason,
                },
                [],
                { key: "reason", on: { input: typed("reason") } },
              ),
            ]),
          ]
        : []),
      ...(asks.password
        ? [
            element("div", { class: "cs-field" }, [
              element("label", { for: `${id}-password` }, [sayIt("screen.shell.password")]),
              element("span", { class: "help", id: `${id}-why` }, [sayIt("screen.shell.password-why")]),
              element(
                "input",
                {
                  id: `${id}-password`,
                  class: "cs-input",
                  type: "password",
                  autocomplete: "current-password",
                  "aria-describedby": `${id}-why`,
                  "data-first": !asks.reason && !asks.tells,
                  value: at.password,
                },
                [],
                { key: "password", on: { input: typed("password") } },
              ),
            ]),
          ]
        : []),
    ];
    const go = element(
      "button",
      {
        type: "button",
        class: "cs-btn",
        "data-tone": "primary",
        "aria-busy": at.busy ? "true" : null,
        "data-confirms": op.name,
      },
      [sayIt(label)],
      { on: { click: () => void this.#send(key, op, options) } },
    );
    const leave = element(
      "button",
      { type: "button", class: "cs-btn", "data-tone": "quiet" },
      [sayIt("screen.shell.cancel")],
      {
        on: { click: close },
      },
    );
    const foreseen = this.#foreseen(at, op, options, asks);
    const keys = {
      keydown: (event: Event): void => {
        if ((event as KeyboardEvent).key !== "Escape") return;
        event.stopPropagation();
        close();
      },
    };
    if (frictionOf(op, asks) === "reason")
      return [
        element(
          "div",
          { class: "cs-reason", role: "group" },
          [...foreseen, ...fields, ...came, element("div", { class: "mk-acts" }, [go, leave])],
          {
            key: "open",
            on: keys,
          },
        ),
      ];
    const signed = op.weight?.rung === "attested";
    return [
      element(
        "div",
        {
          class: "cs-dialog",
          role: "dialog",
          "aria-labelledby": `${id}-title`,
          tabindex: "-1",
          "data-first": fields.length === 0,
        },
        [
          element("h2", { id: `${id}-title`, class: "mk-h2" }, [sayIt(label)]),
          element("div", { class: "ends" }, [
            element("p", {}, [does]),
            ...(shownWeight(op) === "reversible" ? [] : [element("p", {}, [weightMeans(shownWeight(op))])]),
            // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
            ...(op.weight?.effectOutside === true ? [element("p", {}, [sayIt("mark.outward.means")])] : []),
            ...(signed ? [element("p", {}, [sayIt("screen.shell.signs")])] : []),
          ]),
          ...foreseen,
          ...fields,
          ...came,
          element("div", { class: "mk-acts" }, [go, leave]),
        ],
        { key: "open", on: keys },
      ),
    ];
  }

  /** Leaves an open act. One that was sent goes on: what comes of it is told beside its button. */
  #close(key: string): void {
    const at = this.#at(key);
    if (at.busy) at.open = false;
    else this.#standing.set(key, begun());
    this.#desk.redraw();
  }

  #press(key: string, op: OpDescription, options: AnyActOptions): void {
    const at = this.#at(key);
    if (at.busy || at.answered === "for_good") return;
    this.#desk.sound("press");
    const asks = asksOf(op, options, at);
    if (frictionOf(op, asks) === "at_once") return void this.#send(key, op, options);
    if (at.open) return this.#close(key);
    this.#standing.set(key, { ...begun(), open: true, reason: at.reason });
    if (op.dryRun) void this.#foresee(key);
    this.#desk.redraw();
  }

  /** What the shell itself asks for an act and the member has not given; `null` where nothing. */
  #owed(at: Standing, op: OpDescription, options: AnyActOptions): Phrase | null {
    const asks = asksOf(op, options, at);
    if (asks.tells && at.tells === null) return "screen.shell.tells-needed";
    if (asks.reason && at.reason.trim() === "") return "screen.shell.reason-needed";
    if (asks.password && at.password === "") return "screen.shell.password-needed";
    return at.bearing !== null && !isAnswered(at.bearing) ? "screen.shell.bears-needed" : null;
  }
  /** Whether a screen is asked for an act's arguments while it is drawn, only to know what is missing. What it remembers
   *  at that draws nothing anew, or it would be asked again without end. */
  isJudging = false;
  #judge<T>(judges: () => T): T {
    this.isJudging = true;
    try {
      return judges();
    } finally {
      this.isJudging = false;
    }
  }
  /** That, or else what the screen says is missing. */
  #lacking(at: Standing, op: OpDescription, options: AnyActOptions): Phrase | null {
    const owed = this.#owed(at, op, options);
    if (owed !== null) return owed;
    const made = this.#argsOf(at, options);
    return "missing" in made ? made.missing : null;
  }

  /** The arguments of an act, or what is missing; whether the reason the member gave was taken for them, and what was
   *  taken from the screen's fields for words, by their names. */
  #argsOf(
    at: Standing,
    options: AnyActOptions,
  ):
    | {
        readonly args: unknown;
        readonly given: Given;
        readonly tookReason: () => boolean;
        readonly words: ReadonlyMap<string, string>;
      }
    | { readonly missing: Phrase } {
    let took = false;
    const words = new Map<string, string>();
    const { reason, password } = at;
    const own = this.#desk.given({ reason, password });
    const typed = (name: string): string => {
      const is = own.typed(name);
      if (this.#desk.isForWords(name)) words.set(name, is);
      return is;
    };
    const given = Object.defineProperty({ ...own, typed }, "reason", {
      get: () => {
        took = true;
        return reason;
      },
    }) as Given;
    const args: unknown = options.args(given);
    const missing = missingIn(args);
    return missing === null ? { args, given, tookReason: () => took, words } : { missing };
  }

  // canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
  async #foresee(key: string): Promise<void> {
    const [at, drawn] = [this.#standing.get(key), this.#drawn.get(key)];
    if (at === undefined || drawn === undefined || !at.open || at.busy) return;
    const { op, options } = drawn;
    at.look += 1;
    const { look } = at;
    const made = this.#argsOf(at, options);
    at.foresight = "missing" in made ? { is: "missing", missing: made.missing } : { is: "asking" };
    this.#desk.redraw();
    if ("missing" in made) return;
    const came = await this.#desk.program.foresee(op.name, made.args);
    if (this.#standing.get(key) !== at || at.look !== look) return;
    if (came.is === "refused" && saysSessionOver(came.refusal.code)) return this.#desk.sessionOver();
    if (came.is === "read" && Array.isArray(came.value))
      at.foresight = { is: "read", refusals: refusalsFrom(came.value) };
    else {
      at.foresight = {
        is: "unread",
        reading: came.is === "refused" ? { is: "refused", refusal: came.refusal, op } : { is: "unreached" },
      };
      if (came.is === "read" || mayPass(came))
        this.#desk.later(() => {
          if (at.look === look) void this.#foresee(key);
        }, RETRIED);
    }
    this.#desk.redraw();
  }

  /** Sends an act. Where something in the page breaks, that is a defect and is thrown on, but the member is told. */
  // canon:3y9hax — Every button answers a press in four states: pressed, working, answered, refused
  async #send(key: string, op: OpDescription, options: AnyActOptions): Promise<void> {
    const at = this.#at(key);
    if (at.busy) return;
    try {
      await this.#sending(key, at, op, options);
    } catch (error) {
      at.busy = false;
      // Once the act was answered, what is said of it stands in the place of this.
      if (this.#standing.get(key) === at) {
        at.refused = { came: { code: "failed" }, op: null, whole: false };
        this.#desk.pressed(op.name, false, options.key);
        this.#desk.sound("refused");
        if (at.partly) this.#desk.reread();
      }
      this.#desk.redraw();
      throw error;
    }
  }

  async #sending(key: string, at: Standing, op: OpDescription, options: AnyActOptions): Promise<void> {
    const asks = asksOf(op, options, at);
    at.refused = null;
    at.partly = false;
    at.unreached = false;
    at.receipt = null;
    at.itemsRefused = [];
    at.cut = null;
    at.missedLate = false;
    at.missing = this.#owed(at, op, options);
    const made = at.missing === null ? this.#argsOf(at, options) : null;
    if (made !== null && "missing" in made) at.missing = made.missing;
    if (made === null || "missing" in made) return this.#desk.redraw();
    const dropped = (): void => {
      if (asks.reason && !made.tookReason()) throw new Error("an act asked for a reason and dropped it");
    };
    if (options.first === undefined) dropped();
    at.busy = true;
    this.#desk.redraw();
    if (options.every !== undefined) {
      const every = options.every(made.args as never);
      return this.#sendEach(key, at, op, options, every, made.words);
    }
    let came: Came;
    let by: OpDescription | null = op;
    let whole = true;
    let since = 0;
    let args = made.args;
    try {
      if (options.first !== undefined) {
        args = await options.first(
          args as never,
          made.given,
          this.#stepping(mayBeStep, ({ weight }) => {
            whole = false;
            // A step on the ground of the member's own settings leaves nothing they would look for.
            if (weight !== null && (weight.rung !== null || weight.ground !== "own_settings")) at.partly = true;
          }),
        );
        dropped();
      }
      at.missing = missingIn(args);
      if (at.missing !== null) {
        at.missedLate = true;
        at.busy = false;
        if (at.partly) this.#desk.reread();
        return this.#desk.redraw();
      }
      if (at.bearing !== null) {
        const said = await sayBearing(this.#desk.program, at.bearing, [args, at.askedOver]);
        if (said.is !== "read") throw new Stopped(op.name, said, null);
        at.bearing = null;
      }
      since = this.#desk.asks();
      came = await this.#desk.program.send(
        op.name,
        args,
        options.bytes?.(made.given) ?? null,
        asks.password && (op.asksPassword !== "never" || at.wantsPassword) ? at.password : undefined,
        at.tells ?? undefined,
      );
      if (came.is === "read" && options.next !== undefined && !didNone(op, came.value))
        await (options.next as (...given: unknown[]) => Promise<void>)(
          came.value,
          made.given,
          this.#stepping(mayGoUnsaid, () => {}),
        ).catch(unlessStopped);
    } catch (error) {
      if (!(error instanceof Stopped)) throw error;
      ({ came, op: by } = error);
    }
    // Nothing was done: a member who was told of a dispute says first whether this bears on it, in the same form.
    if (came.is === "refused" && came.refusal.code === "hold_unknown" && by === op) {
      at.bearing = await bearingOf(this.#desk.program);
      if (at.bearing !== null) {
        at.askedOver = [...new Set([...at.askedOver, ...(came.refusal.items ?? [])])];
        at.busy = false;
        at.open = true;
        return this.#desk.redraw();
      }
    }
    // Kept where the answer itself couldn't be sent, since it is sent once more.
    if (at.bearing === null) at.askedOver = [];
    at.busy = false;
    const told = { op, by, whole, args, words: made.words, since: options.next === undefined ? since : null };
    this.#came(key, at, told, options, came);
  }

  /** Sends an act for each of several, and tells of them together: what was refused, and where the program stopped
   *  answering, how many were done. */
  // canon:c9w4tj — A refused item never silently drops out, and nothing in a set half-runs without saying so
  async #sendEach(
    key: string,
    at: Standing,
    op: OpDescription,
    options: AnyActOptions,
    every: readonly { readonly item: string; readonly args: unknown }[],
    words: ReadonlyMap<string, string>,
  ): Promise<void> {
    const refused: { readonly item: string; readonly refusal: RefusalCame }[] = [];
    let last: { readonly came: Came; readonly args: unknown } | null = null;
    let done = 0;
    let cut: Standing["cut"] = null;
    for (const { item, args } of every) {
      const came = await this.#desk.program.send(op.name, args, null, undefined, at.tells ?? undefined);
      if (came.is === "refused") {
        if (saysSessionOver(came.refusal.code)) {
          at.busy = false;
          return this.#desk.sessionOver();
        }
        refused.push({ item, refusal: came.refusal });
      } else if (came.is === "read") {
        last = { came, args };
        done += 1;
      } else {
        cut = { done, all: every.length };
        break;
      }
    }
    if (last !== null) await options.once?.(this.#stepping(mayGoUnsaid, () => {})).catch(unlessStopped);
    at.busy = false;
    if (last !== null)
      return this.#came(key, at, { op, by: op, whole: true, args: last.args, words, refused, cut }, options, last.came);
    at.itemsRefused = refused;
    at.cut = cut;
    this.#desk.pressed(op.name, false, options.key);
    this.#desk.sound("refused");
    this.#desk.redraw();
  }

  /** Sends a step of an act, one that `may` be sent there, and stops the act where it was not done. */
  // canon:t6q5xx — Friction is as low as it can be, and rises with the rung
  #stepping = (may: typeof mayBeStep, wrote: (op: OpDescription) => void): SendStep =>
    (async ({ name }: { readonly name: string }, args: unknown, bytes) => {
      const op = this.#desk.offers()?.get(name);
      if (op !== undefined && !may(op)) throw new Error(`${name} is an act of its own, never a step of another`);
      const came = await this.#desk.program.send(name, args, bytes ?? null);
      if (came.is !== "read") throw new Stopped(name, came, op ?? null);
      if (op?.nature === "authored") wrote(op);
      return came.value;
    }) as SendStep;

  #came(
    key: string,
    at: Standing,
    {
      op,
      by,
      whole,
      args,
      words,
      since = null,
      refused = null,
      cut = null,
    }: {
      readonly op: OpDescription;
      readonly by: OpDescription | null;
      readonly whole: boolean;
      readonly args: unknown;
      /** What was taken from the screen's fields for words, by their names. */
      readonly words: ReadonlyMap<string, string>;
      /** How much the screen had asked as the act was sent; of one sent for each of several, or with a step after
       *  it by which its answer may be old, it is not told. */
      readonly since?: number | null;
      /** Of an act sent for each of several: those refused, and where it was cut short. */
      readonly refused?: Standing["itemsRefused"] | null;
      readonly cut?: Standing["cut"];
    },
    options: AnyActOptions,
    came: Came,
  ): void {
    // Nothing was judged or done: the act opens, and asks for the password it turned out to need.
    if (came.is === "refused" && came.refusal.code === "password_required" && by === op && !at.wantsPassword) {
      at.wantsPassword = true;
      at.open = true;
      return this.#desk.redraw();
    }
    if (came.is !== "read") {
      if (came.is === "refused") at.refused = { came: came.refusal, op: by, whole };
      else at.unreached = true;
      at.password = "";
      if (came.is === "refused" && saysSessionOver(came.refusal.code)) return this.#desk.sessionOver();
      if (came.is === "refused" && by === op) options.refused?.(came.refusal);
      if (at.partly) this.#desk.reread();
      this.#desk.pressed(op.name, false, options.key);
      this.#desk.sound("refused");
      return this.#desk.redraw();
    }
    const written = writtenIn(op, came.value);
    // Every item was refused: what the member typed stays, and each says why beside it.
    if (didNone(op, came.value)) {
      at.itemsRefused = refusedOf(written);
      at.password = "";
      if (at.partly) this.#desk.reread();
      this.#desk.pressed(op.name, false, options.key);
      this.#desk.sound("refused");
      return this.#desk.redraw();
    }
    this.#desk.pressed(op.name, true, options.key);
    const [member, stamped] = [textIn(came.value, "by"), textIn(came.value, "at")];
    const now: Standing = {
      ...begun(),
      // What was for good on the object as it stood may be done again; what the op does for good may not.
      answered: op.nature === "look" ? "no" : forGood(this.#desk.offers()?.get(op.name) ?? op) ? "for_good" : "for_now",
      receipt: op.nature === "authored" && member !== null && stamped !== null ? { by: member, at: stamped } : null,
      itemsRefused: refused ?? refusedOf(written),
      cut,
    };
    this.#standing.set(key, now);
    // Before the screen goes on, which may be to another page. A look keeps nothing of what it was given.
    if (op.nature !== "look") this.#desk.took(words);
    if (now.answered === "for_now")
      this.#desk.later(() => {
        now.answered = "no";
        this.#desk.redraw();
      }, ANSWERED_FOR);
    if (options.signs !== undefined) {
      const signs = options.signs as SignsIn | ((args: unknown) => SignsIn);
      return this.#desk.signedIn(typeof signs === "string" ? signs : signs(args), options.opens ?? null);
    }
    if (options.ends === true) return this.#desk.signedOut();
    (options.then as ((answer: unknown) => void) | undefined)?.(came.value);
    const answers = options.answers as ((answer: unknown) => Omit<AlsoAnswered, "since"> | null) | undefined;
    const also = since === null ? null : (answers?.(came.value) ?? null);
    const isWhole = now.itemsRefused.length === 0 && cut === null;
    this.#desk.settled(
      also === null || since === null ? null : { ...also, since },
      op.nature === "look" ? "look" : isWhole ? "act" : "part",
    );
  }
}

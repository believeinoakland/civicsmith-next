// An act as the member meets it: whether it is there, how it is pressed, what it would refuse, and what came of it.

import { actWords, type Said } from "@civicsmith/edge-words";
import type { ActNeeds, OpDescription } from "@civicsmith/kernel-ops";
import type { Given, Reading, RefusalCame, RefusalShown, ViewPart } from "../contract.ts";
import { weightMark, weightMeans } from "./kit/marks.ts";
import { refusal } from "./kit/states.ts";
import { type Came, type Program, saysSessionOver } from "./reach.ts";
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
import { asksReason, forGood, frictionOf, heldOnPhone, notTheirs, shownWeight } from "./weight.ts";

/** Where one act stands on the screen before the member. */
type Standing = {
  open: boolean;
  /** Which press this is, so that what comes back for an earlier one is dropped. */
  press: number;
  busy: boolean;
  answered: "no" | "for_now" | "for_good";
  /** What a dry run says it would refuse. */
  foreseen: readonly RefusalCame[];
  refused: RefusalCame | null;
  unreached: boolean;
  missing: Phrase | null;
  receipt: { readonly by: string; readonly at: string } | null;
  /** Of an act on a set, the items refused, each with why. */
  itemsRefused: readonly { readonly item: string; readonly refusal: RefusalCame }[];
  reason: string;
  password: string;
};
const begun = (): Standing => ({
  open: false,
  press: 0,
  busy: false,
  answered: "no",
  foreseen: [],
  refused: null,
  unreached: false,
  missing: null,
  receipt: null,
  itemsRefused: [],
  reason: "",
  password: "",
});

/** How long an answered button says so before it is ready again, in milliseconds. */
const ANSWERED_FOR = 2_000;

/** What the acts of one screen are pressed against. */
export type ActDesk = {
  readonly program: Program;
  readonly offers: () => Offers | null;
  readonly needsOf: (target: { readonly kind: string; readonly id: string }) => Reading<readonly ActNeeds[]>;
  readonly given: (own: { readonly reason: string; readonly password: string }) => Given;
  readonly phone: () => boolean;
  readonly moment: (at: string) => string;
  readonly redraw: () => void;
  /** After an act was answered: everything the screen reads is read again. */
  readonly settled: (op: string) => void;
  readonly sessionOver: () => void;
  readonly signedIn: (device: "own_device" | "shared_device") => void;
  readonly pressed: (op: string, answered: boolean) => void;
  readonly sound: (kind: "press" | "refused") => void;
  readonly later: (run: () => void, after: number) => void;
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
    const code = textIn(outcome, "code");
    return item === null || code === null || !isObject(outcome) || outcome.ok !== false
      ? []
      : [{ item, refusal: { ...outcome, code } as RefusalCame }];
  });
}

// canon:my39fm — A member can tell, before acting, which application mode an act has
const MODES: Readonly<Record<Exclude<OpDescription["applies"], "one">, Phrase>> = {
  all_or_nothing: "screen.shell.applies-all-or-nothing",
  proceed_and_report: "screen.shell.applies-proceed",
  item_by_item: "screen.shell.applies-item-by-item",
};

export class Acts {
  readonly #desk: ActDesk;
  readonly #standing = new Map<string, Standing>();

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

  /** Forgets the passwords typed, as the screen is taken away. */
  forgetSecrets(): void {
    for (const at of this.#standing.values()) at.password = "";
  }

  /** Draws the act of that name, or nothing where it is not the member's to take. */
  draw(name: string, options: AnyActOptions): Content {
    const op = this.#desk.offers()?.get(name);
    if (op === undefined) return nothing;
    const key = `${name} ${options.on ?? ""} ${typeof options.label === "string" ? options.label : (options.label?.key ?? "")}`;
    const words = actWords(op);
    const label = options.label ?? words?.label;
    if (label === undefined) throw new Error(`the word list has no name for the act ${name}`);

    const refusals = this.#standingRefusals(op, options);
    // canon:v00sb1 — A pre-flight that is a good guess is worse than none
    if (refusals === null || refusals.some(({ code }) => notTheirs(code))) return nothing;
    const does = words === null ? nothing : sayIt(words.does);
    if (refusals.length > 0)
      return element(
        "div",
        { class: "cs-reason" },
        [element("b", {}, [sayIt(label)]), ...refusals.map((one) => this.#refusal(op, options, one, false))],
        { key },
      );
    if (this.#desk.phone() && heldOnPhone(op, options.phone === "larger"))
      return element(
        "div",
        { class: "cs-reason" },
        [
          element("b", {}, [sayIt(label)]),
          element("p", {}, [does]),
          element("p", {}, [sayIt("screen.shell.larger-screen")]),
        ],
        { key },
      );
    return this.#button(key, op, options, label, does);
  }

  /** What the object as it stands would have the act refuse; `null` while that is not known, or where the act is not
   *  among those the object has for the caller. */
  #standingRefusals(op: OpDescription, options: AnyActOptions): readonly RefusalCame[] | null {
    if (op.target === null || options.on === undefined) return [];
    const needs = this.#desk.needsOf({ kind: op.target, id: options.on });
    if (needs.is !== "read") return null;
    const own = needs.value.find((one) => one.op.name === op.name);
    return own === undefined ? null : (own.refusals as readonly RefusalCame[]);
  }

  #refusal(op: OpDescription, options: AnyActOptions, came: RefusalCame, act: boolean): Content {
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
      several(element("b", {}, [sayIt(label)]), { is: "text", text: ": " }, does),
      ...(weight === "reversible" ? [] : [weightMeans(weight)]),
      ...(op.weight?.neverUndone === true ? [sayIt("mark.never-undone.means")] : []),
      ...(outside ? [sayIt("mark.outward.means")] : []),
      ...(op.applies === "one" ? [] : [sayIt(MODES[op.applies])]),
    );
    const button = element(
      "button",
      {
        type: "button",
        class: "cs-btn",
        "data-act": op.name,
        "data-tone": options.tone ?? null,
        "data-weighed": weight !== "reversible",
        "data-done": at.answered !== "no",
        "aria-busy": at.busy ? "true" : null,
        "aria-expanded": at.open ? "true" : null,
        disabled: at.answered === "for_good",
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

  /** What stands beside the button: the reason asked, the dialog, what it would refuse, or what came of it. */
  #beside(key: string, op: OpDescription, options: AnyActOptions, label: Phrase, does: Content): readonly Content[] {
    const at = this.#at(key);
    const asks = { reason: asksReason(op, options.reason), password: options.password === true };
    const came: readonly Content[] = [
      ...(at.missing === null ? [] : [element("p", { class: "cs-state", role: "alert" }, [sayIt(at.missing)])]),
      ...(at.unreached
        ? [
            element("p", { class: "cs-state", "data-state": "failed", role: "alert" }, [
              sayIt("screen.shell.act-unanswered"),
            ]),
          ]
        : []),
      ...(at.refused === null ? [] : [this.#refusal(op, options, at.refused, true)]),
      ...at.itemsRefused.map(({ item, refusal: one }) => {
        const named = options.names?.(item) as ViewPart | undefined;
        return element("div", {}, [...parts(named), this.#refusal(op, options, one, false)]);
      }),
      ...(at.receipt === null
        ? []
        : [
            // canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
            element("p", { class: "cs-state", "data-state": "done", role: "status" }, [
              sayIt({
                key: "screen.shell.receipt",
                values: { member: at.receipt.by, at: this.#desk.moment(at.receipt.at) },
              } satisfies Said),
            ]),
          ]),
    ];
    if (!at.open) return came;

    const id = `act-${key.replace(/[^\w-]+/g, "-")}`;
    const close = (): void => this.#close(key);
    const typed = (name: "reason" | "password") => (_: Event, field: HTMLElement) => {
      at[name] = (field as HTMLInputElement).value;
    };
    const fields = [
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
                  "data-first": true,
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
                  "data-first": !asks.reason,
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
    // What the reason would be refused for is not said before one is written.
    const foreseen = at.foreseen
      .filter(({ code }) => !(asks.reason && code.startsWith("reason_")))
      .map((one) => this.#refusal(op, options, one, false));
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

  #close(key: string): void {
    this.#standing.set(key, begun());
    this.#desk.redraw();
  }

  #press(key: string, op: OpDescription, options: AnyActOptions): void {
    const at = this.#at(key);
    if (at.busy || at.answered === "for_good") return;
    this.#desk.sound("press");
    const asks = { reason: asksReason(op, options.reason), password: options.password === true };
    if (frictionOf(op, asks) === "at_once") return void this.#send(key, op, options);
    if (at.open) return this.#close(key);
    this.#standing.set(key, { ...begun(), open: true, press: at.press + 1 });
    if (op.dryRun) void this.#foresee(key, op, options);
    this.#desk.redraw();
  }

  #argsOf(
    at: Standing,
    options: AnyActOptions,
    reasonAsked: boolean,
  ): { readonly args: unknown } | { readonly missing: Phrase } {
    let taken = false;
    const { reason, password } = at;
    const given = this.#desk.given({ reason, password });
    const watched = Object.defineProperty({ ...given }, "reason", {
      get: () => {
        taken = true;
        return reason;
      },
    }) as Given;
    const args: unknown = options.args(watched);
    const missing = isObject(args) && "missing" in args ? (args.missing as Phrase) : null;
    if (missing !== null) return { missing };
    if (reasonAsked && !taken) throw new Error("an act asked for a reason and dropped it");
    return { args };
  }

  // canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
  async #foresee(key: string, op: OpDescription, options: AnyActOptions): Promise<void> {
    const at = this.#at(key);
    const made = this.#argsOf(at, options, asksReason(op, options.reason));
    if ("missing" in made) return;
    const came = await this.#desk.program.foresee(op.name, made.args);
    if (this.#standing.get(key) !== at || came.is !== "read" || !Array.isArray(came.value)) return;
    at.foreseen = came.value.filter((one) => textIn(one, "code") !== null) as readonly RefusalCame[];
    this.#desk.redraw();
  }

  async #send(key: string, op: OpDescription, options: AnyActOptions): Promise<void> {
    const at = this.#at(key);
    if (at.busy) return;
    const reasonAsked = asksReason(op, options.reason);
    at.refused = null;
    at.unreached = false;
    at.receipt = null;
    at.itemsRefused = [];
    at.missing =
      reasonAsked && at.reason.trim() === ""
        ? "screen.shell.reason-needed"
        : options.password === true && at.password === ""
          ? "screen.shell.password-needed"
          : null;
    const made = at.missing === null ? this.#argsOf(at, options, reasonAsked) : null;
    if (made !== null && "missing" in made) at.missing = made.missing;
    if (made === null || "missing" in made) return this.#desk.redraw();
    at.busy = true;
    this.#desk.redraw();
    const file = options.bytes?.(this.#desk.given({ reason: at.reason, password: at.password })) ?? null;
    const came = await this.#desk.program.send(op.name, made.args, file);
    at.busy = false;
    this.#came(key, at, op, options, came);
  }

  #came(key: string, at: Standing, op: OpDescription, options: AnyActOptions, came: Came): void {
    if (came.is === "refused" && saysSessionOver(came.refusal.code)) return this.#desk.sessionOver();
    this.#desk.pressed(op.name, came.is === "read");
    if (came.is !== "read") {
      if (came.is === "refused") at.refused = came.refusal;
      else at.unreached = true;
      at.password = "";
      this.#desk.sound("refused");
      return this.#desk.redraw();
    }
    const written = op.nature === "authored" && isObject(came.value) ? came.value.written : came.value;
    const [by, stamped] = [textIn(came.value, "by"), textIn(came.value, "at")];
    const good = forGood(op);
    const now: Standing = {
      ...begun(),
      press: at.press + 1,
      answered: op.nature === "look" ? "no" : good ? "for_good" : "for_now",
      receipt: op.nature === "authored" && by !== null && stamped !== null ? { by, at: stamped } : null,
      itemsRefused: refusedOf(written),
    };
    this.#standing.set(key, now);
    if (now.answered === "for_now")
      this.#desk.later(() => {
        now.answered = "no";
        this.#desk.redraw();
      }, ANSWERED_FOR);
    if (options.signs !== undefined) return this.#desk.signedIn(options.signs);
    (options.then as ((answer: unknown) => void) | undefined)?.(came.value);
    this.#desk.settled(op.name);
  }
}

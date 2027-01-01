// What a member has typed, chosen, ticked and picked on the screen before them, and the fields and tables drawn from it.
// It lives in the page's memory alone, and goes when the member leaves the screen.

import type {
  Choice,
  Column,
  FieldOptions,
  Given,
  HoldParts,
  PressOptions,
  RowsOptions,
  TableOptions,
  ToKeep,
} from "../contract.ts";
import { row } from "./kit/layout.ts";
import { undetermined as undeterminedMark } from "./kit/marks.ts";
import { empty } from "./kit/states.ts";
import {
  type Content,
  contentOf,
  element,
  guidance,
  helpOf,
  icon,
  made,
  mark,
  type Phrase,
  parts,
  placed,
  sayIt,
  saysNothing,
  several,
  unlinked,
} from "./view.ts";

type TableState = {
  readonly open: Set<string>;
  readonly picked: Set<string>;
  sorted: { readonly column: number; readonly down: boolean } | null;
  onlyUndetermined: boolean;
};

/** A cell that is undetermined: its column, and why. */
type Gap = { readonly column: number; readonly heading: Phrase; readonly why: readonly Content[] };

const PHOTO = "image/*";
/** What a drawing holds that may be lost as the member leaves: the texts shown only now; and the fields for words of the
 *  member's own, each with what it began with. */
type Losable = { readonly once: Set<string>; readonly words: Map<string, string> };
const losable = (): Losable => ({ once: new Set(), words: new Map() });

/** How long after the last key somebody is taken to have paused, in milliseconds. */
const PAUSED = 500;

/** Several sentences, one after another. */
const sentences = (all: readonly Phrase[]): readonly Content[] =>
  all.flatMap((one, index) => (index === 0 ? [sayIt(one)] : [{ is: "text", text: " " } as const, sayIt(one)]));

export class GivenHere {
  readonly #redraw: () => void;
  readonly #typed = new Map<string, string>();
  readonly #chosen = new Map<string, string>();
  readonly #ticked = new Map<string, Set<string>>();
  readonly #files = new Map<string, File>();
  /** The fields whose draft the member kept or changed. */
  readonly #theirs = new Set<string>();
  /** The fields drawn with somebody else's words, with those words, as last drawn. */
  readonly #drafts = new Map<string, string>();
  readonly #tables = new Map<string, TableState>();
  readonly #changed: () => void;
  /** Of each line that is told once its member pauses, the wait that is running. */
  readonly #pauses = new Map<string, ReturnType<typeof setTimeout>>();
  /** What each such line is to tell, as it was drawn last: a drawing between the last key and the pause may stand on what
   *  the member has given since, which the one they typed in doesn't know of. */
  readonly #paused = new Map<string, (value: string) => void>();
  /** The text that was copied last, whose button says so. */
  #copied: string | null = null;
  /** What of this may be lost: as the page stands, and as it is being drawn. */
  #stands = losable();
  #drawn = losable();
  /** The texts shown only now that the member has taken with them, for as long as they stand there. */
  readonly #taken = new Set<string>();
  /** What an answered act took from each field for words. */
  readonly #kept = new Map<string, string>();
  /** The middle each wide picture was last brought to: from then on where it stands is the member's. */
  readonly #middles = new WeakMap<Element, string>();
  /** What the member asked to be brought to, once it is drawn. */
  #sought: string | null = null;
  /** The row that is lit, to which the member was brought. */
  #lit: Element | null = null;

  /** Takes what draws the screen again, and what is told each time the member gives something. */
  constructor(redraw: () => void, changed: () => void) {
    this.#redraw = redraw;
    this.#changed = changed;
  }

  /** Begins a drawing of the screen. */
  begin(): void {
    this.#drawn = losable();
  }

  /** Whether a text stands here that is shown only now, which the member neither copied nor saved. */
  get holdsOnce(): boolean {
    return [...this.#stands.once].some((text) => !this.#taken.has(text));
  }
  /** Whether a field that stands here holds words that the member wrote and no answered act took. */
  get holdsWords(): boolean {
    return [...this.#stands.words].some(([name, starts]) => {
      const now = this.#typed.get(name) ?? "";
      return this.#theirs.has(name) && now.trim() !== "" && now !== starts && now !== this.#kept.get(name);
    });
  }
  /** Whether a field of that name stands here for words of the member's own, which a password never is. */
  isForWords(name: string): boolean {
    return this.#stands.words.has(name);
  }
  /** Notes what an answered act took of those, by the names of the fields. */
  took(words: ReadonlyMap<string, string>): void {
    for (const [name, is] of words) this.#kept.set(name, is);
  }

  /** Puts right what a drawing cannot say, in the part of the page this screen is drawn in: a field drawn anew holds the
   *  file chosen in it, a picture wider than its place stands at its middle, and the member is brought to what they asked
   *  for, and to a row as it is lit. */
  settle(within: ParentNode, window: Window & typeof globalThis): void {
    this.#stands = this.#drawn;
    for (const text of this.#taken) if (!this.#stands.once.has(text)) this.#taken.delete(text);
    for (const [name, file] of this.#files) {
      const input = within.querySelector<HTMLInputElement>(`#${window.CSS.escape(`field-${name}`)}`);
      if (input?.type !== "file" || input.files?.length !== 0) continue;
      const held = new window.DataTransfer();
      held.items.add(file);
      input.files = held.files;
    }
    this.center(within);
    const lit = within.querySelector<HTMLElement>(".cs-row[aria-current]");
    if (lit !== this.#lit) {
      lit?.scrollIntoView({ block: "nearest" });
      if (lit?.matches("[data-brings]")) lit.focus({ preventScroll: true });
    }
    this.#lit = lit;
    if (this.#sought === null) return;
    const sought = [...within.querySelectorAll<HTMLElement>("[data-item]")].find(
      (one) => one.dataset.item === this.#sought,
    );
    this.#sought = null;
    sought?.scrollIntoView({ block: "nearest" });
    sought?.focus({ preventScroll: true });
  }

  /** Brings each picture wider than its place, in a part of the page, to its middle, once. One in a closed fold has no
   *  width yet, and is brought there as the fold opens. */
  center(within: ParentNode): void {
    for (const wide of within.querySelectorAll<HTMLElement>("[data-middle]")) {
      const middle = wide.dataset.middle ?? "";
      if (wide.clientWidth === 0 || this.#middles.get(wide) === middle) continue;
      this.#middles.set(wide, middle);
      wide.scrollLeft = Number.parseFloat(middle) - wide.clientWidth / 2;
    }
  }

  /** Whether what stands in a field is somebody else's draft, which the member has neither kept nor changed. Words the
   *  member wrote before a draft came are theirs, and stay. */
  // canon:g0dss1 — In descriptive own-words fields a labeled draft may be offered, and is the member's only when kept or edited
  #drafted(name: string, starts: string, draft: boolean): boolean {
    const before = this.#drafts.get(name);
    if (!draft) {
      this.#drafts.delete(name);
      if (before !== undefined && !this.#theirs.has(name)) this.#typed.delete(name);
      return false;
    }
    this.#drafts.set(name, starts);
    if (before === undefined && (this.#typed.get(name) ?? "") === "") this.#theirs.delete(name);
    if (this.#theirs.has(name)) return false;
    if (before !== starts) this.#typed.set(name, starts);
    return true;
  }

  given(own: { readonly reason: string; readonly password: string }): Given {
    return {
      ...own,
      typed: (name) => (this.#drafts.has(name) && !this.#theirs.has(name) ? "" : (this.#typed.get(name) ?? "")),
      chosen: (name) => this.#chosen.get(name) ?? null,
      ticked: (name) => [...(this.#ticked.get(name) ?? [])],
      file: (name) => this.#files.get(name) ?? null,
      picked: (name) => [...(this.#tables.get(name)?.picked ?? [])],
    };
  }

  /** Forgets the passwords typed, once they were sent or the screen is taken away. */
  forgetSecrets(names: Iterable<string> = this.#secrets): void {
    for (const name of names) this.#typed.delete(name);
  }
  readonly #secrets = new Set<string>();

  // ---- fields ----

  field(options: FieldOptions): Content {
    const { name, label, takes, most, starts, draft } = options;
    const help = helpOf(options.help);
    const id = `field-${name}`;
    const helped = help.length === 0 ? null : `${id}-help`;
    const words = [
      element("label", { for: id }, [sayIt(label)]),
      ...(helped === null ? [] : [element("span", { class: "help", id: helped }, sentences(help))]),
    ];
    if (typeof takes === "object" && !("file" in takes))
      return "one" in takes
        ? this.#choices(options, takes.one, "radio")
        : this.#choices(options, takes.any, "checkbox");
    const drafted = this.#drafted(name, starts ?? "", draft !== undefined);
    if (starts !== undefined && !this.#typed.has(name)) this.#typed.set(name, starts);
    if (takes === "password") this.#secrets.add(name);
    if (takes === "lines" || (takes === "line" && options.ownWords === true)) this.#drawn.words.set(name, starts ?? "");
    if (options.paused === undefined || takes === "password") this.#paused.delete(name);
    else this.#paused.set(name, options.paused);

    const typed = (_: Event, field: HTMLElement): void => {
      this.#typed.set(name, (field as HTMLInputElement).value);
      this.#theirs.add(name);
      if (this.#paused.has(name)) {
        const { value } = field as HTMLInputElement;
        clearTimeout(this.#pauses.get(name));
        this.#pauses.set(
          name,
          setTimeout(() => {
            // One that has gone from the page tells nothing: its last drawing knows nothing of what took it away.
            if (field.ownerDocument.getElementById(id) !== null) this.#paused.get(name)?.(value);
          }, PAUSED),
        );
      }
      if (drafted) this.#redraw();
      this.#changed();
    };
    const shared = {
      id,
      class: `cs-input${options.ownWords === true ? " rec" : ""}${drafted ? " cs-draft" : ""}`,
      // The field says that it holds a draft, and whose, to someone who can't see its edge.
      "aria-describedby": [helped, drafted ? `${id}-draft` : null].filter((one) => one !== null).join(" ") || null,
      "data-home": true,
      maxlength: most ?? null,
      list: options.suggests === undefined ? null : `${id}-list`,
      autocomplete: options.autocomplete ?? null,
    };
    const file = typeof takes === "object" || takes === "photo";
    const input = file
      ? element(
          "input",
          {
            ...shared,
            type: "file",
            accept: typeof takes === "object" ? takes.file : PHOTO,
            capture: takes === "photo" ? "environment" : null,
          },
          [],
          {
            key: "input",
            on: {
              change: (_, field) => {
                const chosen = (field as HTMLInputElement).files?.[0];
                if (chosen === undefined) this.#files.delete(name);
                else this.#files.set(name, chosen);
                this.#redraw();
                this.#changed();
              },
            },
          },
        )
      : element(
          takes === "lines" ? "textarea" : "input",
          {
            ...shared,
            type: takes === "lines" ? null : takes === "line" ? "text" : takes === "day" ? "date" : takes,
            value: this.#typed.get(name) ?? "",
          },
          [],
          { key: "input", on: { input: typed } },
        );
    const [labeled, ...helps] = words;
    return element(
      "div",
      { class: "cs-field" },
      [
        ...(file ? [this.#dropped(name, label, input), ...helps] : [labeled as Content, ...helps, input]),
        ...(options.suggests === undefined
          ? []
          : [
              element(
                "datalist",
                { id: `${id}-list` },
                options.suggests.map(({ value, words: shown }) =>
                  element("option", { value }, [contentOf(shown)], { key: value }),
                ),
                { key: "list" },
              ),
            ]),
        ...(drafted
          ? [
              element("span", { class: "cs-draftlabel", id: `${id}-draft` }, [icon("machine"), ...parts(draft)]),
              element(
                "button",
                { type: "button", class: "cs-btn", "data-tone": "quiet" },
                [sayIt("screen.shell.keep-draft")],
                {
                  on: {
                    click: () => {
                      this.#theirs.add(name);
                      this.#redraw();
                      this.#changed();
                    },
                  },
                },
              ),
            ]
          : []),
      ],
      { key: id },
    );
  }

  /** A file's field: the place it is dropped on or chosen from, which says what it takes, and then which it has. */
  #dropped(name: string, label: Phrase, input: Content): Content {
    const held = this.#files.get(name);
    return element("div", { class: "mk-drop", "data-held": held !== undefined }, [
      icon(held === undefined ? "add" : "document"),
      element("label", { for: `field-${name}` }, [
        sayIt(label),
        ...(held === undefined
          ? []
          : [{ is: "text", text: ": " } as const, element("b", {}, [{ is: "text", text: held.name }])]),
      ]),
      input,
    ]);
  }

  /** One of many, in a list that opens. Where nothing is chosen yet, it says so. */
  #menu({ name, label, help, atOnce }: FieldOptions, choices: readonly Choice[]): Content {
    const id = `field-${name}`;
    const helps = helpOf(help);
    const stands = atOnce?.stands ?? this.#chosen.get(name) ?? "";
    const none = !choices.some(({ value }) => value === stands);
    return element(
      "div",
      { class: "cs-field" },
      [
        element("label", { for: id }, [sayIt(label)]),
        ...(helps.length === 0 ? [] : [element("span", { class: "help", id: `${id}-help` }, sentences(helps))]),
        element(
          "select",
          {
            id,
            class: "cs-input",
            "aria-describedby": helps.length === 0 ? null : `${id}-help`,
            "data-home": true,
            value: none ? "" : stands,
          },
          [
            ...(none ? [element("option", { value: "" }, [sayIt("screen.shell.choose")], { key: "" })] : []),
            ...choices.map(({ value, words }) => element("option", { value }, [contentOf(words)], { key: value })),
          ],
          {
            key: "input",
            on: {
              change: (_, field) => {
                const { value } = field as HTMLSelectElement;
                if (atOnce !== undefined) return atOnce.choose(value);
                if (value === "") this.#chosen.delete(name);
                else this.#chosen.set(name, value);
                this.#redraw();
                this.#changed();
              },
            },
          },
        ),
      ],
      { key: id },
    );
  }

  #choices(options: FieldOptions, choices: readonly Choice[], type: "radio" | "checkbox"): Content {
    const { name, label, atOnce } = options;
    if (options.choices === "menu" && type === "radio") return this.#menu(options, choices);
    const plain = options.choices === "plain";
    const help = helpOf(options.help);
    const ticked = this.#ticked.get(name) ?? new Set(options.held);
    this.#ticked.set(name, ticked);
    const isOn = (value: string): boolean =>
      type === "checkbox" ? ticked.has(value) : (atOnce?.stands ?? this.#chosen.get(name)) === value;
    const helped = help.length === 0 ? null : `field-${name}-help`;
    return element(
      "fieldset",
      { class: plain ? "mk-checks" : "cs-choice", "aria-describedby": helped },
      [
        element("legend", {}, [sayIt(label)]),
        ...(helped === null ? [] : [element("span", { class: "help", id: helped }, sentences(help))]),
        ...choices.map(({ value, words, means }) =>
          element(
            "label",
            {},
            [
              element("input", { type, name: `field-${name}`, checked: isOn(value) }, [], {
                key: "input",
                on: {
                  change: (_, field) => {
                    const on = (field as HTMLInputElement).checked;
                    if (atOnce !== undefined) return atOnce.choose(value);
                    if (type === "radio") this.#chosen.set(name, value);
                    else if (on) ticked.add(value);
                    else ticked.delete(value);
                    this.#redraw();
                    this.#changed();
                  },
                },
              }),
              ...(plain
                ? [
                    element("span", {}, [
                      contentOf(words),
                      ...(means === undefined ? [] : [element("span", { class: "help" }, [sayIt(means)])]),
                    ]),
                  ]
                : [
                    element("span", { class: "t" }, [contentOf(words)]),
                    ...(means === undefined ? [] : [element("span", { class: "help" }, [sayIt(means)])]),
                  ]),
            ],
            { key: value },
          ),
        ),
      ],
      { key: `field-${name}` },
    );
  }

  // ---- what is no act ----

  /** The buttons that are working, by where each stands. */
  readonly #working = new Set<string>();

  // canon:3y9hax — Every button answers a press in four states: pressed, working, answered, refused
  press(options: PressOptions, place: string): Content {
    const { label, means, icon: drawn, tone, on, secret, opens, does } = options;
    const key = JSON.stringify([place, typeof label === "string" ? label : label.key, options.key ?? ""]);
    const busy = this.#working.has(key);
    const pressed = (): void => {
      if (this.#working.has(key)) return;
      const given = this.given({ reason: "", password: "" });
      const done = does({
        ...given,
        typed: (name) => (this.#secrets.has(name) && name !== secret ? "" : given.typed(name)),
      });
      const forget = (): void => {
        if (secret === undefined) return;
        this.forgetSecrets([secret]);
        this.#redraw();
      };
      if (done === undefined) return forget();
      this.#working.add(key);
      this.#redraw();
      void done.finally(() => {
        this.#working.delete(key);
        forget();
        this.#redraw();
      });
    };
    return element(
      "button",
      {
        type: "button",
        class: "cs-btn",
        "data-tone": tone ?? null,
        "data-pressed": true,
        "data-leads": opens?.map(({ name }) => name).join(" ") ?? null,
        "aria-pressed": on === undefined ? null : on ? "true" : "false",
        "aria-busy": busy ? "true" : null,
      },
      [...(drawn === undefined ? [] : [icon(drawn)]), sayIt(label)],
      { key, tip: guidance(sayIt(means)), on: { click: pressed } },
    );
  }

  // ---- what is taken away ----

  keep({ text, file, shown, once }: ToKeep): Content {
    if (once === true) this.#drawn.once.add(text);
    const taken = (): void => {
      if (this.#stands.once.has(text)) this.#taken.add(text);
    };
    const say = (copied: boolean) => (): void => {
      if (copied) taken();
      this.#copied = copied ? text : null;
      this.#redraw();
    };
    const copy = (_: Event, at: HTMLElement): void => {
      const clipboard = at.ownerDocument.defaultView?.navigator.clipboard;
      // A browser that lets no page copy leaves the text there to be marked by hand.
      if (clipboard === undefined) return say(false)();
      void clipboard.writeText(text).then(say(true), say(false));
    };
    const save = (_: Event, at: HTMLElement): void => {
      const page = at.ownerDocument;
      const address = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
      const leads = page.createElement("a");
      leads.href = address;
      leads.download = file ?? "";
      leads.click();
      taken();
      setTimeout(() => URL.revokeObjectURL(address), 1_000);
    };
    const copied = this.#copied === text;
    return element(
      "div",
      { class: shown === false ? null : "mk-keep" },
      [
        ...(shown === false ? [] : [element("pre", { class: "id", tabindex: "0" }, [{ is: "text", text }])]),
        element("div", { class: "mk-acts" }, [
          element(
            "button",
            { type: "button", class: "cs-btn", "data-done": copied },
            [sayIt(copied ? "screen.shell.copied" : "screen.shell.copy")],
            { on: { click: copy } },
          ),
          ...(file === undefined
            ? []
            : [
                element("button", { type: "button", class: "cs-btn" }, [sayIt("screen.shell.save-file")], {
                  on: { click: save },
                }),
              ]),
        ]),
      ],
      { key: `keep-${text}` },
    );
  }

  // ---- tables ----

  /** What the member has done with a table or a list, and nothing of what is no longer in it. */
  #tableOf(name: string, here: readonly string[]): TableState {
    const state = this.#tables.get(name) ?? {
      open: new Set(),
      picked: new Set(),
      sorted: null,
      onlyUndetermined: false,
    };
    this.#tables.set(name, state);
    for (const one of [...state.picked]) if (!here.includes(one)) state.picked.delete(one);
    return state;
  }

  table(options: TableOptions<unknown>, phone: boolean): Content {
    const { name, columns, key, panel, undetermined, hold } = options;
    if (options.rows.length === 0)
      return options.empty === undefined
        ? element("div", { class: "cs-state", "data-state": "empty" }, [sayIt("screen.shell.nothing-here")])
        : contentOf(options.empty);
    const state = this.#tableOf(name, options.rows.map(key));
    const act = (does: () => void) => ({
      click: (): void => {
        does();
        this.#redraw();
      },
    });

    /** What the columns say is undetermined of a row: which column, and why. */
    const gapsOf = (row: unknown): readonly Gap[] =>
      columns.flatMap((column, index) => {
        const why = parts(column.undetermined?.(row));
        return why.every(saysNothing) ? [] : [{ column: index, heading: column.heading, why }];
      });
    const unsettled = options.rows.filter((row) => undetermined?.(row) === true || gapsOf(row).length > 0);
    const rows = this.#sorted(state.onlyUndetermined ? unsettled : options.rows, columns, state);
    const sorts = (index: number): { readonly click: () => void } =>
      act(() => {
        const by = state.sorted?.column === index ? state.sorted : null;
        state.sorted = { column: index, down: by !== null && !by.down };
      });
    const heading = (column: Column<unknown>, index: number): Content => {
      const by = state.sorted?.column === index ? state.sorted : null;
      const says = guidance(
        ...(column.means === undefined ? [] : [sayIt(column.means)]),
        ...(column.sortedBy === undefined ? [] : [sayIt("screen.shell.sorts")]),
      );
      const label = sayIt(column.heading);
      return element(
        "th",
        {
          scope: "col",
          "aria-sort":
            column.sortedBy === undefined ? null : by === null ? "none" : by.down ? "descending" : "ascending",
        },
        [
          // On a phone the headings are out of sight, so what sorts stands above the cards instead.
          column.sortedBy === undefined || phone
            ? element("span", {}, [label], { tip: phone ? null : says })
            : element("button", { type: "button", class: "mk-sort" }, [label], { tip: says, on: sorts(index) }),
        ],
        { key: `c${index}` },
      );
    };
    const wide = columns.length + (hold === undefined ? 0 : 1);
    const rowOf = (row: unknown): readonly Content[] => {
      const id = key(row);
      const open = state.open.has(id);
      const [first, ...others] = columns;
      const named = parts(first.cell(row));
      const place = `${name}:${id}`;
      const gaps = gapsOf(row);
      const pick = element("td", { class: "mk-pickc" }, [this.#pick(state, id, named)]);
      // A name that leads somewhere can't lead there from inside the button: its card is the button's, its link the panel's.
      const { words, things } = unlinked(several(...named));
      const opens =
        panel === undefined
          ? named
          : [
              element(
                "button",
                { type: "button", class: "mk-open", "aria-expanded": open ? "true" : "false" },
                [words],
                {
                  tip: mark(...things.flatMap(({ card }) => card.lines), sayIt("screen.shell.opens-row")),
                  on: act(() => {
                    if (open) state.open.delete(id);
                    else state.open.add(id);
                  }),
                },
              ),
            ];
      const item = (column: number): string => JSON.stringify([name, id, column]);
      // canon:05dwjr — A row's name opens a panel beneath it: where it came from, what is undetermined, and every act on that row
      const cellOf = (column: Column<unknown>, index: number): readonly Content[] => {
        const gap = gaps.find((one) => one.column === index);
        if (gap === undefined) return parts(column.cell(row));
        const shown = contentOf(undeterminedMark(gap.why.map(made)));
        if (panel === undefined) return [shown];
        return [
          element(
            "button",
            { type: "button", class: "mk-gapbtn", "aria-expanded": open ? "true" : "false" },
            [unlinked(shown).words],
            {
              tip: guidance(sayIt("screen.shell.opens-gap")),
              on: act(() => {
                state.open.add(id);
                this.#sought = item(index);
              }),
            },
          ),
        ];
      };
      return [
        element(
          "tr",
          { class: "mk-r", "data-row": id, "data-pickless": phone && hold === undefined },
          [
            ...(hold === undefined ? [] : [pick]),
            element("td", {}, [placed(place, element("span", { class: "mk-rowname" }, opens))]),
            ...others.map((column, index) => {
              const held = cellOf(column, index + 1);
              const cell = held.length === 0 ? [] : [placed(place, ...held)];
              return element(
                "td",
                {
                  class: column.figures === true ? "num" : null,
                  "data-label": phone && cell.length > 0 ? { words: [sayIt(column.heading)] } : null,
                },
                phone ? [element("span", {}, cell)] : cell,
              );
            }),
          ],
          { key: `r${id}` },
        ),
        ...(open && panel !== undefined
          ? [
              element(
                "tr",
                { class: "mk-detail" },
                [
                  element("td", { colspan: wide }, [
                    placed(
                      place,
                      element("div", { class: "mk-detailbox" }, [
                        ...(things.length === 0 ? [] : [element("p", {}, things)]),
                        ...gaps.map(({ column, heading: of, why }) =>
                          element("div", { class: "mk-gapblock", "data-item": item(column), tabindex: "-1" }, [
                            element("b", {}, [sayIt(of)]),
                            contentOf(undeterminedMark(why.map(made))),
                          ]),
                        ),
                        ...parts(panel(row)),
                      ]),
                    ),
                  ]),
                ],
                { key: `d${id}` },
              ),
            ]
          : []),
      ];
    };
    return element(
      "div",
      { class: "tw" },
      [
        ...(phone && columns.some(({ sortedBy }) => sortedBy !== undefined)
          ? [
              element("div", { class: "mk-tablebar mk-sortrow", role: "group" }, [
                sayIt("screen.shell.sort-by"),
                ...columns.flatMap((column, index) =>
                  column.sortedBy === undefined
                    ? []
                    : [
                        element(
                          "button",
                          {
                            type: "button",
                            class: "cs-btn",
                            "data-tone": "quiet",
                            "aria-pressed": state.sorted?.column === index ? "true" : "false",
                          },
                          [sayIt(column.heading)],
                          { key: `s${index}`, tip: guidance(sayIt("screen.shell.sorts")), on: sorts(index) },
                        ),
                      ],
                ),
              ]),
            ]
          : []),
        // The filter's button stands while the filter holds, so that it can always be turned off.
        ...(unsettled.length === 0 && !state.onlyUndetermined
          ? []
          : [
              element("div", { class: "mk-tablebar" }, [
                element(
                  "button",
                  {
                    type: "button",
                    class: "cs-btn",
                    "data-tone": "quiet",
                    "aria-pressed": state.onlyUndetermined ? "true" : "false",
                  },
                  [sayIt({ key: "screen.shell.only-undetermined", values: { count: unsettled.length } })],
                  {
                    on: act(() => {
                      state.onlyUndetermined = !state.onlyUndetermined;
                    }),
                  },
                ),
              ]),
            ]),
        element("table", { class: "mk-table mk-rows" }, [
          element("thead", { class: phone ? "sr" : null }, [
            element("tr", {}, [
              ...(hold === undefined
                ? []
                : [
                    element("th", { class: "mk-pickc" }, [
                      element("span", { class: "sr" }, [sayIt("screen.shell.pick")]),
                    ]),
                  ]),
              ...columns.map(heading),
            ]),
          ]),
          element("tbody", {}, rows.flatMap(rowOf)),
        ]),
        ...(rows.length === 0 ? [contentOf(empty())] : []),
        ...(hold === undefined || state.picked.size === 0 ? [] : [placed(`${name}:held`, this.#hold(state, hold))]),
      ],
      { key: `table-${name}` },
    );
  }

  /** The box by which a row is picked, named by the row, in a label that makes a finger's target of what is around it. */
  // canon:2a6xf2 — Every button is at least 40 pixels tall and every phone target 44, and a focused control shows a verdigris ring
  #pick(state: TableState, id: string, named: readonly Content[]): Content {
    const box = element(
      "input",
      {
        type: "checkbox",
        class: "mk-pick",
        checked: state.picked.has(id),
        "aria-label": { words: [sayIt("screen.shell.pick"), { is: "text", text: " " }, ...named] },
      },
      [],
      {
        key: "pick",
        on: {
          change: (_, field) => {
            if ((field as HTMLInputElement).checked) state.picked.add(id);
            else state.picked.delete(id);
            this.#redraw();
            this.#changed();
          },
        },
      },
    );
    return element("label", { class: "mk-picked" }, [box]);
  }

  rows({ name, rows, hold, empty: none }: RowsOptions): Content {
    if (rows.length === 0) return contentOf(none ?? empty());
    const picked = rows.filter(({ pick }) => pick !== undefined);
    const state = this.#tableOf(
      name,
      picked.map(({ key }) => key),
    );
    return element(
      "div",
      { class: "mk-picks" },
      [
        element(
          "div",
          { class: "cs-sheet" },
          rows.map(({ pick, ...one }) =>
            contentOf(row(pick === undefined ? one : { ...one, mark: made(this.#pick(state, one.key, parts(pick))) })),
          ),
        ),
        ...(state.picked.size === 0 ? [] : [placed(`${name}:held`, this.#hold(state, hold))]),
      ],
      { key: `rows-${name}` },
    );
  }

  #sorted(rows: readonly unknown[], columns: readonly Column<unknown>[], state: TableState): readonly unknown[] {
    const by = state.sorted === null ? undefined : columns[state.sorted.column]?.sortedBy;
    if (by === undefined || state.sorted === null) return rows;
    const turned = state.sorted.down ? -1 : 1;
    return [...rows].sort((one, other) => {
      const [a, b] = [by(one), by(other)];
      if (typeof a === "string" && typeof b === "string") return turned * a.localeCompare(b);
      return a === b ? 0 : turned * (a < b ? -1 : 1);
    });
  }

  // canon:q1egev — The hold strip: how many, until when, and what changed since they were picked
  // canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
  #hold(state: TableState, hold: HoldParts): Content {
    const count: Phrase = { key: "screen.shell.held", values: { count: state.picked.size } };
    return element(
      "div",
      { class: "cs-hold mk-rowhold", role: "region", "aria-label": { words: [sayIt(count)] } },
      [
        icon("hold"),
        element("span", { class: "n" }, [sayIt(count)]),
        ...parts(hold.until),
        element("span", { class: "drift" }, parts(hold.changed)),
        element("span", { class: "acts" }, [
          ...parts(hold.acts([...state.picked])),
          element("button", { type: "button", class: "cs-btn", "data-tone": "quiet" }, [sayIt("screen.shell.let-go")], {
            on: {
              click: () => {
                state.picked.clear();
                this.#redraw();
              },
            },
          }),
        ]),
      ],
      { key: "hold" },
    );
  }
}

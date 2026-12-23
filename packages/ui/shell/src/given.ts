// What a member has typed, chosen, ticked and picked on the screen before them, and the fields and tables drawn from it.
// It lives in the page's memory alone, and goes when the member leaves the screen.

import type { Choice, Column, FieldOptions, Given, TableOptions } from "../contract.ts";
import { type Content, contentOf, element, guidance, icon, type Phrase, parts, sayIt } from "./view.ts";

type TableState = {
  readonly open: Set<string>;
  readonly picked: Set<string>;
  sorted: { readonly column: number; readonly down: boolean } | null;
  onlyUndetermined: boolean;
};

const PHOTO = "image/*";

export class GivenHere {
  readonly #redraw: () => void;
  readonly #typed = new Map<string, string>();
  readonly #chosen = new Map<string, string>();
  readonly #ticked = new Map<string, Set<string>>();
  readonly #files = new Map<string, File>();
  /** The fields whose draft the member kept or changed. */
  readonly #theirs = new Set<string>();
  /** The fields drawn with somebody else's words, as last drawn. */
  readonly #drafts = new Map<string, string>();
  readonly #tables = new Map<string, TableState>();

  constructor(redraw: () => void) {
    this.#redraw = redraw;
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
    const { name, label, help, takes, most, starts, draft } = options;
    const id = `field-${name}`;
    const helped = help === undefined ? null : `${id}-help`;
    const words = [
      element("label", { for: id }, [sayIt(label)]),
      ...(help === undefined ? [] : [element("span", { class: "help", id: `${id}-help` }, [sayIt(help)])]),
    ];
    if (typeof takes === "object" && !("file" in takes))
      return "one" in takes
        ? this.#choices(options, takes.one, "radio")
        : this.#choices(options, takes.any, "checkbox");
    if (starts !== undefined && !this.#typed.has(name)) this.#typed.set(name, starts);
    if (draft === undefined) this.#drafts.delete(name);
    else this.#drafts.set(name, starts ?? "");
    const drafted = draft !== undefined && !this.#theirs.has(name);
    if (takes === "password") this.#secrets.add(name);

    const typed = (_: Event, field: HTMLElement): void => {
      this.#typed.set(name, (field as HTMLInputElement).value);
      // canon:g0dss1 — In descriptive own-words fields a labeled draft may be offered, and is the member's only when kept or edited
      if (drafted) {
        this.#theirs.add(name);
        this.#redraw();
      }
    };
    const shared = {
      id,
      class: `cs-input${options.ownWords === true ? " rec" : ""}${drafted ? " cs-draft" : ""}`,
      "aria-describedby": helped,
      maxlength: most ?? null,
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
    return element(
      "div",
      { class: "cs-field" },
      [
        ...words,
        input,
        ...(drafted
          ? [
              element("span", { class: "cs-draftlabel" }, [icon("machine"), ...parts(draft)]),
              element(
                "button",
                { type: "button", class: "cs-btn", "data-tone": "quiet" },
                [sayIt("screen.shell.keep-draft")],
                {
                  on: {
                    click: () => {
                      this.#theirs.add(name);
                      this.#redraw();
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

  #choices(options: FieldOptions, choices: readonly Choice[], type: "radio" | "checkbox"): Content {
    const { name, label, help } = options;
    const ticked = this.#ticked.get(name) ?? new Set<string>();
    this.#ticked.set(name, ticked);
    const isOn = (value: string): boolean => (type === "radio" ? this.#chosen.get(name) === value : ticked.has(value));
    return element(
      "fieldset",
      { class: "cs-choice" },
      [
        element("legend", {}, [sayIt(label)]),
        ...(help === undefined ? [] : [element("span", { class: "help" }, [sayIt(help)])]),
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
                    if (type === "radio") this.#chosen.set(name, value);
                    else if (on) ticked.add(value);
                    else ticked.delete(value);
                    this.#redraw();
                  },
                },
              }),
              element("span", { class: "t" }, [contentOf(words)]),
              ...(means === undefined ? [] : [element("span", { class: "help" }, [sayIt(means)])]),
            ],
            { key: value },
          ),
        ),
      ],
      { key: `field-${name}` },
    );
  }

  // ---- tables ----

  #tableOf(name: string): TableState {
    const state = this.#tables.get(name) ?? {
      open: new Set(),
      picked: new Set(),
      sorted: null,
      onlyUndetermined: false,
    };
    this.#tables.set(name, state);
    return state;
  }

  table(options: TableOptions<unknown>, phone: boolean): Content {
    const { name, columns, key, panel, undetermined, hold } = options;
    if (options.rows.length === 0)
      return options.empty === undefined
        ? element("div", { class: "cs-state", "data-state": "empty" }, [sayIt("screen.shell.nothing-here")])
        : contentOf(options.empty);
    const state = this.#tableOf(name);
    const here = new Set(options.rows.map(key));
    for (const one of [...state.picked]) if (!here.has(one)) state.picked.delete(one);
    const act = (does: () => void) => ({
      click: (): void => {
        does();
        this.#redraw();
      },
    });

    const unsettled = undetermined === undefined ? [] : options.rows.filter(undetermined);
    const rows = this.#sorted(
      state.onlyUndetermined && undetermined !== undefined ? unsettled : options.rows,
      columns,
      state,
    );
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
          column.sortedBy === undefined
            ? element("span", {}, [label], { tip: says })
            : element("button", { type: "button", class: "mk-sort" }, [label], {
                tip: says,
                on: act(() => {
                  state.sorted = { column: index, down: by !== null && !by.down };
                }),
              }),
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
      const pick = element("td", { class: "mk-pickc" }, [
        element(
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
              },
            },
          },
        ),
      ]);
      const opens =
        panel === undefined
          ? named
          : [
              element("button", { type: "button", class: "mk-open", "aria-expanded": open ? "true" : "false" }, named, {
                on: act(() => {
                  if (open) state.open.delete(id);
                  else state.open.add(id);
                }),
              }),
            ];
      return [
        element(
          "tr",
          { class: "mk-r", "data-row": id, "data-pickless": phone && hold === undefined },
          [
            ...(hold === undefined ? [] : [pick]),
            element("td", {}, [element("span", { class: "mk-rowname" }, opens)]),
            ...others.map((column) => {
              const cell = parts(column.cell(row));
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
                [element("td", { colspan: wide }, [element("div", { class: "mk-detailbox" }, parts(panel(row)))])],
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
        ...(unsettled.length === 0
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
        ...(hold === undefined || state.picked.size === 0 ? [] : [this.#hold(state, hold, act)]),
      ],
      { key: `table-${name}` },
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
  #hold(
    state: TableState,
    hold: NonNullable<TableOptions<unknown>["hold"]>,
    act: (does: () => void) => { readonly click: () => void },
  ): Content {
    const count: Phrase = { key: "screen.shell.held", values: { count: state.picked.size } };
    return element(
      "div",
      { class: "cs-hold mk-rowhold", role: "region", "aria-label": { words: [sayIt(count)] } },
      [
        element("span", { class: "n" }, [sayIt(count)]),
        ...parts(hold.until),
        element("span", { class: "drift" }, parts(hold.changed)),
        element("span", { class: "acts" }, [
          ...parts(hold.acts([...state.picked])),
          element("button", { type: "button", class: "cs-btn", "data-tone": "quiet" }, [sayIt("screen.shell.let-go")], {
            on: act(() => state.picked.clear()),
          }),
        ]),
      ],
      { key: "hold" },
    );
  }
}

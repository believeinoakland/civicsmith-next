// What a member presses, types, chooses and picks: acts, fields and tables. Each is drawn by the shell once it knows who
// is asking and what the member has done with it, so here it is only said what it is.

import type { JsonValue } from "@civicsmith/kernel-grammar";
import type {
  ActOptions,
  FieldOptions,
  HandedOver,
  OpRef,
  PressOptions,
  RowsOptions,
  TableOptions,
  TabsShown,
  ToKeep,
  View,
  ViewPart,
  WireNature,
} from "../../contract.ts";
import { type AnyActOptions, element, made, parts, sayIt } from "../view.ts";

export const act = <A, T extends JsonValue, C extends string, N extends WireNature>(
  op: OpRef<A, T, C, N>,
  options: ActOptions<A, T, C, N>,
): View => made({ is: "act", op: op.name, options: options as unknown as AnyActOptions });

export const field = (options: FieldOptions): View => made({ is: "field", options });

// canon:be8w1b — A table's rows are acted on where they are
export const table = <Row>(options: TableOptions<Row>): View =>
  made({ is: "table", options: options as unknown as TableOptions<unknown> });

// canon:q1egev — The hold strip: how many, until when, and what changed since they were picked
export const rows = (options: RowsOptions): View => made({ is: "rows", options });

// canon:3y9hax — Every button answers a press in four states: pressed, working, answered, refused
export const press = (options: PressOptions): View => made({ is: "press", options });

export const tabs = ({ name, label, tabs: given, stands, choose, body }: TabsShown): View => {
  const here = Math.max(
    0,
    given.findIndex(({ value }) => value === stands),
  );
  const go = (event: Event, at: HTMLElement): void => {
    const to: Readonly<Record<string, number>> = {
      ArrowLeft: (here + given.length - 1) % given.length,
      ArrowRight: (here + 1) % given.length,
      Home: 0,
      End: given.length - 1,
    };
    const next = to[(event as KeyboardEvent).key];
    const tab = next === undefined ? undefined : given[next];
    if (next === undefined || tab === undefined) return;
    event.preventDefault();
    choose(tab.value);
    at.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus();
  };
  return made(
    element(
      "div",
      { class: "mk-stack" },
      [
        element(
          "div",
          { class: "mk-tabs2", role: "tablist", "aria-label": { words: [sayIt(label)] } },
          given.map(({ value, words }, at) =>
            element(
              "button",
              {
                type: "button",
                role: "tab",
                id: `tab-${name}-${value}`,
                "aria-controls": `tabbed-${name}`,
                "aria-selected": at === here ? "true" : "false",
                tabindex: at === here ? "0" : "-1",
              },
              [sayIt(words)],
              { key: value, on: { click: () => choose(value) } },
            ),
          ),
          { on: { keydown: go } },
        ),
        element(
          "div",
          {
            class: "mk-stack",
            role: "tabpanel",
            id: `tabbed-${name}`,
            "aria-labelledby": `tab-${name}-${given[here]?.value ?? ""}`,
          },
          parts(body),
          { key: `of-${given[here]?.value ?? ""}` },
        ),
      ],
      { key: `tabs-${name}` },
    ),
  );
};

/** The fields in which Enter means that what stands in them is ready. */
const LINES = "input:not([type=file], [type=radio], [type=checkbox])";
/** What Safari gives the Enter that ends a word being composed, which it sends once the composing is over. */
const COMPOSED = 229;
const formed = (drawn: string, role: string | null, given: readonly ViewPart[]): View =>
  made(
    element("form", { class: drawn, role }, given.flatMap(parts), {
      on: {
        submit: (event) => event.preventDefault(),
        keydown: (event, at) => {
          const { key, target, isComposing, keyCode } = event as KeyboardEvent;
          if (key !== "Enter" || isComposing || keyCode === COMPOSED || !(target as Element).matches(LINES)) return;
          event.preventDefault();
          at.querySelector<HTMLButtonElement>("button:is([data-act], [data-pressed])[data-tone=primary]")?.click();
        },
      },
    }),
  );

export const form = (...given: readonly ViewPart[]): View => formed("mk-stack", null, given);

export const searchBox = (options: Omit<FieldOptions, "takes" | "help">, go: View): View =>
  formed("mk-search", "search", [field({ ...options, takes: "line" }), go]);

export const toKeep = (given: ToKeep): View => made({ is: "keep", given });

/** The one form the browser sends by itself: no listener is on it or on its field, so what is typed there is read by no
 *  program of the page. */
export const handOver = ({ to, label, help, sends }: HandedOver): View => {
  const id = `handed-${to.ticket}`;
  return made(
    element(
      "form",
      { class: "mk-stack", method: "post", action: to.action, autocomplete: "off" },
      [
        element("input", { type: "hidden", name: to.ticketField, value: to.ticket }),
        element("div", { class: "cs-field" }, [
          element("label", { for: id }, [sayIt(label)]),
          ...(help === undefined ? [] : [element("span", { class: "help", id: `${id}-help` }, [sayIt(help)])]),
          element("input", {
            id,
            class: "cs-input",
            type: "password",
            name: to.givenField,
            required: true,
            autocomplete: "off",
            "aria-describedby": help === undefined ? null : `${id}-help`,
          }),
        ]),
        element("div", { class: "mk-acts" }, [
          element("button", { type: "submit", class: "cs-btn", "data-tone": "primary" }, [sayIt(sends)]),
        ]),
      ],
      { key: id },
    ),
  );
};

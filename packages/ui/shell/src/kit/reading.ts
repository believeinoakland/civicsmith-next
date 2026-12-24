// The words of a document as they are read: a page of it, whose passages can be chosen, and two sides beside each other.

import type { PageText, PassageShown, SideShown, View } from "../../contract.ts";
import { type Content, element, type Listener, made, parts, sayIt } from "../view.ts";

/** What the member has selected inside an element, `null` where that is nothing. */
function selectedIn(element: HTMLElement): string | null {
  const selection = element.ownerDocument.getSelection();
  if (selection === null || selection.isCollapsed || !element.contains(selection.anchorNode)) return null;
  return selection.toString().trim() || null;
}

/** What of one passage is drawn where passages can be chosen. */
// canon:zngj89 — Anything explained on hover is also reachable by keyboard and by touch
function choosable({ key }: PassageShown, { chosen, choose }: NonNullable<PageText["choosing"]>) {
  const pressed: Listener = (_, element) => {
    const words = selectedIn(element);
    // Selecting words in the chosen passage says which are meant, and doesn't let go of it.
    choose(chosen === key && words === null ? null : key, words);
  };
  return {
    attributes: { tabindex: 0, "aria-current": chosen === key ? "true" : null, "data-chosen": chosen === key },
    more: {
      on: {
        click: pressed,
        keydown: ((event, element) => {
          if ((event as KeyboardEvent).key !== "Enter") return;
          event.preventDefault();
          pressed(event, element);
        }) as Listener,
      },
    },
  };
}

export const pageText = ({ passages, choosing }: PageText): View =>
  made(
    element(
      "div",
      { class: "mk-pagetext mk-data" },
      passages.flatMap((passage): readonly Content[] => {
        const { key, text, heading } = passage;
        const over = parts(passage.over);
        const chosen = choosing?.chosen === key;
        const words: Content = { is: "text", text };
        const drawn = chosen ? element("mark", { class: "mk-sel" }, [words]) : words;
        const how = choosing === undefined ? null : choosable(passage, choosing);
        return [
          ...(over.length === 0 ? [] : [element("div", { class: "mk-over" }, over, { key: `over-${key}` })]),
          element("p", how?.attributes ?? {}, [heading === true ? element("b", {}, [drawn]) : drawn], {
            key,
            ...how?.more,
          }),
          ...(chosen ? [element("div", { class: "mk-stack" }, parts(choosing?.beneath), { key: `under-${key}` })] : []),
        ];
      }),
    ),
  );

const TAGS = { added: "ins", removed: "del" } as const;
// canon:0rsab6 — Every chart and badge has a text equivalent a screen reader can speak
const side = ({ title, when, passages }: SideShown): Content =>
  element("div", {}, [
    element("h3", {}, [sayIt(title)]),
    element("span", { class: "mk-date" }, parts(when)),
    ...passages.flatMap(({ key, words, over }) => {
      const above = parts(over);
      return [
        ...(above.length === 0 ? [] : [element("div", { class: "mk-over" }, above, { key: `over-${key}` })]),
        element(
          "p",
          { class: "mk-data" },
          words.map(({ text, is }) => {
            const stretch: Content = { is: "text", text };
            return is === undefined ? stretch : element(TAGS[is], {}, [stretch]);
          }),
          { key },
        ),
      ];
    }),
  ]);

export const compared = (one: SideShown, other: SideShown): View =>
  made(element("div", { class: "mk-compare" }, [side(one), side(other)]));

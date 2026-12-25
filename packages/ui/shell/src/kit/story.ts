// What happened and in what order: events, two lanes of them, the steps of one walk, and facts side by side.

import type { EventShown, FactShown, LanesShown, View, ViewPart, WalkStep } from "../../contract.ts";
import { type Content, contentOf, element, guidance, made, type Phrase, parts, sayIt } from "../view.ts";

export const event = (given: EventShown): View => {
  const [what, says] = [parts(given.what), parts(given.says)];
  return made(
    element(
      "div",
      { class: given.ours === true ? "mk-ev us" : "mk-ev" },
      [
        element("span", { class: "mk-date" }, parts(given.when)),
        ...(what.length === 0 ? [] : [element("b", {}, what)]),
        ...(says.length === 0 ? [] : [element("div", {}, says)]),
      ],
      { key: given.key },
    ),
  );
};

export const lanes = ({ theirs, ours, events }: LanesShown): View => {
  const head = (title: Phrase): Content =>
    element("div", { class: "mk-lanehead", role: "columnheader" }, [sayIt(title)]);
  // An empty place keeps each event on its own line, so that what came first stands highest in either lane.
  const wide = element("div", { class: "mk-lanes", role: "table" }, [
    element("div", { role: "row" }, [head(theirs), head(ours)]),
    ...events.map((one) => {
      const [mine, other] = [contentOf(event(one)), element("div", { role: "cell", class: "mk-noev" })];
      const drawn = element("div", { role: "cell" }, [mine]);
      return element("div", { role: "row" }, one.ours === true ? [other, drawn] : [drawn, other], { key: one.key });
    }),
  ]);
  // A phone has room for one lane, so each event says there whose it is.
  // canon:0rsab6 — Every chart and badge has a text equivalent a screen reader can speak
  const phone = element(
    "ol",
    { class: "mk-lanes" },
    events.map((one) =>
      element(
        "li",
        {},
        [element("span", { class: "mk-date" }, [sayIt(one.ours === true ? ours : theirs)]), contentOf(event(one))],
        { key: one.key },
      ),
    ),
  );
  return made({ is: "narrow", wide, phone });
};

const STANDS: Readonly<Record<WalkStep["stands"], Phrase>> = {
  done: "screen.shell.walked-done",
  here: "screen.shell.walked-here",
  ahead: "screen.shell.walked-ahead",
};
// canon:95p2xs — What explains itself on a working screen, and what does not
export const steps = (given: readonly WalkStep[]): View =>
  made(
    element(
      "ol",
      { class: "mk-steps" },
      given.map(({ word, stands, to }) => {
        // What leads somewhere explains itself, so that the keyboard stops once at each step.
        const tip = guidance(sayIt(STANDS[stands]));
        return element(
          "li",
          { class: stands === "done" ? "done" : null, "aria-current": stands === "here" ? "step" : null },
          [to === undefined ? sayIt(word) : element("a", { class: "cs-ref", href: to }, [sayIt(word)], { tip })],
          { tip: to === undefined ? tip : null },
        );
      }),
    ),
  );

export const bigNumber = (came: ViewPart, says: ViewPart): View =>
  made(element("div", { class: "mk-bignum" }, [element("b", {}, parts(came)), element("span", {}, parts(says))]));

export const sideBySide = (facts: readonly FactShown[]): View =>
  made(
    element(
      "div",
      { class: "mk-facts" },
      facts.map(({ name, value, says }) => {
        const under = parts(says);
        return element("div", {}, [
          element("span", { class: "k" }, [sayIt(name)]),
          element("span", { class: "v" }, parts(value)),
          ...(under.length === 0 ? [] : [element("span", { class: "mk-small muted" }, under)]),
        ]);
      }),
    ),
  );

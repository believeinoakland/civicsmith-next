// How the team works, step by step, for anyone: each step is an address of its own, so that Back and Next are links.

import {
  heading,
  layout,
  link,
  list,
  paragraph,
  type Phrase,
  said,
  type Screen,
  type ScreenView,
  screenAddress,
  section,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { AT, toFront } from "./parts.ts";

type Nothing = Record<never, never>;
type Step = { readonly title: Phrase; readonly says: Phrase; readonly and?: ViewPart };

/** The steps, each its title and what it says; `and` is what a step offers besides. */
const STEPS: readonly Step[] = [
  { title: "screen.tour.looks", says: "screen.tour.looks-says" },
  { title: "screen.tour.sources", says: "screen.tour.sources-says" },
  { title: "screen.tour.strength", says: "screen.tour.strength-says" },
  { title: "screen.tour.publishes", says: "screen.tour.publishes-says" },
  {
    title: "screen.tour.hand-over",
    says: "screen.tour.hand-over-says",
    and: layout("acts", link(screenAddress(AT.doorbell), said("screen.doorbell.title"), { as: "button" })),
  },
];
/** The last step, by where the reader is in joining. */
// canon:0yperj — How we work, step by step
const joining = ({ me }: ScreenView<Nothing, Nothing>): Step =>
  me === null
    ? { title: "screen.tour.joining", says: "screen.tour.joining-says" }
    : { title: "screen.tour.member", says: "screen.tour.member-says" };

/** The same steps as a list, for somebody whose page must not be left: an invitation's link opens it once. */
export const stepsInBrief: View = list(
  STEPS.map(({ title, says }) => together(said(title), paragraph(said(says)))),
  { numbered: true },
);

// canon:0yperj — How we work, step by step
// canon:jdkw13 — The public reader is spoken to from zero, layer by layer, never sold to
export const tour: Screen<Nothing, Nothing> = {
  id: "tour",
  at: AT.tour,
  frame: "public",
  title: "screen.tour.title",
  memory: {},
  asks: () => ({}),
  draw: (view) => {
    const steps = [...STEPS, joining(view)];
    const asked = Number(view.address.subject ?? "1");
    const number = Number.isInteger(asked) && asked >= 1 && asked <= steps.length ? asked : 1;
    const step = steps[number - 1] as Step;
    const to = (one: number): string => screenAddress(AT.tour, { subject: String(one) });
    return together(
      heading("screen.tour.purpose", "screen.tour.title"),
      layout(
        "step",
        layout("note", said({ key: "screen.tour.step", values: { number, of: steps.length } })),
        section(step.title, together(paragraph(said(step.says)), step.and ?? null)),
        layout(
          "acts",
          number === 1 ? null : link(to(number - 1), said("screen.tour.back"), { as: "button" }),
          number === steps.length ? null : link(to(number + 1), said("screen.tour.next"), { as: "primary" }),
          toFront,
        ),
      ),
      layout("note", said("screen.tour.nothing-kept")),
    );
  },
};

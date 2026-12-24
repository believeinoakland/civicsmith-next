// How the team works, step by step, for anyone: each step is an address of its own, so that Back and Next are links.

import type { TeamPage } from "@civicsmith/slice-public-read";
import {
  called,
  layout,
  link,
  list,
  look,
  type Phrase,
  paragraph,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  together,
  type View,
  type ViewPart,
  walked,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { AT, toFront } from "./parts.ts";

type Reads = { readonly team: TeamPage };
type Nothing = Record<never, never>;
type Tour = ScreenView<Reads, Nothing>;
type Step = {
  readonly title: Phrase;
  readonly says: Phrase;
  /** What it says of this team first. */
  readonly first?: (view: Tour) => ViewPart;
  /** Where it leads besides. */
  readonly and?: ViewPart;
};

/** What the team looks into, in its words, where it chose to say so. */
// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
const focus = ({ readings, team }: Tour): ViewPart => {
  const focuses = readings.team.is === "read" ? (readings.team.value.account?.focus ?? null) : null;
  return focuses === null || team === null
    ? null
    : paragraph(said({ key: "screen.tour.looks-into", values: { team } }), called(` ${focuses.join(", ")}.`));
};

/** The steps, each its title and what it says. */
const STEPS: readonly Step[] = [
  { title: "screen.tour.looks", says: "screen.tour.looks-says", first: focus },
  { title: "screen.tour.sources", says: "screen.tour.sources-says" },
  { title: "screen.tour.strength", says: "screen.tour.strength-says" },
  { title: "screen.tour.publishes", says: "screen.tour.publishes-says" },
  {
    title: "screen.tour.hand-over",
    says: "screen.tour.hand-over-says",
    and: layout("acts", link(screenAddress(AT.doorbell), withIcon("add", said("screen.doorbell.title")))),
  },
];
/** The last step, by where the reader is in joining. */
// canon:0yperj — How this team works, step by step
const joining = ({ me }: Tour): Step =>
  me === null
    ? { title: "screen.tour.joining", says: "screen.tour.joining-says" }
    : { title: "screen.tour.member", says: "screen.tour.member-says" };

/** The same steps as a list, for somebody whose page must not be left: an invitation's link opens it once. */
export const stepsInBrief: View = list(
  STEPS.map(({ title, says }) => together(said(title), paragraph(said(says)))),
  { numbered: true },
);

// canon:0yperj — How this team works, step by step
// canon:jdkw13 — The public reader is spoken to from zero, layer by layer, never sold to
export const tour: Screen<Reads, Nothing> = {
  id: "tour",
  at: AT.tour,
  frame: "public",
  title: "screen.tour.path",
  memory: {},
  asks: () => ({ team: look(OPS.readTeamPage, {}) }),
  draw: (view) => {
    const steps = [...STEPS, joining(view)];
    const asked = Number(view.address.subject ?? "1");
    const number = Number.isInteger(asked) && asked >= 1 && asked <= steps.length ? asked : 1;
    const step = steps[number - 1] as Step;
    const last = number === steps.length;
    const to = (one: number): string => screenAddress(AT.tour, { subject: String(one) });
    return together(
      walked({
        purpose: "screen.tour.purpose",
        where: said({ key: "screen.tour.step", values: { number, of: steps.length } }),
        title: step.title,
        says: [step.first?.(view) ?? null, paragraph(said(step.says))],
        ways: [
          number === 1 ? null : link(to(number - 1), said("screen.tour.back"), { as: "button" }),
          last ? null : link(to(number + 1), said("screen.tour.next"), { as: "primary" }),
          last ? toFront : link(screenAddress(AT.front), said("screen.tour.stop")),
        ],
      }),
      step.and ?? null,
      layout("note", said("screen.tour.nothing-kept")),
    );
  },
};

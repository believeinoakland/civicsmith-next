// Docket: what has happened to a published case since, as the team keeps it, and what is done about it. Its parts stand
// in files of their own. An address may name the case, or one thing filed on it.

import {
  called,
  heading,
  layout,
  refusal,
  type Screen,
  said,
  section,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { keptHere } from "./ceremony-key.ts";
import { filed, filing, filingNamed, pressures, sentHere, suggested } from "./docket-filed.ts";
import { filingShown, history, publishing, workOn } from "./docket-filing.ts";
import { laterSaid, listed, signedHere, standing, withdrawing } from "./docket-listed.ts";
import { citedSince, deleting, numbers, owedHere } from "./docket-owed.ts";
import {
  asks,
  caseIdOf,
  caseIn,
  type DocketView,
  factsOf,
  isFiling,
  type Memory,
  NOTHING,
  owns,
  projectName,
  projectOf,
  type Reads,
  seesProject,
  toNextEdition,
} from "./docket-seen.ts";
import { justSigned } from "./docket-sign.ts";
import { AT, asked, docketOf, line, note, projectNamed, publicCase, unreadSaid, valueIn, way } from "./parts.ts";

/** The case by its title, as its newest edition has it. */
const titled = (view: DocketView): View | null => {
  const page = valueIn(caseIn(view));
  return page === null ? null : called(factsOf(page.given).title);
};

/** Where the next edition is begun: on Case, since a published one never changes. */
// canon:krb8v7 — A published case is revised only as a new edition
const nextEdition = (view: DocketView): View =>
  section(
    "screen.docket.next",
    layout("stack", note("screen.docket.next-say"), seesProject(view) ? layout("links", toNextEdition(view)) : null),
  );

function ofCase(view: DocketView): View {
  const page = asked(view.readings.page);
  const project = projectName(view);
  const head = heading(
    "screen.docket.purpose",
    "screen.docket-public.title",
    valueIn(page) === null
      ? said("screen.docket.lede")
      : together(
          titled(view),
          called(" · "),
          ...(project === null ? [] : [projectNamed(projectOf(view), project), called(" · ")]),
          said("screen.docket.lede"),
        ),
  );
  if (page.is === "refused") return together(head, refusal({ refusal: page.refusal, op: page.op }));
  if (page.is !== "read") return together(head, unreadSaid(page));
  return together(
    head,
    laterSaid(page.value.given.laterMissing),
    layout("links", way(publicCase(caseIdOf(view)), "screen.docket.open-case")),
    justSigned(view),
    // A project the reader may not see is told of by nobody, and refused by its read as one that isn't there.
    // canon:yw3b6b — A hidden project answers as an id that names nothing
    owns(view) === null && page.value.each[0]?.is !== "refused"
      ? unreadSaid(page.value.each[0] ?? { is: "waiting" })
      : null,
    listed(view),
    owedHere(view),
    signedHere(view),
    sentHere(view),
    suggested(view),
    filed(view),
    filing(view),
    pressures(view),
    citedSince(view),
    nextEdition(view),
    standing(view),
    numbers(view),
    withdrawing(view),
    deleting(view),
  );
}

function ofFiling(view: DocketView): View {
  const read = asked(view.readings.filing);
  const one = valueIn(read)?.given ?? null;
  const its = caseIdOf(view);
  return together(
    heading(
      "screen.docket.filing-purpose",
      one === null ? "screen.docket.a-filing" : { thing: filingNamed(one), card: [said("screen.docket.a-filing")] },
      line(titled(view), said("screen.docket.filing-lede")),
    ),
    read.is === "refused" ? refusal({ refusal: read.refusal, op: read.op }) : unreadSaid(read),
    its === "" ? null : layout("links", way(docketOf(its), "screen.docket.whole")),
    one === null
      ? null
      : together(
          justSigned(view),
          filingShown(view, one),
          publishing(view, one),
          workOn(view, one),
          history(view, one),
        ),
  );
}

// canon:bpbtr1 — Docket
export const docket: Screen<Reads, Memory> = {
  id: "docket",
  at: AT.docket,
  frame: "working",
  title: "screen.docket-public.title",
  named: (view) => {
    if (isFiling(view.address.subject)) {
      const one = valueIn(asked(view.readings.filing))?.given;
      return one === undefined ? null : filingNamed(one);
    }
    return null;
  },
  place: "projects",
  opens: ["case", "filing"],
  path: (view) => {
    const name = projectName(view as DocketView);
    const id = projectOf(view as DocketView);
    const its = caseIdOf(view as DocketView);
    return [
      ...(name === null ? [] : [{ words: called(name), to: `/app/project/${encodeURIComponent(id)}` }]),
      ...(isFiling(view.address.subject) && its !== ""
        ? [{ words: said("screen.docket-public.title"), to: docketOf(its) }]
        : []),
    ];
  },
  memory: NOTHING,
  asks,
  begins: ({ window, me, remember }) => {
    if (me !== null) remember({ kept: keptHere(window, me.member) });
    return () => {};
  },
  draw: (view) => (isFiling(view.address.subject) ? ofFiling(view) : ofCase(view)),
};

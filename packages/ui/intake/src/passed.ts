// The links that a sweep's run passed over, each with why; and bringing one in all the same, of which the team holds the
// figures in a later or more final state.

import { codeWord } from "@civicsmith/edge-words";
import type { CaptureOutcome } from "@civicsmith/intake-gathering";
import type { LinkPassed, Sweep } from "@civicsmith/slice-sweeps";
import {
  act,
  called,
  empty,
  field,
  form,
  identifier,
  layout,
  press,
  row,
  said,
  screenAddress,
  state,
  strong,
  subsection,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { weighing } from "./adding.ts";
import { pageField, saving } from "./address.ts";
import { broughtIn, broughtNothing, goingOn } from "./came.ts";
import { laterSays, toLater } from "./later.ts";
import { OPS } from "./ops.ts";
import { AT, orNull, turning, waysOn } from "./parts.ts";
import type { Watching } from "./watched.ts";

const keyOf = ({ from, address }: LinkPassed): string => `${from} ${address}`;

/** What came of bringing it in, as Add says it. */
function cameTo(came: CaptureOutcome): View {
  switch (came.outcome) {
    case "captured":
    case "already_held":
      return broughtIn(came);
    case "going_on":
      return together(
        goingOn(came, "screen.watched.goes-on-add"),
        waysOn([screenAddress(AT.add), "screen.watched.to-add"]),
      );
    case "not_captured":
      return broughtNothing(came, "passed");
  }
}

/** What is asked as one is brought in: why, which may be left out, and what every capture of an address states. It is the
 *  member's own act, for the project the sweep is of. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
function bringing(view: Watching, { project }: Sweep, link: LinkPassed): View {
  const { memory, remember } = view;
  const name = `bring-why-${keyOf(link)}`;
  return form(
    field({
      name,
      label: "screen.document.brought-why",
      help: ["screen.document.brought-read", "screen.document.brought-help", "screen.watched.bring-none"],
      takes: "line",
      ownWords: true,
    }),
    pageField(view),
    ...weighing(view, false),
    saving(view),
    layout("note", said("screen.add.team-sees")),
    layout(
      "acts",
      act(OPS.captureAddress, {
        key: keyOf(link),
        args: ({ typed }) => {
          const { classification, criticality } = memory.weighed;
          return {
            address: link.address,
            page: memory.page,
            weighing: { classification, criticality },
            purpose: { question: null, project },
            archiveSave: memory.save,
            signIn: null,
            reason: orNull(typed(name)),
          };
        },
        label: "screen.watched.bring-it",
        tone: "primary",
        then: ({ written: came }) => remember({ bringing: null, brought: { link: keyOf(link), came } }),
      }),
    ),
  );
}

/** One link: why it was passed over, and of one whose figures were held in a later or more final state, which document has
 *  them so. Where the member may not see that document, or it was removed, nothing tells of it, nor that there was one. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
function linkRow(view: Watching, link: LinkPassed): View {
  const { memory, remember, offers } = view;
  const { address, from, why, held } = link;
  const key = keyOf(link);
  const open = memory.bringing === key;
  return row({
    key,
    mark: withIcon(why === "later_held" ? "noticed" : "document"),
    words: strong(identifier(address)),
    beneath: together(said("screen.watched.passed-from"), called(" "), identifier(from)),
    says:
      held !== null
        ? [laterSays(held), called(" "), toLater(held)]
        : said(why === "later_held" ? "screen.watched.passed-untold" : codeWord("sweeps", why)),
    end:
      why === "later_held" && offers(OPS.captureAddress)
        ? press({
            label: "screen.watched.bring",
            means: "screen.watched.bring-means",
            tone: "quiet",
            on: open,
            does: () => remember({ bringing: open ? null : key }),
          })
        : null,
  });
}

/** The links on their surface. What one is brought in with stands right beneath it, and then what came of that, and the
 *  others go on after. */
// canon:h3ek58 — Acts sit under what they act on, never in a distant toolbar
function surfaces(view: Watching, sweep: Sweep, links: readonly LinkPassed[]): readonly View[] {
  const { memory } = view;
  const parts: View[] = [];
  let rows: View[] = [];
  for (const link of links) {
    rows.push(linkRow(view, link));
    const beneath = [
      memory.bringing === keyOf(link) ? layout("panel", bringing(view, sweep, link)) : null,
      memory.brought?.link === keyOf(link) ? cameTo(memory.brought.came) : null,
    ].filter((one) => one !== null);
    if (beneath.length === 0) continue;
    parts.push(layout("sheet", ...rows), ...beneath);
    rows = [];
  }
  return rows.length === 0 ? parts : [...parts, layout("sheet", ...rows)];
}

/** What the run that the member looks into passed over, in the order it met them. */
// canon:1g9bz7 — What a sweep's run does
export function passedOver(view: Watching, sweep: Sweep, run: number): View {
  const { readings, memory, remember } = view;
  return subsection(
    { key: "screen.watched.passed-over", values: { number: run } },
    state(
      readings.passed,
      ({ items, next }) =>
        together(
          ...surfaces(view, sweep, items),
          turning("passed", memory.turnedPassed, next, (turnedPassed) => remember({ turnedPassed, bringing: null })),
        ),
      {
        none: ({ items }) => items.length === 0 && memory.turnedPassed.length === 0,
        empty: empty("screen.watched.passed-none"),
      },
    ),
  );
}

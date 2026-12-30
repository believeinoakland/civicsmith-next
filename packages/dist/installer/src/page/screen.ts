// The one screen of an install, which draws the page the founder is at.

import { heading, layout, loading, type Screen, together, type ViewPart } from "@civicsmith/ui-shell";
import type { PermissionMissed } from "../../contract.ts";
import { accounts, check, held } from "./account.ts";
import { allow, ask, choices, guide, NOTHING_TYPED, sure, type Typed } from "./before.ts";
import { BEGINNING, type Flow, type State } from "./flow.ts";
import { button, faultSaid, own } from "./parts.ts";
import { done, work } from "./working.ts";

type Memory = { readonly state: State; readonly typed: Typed };

/** The pages that say themselves what came to nothing. They go on by themselves, so none is drawn before what the
 *  installer offers is known. */
const SAY_THEMSELVES: ReadonlySet<State["kept"]["at"]> = new Set(["accounts", "held", "check", "work"]);

function pageOf(flow: Flow, { state, typed }: Memory, remember: (some: Partial<Typed>) => void): ViewPart {
  switch (state.kept.at) {
    case "ask":
      return ask(flow, state);
    case "guide":
      return guide(flow, state);
    case "choices":
      return choices(flow, state, typed, remember);
    case "sure":
      return sure(flow, state);
    case "allow":
      return allow(flow, state);
    case "accounts":
      return accounts(flow, state);
    case "held":
      return held(flow, state);
    case "check":
      return check(flow, state);
    case "work":
      return work(flow, state);
    case "done":
      return done(flow, state);
  }
}

// canon:7n78m9 — Create your Civicsmith team
export const installing = (flow: Flow, missed: PermissionMissed | null): Screen<object, Memory> => ({
  id: "install",
  at: [],
  frame: "setup",
  title: own("heading"),
  head: "civicsmith",
  memory: { state: BEGINNING, typed: NOTHING_TYPED },
  asks: () => ({}),
  begins: ({ remember }) => {
    // Once the screen stands before the founder, since it is drawn anew at once.
    void Promise.resolve().then(() => flow.begin((state) => remember({ state }), missed));
    return () => {};
  },
  draw: ({ memory, remember }) => {
    const { state, typed } = memory;
    const { kept, offered, fault } = state;
    const isOwn = SAY_THEMSELVES.has(kept.at);
    const again = button("stop.go-on", "unreached-means", () => flow.enters(), { tone: "primary" });
    return together(
      isOwn && offered === null
        ? heading(own("purpose"), own("heading"))
        : pageOf(flow, memory, (some) => remember({ typed: { ...typed, ...some } })),
      isOwn && offered !== null ? null : faultSaid(fault, kept.isBegun),
      offered !== null ? null : fault === null ? loading : layout("acts", again),
    );
  },
});

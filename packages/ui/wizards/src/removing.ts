// Removing for good what a wizard of the team's says, or the reason of an act on it. Who did what, and when, stays.
//
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:2fvj3r — Expunging

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  type Choice,
  called,
  field,
  fold,
  form,
  type Given,
  layout,
  link,
  type Missing,
  type Phrase,
  said,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { pageOf } from "./parts.ts";
import type { Ground, Memory, Script, WizardsView } from "./seen.ts";

const GROUNDS = ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"] as const;
type Removed = Taken<"expungeScriptWords">;
const EVERY = "every";
const BY_ACT = "act-";
const BY_VERSION = "version-";

const line = (name: string, label: Phrase): View => field({ name, label, takes: "line" });
/** The ground as the fields give it, or what is missing of it. */
function groundOf(is: Ground | null, { typed }: Given): { readonly ground: Removed["ground"] } | Missing {
  const given = (name: string): string => typed(name).trim();
  if (is === null) return { missing: "screen.intake.ground-needed" };
  if (is === "court_order")
    return given("order") === ""
      ? { missing: "screen.intake.ground-more" }
      : { ground: { ground: is, order: given("order") } };
  if (is === "lawful_demand")
    return given("kind") === "" || given("demand") === ""
      ? { missing: "screen.intake.ground-more" }
      : { ground: { ground: is, demandKind: given("kind"), demand: given("demand") } };
  return { ground: { ground: is } };
}
const itemOf = (script: string, what: string): Removed["item"] =>
  what === EVERY
    ? { script, version: null }
    : what.startsWith(BY_ACT)
      ? { script, act: Number(what.slice(BY_ACT.length)) }
      : { script, version: Number(what.slice(BY_VERSION.length)) };

/** What else may say the same, each to be looked at by itself. */
function alsoHeld(stillHeld: NonNullable<Memory["stillHeld"]>): View {
  const [versions, proposals] = [
    stillHeld.flatMap((one) => ("script" in one ? [one] : [])),
    stillHeld.filter((one) => "proposal" in one).length,
  ];
  return layout(
    "note",
    said("screen.wizards.removed"),
    versions.length === 0 ? null : [called(" "), said("screen.wizards.removed-also")],
    ...versions.map(({ script, version }) => [
      called(" "),
      link(pageOf(String(script), version), said({ key: "screen.wizards.version", values: { version } })),
    ]),
    proposals === 0 ? null : [called(" "), said("screen.wizards.removed-proposals")],
  );
}

/** The form for it, `null` where no words of it are left. */
export function removing(
  { memory: { what: chosen, ground, stillHeld }, remember }: WizardsView,
  { script, version, newest, body }: Script,
  acts: Answer<"scriptHistory">["items"],
): View | null {
  const reasons = acts.filter(({ reason }) => reason !== null);
  const all: readonly Choice[] = [
    ...(body === null
      ? []
      : [
          {
            value: `${BY_VERSION}${version}`,
            words: said({ key: "screen.wizards.remove-version", values: { version } }),
          },
        ]),
    ...(newest === 1 ? [] : [{ value: EVERY, words: said("screen.wizards.remove-every") }]),
    ...reasons.map(({ n, did, reason }) => ({
      value: `${BY_ACT}${n}`,
      words: together(
        said("screen.wizards.remove-reason"),
        called(` ${n}, `),
        said(codeWord("wizard-scripts.act.did", did)),
        called(`: ${reason}`),
      ),
    })),
  ];
  // What was chosen counts only while it is before the member: the page may read another version or other acts since.
  const what = all.some(({ value }) => value === chosen) ? chosen : null;
  if (all.length === 0) return stillHeld === null ? null : alsoHeld(stillHeld);
  return fold(
    "removing",
    "screen.wizards.remove",
    form(
      layout("note", said("screen.wizards.remove-says")),
      stillHeld === null ? null : alsoHeld(stillHeld),
      field({
        name: "what",
        label: "screen.wizards.remove-which",
        takes: { one: all },
        choices: "plain",
        atOnce: { stands: what ?? "", choose: (value) => remember({ what: value }) },
      }),
      field({
        name: "ground",
        label: "screen.intake.ground",
        help: "screen.intake.ground-help",
        takes: { one: GROUNDS.map((value) => ({ value, words: said(codeWord("store", value)) })) },
        choices: "plain",
        atOnce: {
          stands: ground ?? "",
          choose: (value) => remember({ ground: GROUNDS.find((one) => one === value) ?? null }),
        },
      }),
      ground === "court_order" ? line("order", "screen.intake.which-order") : null,
      ground === "lawful_demand" ? line("kind", "screen.intake.which-kind") : null,
      ground === "lawful_demand" ? line("demand", "screen.intake.which-demand") : null,
      layout(
        "acts",
        act(OPS.expungeScriptWords, {
          // Once done it is done for good, and what else is chosen is another act.
          key: what ?? "none",
          args: (given) => {
            if (what === null) return { missing: "screen.wizards.remove-needed" };
            const why = groundOf(ground, given);
            return "missing" in why ? why : { item: itemOf(script, what), ...why };
          },
          then: ({ written }) => remember({ what: null, ground: null, stillHeld: written.stillHeld }),
        }),
      ),
    ),
  );
}

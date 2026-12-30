// One wizard of the team's, at one of its versions: its steps, where it came from, what was done to it, and every act on it.
// No member approves another's: approving is for what another team shared.
//
// canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
// canon:qb6wyp — A shared script is approved by the importing team before use

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  fold,
  heading,
  layout,
  link,
  moment,
  type Phrase,
  press,
  type Reading,
  row,
  said,
  state,
  thing,
  together,
  toKeep,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { LIBRARY } from "./library.ts";
import { records } from "./making.ts";
import { type Answer, OPS } from "./ops.ts";
import { contributes, ofTeam, pageOf, small } from "./parts.ts";
import { removing } from "./removing.ts";
import { revisingForm, revisingOf } from "./revising.ts";
import type { Memory, Script, WizardsView } from "./seen.ts";
import { stepsShown } from "./steps.ts";
import { libraryTexts } from "./texts.ts";
import { walker } from "./walker.ts";

type Head = Answer<"scriptVersions">["items"][number];
type Acts = Answer<"scriptHistory">["items"];

const by = (who: string, at: string): View =>
  together(
    thing({ kind: "member", id: who, name: called(who), card: [called(who), said("screen.question.member-card")] }),
    called(", "),
    moment(at),
  );
const versionSaid = (version: number): View => said({ key: "screen.wizards.version", values: { version } });

/** Whether a copy of one of Civicsmith's own was made of the text that this release has. The steps are compared as they are
 *  said, whatever the order of their parts, and not its name, which a copy may have been given anew. */
function isAsShipped(wizard: string, body: Script["body"]): boolean {
  const now = libraryTexts().find((one) => one.wizard === wizard)?.body;
  const told = ({ steps }: NonNullable<Script["body"]>): string =>
    JSON.stringify(steps.map(({ screen, act: does, what, why, trip }) => [screen, does, what, why, trip]));
  return now !== undefined && body !== null && told(now) === told(body);
}

/** Where a version came from. `copy` is the text that was copied, where it is known. */
function cameFrom({ script, beginning }: Pick<Head, "script" | "beginning">, copy: Script | null): View {
  const how = said(codeWord("wizard-scripts.beginning.how", beginning.how));
  const more = (...given: readonly View[]): View => together(how, called(" · "), ...given);
  switch (beginning.how) {
    case "revised":
      return more(link(pageOf(script, beginning.version), versionSaid(beginning.version)));
    case "copied":
      return more(
        link(pageOf(beginning.script, beginning.version), said("screen.wizards.original")),
        ...(beginning.newer === null
          ? []
          : [
              called(" · "),
              said("screen.wizards.original-changed"),
              called(" "),
              link(pageOf(beginning.script, beginning.newer), versionSaid(beginning.newer)),
            ]),
      );
    case "copied_from_civicsmith": {
      const original = LIBRARY.find(({ wizard }) => wizard === beginning.wizard);
      if (original === undefined) return more(said("screen.wizards.original-gone"));
      const isChanged = copy !== null && copy.body !== null && !isAsShipped(original.wizard, copy.body);
      return more(
        link(pageOf(original.wizard), said(original.name)),
        ...(isChanged ? [called(" · "), said("screen.wizards.original-changed-ours")] : []),
      );
    }
    case "taken_in":
      return more(
        said(
          beginning.team === null
            ? "screen.wizards.from-nobody"
            : { key: "screen.wizards.from-team", values: { team: beginning.team } },
        ),
      );
    default:
      return how;
  }
}

/** The pages of a list of numbers, the last turned to being the one before the page shown. */
function turning(
  { memory, remember }: WizardsView,
  which: "versions" | "acts",
  next: number | null,
  labels: { readonly back: Phrase; readonly on: Phrase },
): View | null {
  const turned = memory[which];
  if (next === null && turned.length === 0) return null;
  const way = (label: Phrase, icon: "back" | "next", to: readonly number[]): View =>
    press({
      label,
      key: `${which}-${icon}`,
      means: "screen.intake.page-means",
      icon,
      tone: "quiet",
      does: () => remember({ [which]: to } as Partial<Memory>),
    });
  return layout(
    "acts",
    turned.length === 0 ? null : way(labels.back, "back", turned.slice(0, -1)),
    next === null ? null : way(labels.on, "next", [...turned, next]),
  );
}
const PAGES = { back: "screen.intake.page-back", on: "screen.intake.page-next" } as const;

function versionsShown(view: WizardsView, shown: number, copies: readonly Script[]): View | null {
  const { versions } = view.readings;
  if (versions === undefined) return null;
  return fold(
    "versions",
    "screen.wizards.versions",
    state(versions, ({ given: { items, next } }) =>
      together(
        layout(
          "sheet",
          ...items.map((one) =>
            row({
              key: `version-${one.version}`,
              words: together(
                one.version === shown
                  ? versionSaid(one.version)
                  : link(pageOf(one.script, one.version), versionSaid(one.version)),
                called(" · "),
                said(codeWord("wizard-scripts.version.used", one.used)),
              ),
              beneath: by(one.by, one.at),
              says: cameFrom(one, copies.find(({ version }) => version === one.version) ?? null),
            }),
          ),
        ),
        turning(view, "versions", next, PAGES),
      ),
    ),
  );
}

function historyShown(view: WizardsView, reading: Reading<Answer<"scriptHistory">> | undefined): View | null {
  if (reading === undefined) return null;
  return fold(
    "history",
    "screen.wizards.history",
    state(reading, ({ items, next }) =>
      together(
        layout(
          "sheet",
          ...items.map(({ n, did, version, by: who, at, reason }) =>
            row({
              key: `act-${n}`,
              words: together(
                said(codeWord("wizard-scripts.act.did", did)),
                ...(version === null ? [] : [called(" · "), versionSaid(version)]),
              ),
              beneath: by(who, at),
              ...(reason !== null && { says: written(reason) }),
            }),
          ),
        ),
        turning(view, "acts", next, PAGES),
      ),
    ),
  );
}

/** Giving it to another team: the act gives a file, and the member sends it themself. */
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
function givingAway({ memory: { file }, remember }: WizardsView, { script, version }: Script): View {
  return fold(
    "share",
    "screen.wizards.share",
    together(
      layout("note", said("screen.wizards.share-says")),
      layout(
        "acts",
        act(OPS.shareScript, {
          on: script,
          args: ({ reason }) => ({ script, version, reason }),
          then: ({ written: given }) => remember({ file: { version, text: given.file } }),
        }),
      ),
      file?.version !== version
        ? null
        : [small(said("screen.wizards.share-send")), toKeep({ text: file.text, file: "wizard.json" })],
    ),
  );
}

/** What can be done with the version shown, as the script stands. */
function acting(view: WizardsView, one: Script, isTheirs: boolean): View | null {
  const { script, version, body, faults, state: stands, used } = one;
  const canStart = used === "now" && stands === "in_use" && walker.find(script) !== null;
  const starts = canStart
    ? press({
        key: script,
        label: "screen.wizards.start",
        means: "screen.wizards.start-means",
        icon: "wizard",
        tone: "primary",
        does: () => walker.start(script),
      })
    : null;
  if (!contributes(view)) return starts === null ? null : layout("acts", starts);
  const retires =
    stands === "retired"
      ? null
      : act(OPS.retireScript, { on: script, tone: "quiet", args: ({ reason }) => ({ script, reason }) });
  if (isTheirs)
    return layout(
      "acts",
      body === null ? null : act(OPS.approveScript, { on: script, tone: "primary", args: () => ({ script }) }),
      retires,
    );
  const isOffered = used === "now" && stands === "in_use";
  return layout(
    "acts",
    starts,
    isOffered || body === null || faults.length > 0
      ? null
      : act(OPS.useScript, { on: script, tone: "primary", args: () => ({ script, version }) }),
    body === null
      ? null
      : press({
          label: "screen.wizards.revise",
          means: "screen.wizards.revise-means",
          // What a recording still needs is its words.
          ...(faults.length > 0 && { tone: "primary" as const }),
          does: () => view.remember({ revising: revisingOf(one, body) }),
        }),
    records(null, { script, name: body?.name ?? "" }, "screen.wizards.record-again"),
    body === null
      ? null
      : act(OPS.copyScript, {
          args: () => ({ from: { script, version }, name: null }),
          then: ({ written: made }) => view.go(pageOf(made.script)),
        }),
    retires,
  );
}

/** Why it isn't offered, where it isn't. */
function notOffered({ body, faults, state: stands, used }: Script, isTheirs: boolean): Phrase | null {
  if (body === null) return "screen.wizards.words-gone";
  if (isTheirs) return "screen.wizards.theirs";
  // One in use is offered though a side trip of it leads nowhere now: the guide passes over that.
  if (stands === "in_use" && used === "now")
    return faults.some(({ code }) => !code.startsWith("trip_")) ? "screen.wizards.broken" : null;
  if (faults.length > 0) return "screen.wizards.not-whole";
  return stands === "in_use" ? "screen.wizards.other-in-use" : "screen.wizards.not-in-use";
}

export function teamsWhole(view: WizardsView, reading: Reading<Script>): View {
  const { versions, history } = view.readings;
  const heads: readonly Head[] = versions?.is === "read" ? versions.value.given.items : [];
  const copies =
    versions?.is === "read" ? versions.value.each.flatMap((one) => (one.is === "read" ? [one.value] : [])) : [];
  const acts: Acts = history?.is === "read" ? history.value.items : [];
  return state(reading, (one) => {
    const { script, version, newest, body, faults, state: stands } = one;
    const wizard = body === null ? null : ofTeam(script, body);
    // A retired one of another team's that nobody approved can still be approved.
    const isTheirs =
      stands === "awaiting" ||
      (stands === "retired" &&
        acts.some(({ did }) => did === "taken_in") &&
        !acts.some(({ did }) => did === "approved"));
    const first = heads.find((head) => head.version === 1);
    const says = notOffered(one, isTheirs);
    const { revising } = view.memory;
    const wrong = new Map<number, Phrase[]>();
    for (const { code, step } of faults)
      wrong.set(step, [...(wrong.get(step) ?? []), codeWord("wizard-scripts.fault", code)]);
    return together(
      heading(
        "screen.wizards.purpose",
        { thing: body === null ? said("screen.wizards.unnamed") : written(body.name), card: [] },
        said(codeWord("wizard-scripts", stands)),
      ),
      layout(
        "stack",
        small(
          said({ key: "screen.wizards.version-of", values: { version, newest } }),
          called(" · "),
          by(one.by, one.at),
          ...(version === newest
            ? []
            : [called(" · "), link(pageOf(script, newest), said("screen.wizards.read-newest"))]),
        ),
        small(cameFrom(one, one.beginning.how === "copied_from_civicsmith" ? one : null)),
        first === undefined || version === 1 || first.beginning.how === "recorded"
          ? null
          : small(
              said("screen.wizards.began"),
              called(" "),
              cameFrom(first, copies.find((copy) => copy.version === 1) ?? null),
            ),
        says === null ? null : small(said(says)),
      ),
      revising !== null && body !== null
        ? revisingForm(view, one, revising)
        : together(acting(view, one, isTheirs), wizard === null ? null : stepsShown(wizard.steps, wrong)),
      contributes(view) &&
        revising === null &&
        !isTheirs &&
        body !== null &&
        faults.length === 0 &&
        (stands === "draft" || stands === "in_use")
        ? givingAway(view, one)
        : null,
      versionsShown(view, version, copies),
      historyShown(view, history),
      contributes(view) ? removing(view, one, acts) : null,
    );
  });
}

// Entering somebody or something for the record to follow, for People.

import type { Entity, EntityKind } from "@civicsmith/substrate-entities";
import { apartIn, apartSaid, type Found } from "@civicsmith/ui-apart";
import {
  act,
  type Choice,
  field,
  fold,
  form,
  layout,
  type Phrase,
  type Reading,
  row,
  said,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { entityNamed, entityThing, iconOf, kindWord, note } from "./parts.ts";

/** What can be entered here, by whether something other than a person or an organization is looked at. A court case is
 *  entered where its court and its number are asked for, so it is not among them. */
const KINDS: Readonly<Record<"whom" | "anything", readonly (readonly [EntityKind, Phrase])[]>> = {
  whom: [
    ["person", "screen.people.kind-person"],
    ["body", "screen.people.kind-body"],
    ["institution", "screen.people.kind-institution"],
    ["movement", "screen.people.kind-movement"],
  ],
  anything: [
    ["person", "screen.people.kind-person"],
    ["body", "screen.people.kind-body"],
    ["institution", "screen.people.kind-institution"],
    ["movement", "screen.people.kind-movement"],
    ["office", "screen.people.kind-office"],
    ["ordinance", "screen.people.kind-ordinance"],
    ["contract", "screen.people.kind-contract"],
    ["fund", "screen.people.kind-fund"],
    ["parcel", "screen.people.kind-parcel"],
    ["source", "screen.people.kind-source"],
  ],
};

/** What is said of those with a like name, by what is being entered, and how each is named, leading to it. */
type Near = {
  readonly near: Phrase;
  readonly none: "screen.people.near-none" | "screen.proceeding.near-none";
  readonly unread: Phrase;
  readonly named: (one: Entity) => View;
};
const ANYBODY: Near = {
  near: "screen.people.near",
  none: "screen.people.near-none",
  unread: "screen.people.near-unread",
  named: (one) => entityThing(one),
};
/** Those that already have a name like the one typed, so that nobody is entered twice. */
// canon:b2hfhj — There is one entity per person across every role and every source
export function alreadyThere(near: Reading<Found> | undefined, words: string, of: Near = ANYBODY): View | null {
  if (near === undefined || near.is === "waiting") return null;
  if (near.is !== "read") return note(of.unread);
  const { items, next } = near.value;
  const alike = apartIn(near.value);
  return items.length === 0
    ? note({ key: of.none, values: { words } })
    : together(
        note(of.near),
        layout(
          "sheet",
          ...items.map((one) => {
            const apart = alike.get(one.id);
            return row({
              key: one.id,
              mark: withIcon(iconOf(one.kind)),
              words: strong(of.named(one)),
              end: kindWord(one.kind),
              ...(apart !== undefined && { beneath: apartSaid(apart, entityNamed) }),
            });
          }),
        ),
        next === null ? null : note("screen.people.near-more"),
      );
}

export const adding = (given: {
  readonly anything: boolean;
  readonly near: Reading<Found> | undefined;
  /** The words those were looked for by. */
  readonly nearTo: string;
  readonly typed: (name: string) => void;
  readonly made: (entity: string) => void;
}): View =>
  fold(
    "add",
    given.anything ? "screen.people.add-anything" : "screen.people.add",
    form(
      field({
        name: "new-name",
        label: given.anything ? "screen.people.new-name-anything" : "screen.people.new-name",
        takes: "line",
        paused: (name) => given.typed(name.trim()),
      }),
      alreadyThere(given.near, given.nearTo),
      field({
        name: "new-kind",
        label: given.anything ? "screen.people.new-kind-anything" : "screen.people.new-kind",
        takes: {
          one: KINDS[given.anything ? "anything" : "whom"].map(
            ([value, word]): Choice => ({ value, words: said(word) }),
          ),
        },
        choices: given.anything ? "menu" : "plain",
      }),
      field({
        name: "new-aliases",
        label: "screen.people.new-aliases",
        help: "screen.people.new-aliases-help",
        takes: "lines",
      }),
      note("screen.people.new-says"),
      layout(
        "acts",
        act(OPS.createEntity, {
          args: ({ typed, chosen }) => {
            const [label, kind] = [typed("new-name").trim(), chosen("new-kind")];
            if (label === "") return { missing: "screen.people.new-name-needed" };
            if (kind === null || kind === "") return { missing: "screen.people.new-kind-needed" };
            const aliases = typed("new-aliases")
              .split("\n")
              .map((one) => one.trim())
              .filter((one) => one !== "" && one !== label);
            return { kind, label, aliases: [...new Set(aliases)] };
          },
          reason: "none",
          label: "screen.people.follow-them",
          tone: "primary",
          then: ({ written: { entity } }) => given.made(entity),
        }),
      ),
    ),
  );

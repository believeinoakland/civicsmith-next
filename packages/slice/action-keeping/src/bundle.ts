// An action's bundle: its state, what it rests on and which sending each reply or silence answers, as edges of its own,
// and the three texts a search may find. Everything in it follows from the rows, so it is written from them alone; a
// version is made only where something in it changed. The texts are the one copy of words that `words` holds, since a
// search reads the bundle and nothing else (`TeamText`), so whoever removes such words writes the bundle anew and has
// the versions that hold them removed (`expungeHistory`), which `copied` tells.
import {
  canonicalJson,
  type FrontMatterFields,
  type JsonValue,
  type Slug,
  sectionOf,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  type CheckSpec,
  changeState,
  promote,
  readBundle,
  type StateName,
  type VersionKey,
} from "@civicsmith/kernel-record";
import { append, type Transaction } from "@civicsmith/kernel-store";
import type { TeamText } from "@civicsmith/slice-find";
import type * as C from "../contract.ts";
import { SECTIONS, TYPE_NAME, VERSION } from "./declare.ts";
import { answeredBy, ended } from "./fold.ts";
import { type HeldAction, heldAction, lettersOf, restsHeld } from "./held.ts";
import { tellsOfBreach } from "./judged.ts";
import type { Slot } from "./parts.ts";
import type { State } from "./state.ts";
import { COPIED } from "./tables.ts";
import { isObject, must } from "./values.ts";

// ---- the texts ----

type Section = keyof typeof SECTIONS;
/** What a section holds, on one line of JSON, so that nothing a member wrote reads as a heading. */
type Text = { readonly words: string; readonly machine: boolean };
function textIn(body: string, section: Section): Text | null {
  const line = sectionOf(body, SECTIONS[section])?.split("\n")[1]?.trim() ?? "";
  if (line === "" || line === "null") return null;
  const held: unknown = JSON.parse(line);
  return isObject(held) && typeof held.words === "string"
    ? { words: held.words, machine: held.machine === true }
    : null;
}
// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const ACTION_TEAM_TEXTS: readonly TeamText[] = Object.freeze([
  {
    type: TYPE_NAME,
    fields: [],
    awaitsReview: [],
    read: ({ body }) => ({
      title: textIn(body, "name")?.words ?? null,
      parts: (["asks", "outcome"] as const).flatMap((part) => {
        const held = textIn(body, part);
        return held === null ? [] : [{ part, text: held.words, machineWritten: held.machine }];
      }),
      about: [],
      values: {},
    }),
  },
]);

// ---- the bundle ----

/** The words by which an action stands ended, `null` while it is under way or they are expunged. */
export function outcomeOf(held: HeldAction, state: C.ActionState): Slot | null {
  const move = held.deeds.filter((one) => one.did === "moved").at(-1);
  const outcome = held.part("outcome");
  return ended(state) && outcome !== null && outcome.act === move?.act ? outcome.value : null;
}
type Edge = { readonly kind: string; readonly target: string; readonly status: "confirmed"; readonly note: string };
/** Its edges as the rows have them: what it rests on, noting how; and the sending that each reply or silence that
 *  stands answers, noting which. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
function edgesOf(state: State, held: HeldAction): readonly Edge[] {
  const { edges } = state;
  if (edges === null) throw new TypeError("action-keeping: written before it started");
  const status = "confirmed";
  const rests = restsHeld(held).map(({ on, as }) => ({
    ...({ kind: edges.action_basis, target: Object.values(on)[0] ?? "", status, note: as } as const),
  }));
  const standing = lettersOf(held);
  const answers = standing.flatMap((letter) => {
    const target = answeredBy(letter, standing);
    if (target === null) return [];
    const kind = letter.is === "received" ? edges.responds_to : edges.references;
    return [{ kind, target, status, note: letter.entry } as const];
  });
  return [...rests, ...answers];
}
/** What the check below reads of a version: whom the action is addressed to. */
const addressedOf = (held: HeldAction) => held.part("to")?.value.is ?? "undetermined";
type Copied = Readonly<Record<Section, Slot | null>>;
/** The slots whose words it holds a copy of. */
const copiedOf = (held: HeldAction, state: C.ActionState): Copied => ({
  name: held.part("name")?.value ?? null,
  asks: held.part("asks")?.value ?? null,
  outcome: outcomeOf(held, state),
});
const bodyOf = (held: HeldAction, slots: Copied): string => {
  const sections = (Object.keys(SECTIONS) as Section[]).map((section) => {
    const slot = slots[section];
    const words = slot === null ? null : held.words(slot.act, slot.slot);
    const text: Text | null = words === null || slot === null ? null : { words, machine: slot.drafted !== null };
    return `${SECTIONS[section]}\n${JSON.stringify(text)}\n`;
  });
  return `\n${sections.join("\n")}`;
};

const VISUALS: readonly never[] = [];
/** Writes an action's bundle as its rows have it: makes it at its start, answering the id; a new version where what it
 *  holds changed; and moves it where its state did. */
// canon:c9dcdt — State and its transitions are legal for the type
export const writeBundle = {
  /** The id is the record's to give, so the bundle is made before any row: with nothing in it yet but its project's
   *  limit, `planned`. */
  make(state: State, tx: Transaction, ctx: CallContext, project: C.ActionHeld["project"]): C.ActionId {
    const text = writeDocument(
      {
        ...{ id: "", object_type: TYPE_NAME, schema: `${TYPE_NAME}@${VERSION}`, title: TYPE_NAME },
        ...{ current_state: "planned", prior_state: null, created: state.instant(), last_updated: state.instant() },
        ...{ produced_by: { mode: "authored", capability_tier: "none" }, group: "", references: [], state_history: [] },
        ...{ annotations_open: 0, reeval_pending: null, visuals: VISUALS },
        addressed: "undetermined",
      },
      `\n${Object.values(SECTIONS)
        .map((one) => `${one}\nnull\n`)
        .join("\n")}`,
    );
    const made = must(
      promote(state.given.record, tx, ctx, {
        target: {
          create: TYPE_NAME,
          year: new Date(state.given.clock.now()).getUTCFullYear(),
          slug: null as Slug | null,
          ...(project === null ? {} : { restrictedTo: [project] }),
        },
        writer: { writer: "authored" },
        files: [{ held: "inline", path: "bundle.md", text, sha256: null }],
        resolves: [],
      }),
      "an action's bundle",
    );
    return made.bundle as C.ActionId;
  },
  follow(state: State, tx: Transaction, ctx: CallContext, held: HeldAction, stands: C.ActionState): void {
    const { record } = state.given;
    const view = () => must(readBundle(record, state.given.whole(), held.action), "an action's bundle");
    const now = view();
    const edges = edgesOf(state, held);
    const slots = copiedOf(held, stands);
    const body = bodyOf(held, slots);
    /** Keeps which words a version that landed holds a copy of, by which an expunging finds it (`expunge.ts`). */
    const landedAs = (version: VersionKey) => {
      for (const slot of Object.values(slots))
        if (slot !== null && held.words(slot.act, slot.slot) !== null)
          must(append(tx, COPIED, { version, act: slot.act, slot: slot.slot, action: held.action }), "a copy of words");
    };
    const addressed = addressedOf(held);
    const content = { edges, addressed, body: body.trim() } as unknown as JsonValue;
    if (canonicalJson(contentOf(now)) !== canonicalJson(content)) {
      const fields = { ...now.fields, addressed, references: edges } as unknown as FrontMatterFields;
      const landed = must(
        promote(record, tx, ctx, {
          target: { bundle: held.action, base: now.version },
          writer: { writer: "authored" },
          files: [
            {
              ...{ held: "inline", path: "bundle.md", sha256: null },
              text: writeDocument(fields as Parameters<typeof writeDocument>[0], body),
            },
          ],
          resolves: [],
        }),
        "a version of an action's bundle",
      );
      if (landed.landed !== "promoted") throw new TypeError("action-keeping: an action's bundle has another version");
      landedAs(landed.version);
    }
    if (now.state !== stands) {
      const landed = must(
        changeState(record, tx, ctx, {
          bundle: held.action,
          base: view().version,
          to: stands as unknown as StateName,
          // A code, never a member's words: the record's history of states can only grow.
          reason: held.deeds.at(-1)?.did ?? "recorded",
        }),
        "an action's move",
      );
      landedAs(landed.version);
    }
  },
};
const contentOf = ({ edges, fields, body }: BundleView): JsonValue =>
  ({
    edges: edges.map(({ kind, target, status, note }) => ({ kind, target, status, note })),
    addressed: fields.addressed,
    body: body.trim(),
  }) as unknown as JsonValue;

/** No action that carries Civicsmith's statement that a norm was not followed is to anyone but an office. That a statement
 *  tells of one is read from the action's own rows: the bundle says nothing of it, since whoever sees the action reads
 *  that. */
// canon:e75rf0 — An action that carries Civicsmith's statement that a rule was not followed is addressed to an office, and one about a person's statutory duty to the office that enforces it
export const officeCheck = (state: State): CheckSpec<"breach_not_to_office"> => ({
  name: "breach_to_office",
  invariant: 6,
  appliesTo: [{ type: TYPE_NAME, version: VERSION } as never],
  scopes: ["meaning"],
  readsAcross: [],
  codes: ["breach_not_to_office"],
  judge: ({ id, fields }) => {
    const held = heldAction(state, id);
    return held === null || !tellsOfBreach(held) || fields.addressed === "office"
      ? []
      : [{ code: "breach_not_to_office", severity: "error", path: null }];
  },
});

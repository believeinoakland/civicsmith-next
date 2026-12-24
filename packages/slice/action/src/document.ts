// The bundle each action is held as: the words of it that a search of the team's texts may find, its state, and its
// links to what it rests on. Everything else of an action stands in rows, which its reads go by.
import {
  canonicalJson,
  type FrontMatterFields,
  type Id,
  type JsonValue,
  sectionOf,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  type CheckSpec,
  heldAndVisible,
  promote,
  readBundle,
  type VersionKey,
} from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { DETERMINATION_ID } from "@civicsmith/slice-determinations";
import type { TeamText } from "@civicsmith/slice-find";
import type { ActionId, BreachNeedsOffice, BreachUngrounded, Written } from "../contract.ts";
import type { Action, Ref } from "./action.ts";
import { ACTION_HEADING, ACTION_TYPE, LINKS } from "./ids.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import { type ActionState, runIn } from "./state.ts";
import { BASIS } from "./tables.ts";
import { json, plain } from "./values.ts";
import { wordsAt } from "./words.ts";

type Text = Pick<Written, "words" | "drafted"> | null;
type Written_ = {
  readonly to: Action["said"]["to"]["is"];
  readonly entity: string | null;
  readonly claims: boolean;
  readonly override: boolean;
  readonly name: Text;
  readonly asks: Text;
  readonly outcome: Text;
};

/** What an action's document says, or `null` for one that does not read. */
const saidIn = (body: string): Written_ | null => {
  const line = sectionOf(body, ACTION_HEADING)
    ?.split("\n")
    .find((one) => one.startsWith("{"));
  return line === undefined ? null : json<Written_>(line);
};

/** The record keeps for good what it is given as the reason of a move, so a member's own stands in the action's history
 *  alone. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const REASON_HELD = "reason_in_action_history";

/** Writes an action's document as its row and what it rests on now stand, and answers its id and version. */
export function writeDocumentOf(
  state: ActionState,
  tx: Transaction,
  ctx: CallContext,
  action: Omit<Action, "n" | "id" | "version" | "rev"> & { readonly id: ActionId | null },
  rests: readonly { readonly target: string; readonly as: string }[],
): { readonly id: ActionId; readonly version: VersionKey } {
  const { record } = state.given;
  const { edge } = state;
  if (edge === null) throw new TypeError("action: an action is written before its links are registered");
  const view =
    action.id === null ? null : must(readBundle(record, ctx, action.id), "the reading of an action's bundle");
  const text = (ref: Ref | null): Text => {
    if (ref === null) return null;
    const { words, drafted } = wordsAt(state, ref);
    return { words, drafted };
  };
  const { said } = action;
  const body: Written_ = {
    to: said.to.is,
    entity: action.entity,
    claims: action.claims,
    override: said.override !== null,
    name: text(said.name),
    asks: text(said.asks),
    outcome: text(said.outcome),
  };
  const at = state.instant();
  const from = view?.state ?? action.state;
  const fields: FrontMatterFields = view?.fields ?? {
    id: "",
    object_type: ACTION_TYPE,
    schema: `${ACTION_TYPE}@1`,
    title: ACTION_TYPE,
    current_state: action.state,
    prior_state: null,
    created: at,
    last_updated: at,
    produced_by: PACKAGE_NAME,
    group: "",
    references: [],
    state_history: [],
    annotations_open: 0,
    reeval_pending: false,
    visuals: [],
  };
  const carried = new Set<string>((view?.edges ?? []).map((one) => one.target));
  // What an action only advances is held back by no link of it.
  const references = rests
    .filter(({ target }) => carried.has(target) || heldAndVisible(record, ctx, target as Id<string>).ok)
    .map(({ target, as }) => ({
      kind: edge,
      target,
      status: as === "rests_on" ? "confirmed" : "severed",
      note: LINKS.action_basis,
    }));
  const history = Array.isArray(fields.state_history) ? fields.state_history : [];
  const moved = {
    current_state: action.state,
    prior_state: from,
    state_history: [...history, { at, from, to: action.state, by: ctx.caller, reason: REASON_HELD }],
  };
  const document = writeDocument(
    { ...fields, references, ...(from === action.state ? {} : moved) } as unknown as Parameters<
      typeof writeDocument
    >[0],
    `${ACTION_HEADING}\n\n${canonicalJson(plain<JsonValue>(body))}\n`,
  );
  const made = promote(record, tx, ctx, {
    target:
      view === null
        ? {
            create: ACTION_TYPE,
            year: new Date(state.now()).getUTCFullYear(),
            slug: null,
            ...(action.project === null ? {} : { restrictedTo: [action.project] }),
          }
        : { bundle: view.id, base: view.version },
    writer: { writer: "authored" },
    files: [{ held: "inline", path: "bundle.md", text: document, sha256: null }],
    resolves: [],
  });
  if (!made.ok) {
    const found = made.findings?.map(({ code }) => code).join(" ") ?? "";
    throw new TypeError(`action: the record refused an action (${made.code} ${found})`);
  }
  if (made.value.landed !== "promoted") throw new TypeError("action: a write over the live version diverged");
  return { id: made.value.bundle as string as ActionId, version: made.value.version };
}

/** What an action rests on, as rows hold it, for its document. */
export const restsHeld = (tx: Transaction, action: string) =>
  runIn(tx, sql`SELECT target, as_what FROM ${BASIS} WHERE action = ${action} ORDER BY n`).map((row) => ({
    target: String(row.target),
    as: String(row.as_what),
  }));

// ---- the check at the record's gate ----

/** No action claims a breach with neither a determination nor a ground, or to anyone but an office, whoever writes it. */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
// canon:e75rf0 — An action asserting a breach is addressed to an office, and one about a person's statutory duty to the office that enforces it
export const claimChecked: CheckSpec<BreachUngrounded | BreachNeedsOffice> = {
  name: "claim_grounded",
  invariant: 2,
  appliesTo: [`${ACTION_TYPE}@1` as never],
  scopes: ["meaning"],
  readsAcross: [],
  codes: ["breach_ungrounded", "breach_needs_office"],
  judge: ({ body, edges }) => {
    const said = saidIn(body);
    if (said === null || !said.claims) return [];
    const error = (code: BreachUngrounded | BreachNeedsOffice) => ({ code, severity: "error", path: null }) as const;
    const grounded = said.override || edges.some(({ target }) => target.startsWith(`${DETERMINATION_ID.prefix}-`));
    return [
      ...(grounded ? [] : [error("breach_ungrounded")]),
      ...(said.to === "office" ? [] : [error("breach_needs_office")]),
    ];
  },
};

// ---- what a search is told ----

// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export const ACTION_TEAM_TEXTS: readonly TeamText[] = Object.freeze([
  {
    type: ACTION_TYPE,
    fields: [],
    awaitsReview: [],
    read: (item: BundleView) => {
      const said = saidIn(item.body);
      if (said === null || said.name?.words == null) return null;
      // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
      const part = (name: string, text: Text) =>
        text?.words == null ? [] : [{ part: name, text: text.words, machineWritten: text.drafted?.edited === false }];
      return {
        title: said.name.words,
        parts: [...part("name", said.name), ...part("asks", said.asks), ...part("outcome", said.outcome)],
        about: said.entity === null ? [] : [said.entity as Id<string>],
        values: {},
      };
    },
  },
]);

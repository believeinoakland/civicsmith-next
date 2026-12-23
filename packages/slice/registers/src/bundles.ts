// The bundles of a register a member named, of an import and of an alert: each written by a member's own act, every
// version kept, and moved between its states. The front matter holds the record's own fields; what the document says
// stands in its one section.
import {
  canonicalJson,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  sectionOf,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  changeState,
  type GivenFile,
  promote,
  readBundle,
  type StateName,
  type VersionKey,
} from "@civicsmith/kernel-record";
import type { Transaction } from "@civicsmith/kernel-store";
import { BUNDLES, HEADINGS, type Kind } from "./ids.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import type { RegistersState } from "./state.ts";
import { json, plain } from "./values.ts";

const bodyOf = (of: Kind, said: object): string =>
  `${HEADINGS[of]}\n\n${canonicalJson(plain(said) as unknown as JsonValue)}\n`;

/** What a document says, or `null` for one that does not read. */
export const saidIn = <T extends object>(of: Kind, body: string): T | null => {
  const line = sectionOf(body, HEADINGS[of])
    ?.split("\n")
    .find((one) => one.startsWith("{"));
  return line === undefined ? null : json<T>(line);
};

const inline = (text: string): GivenFile => ({ held: "inline", path: "bundle.md", text, sha256: null });
type Fields = Parameters<typeof writeDocument>[0];

function documentText(of: Kind, state: string, at: Instant, said: object): string {
  const type = BUNDLES[of];
  return writeDocument(
    {
      id: `${type.kind.prefix}-0000`,
      object_type: type.name,
      schema: `${type.name}@1`,
      title: type.name,
      current_state: state,
      prior_state: null,
      created: at,
      last_updated: at,
      produced_by: PACKAGE_NAME,
      group: null,
      references: [],
      state_history: [],
      annotations_open: 0,
      reeval_pending: false,
      visuals: [],
    } as Fields,
    bodyOf(of, said),
  );
}

/** Creates a bundle in a state, seen only by its project where it has one, and answers its id. */
// canon:fycvfs — A project's interest in material is a property of the project
export function createBundle(
  state: RegistersState,
  tx: Transaction,
  ctx: CallContext,
  of: Kind,
  made: { readonly state: string; readonly project: string | null; readonly said: object },
): string {
  const now = state.now();
  const landed = promote(state.given.record, tx, ctx, {
    target: {
      create: BUNDLES[of].name,
      year: new Date(now).getUTCFullYear(),
      slug: null,
      ...(made.project === null ? {} : { restrictedTo: [made.project as Id<string>] }),
    },
    writer: { writer: "authored" },
    files: [inline(documentText(of, made.state, instantAt(now, "second"), made.said))],
    resolves: [],
  });
  if (!landed.ok) {
    const findings = landed.findings?.map(({ code }) => code).join(" ") ?? "";
    throw new TypeError(`registers: the record refused a bundle (${landed.code} ${findings})`);
  }
  return landed.value.bundle;
}

const viewOf = (state: RegistersState, ctx: CallContext, id: string): BundleView =>
  must(readBundle(state.given.record, ctx, id as Id<string>), "the reading of a bundle");

/** Writes what a bundle says anew over what it says. */
export function reviseBundle(
  state: RegistersState,
  tx: Transaction,
  ctx: CallContext,
  of: Kind,
  id: string,
  said: object,
): VersionKey {
  const view = viewOf(state, ctx, id);
  const landed = must(
    promote(state.given.record, tx, ctx, {
      target: { bundle: view.id, base: view.version },
      writer: { writer: "authored" },
      files: [inline(writeDocument(view.fields as Fields, bodyOf(of, said)))],
      resolves: [],
    }),
    "the revision of a bundle",
  );
  if (landed.landed !== "promoted") throw new TypeError("registers: a revision diverged");
  return landed.version;
}

/** Moves a bundle to another state; one that is in it already stays as it is. */
export function moveBundle(
  state: RegistersState,
  tx: Transaction,
  ctx: CallContext,
  id: string,
  to: string,
  reason: string,
): void {
  const view = viewOf(state, ctx, id);
  if (view.state === to) return;
  must(
    changeState(state.given.record, tx, ctx, { bundle: view.id, base: view.version, to: to as StateName, reason }),
    "a bundle's change of state",
  );
}

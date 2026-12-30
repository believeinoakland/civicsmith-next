// Starting: what is registered with other packages, every op provided, and the handle and the hold made; and the slots
// that are filled after it.
import { registerDocumentForgetter } from "@civicsmith/intake-withholding";
import { registerRowKind } from "@civicsmith/kernel-record";
import { registerConsumer } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { registerWordsForgetter } from "@civicsmith/kernel-work";
import { registerFrontierSource } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PART_ASK_ID } from "./declare.ts";
import { forgetDocument, forgetReadingWords } from "./forgetting.ts";
import { heldFrontier, mentionFrontier } from "./looking.ts";
import { Landing, State, seesDocument, seesPurpose } from "./state.ts";
import { PART_REASON } from "./tables.ts";
import { accept, refuse } from "./values.ts";
import { consumersOf, providedOf } from "./work.ts";

type Registered = { readonly ok: true } | { readonly ok: false; readonly code: string };

export const startInterpretation: typeof C.startInterpretation = (start) => {
  const state = new State(start);
  /** A member's request, for a call that sees the document and all it was for. */
  const askSeen: Parameters<typeof registerRowKind>[2] = (id, ctx) => {
    const [row] = state.rows(
      sql`SELECT document, question, project FROM ${PART_REASON} WHERE reason = ${id} AND how = 'asked'`,
    );
    const purpose = { question: row?.question ?? null, project: row?.project ?? null } as Parameters<
      typeof seesPurpose
    >[2];
    return row !== undefined && seesDocument(state, ctx, String(row.document)) && seesPurpose(state, ctx, purpose);
  };
  const registrations: readonly (readonly [string, () => Registered])[] = [
    ["kernel/record", () => registerRowKind(start.record, PART_ASK_ID, askSeen)],
    ["slice/looks", () => registerFrontierSource(start.looks, "meaning", "held", heldFrontier(state))],
    ["slice/looks", () => registerFrontierSource(start.looks, "meaning", "mention", mentionFrontier(state))],
    ["intake/withholding", () => registerDocumentForgetter(start.withholding, PACKAGE_NAME, forgetDocument(state))],
    ["kernel/work", () => registerWordsForgetter(start.work, forgetReadingWords(state))],
    ...consumersOf(state).map(
      (consumer) => ["kernel/scheduler", () => registerConsumer(start.scheduler, consumer)] as const,
    ),
  ];
  for (const [name, register] of registrations) {
    const done = register();
    if (!done.ok) return refuse("registration_refused", { package: name, packageCode: done.code });
  }
  for (const one of providedOf(state)) if (!one.ok) return refuse(one.code);
  return accept({
    interpreting: state as object as C.Interpreting,
    kinds: state.landing as object as C.KindLanding,
  });
};

export const registerDimensions: typeof C.registerDimensions = (interpreting, dimensions) => {
  const state = State.of(interpreting);
  if (state.dimensions !== null) return refuse("dimensions_registered");
  state.dimensions = dimensions;
  return accept(true);
};

export const registerAbove: typeof C.registerAbove = (kinds, above) => {
  const state = Landing.of(kinds);
  if (state.above !== null) return refuse("above_registered");
  state.above = above;
  return accept(true);
};

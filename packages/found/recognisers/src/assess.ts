// Change between two captures of one address, assessed in layers, each cheap next to the one after it and each able to
// settle the question: which stack; whether any byte differs; whether the difference is noteworthy; what type of
// content; whether the change is meaningful for that type; what it connects to. Nothing below a settling layer runs,
// and every answer carries the trail of where the reasoning stopped.

import type { ByteInput } from "@civicsmith/found-formats-container";
import type {
  Assessment,
  ChangeAssessment,
  ChangeContext,
  Classification,
  Connection,
  Reading,
  Recognisers,
  TrailEntry,
} from "../contract.ts";
import { isMeaningful, worstSignificance } from "./changes.ts";
import { viewOf } from "./content/held.ts";
import { compare, decodePage, profileRecord } from "./stack/digests.ts";

// A capture's text as its declared encoding, byte-order mark or own declaration gives it; a capture in an encoding
// that cannot be decoded has no text to read, and is compared byte for byte.
const textOf = (bytes: ByteInput, ctx: ChangeContext): string => {
  const d = decodePage(bytes, ctx);
  return d.ok ? d.text : "";
};

// canon:h3c4k6 — Change between two captures of one address is assessed by one entry point, in layers
// canon:r63ywg — Every result of a change check carries a trail saying where the reasoning stopped
// canon:f39rqx — How change is assessed, layer by layer
export function assessChange(
  before: ByteInput,
  after: ByteInput,
  ctx: ChangeContext,
  recognisers: Recognisers,
): ChangeAssessment {
  const trail: TrailEntry[] = [];
  const note = (e: TrailEntry): void => void trail.push(e);
  const text = textOf(after, ctx);
  // Layer 1: which stack.
  const id = recognisers.stacks.identify({ ...ctx, text });
  note({
    layer: "stack",
    note: "stack_identified",
    handler: id.handler.key,
    confidence: id.confidence,
    signals: id.signals,
  });
  const profile = profileRecord(id, ctx.now);
  const out = (v: Omit<ChangeAssessment, "trail" | "profile" | "stoppedAt">): ChangeAssessment => ({
    ...v,
    trail,
    profile,
    stoppedAt: trail[trail.length - 1]?.layer ?? "stack",
  });
  // A certain shell is settled here: its substance is absent, so every layer beneath would answer about a document
  // never captured. The verdict gates watching, never reading.
  // canon:ah7554 — A shell with stable bytes and absent content is "unwatchable", and a check on a shell grades no change
  if (id.shell)
    return out({
      verdict: "unwatchable",
      meaningful: null,
      changes: [],
      connections: [],
      why: id.handler.warning ?? "shell_captured",
    });

  // Layers 2 and 3: is anything different, and is it noteworthy.
  let cmp: ReturnType<typeof compare>;
  try {
    cmp = compare(before, after, id.handler, { ...ctx, text }, id.confidence);
  } catch {
    note({ layer: "bytes", note: "not_compared" });
    return out({ verdict: "undetermined", meaningful: null, changes: [], connections: [], why: "not_compared" });
  }
  const ids = cmp.identities;
  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  if (cmp.verdict === "identical") {
    note({ layer: "bytes", note: "identical_bytes" });
    return out({
      verdict: "identical",
      meaningful: false,
      changes: [],
      connections: [],
      confirmation: { kind: "identical_bytes", hash: ids.after, at: ctx.afterAt ?? null },
      why: "same_bytes",
    });
  }
  note({ layer: "bytes", note: "bytes_differ", before: ids.before.slice(0, 12), after: ids.after.slice(0, 12) });
  if (cmp.verdict === "undetermined") {
    note({ layer: "noteworthy", note: "stack_not_certain" });
    return out({ verdict: "undetermined", meaningful: null, changes: [], connections: [], why: "stack_not_certain" });
  }
  if (cmp.verdict === "unchanged") {
    note({ layer: "noteworthy", note: "only_machinery", normalised: cmp.digests?.before.mechanicalBytes ?? 0 });
    return out({
      verdict: "unchanged",
      meaningful: false,
      changes: [],
      connections: [],
      confirmation: {
        kind: "same_substance",
        digest: cmp.digests?.after.evidentiary ?? ids.after,
        at: ctx.afterAt ?? null,
      },
      why: "only_machinery",
    });
  }
  if (cmp.verdict === "restyled") {
    note({ layer: "noteworthy", note: "only_surroundings", normalised: cmp.digests?.before.presentationalBytes ?? 0 });
    return out({
      verdict: "restyled",
      meaningful: false,
      changes: [],
      connections: [],
      confirmation: {
        kind: "same_substance",
        digest: cmp.digests?.after.evidentiary ?? ids.after,
        at: ctx.afterAt ?? null,
      },
      why: "only_surroundings",
    });
  }
  note({ layer: "noteworthy", note: "substance_differs" });

  // Layer 4: what type of content.
  const view = viewOf(ctx.view);
  let dt: Classification;
  try {
    dt = recognisers.types.classify({
      ...ctx,
      text,
      view,
      handler: id.handler,
      ...(id.kind !== undefined ? { kind: id.kind } : {}),
    });
  } catch {
    note({ layer: "content_type", note: "type_undecided" });
    return out({ verdict: "changed", meaningful: null, changes: [], connections: [], why: "type_undecided" });
  }
  note({
    layer: "content_type",
    note: "type_identified",
    type: dt.type.key,
    confidence: dt.confidence,
    signals: dt.signals,
  });
  const contentType = dt.type.key;
  // A type that cannot read or judge this document: the substance differs and nothing is claimed about what changed.
  const unread = (
    why: "reader_missing" | "reader_failed" | "assess_failed" | "reader_undecided",
    typeWhy?: Assessment["why"],
  ): ChangeAssessment => {
    note({ layer: "meaning", note: why });
    return out({
      verdict: "changed",
      meaningful: null,
      changes: [],
      connections: [],
      contentType,
      why,
      ...(typeWhy ? { typeWhy } : {}),
    });
  };

  // Layer 5: is the change meaningful for that type.
  const type = dt.type;
  if (typeof type.parse !== "function" || typeof type.assess !== "function") return unread("reader_missing");
  const parse = type.parse.bind(type);
  const read = (t: string, at: string | null): Reading =>
    parse({
      ...ctx,
      text: t,
      view,
      pages: [],
      handler: id.handler,
      at,
      locate: () => null,
      alsoSatisfies: () => dt.also.map((x) => x.key),
      supplied: null,
    });
  let a: Reading;
  let b: Reading;
  let m: Assessment;
  try {
    a = read(textOf(before, ctx), ctx.beforeAt ?? null);
    b = read(text, ctx.afterAt ?? null);
  } catch {
    return unread("reader_failed");
  }
  try {
    m = type.assess(a, b, { view, now: ctx.now });
  } catch {
    return unread("assess_failed");
  }
  if (m.meaningful === null || !Array.isArray(m.changes)) return unread("reader_undecided", m.why);
  // Meaningful is derived from the graded changes here, never taken as a second fact beside them.
  const changes = m.changes;
  const meaningful = isMeaningful(changes);
  note({ layer: "meaning", note: "type_assessed", changes: changes.length, meaningful });

  // Layer 6: connections.
  let connections: readonly Connection[] = [];
  try {
    connections = type.connections ? type.connections(a, b, { view, now: ctx.now, changes }) : [];
  } catch {
    note({ layer: "connections", note: "connections_failed" });
    connections = [];
  }
  if (connections.length) note({ layer: "connections", note: "connections_implied", count: connections.length });
  return out({
    verdict: meaningful ? "changed" : "routine",
    meaningful,
    significance: worstSignificance(changes),
    changes,
    connections,
    contentType,
    why: "type_assessed",
    typeWhy: m.why,
    // Even a changed document confirms whatever did not change, and on a list that is most of it.
    confirmation: m.confirmed ? { kind: "type_confirmed", detail: m.confirmed, at: ctx.afterAt ?? null } : null,
  });
}

// The slots the composition root fills at startup: who may see each kind of act, what of a document is kept
// inside the team, what each channel of a level knows of, and what could now be read better.
import { parseSearchLevel, type SearchLevel } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { ActReader } from "@civicsmith/kernel-provenance";
import type {
  ActAuthorityKind,
  AuthorityRegistered,
  ChannelMisplaced,
  EntityReader,
  EntityReaderRegistered,
  FrontierChannel,
  FrontierSource,
  FrontierSourceRegistered,
  KeptReader,
  KeptReaderRegistered,
  Looks,
  RepairReader,
  RepairReaderRegistered,
} from "../contract.ts";
import { FRONTIER_CHANNELS } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { LooksState } from "./state.ts";

function fill<K, V>(slots: Map<K, V>, key: K, value: V): boolean {
  if (slots.has(key)) return false;
  slots.set(key, value);
  return true;
}

export const registerAuthority = (
  looks: Looks,
  kind: ActAuthorityKind,
  reader: ActReader,
): Outcome<true, AuthorityRegistered> =>
  fill(LooksState.of(looks).acts, kind, reader) ? accept(true) : refuse("authority_registered");

export function registerEntityReader(looks: Looks, reader: EntityReader): Outcome<true, EntityReaderRegistered> {
  const state = LooksState.of(looks);
  if (state.entities !== null) return refuse("entity_reader_registered");
  state.entities = reader;
  return accept(true);
}

export function registerKeptReader(looks: Looks, reader: KeptReader): Outcome<true, KeptReaderRegistered> {
  const state = LooksState.of(looks);
  if (state.kept !== null) return refuse("kept_reader_registered");
  state.kept = reader;
  return accept(true);
}

export function registerFrontierSource(
  looks: Looks,
  level: SearchLevel,
  channel: FrontierChannel,
  reader: FrontierSource,
): Outcome<true, FrontierSourceRegistered | ChannelMisplaced> {
  const state = LooksState.of(looks);
  if (channel === "lead" || !parseSearchLevel(level).ok || !FRONTIER_CHANNELS[level].includes(channel))
    return refuse("channel_misplaced");
  return fill(state.sources, `${level} ${channel}` as const, reader)
    ? accept(true)
    : refuse("frontier_source_registered");
}

export const registerRepairReader = (
  looks: Looks,
  level: SearchLevel,
  reader: RepairReader,
): Outcome<true, RepairReaderRegistered> =>
  fill(LooksState.of(looks).repairs, level, reader) ? accept(true) : refuse("repair_reader_registered");

// The slots the composition root fills at startup, and the names of the kinds people registered.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { BindingReader, ClaimKind, People, SlotClosed, SourceReader, StatedReader } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { PeopleState } from "./state.ts";

/** Fills a slot that takes one filler, unless people has served a call or the slot is filled. */
function fillOnce(state: PeopleState, filled: boolean, fill: () => void): Outcome<true, SlotClosed> {
  if (state.served || filled) return refuse("slot_closed");
  fill();
  return accept(true);
}

export function registerBindingReader(people: People, reader: BindingReader): Outcome<true, SlotClosed> {
  const state = PeopleState.of(people);
  return fillOnce(state, state.slots.bindings !== null, () => {
    state.slots.bindings = reader;
  });
}

export function registerSourceReader(people: People, reader: SourceReader): Outcome<true, SlotClosed> {
  const state = PeopleState.of(people);
  return fillOnce(state, state.slots.sources !== null, () => {
    state.slots.sources = reader;
  });
}

// canon:8ghvb1 — Undetermined is a first-class answer
export function registerStatedReader(people: People, reader: StatedReader): Outcome<true, SlotClosed> {
  const state = PeopleState.of(people);
  return fillOnce(state, state.slots.stated !== null, () => {
    state.slots.stated = reader;
  });
}

export const claimKinds = (people: People): Readonly<Record<ClaimKind, RelationshipKindName>> =>
  Object.fromEntries(PeopleState.of(people).kindNames()) as Record<ClaimKind, RelationshipKindName>;

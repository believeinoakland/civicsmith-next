// Whether a project may set an item aside.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { ClassNotSetAside, KindNotSetAside, NoProjectHome, ReadItem, ToldToOneMember } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

// The lasting reasons come first: an item told to one member alone stays theirs to mute whatever homes it gains.
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
export function judgeSetAside(
  item: ReadItem,
  projectHomes: readonly Id<string>[],
): Outcome<true, ClassNotSetAside | KindNotSetAside | ToldToOneMember | NoProjectHome> {
  if (item.kind.class !== "noticed") return refuse("class_not_set_aside");
  if (!item.kind.setAside) return refuse("kind_not_set_aside");
  if (Array.isArray(item.addressed) && item.addressed.length === 1 && item.addressed[0].to === "member")
    return refuse("told_to_one_member");
  if (projectHomes.length === 0) return refuse("no_project_home");
  return accept(true);
}

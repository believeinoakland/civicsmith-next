// Whether a project may set an item aside.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type {
  Addressed,
  ClassNotSetAside,
  KindNotSetAside,
  NoProjectHome,
  ReadItem,
  ToldToOneMember,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

// Members are counted, not addressees: a producer may name one member twice, as an author and as an assignee.
function toldToOneMember(addressed: Addressed): boolean {
  if (typeof addressed === "string") return false;
  const [first] = addressed;
  return first.to === "member" && addressed.every((each) => each.to === "member" && each.member === first.member);
}

// The lasting reasons come first: an item told to one member alone stays theirs to mute whatever homes it gains.
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
export function judgeSetAside(
  item: ReadItem,
  projectHomes: readonly Id<string>[],
): Outcome<true, ClassNotSetAside | KindNotSetAside | ToldToOneMember | NoProjectHome> {
  if (item.kind.class !== "noticed") return refuse("class_not_set_aside");
  if (!item.kind.setAside) return refuse("kind_not_set_aside");
  if (toldToOneMember(item.addressed)) return refuse("told_to_one_member");
  if (projectHomes.length === 0) return refuse("no_project_home");
  return accept(true);
}

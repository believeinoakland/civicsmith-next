// Which things that a prepared case states or quotes were removed for good since, and on what ground, so that its text goes
// the way that each went. Whether it is void by that `moved.ts` tells.
import type { Id } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { readOn } from "./feeds.ts";
import { goneSince } from "./moved.ts";
import { pinsOf } from "./pins.ts";
import { State } from "./state.ts";

type Went = C.WentOfCase["things"][number];

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const whatWent: typeof C.whatWent = (checking, { draft, pins: kept, opens, evidencePins, at }) => {
  const state = State.of(checking);
  const pins = pinsOf(kept);
  if (pins === null) return null;
  const { project } = draft;
  const { feeds } = pins.heads;
  const stated = new Set([
    ...pins.materials.flatMap(({ material, behind }) => [material, ...behind]),
    ...pins.out,
    ...pins.givenAlone,
  ]);
  const things: Went[] = [];
  const add = (of: string, by: Went["by"]) => void things.push({ of: of as Id<string>, by });
  readOn(state, "documents_gone", project, feeds.documents_gone, ({ document, ground, by }) => {
    if (stated.has(document)) add(document, { ground, member: by });
  });
  readOn(state, "observations", project, feeds.observations, (one) => {
    if (one.did === "expunged" && stated.has(one.observation))
      add(one.observation, { ground: one.ground, member: one.by });
  });
  // All else that it gives the words of: rows of a file that went go with that.
  const gone = new Set<string>(things.map(({ of }) => of));
  const rows = pins.rows.filter(({ material }) => !gone.has(material));
  const rest = { ...pins, materials: [], out: [], givenAlone: [], rows };
  if (goneSince(state, { draft, opens, evidencePins, pins: rest, at }) !== true) return { things, words: false };
  // No feed tells on what ground these went. What one project alone holds goes, while a hold covers that, only on a ground
  // that no hold stops; what the whole team holds may have been locked, as `kernel/store` knows by its id.
  const before = things.length;
  readOn(state, "questions", project, feeds.questions, ({ question, what }) => {
    if (what === "version_expunged" && pins.findings.some((one) => one.question === question)) add(question, null);
  });
  readOn(state, "imports", project, feeds.imports, ({ edition, happened }) => {
    if (happened === "expunged" && pins.imported.some(({ imported }) => imported === edition)) add(edition, null);
  });
  readOn(state, "rows", project, feeds.rows, ({ row, register, did }) => {
    if (did !== "removed" && did !== "origin_changed") return;
    for (const one of rows) if (row === null ? one.register === register : one.row === row) add(one.material, null);
  });
  return { things, words: things.length === before };
};

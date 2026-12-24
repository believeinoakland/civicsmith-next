import { readPassage } from "@civicsmith/kernel-passages";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { createEntity, ENTITIES_PACKAGE, registerPassageJudge, startEntities } from "@civicsmith/substrate-entities";
import { dimensionOf } from "./kernel-dimension.ts";
import { starter, value, type Who, type World } from "./world.ts";

export const entitiesOf = starter("substrate-entities", (w) => {
  const own = w.holds(ENTITIES_PACKAGE);
  const entities = value(
    startEntities(
      own.store,
      own.ops,
      dimensionOf(w, ENTITIES_PACKAGE),
      w.jurisdiction as never,
      (ctx, document) => heldAndVisible(w.reader, ctx, document as never).ok,
      w.clock,
    ),
  );
  value(
    registerPassageJudge(
      entities,
      async (ctx, passage) => {
        const read = await readPassage(w.reader, ctx, passage as never, null);
        return read.ok ? { ok: true, value: { bounds: read.value.bounds } } : (read as never);
      },
      (ctx, document) => {
        const held = heldAndVisible(w.reader, ctx, document);
        return held.ok && held.value.held === "bundle"
          ? { inUse: held.value.inUse, heldFor: held.value.heldFor }
          : { inUse: false, heldFor: null };
      },
    ),
  );
  return entities;
});

/** Puts a person, body, office or place in the registry, and answers its id. */
export const entity = async (w: World, kind: string, label: string, who: Who = "ann"): Promise<string> =>
  (await w.done(who, createEntity, { kind, label, aliases: [] })).entity;

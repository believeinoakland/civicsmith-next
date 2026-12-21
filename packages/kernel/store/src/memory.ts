// The scheduler's memory: one value kept beside the alarm of the storage object, under a key of the store's own.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { PackageName, PackageStore, SchedulerMemory, SchedulerMemoryHeld } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { Handle } from "./state.ts";

const MEMORY_KEY = "store:scheduler-memory";

// The holder is kept for the life of the store, which the composition root opens once per start of the object; the
// scheduler asks again at each start.
// canon:thky7q — What the scheduler remembers is one value beside the alarm, kept by the store and reached through its handle
export function schedulerMemory(
  store: PackageStore,
): Outcome<SchedulerMemory, SchedulerMemoryHeld, { readonly heldBy?: PackageName }> {
  const handle = Handle.of(store);
  const state = handle.store;
  if (state.memoryHolder !== null && state.memoryHolder !== handle.owner.name) {
    return refuse("scheduler_memory_held", { heldBy: state.memoryHolder });
  }
  state.memoryHolder = handle.owner.name;
  const engine = state.engine;
  return accept({
    async read(): Promise<unknown> {
      return (await engine.get(MEMORY_KEY)) ?? null;
    },
    async write(value: JsonValue): Promise<void> {
      await engine.put(MEMORY_KEY, value);
    },
  });
}

// What the record asks once it serves: what was declared, and what a package kept at its place. Either ends the startup.
import type {
  Declared,
  DeclaredType,
  MechanicalOperation,
  Projector,
  RecordHold,
  RecordKernel,
  RecordPlace,
} from "../contract.ts";
import { applies } from "./catalog.ts";
import { Hold, heldBy, Kernel } from "./kernel.ts";
import { OperationValue } from "./operations.ts";
import { openedBy, ProjectorValue } from "./projector.ts";
import { rowKindOf } from "./row-kinds.ts";

function kernelOf(of: RecordKernel | RecordHold | Projector): Kernel {
  if (of instanceof Hold) return heldBy(of as unknown as RecordHold).kernel;
  if (of instanceof ProjectorValue) return openedBy(of as unknown as Projector).kernel;
  return Kernel.of(of as RecordKernel);
}

// canon:w090xd — The catalog is added to, never changed in place
export function keptAt<V extends object>(of: RecordKernel | RecordHold | Projector, place: RecordPlace<V>): V | null {
  const kernel = kernelOf(of);
  kernel.serve();
  return kernel.at(place);
}

/** The types with what their owners registered for each, by name. */
const typesIn = (kernel: Kernel): ReadonlyMap<string, DeclaredType> =>
  new Map(
    [...kernel.types].map(([name, { type, owner }]) => [
      name,
      Object.freeze({
        type: type as unknown as DeclaredType["type"],
        owner,
        fileReferences: kernel.fileReferences.get(name) ?? null,
        focus: kernel.focusReaders.get(name) ?? null,
        restriction: kernel.restrictionJudges.get(name) ?? null,
        release: kernel.releaseJudges.get(name) ?? null,
      }),
    ]),
  );

/** What the kernel holds as its startup ends, as the record is told of it. */
function answered(kernel: Kernel): Declared {
  const types = typesIn(kernel);
  return Object.freeze({
    team: kernel.teamReader,
    project: kernel.projectReader,
    everyProject: kernel.everyProjectReader,
    use: kernel.useReader,
    type: (name) => types.get(name) ?? null,
    schema: (stamp) => types.get(stamp.type)?.type.schemas.find(({ version }) => version === stamp.version) ?? null,
    edgeKind: (name) => kernel.edgeKinds.has(name),
    rowKind: (id) => {
      const kind = rowKindOf(kernel, id);
      return kind === null ? null : Object.freeze({ owner: kind.owner, resolver: kind.resolver });
    },
    checks: (stamp, scope) => kernel.catalog.filter((entry) => applies(entry, stamp, scope)),
    // A version kept names its operation for good, whether or not a package still declares it.
    operation: (owner, name) =>
      (kernel.packages.get(owner)?.operations.get(name) ??
        new OperationValue(owner, name, [])) as unknown as MechanicalOperation,
  } satisfies Declared);
}

// canon:w090xd — The catalog is added to, never changed in place
export function declaredIn(record: RecordKernel): Declared {
  const kernel = Kernel.of(record);
  kernel.serve();
  kernel.declared ??= answered(kernel);
  return kernel.declared;
}

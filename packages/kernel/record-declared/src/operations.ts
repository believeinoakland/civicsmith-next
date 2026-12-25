// Mechanical operations as their owners declare them.
import type { PackageName } from "@civicsmith/kernel-store";

/** A mechanical operation as `declareMechanicalOperation` made it. */
export class OperationValue {
  readonly owner: PackageName;
  readonly name: string;
  readonly fields: readonly string[];

  constructor(owner: PackageName, name: string, fields: readonly string[]) {
    this.owner = owner;
    this.name = name;
    this.fields = Object.freeze([...fields]);
    Object.freeze(this);
  }
}

// Mechanical operations as their owners declare them.
import type { PackageName } from "@civicsmith/kernel-store";
import type { MechanicalOperation } from "../contract.ts";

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

  /** Returns the value as an operation, or throws: one not made by `declareMechanicalOperation` is a defect. */
  static of(value: MechanicalOperation): OperationValue {
    if (value instanceof OperationValue) return value;
    throw new TypeError("record: a mechanical operation is made only by declareMechanicalOperation");
  }
}

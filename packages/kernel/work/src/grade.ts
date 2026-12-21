// The grade a connection the machine proposes carries, from how its link is established.
import type { LinkEstablished, MachineConnectionGrade } from "../contract.ts";

const A: MachineConnectionGrade = Object.freeze({ grade: "A" });
const B: MachineConnectionGrade = Object.freeze({ grade: "B" });
const C: MachineConnectionGrade = Object.freeze({ grade: "C", confirm: true });
const HUNCH: MachineConnectionGrade = Object.freeze({ grade: null, hunch: true });

// A reading the source links is capped at B; the machine never mints D.
// canon:f5jk3n — A connection the machine proposes carries only the grade the record earns from how the link is established
// canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
export function machineConnectionGrade(established: LinkEstablished, reading: boolean): MachineConnectionGrade {
  switch (established) {
    case "source_link":
      return reading ? B : A;
    case "shared_identifier":
      return B;
    case "shared_name_or_date":
      return C;
    case "ungrounded":
      return HUNCH;
    default:
      throw new TypeError("work: a link is established by a source link, an identifier, a name or date, or not at all");
  }
}

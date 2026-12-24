// The public registers: what the team holds, which there are, bringing one in, searching the rows, citing one, and
// watching one number. No machine reader takes part in any of it.

import { type Ask, heading, layout, type Screen, said, section, together } from "@civicsmith/ui-shell";
import { AT } from "./parts.ts";
import { bringingIn, heldHere } from "./registers-import.ts";
import { listed } from "./registers-listed.ts";
import { searching } from "./registers-rows.ts";
import { asks, BEGINS, type Memory, type Reads } from "./registers-seen.ts";
import { neverDone, outsideAlerts, watched } from "./registers-watch.ts";

// canon:6w0wxd — Public registers
export const registers: Screen<Reads, Memory> = {
  id: "registers",
  at: AT.registers,
  frame: "working",
  title: "screen.registers.title",
  place: "add",
  memory: BEGINS,
  asks: (address, memory) => asks(address, memory) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) =>
    together(
      heading("screen.registers.purpose", "screen.registers.title", said("screen.registers.says")),
      heldHere(view),
      listed(view),
      bringingIn(view),
      searching(view),
      watched(view),
      outsideAlerts(view),
      section("screen.registers.ask-across", layout("note", said("screen.registers.ask-across-why"))),
      neverDone,
    ),
};

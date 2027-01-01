// A walker beside a desk that stands for the shell's. It needs no browser.
import type { MemberFacts } from "@civicsmith/kernel-authority";
import type { About, Rung, ScreenDesk } from "@civicsmith/ui-shell";
import { type Memory, Walker } from "../src/walker.ts";

const ON = (subject: string | null): About => ({ subject, within: null });
const named = ({ op, key }: Rung): string => (key === undefined ? op : `${op} ${key}`);
/** A walker beside a shell that opens what it is told to, and a program that answers nothing. */
export function walking() {
  const told: string[] = [];
  const walker = new Walker();
  let onScreen: (screen: string, about: About) => void = () => {};
  let now: MemberFacts | null = null;
  let onAct: (op: string, answered: boolean, key?: string) => void = () => {};
  walker.begin({
    onScreen: (hears) => {
      onScreen = hears;
    },
    onAct: (hears) => {
      onAct = hears;
    },
    show: (shown) => told.push(shown ? "shown" : "hidden"),
    open: (screen, about) => {
      told.push(`${screen} ${about?.subject ?? ""}`.trim());
      onScreen(screen, { ...ON(null), ...about });
    },
    ring: (rungs, again = false) => {
      if (rungs !== null) told.push(`${again ? "rung again" : "rung"} ${rungs.map(named).join(", ")}`);
      return false;
    },
    me: () => now,
  });
  const desk: ScreenDesk<Memory> = {
    window: {} as ScreenDesk<Memory>["window"],
    me: null,
    remember: () => {},
    ask: async () => ({ is: "unreached" }),
    tell: async () => ({ is: "unreached" }),
    isBefore: () => true,
    kept: null,
    now: () => 0,
  };
  return {
    walker,
    told,
    signsIn: (me: MemberFacts | null = null) => {
      now = me;
      return walker.panel({ ...desk, me });
    },
    /** What the member may do changes while the page stands open. */
    becomes: (me: MemberFacts) => {
      now = me;
    },
    opens: (screen: string, subject: string | null = null, within: string | null = null) =>
      onScreen(screen, { subject, within }),
    presses: (op: string, answered = true, key?: string) => onAct(op, answered, key),
    take: () => told.splice(0),
  };
}

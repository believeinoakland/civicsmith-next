// What stands in the slot for the outside tools in these cases: it answers the tools a case sets, and has the case's
// scanner asked. It keeps no rule of the door to them (whether a tool is on, has budget or may have a document), so no
// case over it shows one: a case says itself that a tool is sent nothing, and why. It asks one thing alone, whether the
// document is held still, since file safety is who answers that.
import type { Handling, ToolCall, ToolKind } from "@civicsmith/fleet-file-scanner";
import type { NotSent, OutsideTool, OutsideTools, ToolId } from "../../contract.ts";

const OWN: Handling = {
  ownServers: true,
  sends: ["file-bytes"],
  neverSends: ["file-name", "member-identity", "ip-address"],
  recipient: { code: "own-server", company: null },
  subProcessors: "not-stated",
  region: "own-servers",
  fileRetention: "own-configuration",
  resultRetention: "own-configuration",
  sharing: {
    value: "none",
    said: { page: "https://maker.example/a", readOn: "2026-12-01", words: "We share nothing." },
  },
};
const COMPANY: Handling = {
  ...OWN,
  ownServers: false,
  recipient: { code: "company", company: "Example Ltd" },
  region: "not-stated",
};

/** The tools a case may set: what each does, and those of the organization's own servers. */
const KINDS = {
  "metadefender-core": "scan",
  scanii: "scan",
  icap: "scan",
  "sophos-intelix": "scan",
  "joe-sandbox": "sandbox",
  "opswat-deep-cdr": "rebuild",
  "cloudflare-intel": "web-reputation",
} as const satisfies Partial<Record<OutsideTool["offered"], ToolKind>>;
const OWNED: readonly string[] = ["metadefender-core"];

/** A tool as a case has it, which it may change at any moment. `not` is why it is sent nothing, or `null` where it is. */
export type SetTool = { -readonly [Field in keyof OutsideTool]: OutsideTool[Field] } & { not: NotSent | null };

export function standIn() {
  const held: SetTool[] = [];
  const left: { readonly offered: string; readonly name: string }[] = [];
  let made = 0;
  const no = <Why extends NotSent>(why: Why): { readonly sent: false; readonly why: Why } => ({ sent: false, why });
  const asked = async <A>(one: SetTool, request: (tool: ToolCall) => Promise<A>) => ({
    sent: true as const,
    offered: one.offered,
    answer: await request({ tool: one.offered, id: one.tool, settings: {}, credentials: {}, handlingConfirmed: false }),
  });
  const find = (tool: string): SetTool | undefined => held.find((one) => one.tool === tool);
  const door: OutsideTools = {
    on: (kind) => held.filter(({ kinds }) => kind === null || kinds.includes(kind)),
    send: async (_, { tool, isHeld }, request) => {
      const one = find(tool);
      if (!isHeld()) return no("forgotten");
      if (one === undefined) return no("no_longer_on");
      return one.not === null ? asked(one, request) : no(one.not);
    },
    resultOf: async (_, tool, request) => {
      const one = find(tool);
      if (one === undefined) return no("no_longer_on");
      return one.not === "not_ready" ? no(one.not) : asked(one, request);
    },
    left: (_, offered, name) => void left.push({ offered, name }),
  };
  return {
    door,
    /** The copies the scanner left behind, as they were named to the door. */
    left,
    set(offered: keyof typeof KINDS, given: Partial<SetTool> = {}): SetTool {
      const isOwn = OWNED.includes(offered);
      made += 1;
      const one: SetTool = {
        tool: `tool-${made}` as ToolId,
        offered,
        handling: (isOwn ? OWN : COMPANY) as unknown as OutsideTool["handling"],
        kinds: [KINDS[offered]],
        maxBytes: null,
        everyFile: false,
        outsideCompany: !isOwn,
        spent: false,
        not: null,
        ...given,
      };
      held.push(one);
      return one;
    },
    remove: (tool: SetTool): void => void held.splice(held.indexOf(tool), 1),
  };
}

import type { AgentConfiguration } from "../contract.ts";

// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
export const agentConfiguration: AgentConfiguration = Object.freeze({
  stretches: "STRETCHES",
  stretchClass: "Stretch",
  desk: "DESK",
  deskEntrypoint: "AssistantDesk",
  ai: "AI",
  gatewayId: "GATEWAY_ID",
  keyholder: "KEYHOLDER",
  accounts: "ACCOUNTS",
  version: "VERSION",
  invocationLogs: false,
  cpuMs: null,
  schedules: Object.freeze([]),
  compatibilityDate: "2026-12-01",
  compatibilityFlags: Object.freeze(["nodejs_compat"]),
});

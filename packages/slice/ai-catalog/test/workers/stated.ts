// What an administrator states of a team's own AI, for the cases that add one.
import type { GatewayProvider } from "@civicsmith/fleet-keyholder";
import type { OwnAi } from "../../contract.ts";
import { from, MET, PRICES } from "./lists.ts";

export const fact = <T>(value: T) => ({
  known: true as const,
  value,
  by: "team" as const,
  page: null,
  read: from<never>("2026-12-22"),
  quote: null,
});
export const STATED = {
  name: "Our own",
  address: "https://ai.oakland-watch.org/v1",
  takesKey: true,
  gateway: null as GatewayProvider | null,
  model: "local-7",
  adapter: "south",
  host: "Oakland Watch",
  developer: "A lab",
  checks: Object.fromEntries(
    [
      "no_training",
      "no_human_reading",
      "retention_stated",
      "place_and_law_stated",
      "no_onward_passing",
      "limits_and_notice_hold",
      "developer_origin",
    ].map((check) => [check, fact(MET)]),
  ) as unknown as OwnAi["checks"],
  prices: fact(PRICES),
};

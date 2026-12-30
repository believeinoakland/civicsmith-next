// The list for P.E.B.L. § 23, a made-up bylaw of the made-up place of tests, by which one contract goes to a second board
// too. It asks what § 21 asks, of the Harbour Board: so one act can be judged by two rules, and keep the one and not the
// other.
import type { ListData } from "../held.ts";
import { contractsOver50000 } from "./port-ellery-contracts-over-50000.ts";

const ofHarbourBoard = JSON.stringify(contractsOver50000)
  .replaceAll("Selectboard", "Harbour Board")
  .replaceAll("§ 21", "§ 23")
  .replaceAll("Bylaw 1231", "Bylaw 1233");

export const contractsHarbourBoard: ListData = {
  ...(JSON.parse(ofHarbourBoard) as ListData),
  list: "port-ellery-contracts-harbour-board",
};

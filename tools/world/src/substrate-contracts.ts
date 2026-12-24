import { CONTRACT_BUNDLE, CONTRACTS_PACKAGE, startContracts } from "@civicsmith/substrate-contracts";
import { dimensionOf } from "./kernel-dimension.ts";
import { entitiesOf } from "./substrate-entities.ts";
import { starter, value } from "./world.ts";

export const contractsOf = starter("substrate-contracts", (w) => {
  const own = w.holds(CONTRACTS_PACKAGE);
  return value(
    startContracts(
      own.store,
      own.ops,
      own.record([CONTRACT_BUNDLE]),
      dimensionOf(w, CONTRACTS_PACKAGE),
      entitiesOf(w),
      w.jurisdiction,
      w.clock,
    ),
  );
});

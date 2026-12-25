// The words of `kernel/passages`' codes, beside `found/passages`' own vocabulary, whose name is the same.

import type * as Citing from "@civicsmith/kernel-passages";
import { type Codes, vocabulary } from "../../bind.ts";

/** Why no passage of a document can be cited now, as a refusal tells it (`heldFor`). */
export const passagesNotCitable = vocabulary<
  Codes<Citing.NotCitableYet | Citing.ObservationWithdrawn>,
  Record<never, never>,
  { readonly refusal: readonly ["observation_withdrawn"] }
>()(
  { not_citable_yet: "It has not been read yet, so no place in it can be cited." },
  { refusal: ["observation_withdrawn"] },
);

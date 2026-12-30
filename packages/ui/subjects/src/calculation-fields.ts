// The fields that the forms of the Calculation are made of, each named so that it begins blank for the next.

import { field, type Phrase, type View } from "@civicsmith/ui-shell";
import type { CalculationView, SourceKey } from "./calculation-page.ts";
import { chooseSource } from "./choosing.ts";
import { atTimes } from "./parts.ts";

export const sourceIn = ({ memory, remember, readings }: CalculationView, key: SourceKey, label: Phrase): View =>
  chooseSource({
    key: `source-${key}`,
    label,
    stands: memory.source[key],
    change: (stands) => remember({ source: { ...memory.source, [key]: stands } }),
    found: atTimes(readings[`source-${key}`]),
  });
export const at = ({ memory }: CalculationView, name: string): string => `${name}-${memory.made}`;
export const line = (
  view: CalculationView,
  name: string,
  label: Phrase,
  help?: Phrase,
  ownWords = false,
  starts?: string,
): View =>
  field({
    name: at(view, name),
    label,
    takes: "line",
    ...(help !== undefined && { help }),
    ...(ownWords && { ownWords }),
    ...(starts !== undefined && { starts }),
  });

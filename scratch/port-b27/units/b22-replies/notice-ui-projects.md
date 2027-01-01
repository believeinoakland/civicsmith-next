First internal walk, D24, its second place. Weight 4.

On a project's dashboard the sentence of an item gives its day as a machine writes it: "What is named here was due from them by 2026-11-07 ...". The queue and the home write "November 7, 2026".

Cause: src/dashboard-steps.ts:329 hands `item.summary.values` to the sentence as they come, and line 331 `detail.values`. The packages give each day as `YYYY-MM-DD`; ui/home writes them out (`daysWritten`, src/parts.ts:84).

To do: write the days in both out in the member's language, as ui/home does.

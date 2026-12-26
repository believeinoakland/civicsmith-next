// What may be shown of the evidence of a case, asked last (rule: withheld first, consent last).
import { evidenceStill } from "@civicsmith/slice-case-evidence";
import type { State } from "./state.ts";
import { orElse } from "./values.ts";

type Asked = Parameters<typeof evidenceStill>;
/** What stands no more of it, in the sight of a call or, for `null`, of nobody; a throw is that it can't be told. */
export const stillOf = ({ given }: State, ctx: Asked[1], draft: Asked[2], pins: Asked[3]) =>
  orElse(() => evidenceStill(given.evidencing, ctx, draft, pins), { lapsed: [], untold: true });

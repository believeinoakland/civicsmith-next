// What the panel says where the assistant can't begin, and what a piece of work that waits is waiting for.

import { codeWord } from "@civicsmith/edge-words";
import { called, layout, moment, paragraph, refusal, said, strong, type View, withIcon } from "@civicsmith/ui-shell";
import type { Quoted } from "./keeper.ts";
import type { Answer } from "./ops.ts";
import { OPS } from "./ops.ts";
import { space } from "./parts.ts";

/** Whose words a refusal to begin has. */
const BEGINS = { name: OPS.startRun.name, owner: "@civicsmith/slice-assistant" } as const;

/** Why a piece of work would not begin now. */
// canon:7h7gk4 — When the AI can't go on
// canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
export const cannotBegin = ({ code }: NonNullable<Quoted["cannot"]>): View =>
  refusal({ refusal: { code }, op: BEGINS as unknown as Parameters<typeof refusal>[0]["op"] & object });

type Waiting = Extract<Answer<"runProgress">["state"], { readonly state: "waiting" }>;
/** What a piece of work waits for, and since when. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export const waitShown = ({ wait, since }: Waiting): View =>
  layout(
    "stack",
    paragraph(
      withIcon("clock", strong(said("screen.assistant.waits-for"))),
      space,
      said(codeWord("assistant.run-wait.for", wait.for)),
    ),
    layout("small", said("screen.assistant.waits-since"), space, moment(since), called(".")),
  );

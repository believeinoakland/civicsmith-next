// The whole interface: every screen there is, in the frame.

import { assistant } from "@civicsmith/ui-ai";
import { type InterfaceParts, look } from "@civicsmith/ui-shell";
import { guide } from "@civicsmith/ui-wizards";
import { FRAME } from "./frame.ts";
import { OPS } from "./ops.ts";
import { SCREENS } from "./screens.ts";

export const PARTS: InterfaceParts = {
  ...FRAME,
  screens: SCREENS,
  assistant,
  guide,
  openItems: look(OPS.openItems, {}),
};

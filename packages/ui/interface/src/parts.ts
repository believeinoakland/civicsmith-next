// The whole interface: every screen there is, in the frame.

import type { InterfaceParts } from "@civicsmith/ui-shell";
import { FRAME } from "./frame.ts";
import { SCREENS } from "./screens.ts";

export const PARTS: InterfaceParts = { ...FRAME, screens: SCREENS };

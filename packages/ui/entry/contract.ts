// The contract of `ui/entry`: the screens somebody meets before they are at work in a team.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { front as frontImpl } from "./src/front.ts";

/** The team's page. */
export const front: AnyScreen = defineScreen(frontImpl);

// The screens of `ui/published`. Every reader of a published case is brought this file, so nothing else goes here.

import { publicDocket, publishedCase, publishedEdition, reviewCopy } from "@civicsmith/ui-published";
import type { AnyScreen } from "@civicsmith/ui-shell";

export const PUBLISHED_SCREENS: readonly AnyScreen[] = [publishedCase, publishedEdition, publicDocket, reviewCopy];

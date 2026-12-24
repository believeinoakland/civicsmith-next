// The whole interface, started.

import { type Browser, type Interface, startInterface } from "@civicsmith/ui-shell";
import { interfaceParts } from "./parts.ts";

export const startCivicsmith = (browser: Browser): Promise<Interface> => startInterface(browser, interfaceParts);

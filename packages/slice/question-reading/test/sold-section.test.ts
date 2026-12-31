// Runs the case of a duty from a section of a standard that is sold, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/sold-section.cases.ts", import.meta.url));

// Runs the case of a frozen table that shows what was said of an act whose event was joined to another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/said-joined.cases.ts", import.meta.url));

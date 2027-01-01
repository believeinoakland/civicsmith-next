// Runs the case of which events a package is told had undone another, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/events-undone.cases.ts", import.meta.url));

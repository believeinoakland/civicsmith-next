// Runs, in workerd and by themselves, the cases of a calculation by an event that was withdrawn for some alone.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-figure.cases.ts", import.meta.url));

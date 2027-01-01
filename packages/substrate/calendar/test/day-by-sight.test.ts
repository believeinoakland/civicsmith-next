// Runs in workerd, by themselves, the cases of what the scan raises where members read different days of one event.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-by-sight.cases.ts", import.meta.url));

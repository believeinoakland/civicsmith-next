// Runs the cases in workerd: how many units are held of readings.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/counted.cases.ts", import.meta.url));

// Runs, in workerd and by itself, the case of a duty and an event in a published case whose day no paper gives.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-unfound.cases.ts", import.meta.url));

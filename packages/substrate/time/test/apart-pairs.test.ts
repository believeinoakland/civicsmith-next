// Runs the cases of every pair of events that are joined, by what somebody had seen of each, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/apart-pairs.cases.ts", import.meta.url));

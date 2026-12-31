// Runs, in workerd and by themselves, the cases of what is told of a mark between two hourly passes.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/stale-now.cases.ts", import.meta.url));

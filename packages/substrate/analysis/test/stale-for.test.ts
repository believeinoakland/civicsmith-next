// Runs, in workerd and by themselves, the cases of since when a calculation is stale to each.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/stale-for.cases.ts", import.meta.url));

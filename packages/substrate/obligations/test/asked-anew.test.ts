// Runs, in workerd and by themselves, the cases of evidence asked anew by what it is stale before a duty is judged.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/asked-anew.cases.ts", import.meta.url));

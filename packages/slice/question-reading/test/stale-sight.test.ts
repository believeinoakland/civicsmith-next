import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/stale-sight.cases.ts", import.meta.url));

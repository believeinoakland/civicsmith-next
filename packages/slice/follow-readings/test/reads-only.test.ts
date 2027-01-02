import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/reads-only.cases.ts", import.meta.url));

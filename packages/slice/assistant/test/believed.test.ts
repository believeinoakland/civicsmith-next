import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/believed.cases.ts", import.meta.url));

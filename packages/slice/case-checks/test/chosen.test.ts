import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/chosen.cases.ts", import.meta.url));

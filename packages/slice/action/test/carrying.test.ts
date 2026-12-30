import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/carrying.cases.ts", import.meta.url));

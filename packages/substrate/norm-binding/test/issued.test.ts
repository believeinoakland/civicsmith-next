import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/issued.cases.ts", import.meta.url));

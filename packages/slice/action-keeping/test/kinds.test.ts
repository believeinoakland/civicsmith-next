import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/kinds.cases.ts", import.meta.url));

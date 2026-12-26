import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/imported.cases.ts", import.meta.url));

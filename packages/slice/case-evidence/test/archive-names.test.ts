import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/archive-names.cases.ts", import.meta.url));

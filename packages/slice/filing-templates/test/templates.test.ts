import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/templates.cases.ts", import.meta.url));

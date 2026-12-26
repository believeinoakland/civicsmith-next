import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/alerts.cases.ts", import.meta.url));

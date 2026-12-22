import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/catalog.cases.ts", import.meta.url));

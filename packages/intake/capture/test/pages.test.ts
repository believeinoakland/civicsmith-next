import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/pages.cases.ts", import.meta.url));

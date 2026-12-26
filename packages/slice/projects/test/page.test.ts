import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/page.cases.ts", import.meta.url));

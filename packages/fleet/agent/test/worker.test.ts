import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/stretch.cases.ts", import.meta.url));
workersSuite(new URL("./workers/sending.cases.ts", import.meta.url));
workersSuite(new URL("./workers/worker.cases.ts", import.meta.url));

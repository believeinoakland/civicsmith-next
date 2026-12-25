import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/capturing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/requests.cases.ts", import.meta.url));

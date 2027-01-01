import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-alike.cases.ts", import.meta.url));

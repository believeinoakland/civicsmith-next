import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-provision.cases.ts", import.meta.url));

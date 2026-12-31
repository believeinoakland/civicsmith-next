import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/law-not-shown.cases.ts", import.meta.url));

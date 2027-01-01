import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/underived-hidden.cases.ts", import.meta.url));

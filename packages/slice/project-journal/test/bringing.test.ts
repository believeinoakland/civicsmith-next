import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/bringing.cases.ts", import.meta.url));

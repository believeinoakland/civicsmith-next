import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/author-address.cases.ts", import.meta.url));

import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/holds-named.cases.ts", import.meta.url));

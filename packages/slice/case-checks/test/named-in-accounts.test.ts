import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/named-in-accounts.cases.ts", import.meta.url));

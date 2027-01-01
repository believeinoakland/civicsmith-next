import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/contacts.cases.ts", import.meta.url));

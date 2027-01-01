// Runs in workerd, by themselves, the cases of uses and payments that go by an event joined into another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/joined-since.cases.ts", import.meta.url));

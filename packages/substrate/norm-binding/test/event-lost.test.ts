// Runs, in workerd and by itself, the case of an adoption and a reliance that go by an event that a member had withdrawn, once another is
// joined into it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-lost.cases.ts", import.meta.url));

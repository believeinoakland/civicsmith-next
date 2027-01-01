// Runs in workerd, by themselves, the cases of an adoption and a proposal that name an event joined into another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/event-joined.cases.ts", import.meta.url));

// Runs in workerd, by themselves, the cases of a law's day and a relation that go by an event joined into another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/relation-joined.cases.ts", import.meta.url));

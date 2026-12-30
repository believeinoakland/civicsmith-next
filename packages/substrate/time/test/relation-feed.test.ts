// Runs the cases of the feed of relations between events in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/relation-feed.cases.ts", import.meta.url));

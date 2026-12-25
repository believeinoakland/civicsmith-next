// Runs the cases in workerd, where time reads and writes its own storage object.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/rebuilt.cases.ts", import.meta.url));
workersSuite(new URL("./workers/start.cases.ts", import.meta.url));
workersSuite(new URL("./workers/events.cases.ts", import.meta.url));
workersSuite(new URL("./workers/found.cases.ts", import.meta.url));
workersSuite(new URL("./workers/reads.cases.ts", import.meta.url));
workersSuite(new URL("./workers/concerning.cases.ts", import.meta.url));
workersSuite(new URL("./workers/links.cases.ts", import.meta.url));
workersSuite(new URL("./workers/import.cases.ts", import.meta.url));
workersSuite(new URL("./workers/proposals.cases.ts", import.meta.url));
workersSuite(new URL("./workers/sight.cases.ts", import.meta.url));
workersSuite(new URL("./workers/team.cases.ts", import.meta.url));
workersSuite(new URL("./workers/citing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/search.cases.ts", import.meta.url));
workersSuite(new URL("./workers/purge.cases.ts", import.meta.url));
workersSuite(new URL("./workers/resting.cases.ts", import.meta.url));
workersSuite(new URL("./workers/calendar/progressions.cases.ts", import.meta.url));
workersSuite(new URL("./workers/calendar/lateness.cases.ts", import.meta.url));
workersSuite(new URL("./workers/calendar/due.cases.ts", import.meta.url));
workersSuite(new URL("./workers/calendar/recurrences.cases.ts", import.meta.url));
workersSuite(new URL("./workers/calendar/scan.cases.ts", import.meta.url));
workersSuite(new URL("./workers/calendar/items.cases.ts", import.meta.url));
workersSuite(new URL("./workers/calendar/sight.cases.ts", import.meta.url));
workersSuite(new URL("./workers/calendar/citing.cases.ts", import.meta.url));
workersSuite(new URL("./workers/calendar/search.cases.ts", import.meta.url));
workersSuite(new URL("./workers/calendar/resting.cases.ts", import.meta.url));

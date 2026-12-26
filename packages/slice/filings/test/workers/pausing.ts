// `slice/standing-acts` without its start, since the shared world holds the gate of unattended fetching itself: nothing
// is paused, which is all that `slice/import-arrivals` asks of it here. By its file, for this stands in its name's place.
import type * as Acts from "@civicsmith/slice-standing-acts";

export * from "../../../standing-acts/contract.ts";
export const fetchingPause: typeof Acts.fetchingPause = () => ({ ok: true, value: null });

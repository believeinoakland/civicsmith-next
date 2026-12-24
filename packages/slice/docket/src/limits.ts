import type { ArrivalBounds } from "@civicsmith/intake-sources";

export const DOCKET_PAGE_MAX = 200;
export const DOCKET_TEXT_MAX = Object.freeze({
  reason: 2000,
  summary: 600,
  says: 2000,
  name: 200,
  origin: 500,
  note: 2000,
} as const);
export const SUBMISSION_BOUNDS: ArrivalBounds = Object.freeze({ perSender: 5, inAll: 60, minutes: 60 });
export const SUBMISSION_BYTES_MAX = 8_388_608;

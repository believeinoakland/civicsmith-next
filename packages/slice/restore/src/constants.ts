// The limits a restoration keeps.

/** Eight of the platform's MiB: a file put in parts takes none smaller than five, and a call holds one range whole. */
export const RESTORE_RANGE_BYTES = 8_388_608;
export const FILES_LISTED = 1000;
export const LOG_LISTED = 200;
export const REASON_MAX = 1000;

import { useSyncExternalStore } from "react";
import { getLogsFolder, subscribeLogsFolder } from "./logsFolder";

/** The logs folder, shared by the logs list and Get logs from robot. "" until the user picks one. */
export function useLogsFolder() {
  return useSyncExternalStore(subscribeLogsFolder, getLogsFolder);
}

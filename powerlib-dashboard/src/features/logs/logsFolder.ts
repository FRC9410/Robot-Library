import { readSaved, writeSaved } from "./logUtils";

const folderKey = "powerlib.logs.folder.v1";
const isText = (value: unknown): value is string => typeof value === "string";
const listeners = new Set<() => void>();
let folder: string | null = null;

/** The logs folder picked on this computer, or "" until one is. There's no default: the user has to pick it. */
export function getLogsFolder() {
  folder ??= readSaved(folderKey, "", isText);
  return folder;
}

export function saveLogsFolder(next: string) {
  folder = next;
  writeSaved(folderKey, next);
  listeners.forEach(listener => listener());
}

export function subscribeLogsFolder(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

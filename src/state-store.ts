import { readFile, writeFile } from "node:fs/promises";

const stateFileName = "store.json";

export interface ThreadState {
  lastProcessedTimestamp: number;
}

export type ThreadStateMap = Record<string, ThreadState>;

export async function readState(): Promise<ThreadStateMap> {
  try {
    const raw = await readFile(stateFileName, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") {
      return {};
    }
    return parsed as ThreadStateMap;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return {};
    }
    throw error;
  }
}

export async function saveState(states: ThreadStateMap): Promise<void> {
  const payload = JSON.stringify(states, null, 2);
  await writeFile(stateFileName, `${payload}\n`, "utf8");
}

import { fetchThreadPosts, fetchThreads } from "./api.ts";
import { boardId, storeExpirationTime } from "./config.ts";
import { process } from "./processor.ts";
import { readState, saveState, type ThreadStateMap } from "./state-store.ts";

function pruneOldThreads(threadStates: ThreadStateMap, now: number) {
  let didPrune = false;
  for (const [threadId, state] of Object.entries(threadStates)) {
    if (
      state.lastProcessedTimestamp > 0 &&
      now - state.lastProcessedTimestamp > storeExpirationTime
    ) {
      delete threadStates[threadId];
      didPrune = true;
    }
  }
  return didPrune;
}

export async function handler() {
  const threadStates = await readState();
  const threads = await fetchThreads(boardId);

  // this API uses second-based timestamps
  const now = Date.now() / 1000;
  let didUpdate = false;

  for (const thread of threads.threads) {
    const previousState = threadStates[thread.num];
    const lastProcessedTimestamp = previousState?.lastProcessedTimestamp ?? 0;
    const newLast = thread.lasthit;

    if (newLast <= lastProcessedTimestamp) {
      continue;
    }

    const posts = await fetchThreadPosts(boardId, thread.num);
    posts
      .filter((post) => post.timestamp > lastProcessedTimestamp)
      .forEach((post) => process(post, { boardId, threadId: thread.num }));

    const nextState = { lastProcessedTimestamp: newLast };
    if (
      !previousState ||
      previousState.lastProcessedTimestamp !== nextState.lastProcessedTimestamp
    ) {
      threadStates[thread.num] = nextState;
      didUpdate = true;
    }
    if (didUpdate) {
      pruneOldThreads(threadStates, now);
      await saveState(threadStates);
      didUpdate = false;
    }
  }
}

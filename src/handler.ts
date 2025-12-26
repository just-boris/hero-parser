import { fetchThreadPosts, fetchThreads } from "./api.ts";
import { boardId, storeExpirationTime } from "./config.ts";
import * as logger from "./logger.ts";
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
  logger.start("Loading threads...");
  const threads = await fetchThreads(boardId);

  // this API uses second-based timestamps
  const now = Date.now() / 1000;

  for (const [index, thread] of threads.threads.entries()) {
    const previousState = threadStates[thread.num];
    const lastProcessedTimestamp = previousState?.lastProcessedTimestamp ?? 0;
    const newLast = thread.lasthit;

    if (newLast <= lastProcessedTimestamp) {
      continue;
    }

    const posts = await fetchThreadPosts(boardId, thread.num);
    logger.update(`Loading threads ${index + 1}/${threads.threads.length}...`);
    const processed = posts
      .filter((post) => post.timestamp > lastProcessedTimestamp)
      .map((post) => process(post, { boardId, threadId: thread.num }))
      .filter((post) => !!post);

    for (const post of processed) {
      logger.log(post.preview);
      logger.log(post.matches);
      logger.log(post.link);
    }

    const nextState = { lastProcessedTimestamp: newLast };
    if (
      !previousState ||
      previousState.lastProcessedTimestamp !== nextState.lastProcessedTimestamp
    ) {
      threadStates[thread.num] = nextState;
      pruneOldThreads(threadStates, now);
      await saveState(threadStates);
    }
  }
  logger.succeed("Done");
}

import type { ThreadContentResponse, ThreadsResponse, ThreadPost } from "./interfaces.ts";

async function fetchJson(url: string) {
  const res = await fetch(url);
  const text = await res.text();
  if (!res.ok) {
    console.error(text);
    throw new Error(`Request failed: ${res.status}: ${res.statusText}`);
  }
  return JSON.parse(text);
}

export async function fetchThreads(board: string): Promise<ThreadsResponse> {
  return fetchJson(`https://2ch.org/${board}/threads.json`);
}

export async function fetchThreadPosts(
  board: string,
  threadId: number,
): Promise<Array<ThreadPost>> {
  const threadData: ThreadContentResponse = await fetchJson(
    `https://2ch.org/${board}/res/${threadId}.json`,
  );
  return threadData.threads[0]?.posts ?? [];
}

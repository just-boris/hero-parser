import he from "he";
import striptags from "striptags";
import type { ThreadPost } from "./interfaces.ts";

function charCount(text: string, pattern: RegExp) {
  return Array.from(text.matchAll(pattern)).length;
}

function truncateText(text: string) {
  const limit = 400;
  if (text.length < limit) {
    return text;
  }
  const truncated = "... <truncated>";
  return text.slice(0, limit - truncated.length) + truncated;
}

export function process(post: ThreadPost, from: { threadId: number; boardId: string }) {
  if (!post.comment) {
    return;
  }
  const textContent = he.decode(striptags(post.comment.replaceAll("<br>", "\n")));

  const emDashesFound = charCount(post.comment, /[-\u2010\u2015\u2212\u2043]\s/g) > 3;
  const keywordsFound = !!textContent.match(/\bанекдот\b/);
  if (emDashesFound || keywordsFound) {
    return {
      preview: truncateText(textContent),
      matches: { emDashesFound, keywordsFound },
      link: `https://2ch.org/${from.boardId}/res/${from.threadId}.html#${post.num}`,
    };
  }
  return;
}

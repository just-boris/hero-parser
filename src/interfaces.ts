export interface Thread {
  comment: string;
  lasthit: number;
  num: number;
  posts_count: number;
  score: number;
}

export interface ThreadsResponse {
  board: string;
  threads: Array<Thread>;
}

export interface ThreadPost {
  comment?: string;
  timestamp: number;
  num: number;
}

export interface ThreadContent {
  posts: Array<ThreadPost>;
}

export interface ThreadContentResponse {
  threads: Array<ThreadContent>;
}

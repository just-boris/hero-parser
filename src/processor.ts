export function process(threadContent: string) {
  console.log("thread content", threadContent.split("\n")[0].slice(0, 300));
}

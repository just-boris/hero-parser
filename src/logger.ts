import ora from "ora";

const reporter = ora();

export function start(text: string) {
  reporter.start(text);
}

export function update(text: string) {
  reporter.text = text;
}

export function succeed(text: string) {
  reporter.succeed(text);
}

// Print logs without breaking the spinner
// https://github.com/sindresorhus/ora/issues/49#issuecomment-395325208
export function log(...args: any) {
  reporter.clear();
  console.log(...args);
}

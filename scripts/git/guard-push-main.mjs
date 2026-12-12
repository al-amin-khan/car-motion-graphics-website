#!/usr/bin/env node
// Blocks pushes to "main". Releases reach main through a develop -> main pull
// request on the remote, never by pushing from a working copy.
// Pre-push refs arrive on stdin: "<local ref> <local sha> <remote ref> <remote sha>".
let input = "";
for await (const chunk of process.stdin) input += chunk;

const pushesMain = input
  .split("\n")
  .filter(Boolean)
  .map((line) => line.split(/\s+/))
  .some(([, , remoteRef]) => remoteRef === "refs/heads/main");

if (pushesMain) {
  console.error(`
  x Pushing to "main" is blocked.

  Release flow: develop -> pull request -> CI green -> merge on the remote.
  Push to "develop" (or a feature branch) instead.
`);
  process.exit(1);
}

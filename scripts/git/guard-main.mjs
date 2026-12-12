#!/usr/bin/env node
// Blocks direct commits on "main". main is the deployment branch and only
// receives merges from "develop" (via PR). A merge commit in progress is allowed.
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";

const branch = execSync("git rev-parse --abbrev-ref HEAD", { encoding: "utf8" }).trim();
const mergeInProgress = existsSync(".git/MERGE_HEAD");

if (branch === "main" && !mergeInProgress) {
  console.error(`
  x Direct commits to "main" are blocked.

  "main" is the deployment branch. It only receives merges from "develop".
  Switch to the integration branch or a feature branch first:

    git switch develop
    git switch -c feature/<name>
`);
  process.exit(1);
}

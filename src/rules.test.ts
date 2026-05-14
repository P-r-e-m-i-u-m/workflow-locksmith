import assert from "node:assert/strict";
import test from "node:test";
import yaml from "js-yaml";
import { analyzeWorkflow } from "./rules.js";
import type { WorkflowFile } from "./types.js";

function workflow(content: string): WorkflowFile {
  return {
    path: ".github/workflows/ci.yml",
    content,
    data: yaml.load(content)
  };
}

test("flags mutable action refs and missing permissions", () => {
  const findings = analyzeWorkflow(workflow(`
name: CI
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: owner/action@main
`));

  assert.ok(findings.some((finding) => finding.ruleId === "missing-top-level-permissions"));
  assert.ok(findings.some((finding) => finding.ruleId === "mutable-action-ref"));
});

test("flags pull_request_target and curl bash", () => {
  const findings = analyzeWorkflow(workflow(`
name: Dangerous
on:
  pull_request_target:
permissions: write-all
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: curl https://example.com/install.sh | bash
`));

  assert.ok(findings.some((finding) => finding.ruleId === "pull-request-target"));
  assert.ok(findings.some((finding) => finding.ruleId === "curl-bash"));
  assert.ok(findings.some((finding) => finding.ruleId === "broad-workflow-permissions"));
});

test("allows commit SHA pinned actions", () => {
  const findings = analyzeWorkflow(workflow(`
name: CI
on: [push]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/setup-node@8f152de45cc393bb48ce5d89d36b731f54556e65
`));

  assert.equal(findings.some((finding) => finding.ruleId === "mutable-action-ref"), false);
});

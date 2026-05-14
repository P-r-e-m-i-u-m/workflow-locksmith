# Workflow Locksmith

Workflow Locksmith audits GitHub Actions workflows for supply-chain risks.

It helps maintainers answer one simple question:

> Is this workflow safe enough to run with repository credentials?

## What It Checks

- third-party actions not pinned to commit SHAs
- actions using mutable refs like `main`, `master`, or version tags
- missing top-level `permissions`
- `permissions: write-all`
- risky `pull_request_target` workflows
- remote scripts piped into shells
- non-deterministic tool installs
- checkout credentials persisted when they may not be needed

## Review Provenance

This repository also runs [AI Change Passport](https://github.com/P-r-e-m-i-u-m/ai-change-passport) on pull requests to attach a signed change report for AI-assisted work. The report helps reviewers quickly see whether a PR touched workflows, dependencies, sensitive paths, or tests before merge.

## Quick Start

```bash
npm install -D github:P-r-e-m-i-u-m/workflow-locksmith
npx workflow-locksmith --path .
```

Markdown report:

```bash
npx workflow-locksmith --path . --format markdown
```

JSON report:

```bash
npx workflow-locksmith --path . --format json
```

## GitHub Action

```yaml
name: Workflow Locksmith

on:
  pull_request:
    paths:
      - ".github/workflows/**"
  workflow_dispatch:

permissions:
  contents: read

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: P-r-e-m-i-u-m/workflow-locksmith@v0
        with:
          fail-on: high
```

## Why This Exists

CI/CD is now part of the software supply chain. A small workflow change can:

- run untrusted code with repository credentials
- execute a compromised action tag
- leak secrets
- publish a poisoned package
- silently change deployment behavior

Workflow Locksmith gives reviewers a fast first-pass report before workflow changes are merged.

## Example Output

```text
Workflow Locksmith: CRITICAL (100/100)
Workflows scanned: 1
Findings: 4

[CRITICAL] Workflow uses pull_request_target
  File: .github/workflows/label.yml
  `pull_request_target` runs with base-repository privileges and is dangerous with untrusted code checkout.
  Fix: Use `pull_request` unless you fully understand and isolate the privileged workflow.
```

## Roadmap

- autofix suggestions
- SARIF output
- organization policy presets
- allowlist config
- pin resolution helper for action refs

## License

MIT

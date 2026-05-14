# Rules

## `missing-top-level-permissions`

Workflows should define explicit token permissions. A safe default is:

```yaml
permissions:
  contents: read
```

## `mutable-action-ref`

Action tags and branches can move. Pin third-party actions to reviewed commit SHAs for stronger reproducibility.

## `pull-request-target`

`pull_request_target` runs with base repository context. It should not checkout and execute untrusted pull request code.

## `curl-bash`

Downloading and executing remote scripts in one step removes review and verification from the workflow.

## `broad-workflow-permissions`

`write-all` grants more token scope than most workflows need.

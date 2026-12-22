#!/usr/bin/env bash
# Keeps one issue open while the site can't update (run by .github/workflows/build.yaml): what the last run said was
# wrong, so whoever edits the course sees it without reading a log. It closes when a run works. $WORKED is
# whether it did, $SAID the problems, a line each, $RUN the run's address.
set -euo pipefail
title="The site can't update"
issue=$(gh issue list --state open --label site-update --json number --jq '.[0].number // empty')

if [ "$WORKED" = true ]; then
  if [ -n "$issue" ]; then gh issue close "$issue" --comment "Fixed: the site is up to date again."; fi
  exit 0
fi

said=${SAID:+$(sed 's/^/- /' <<<"$SAID")}
body="The course site is still up, as it was before the last change. New changes wait until this is fixed:

${said:-- The run stopped before it could say why.}

Fix it in the course and the site updates itself, usually within five minutes. [The run]($RUN)"
if [ -z "$issue" ]; then
  gh label create site-update --color B60205 --description "Opened and closed by the site's build" 2>/dev/null || true
  gh issue create --title "$title" --label site-update --body "$body"
elif [ "$(gh issue view "$issue" --json body --jq .body | grep '^- ' || true)" != "$(grep '^- ' <<<"$body")" ]; then
  gh issue edit "$issue" --body "$body"
fi

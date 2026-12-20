#!/usr/bin/env bash
# Print the overlay path and content for a skill in a repository.
# Output: first line `overlay: <file>` then its content, or `overlay: none (<file>)`.
# Exits 1 when <repo path> is not a git repository with an origin remote.
# Usage: overlay.sh <skill> <repo path>
set -euo pipefail

[ "$#" -eq 2 ] && [ -n "$1" ] && [ -n "$2" ] || {
	printf 'usage: overlay.sh <skill> <repo path>\n' >&2
	exit 1
}

url=$(git -C "$2" remote get-url origin 2>/dev/null) || {
	printf 'overlay.sh: %s is not a git repository with an origin remote\n' "$2" >&2
	exit 1
}
key=$(printf '%s' "$url" | sed -E 's#/+$##; s#\.git$##; s#^.*[:/]([^/:]+)/([^/:]+)$#\1-\2#')
path="skill-overlays/$key/$1/SKILL.md"
roots=("$HOME/.agents")
codex=${CODEX_THREAD_ID:-${CODEX_SESSION_ID:-}}
claude=${CLAUDECODE:-${CLAUDE_SESSION_ID:-}}

if [[ -n "$codex" && -z "$claude" ]]; then
	[[ -z "${CODEX_HOME:-}" ]] || roots+=("$CODEX_HOME")
	roots+=("$HOME/.codex")
elif [[ -n "$claude" && -z "$codex" ]]; then
	[[ -z "${CLAUDE_CONFIG_DIR:-}" ]] || roots+=("$CLAUDE_CONFIG_DIR")
	roots+=("$HOME/.claude")
fi

for root in "${roots[@]}"; do
	file="$root/$path"
	[ -f "$file" ] || continue
	printf 'overlay: %s\n\n' "$file"
	cat "$file"
	exit 0
done
printf 'overlay: none (%s)\n' "${roots[0]}/$path"

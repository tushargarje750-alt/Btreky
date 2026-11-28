#!/usr/bin/env bash
# Stops secrets from reaching GitHub. Fails if a .env file, an API key, a
# database password, or a filled-in secret from .env is about to be committed
# (--staged, used by the pre-commit hook) or is already in the repository
# (no argument, used by CI). Real values belong in server/.env, which git ignores.
set -uo pipefail

# API keys and database URLs with a password in them are always flagged.
KEYS='gsk_[A-Za-z0-9]{20,}|xai-[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}|mongodb(\+srv)?://[^/[:space:]:@]+:[^/[:space:]@]+@'
# Secret settings are flagged when they hold a value; "your_…" values are placeholders.
ASSIGN='(GROQ_API_KEY|EMAIL_PASS|JWT_SECRET|ADMIN_PASSWORD)=[^[:space:]#]+'
PLACEHOLDER='(GROQ_API_KEY|EMAIL_PASS|JWT_SECRET|ADMIN_PASSWORD)=your_'
mask() { sed -E 's/(gsk_|xai-|sk-)[A-Za-z0-9_-]+/\1***/g; s/(GROQ_API_KEY|EMAIL_PASS|JWT_SECRET|ADMIN_PASSWORD)=.*/\1=***/; s#(mongodb(\+srv)?://)[^@]*@#\1***@#'; }

if [ "${1:-}" = "--staged" ]; then
  files=$(git diff --cached --name-only --diff-filter=ACMR)
  added=$(git diff --cached --diff-filter=ACMR -U0 --no-color | grep -E '^\+' || true)
  matches=$( { printf '%s\n' "$added" | grep -E "$KEYS"; printf '%s\n' "$added" | grep -E "$ASSIGN" | grep -vE "$PLACEHOLDER"; } | sort -u || true)
else
  files=$(git ls-files)
  matches=$( { git grep -nIE "$KEYS" -- . ':!scripts/check-secrets.sh'; git grep -nIE "$ASSIGN" -- . ':!scripts/check-secrets.sh' | grep -vE "$PLACEHOLDER"; } | sort -u || true)
fi

status=0

env_files=$(printf '%s\n' "$files" | grep -E '(^|/)\.env(\.[A-Za-z]+)?$' | grep -vE '\.env\.example$' || true)
if [ -n "$env_files" ]; then
  echo "✖ These .env files must not be committed (keep real values in server/.env, which git ignores):" >&2
  printf '  %s\n' $env_files >&2
  status=1
fi

if [ -n "$matches" ]; then
  echo "✖ This looks like a secret (shown masked). Move it to server/.env instead:" >&2
  printf '%s\n' "$matches" | mask | sed 's/^/  /' >&2
  status=1
fi

if [ $status -eq 0 ]; then
  echo "✔ No secrets found."
fi
exit $status

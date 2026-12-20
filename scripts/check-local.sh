#!/bin/sh
# Run from the host. Never fall back to npm test (requires a full packed build).
set -eu
cd "$(dirname "$0")/.."
git diff --check
git diff --cached --check
if [ "$#" -eq 0 ]; then
  echo "변경 형식만 확인했습니다. 단위 테스트 파일이 지정되지 않았습니다."
  exit 0
fi

for file do
  case "$file" in
    tests/*/*|*[!a-zA-Z0-9_./-]*) echo "단위 테스트 경로를 확인하세요. $file" >&2; exit 2 ;;
    tests/*.test.mjs) test -f "$file" || { echo "파일이 없습니다. $file" >&2; exit 2; } ;;
    *) echo "tests/*.test.mjs 파일을 개별 지정하세요. $file" >&2; exit 2 ;;
  esac
done

# A different worktree may be mounted at /workspace.
container_root=${KJUN_CONTAINER_ROOT:-/workspace}
mount=$(docker inspect --format '{{range .Mounts}}{{println .Destination .Source}}{{end}}' kjun_ui_dev)
if ! printf '%s\n' "$mount" | grep -Fxq "$container_root $(pwd -P)"; then
  echo "kjun_ui_dev의 $container_root 마운트와 현재 작업 폴더가 다릅니다." >&2
  exit 1
fi
exec docker exec -w "$container_root" kjun_ui_dev npm run workflow -- node --test --test-concurrency=1 "$@"

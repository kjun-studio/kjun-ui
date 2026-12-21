#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
if [ "${1:-}" = "--works-stop" ]; then
  # docker exec 종료만으로는 컨테이너 안의 서버가 종료되지 않는다.
  # Works가 별도 세션으로 시작한 npm과 그 자식만 종료한다.
  exec docker exec kjun_ui_dev sh -ec '
    for proc in /proc/[0-9]*; do
      pid=${proc##*/}
      if grep -zFxq "KJUN_WORKS_DOCS_PID=$pid" "$proc/environ" 2>/dev/null; then
        kill -TERM "-$pid"
      fi
    done
  '
fi
if docker container inspect kjun_ui_dev >/dev/null 2>&1; then
  docker start kjun_ui_dev >/dev/null
else
  docker compose up -d dev
fi
if curl -fsS http://127.0.0.1:4173/ -o /dev/null 2>/dev/null; then
  echo "KJUN UI: http://127.0.0.1:4173"
  exit 0
fi
# Starting the dev server must not install browsers or trigger the full verification pipeline.
if ! docker exec kjun_ui_dev test -f /workspace/apps/docs/public/previews/vue3.html; then
  echo "미리보기가 없습니다. docs/maintenance.md의 ‘로컬 문서 서버’에 따라 CI의 dev-assets를 준비하세요." >&2
  exit 1
fi
if [ "${1:-}" = "--works" ]; then
  exec docker exec -w /workspace/apps/docs kjun_ui_dev setsid --wait sh -c '
    export KJUN_WORKS_DOCS_PID=$$
    exec npm run dev -- --port 4173
  '
fi
docker exec -it -w /workspace/apps/docs kjun_ui_dev npm run dev -- --port 4173

---
name: "kjun-release"
description: "여러 worktree에서 main에 모인 KJUN 작업을 main에서 한 번에 검증하고, 버전·CHANGELOG를 올려 태그 직전까지 준비한다. 태그 push와 배포 확인은 사용자가 요청할 때만 한다. 사용자가 /kjun-release [X.Y.Z]로 실행할 때만 쓴다."
disable-model-invocation: true
---

# kjun-release

인자: 새 버전(선택). 없으면 3단계에서 CHANGELOG를 근거로 제안한다. 어느 쪽이든 사용자가 확정한 뒤에만 버전을 바꾼다.
사용자에게 하는 말은 한국어로 쓴다. 모든 npm 명령은 `kjun_ui_dev` 컨테이너에서 workflow 잠금을 지켜 실행한다.
로그는 `output/release/v<X.Y.Z>/logs/`에 저장하고 실패 부분만 읽는다.

## 0. 모인 작업 확인

1. 마지막 태그: `git describe --tags --abbrev=0`. 이번 범위는 `<태그>..main`이다.
2. `git worktree list`로 `.superpowers/` 아래 worktree를 확인한다. 각 worktree에 main에 없는 커밋(`git log main..<HEAD>`)이나 미커밋 변경이 있으면 목록으로 보여 준다. 지우거나 반영하지 않는다(다른 세션 작업일 수 있다). 이미 main에 들어가고 깨끗한 worktree는 정리 후보로만 알린다.
3. main 체크아웃의 미커밋 변경(`git status --short`)을 보여 준다. 다른 세션 작업일 수 있으므로 건드리지 않는다.

⛔ **멈춤**: 반영 안 된 worktree나 미커밋 변경이 있으면 이번 릴리즈에 기다릴지, 빼고 갈지 사용자에게 묻는다. 없으면 계속한다.

## 1. 검사 범위 정하기

- `git diff --stat <태그>..main`과 `git log --oneline <태그>..main`으로 바뀐 컴포넌트를 모은다.
- `output/component-review/*/history.md`에 "릴리즈 대기" 회차의 `scope:` 줄이 있으면 함께 모은다.
- scope는 바뀐 파일 위치가 아니라 그 코드를 쓰는 페이지·컴포넌트로 고른다(`docs/maintenance.md`의 범위 목록).
- 공유 토큰·`shared/package-runtime`·레이어·레이아웃·모션이 바뀌었으면 full suite가 필요하다고 표시한다.

browser scope, docs scope, full 필요 여부를 한 번에 보여 준다.

⛔ **멈춤**: full suite가 필요하면 돌릴지 묻는다. 그 밖에는 바로 2단계로 간다.

## 2. main에서 검증

순서대로, 앞 단계가 실패하면 멈춘다.

1. `npm run build`
2. `npm test`
3. `npm run test:browser:related -- <scope>` / `npm run test:docs:related -- <scope>` (승인받았으면 `:full`)
4. `npm run test:browser:smoke`, `npm run test:docs:smoke` — `release.yml`이 돌리는 검사와 같다
5. `npm run workflow -- npm --prefix apps/docs run build`

- 다른 세션이 4174 포트를 쓰고 있으면 `KJUN_DOCS_TEST_PORT=4175`로 돌린다.
- 실패하면 원인 커밋을 `git log`로 찾아 보고한다. 고치는 작업은 worktree에서 하고 `docs/maintenance.md`의 "worktree 작업 마무리"대로 main에 반영한 뒤 실패한 단계부터 다시 돌린다.
- 결과는 단계별 통과/실패와 돌리지 않은 검사(예: interaction·accessibility 3종 브라우저)를 함께 보고한다. 부분 검사를 전체 검증이라고 말하지 않는다.

## 3. 버전과 CHANGELOG

먼저 새 버전을 제안한다. 인자로 버전을 받았어도 같은 확인을 거친다.

- 현재 버전(`package.json`), 마지막 태그, npm에 올라간 최신 버전(`registry.npmjs.org/@kjun-ui%2freact`의 `dist-tags.latest`)을 함께 보여 준다. 셋이 어긋나면 그 사실을 먼저 알린다.
- 올릴 단위를 CHANGELOG "미배포" 항목으로 정한다. 0.x에서는:
  - 호환성 변경·새 컴포넌트·새 기능이 하나라도 있으면 minor(0.22.0 → 0.23.0)
  - 버그 수정만 있으면 patch(0.22.0 → 0.22.1)
- CHANGELOG 제목의 버전과 제안이 다르면 둘 다 보여 준다. "미배포"에 없는데 `<태그>..main` 커밋에 있는 변경(빠진 항목)도 함께 알린다.

⛔ **멈춤**: 제안 버전, 근거가 된 항목(호환성 변경은 따로 표시), 빠진 CHANGELOG 항목을 보여 주고 사용자가 버전을 확정할 때까지 기다린다. 확정 전에는 어떤 파일의 버전도 바꾸지 않는다.

확정되면 worktree에서 하고 "worktree 작업 마무리"대로 main에 반영한다.

1. 다섯 패키지(`packages/*/package.json`)와 루트 `package.json`의 버전, 패키지끼리의 `@kjun-ui/*` 의존 버전을 올린다.
2. `package-lock.json`(루트, `apps/docs`)은 `@kjun-ui/*` 항목과 workspace `"version"` 줄만 바꾼다. 이전 버전 문자열을 전체 치환하지 않는다(다른 의존성 범위가 같이 바뀐다). 바뀐 줄 가운데 `@kjun-ui`·workspace가 아닌 줄이 없는지 diff로 확인한다.
3. `npm run tokens:generate` (`tokens.version`이 tokens 패키지 버전을 따른다).
4. `CHANGELOG.md`의 "미배포" 섹션 제목을 `## X.Y.Z — YYYY-MM-DD`로 바꾼다. `docs/maintenance.md`의 "현재 배포 버전"도 고친다.
5. `npm ci --dry-run --ignore-scripts`, `npm run tokens:check`, `npm run build:packages` → `pack:local` → `docs:install` → `npm test`를 다시 돌린다.
6. "KJUN UI X.Y.Z" 커밋을 main에 반영한다. push는 하지 않는다.

⛔ **멈춤**: 바뀐 버전, CHANGELOG 요약, 검증 결과를 보여 주고 태그를 push할지 묻는다.

## 4. 태그와 배포 확인 (요청받았을 때만)

1. `git tag -a vX.Y.Z -m "KJUN UI X.Y.Z"` 후 main과 태그를 push한다.
2. 실행 상태는 로그인 없이 공개 API로 본다: `curl https://api.github.com/repos/kjun-studio/kjun-ui/actions/runs`, 이어서 `/runs/<id>/jobs`.
3. 배포 실행이 publish 전에 실패하면 아무것도 배포되지 않은 상태다. 원인을 보고하고, 고친 뒤 태그를 지우고 다시 push할지 묻는다.
4. 통과하면 `registry.npmjs.org/@kjun-ui%2f<패키지>`로 다섯 패키지의 새 버전을 확인한다. icons·native 등은 몇 분 늦게 보일 수 있으니 10분쯤 기다린 뒤 없을 때만 문제로 본다. 수동 publish는 하지 않는다.
5. `output/component-review/index.md`와 `history.md`의 "릴리즈 대기"를 `vX.Y.Z`로 바꾼다.

## 규칙

- 태그, push, npm publish, docs 배포는 사용자가 요청할 때만 한다.
- 다른 세션의 worktree와 main의 미커밋 변경은 건드리지 않는다.
- full suite는 승인받았을 때만 돌린다.
- Native 결과는 React Native Web 결과다. 기기 검증이라고 말하지 않는다.
- 다른 적용 프로젝트는 수정하지 않는다.

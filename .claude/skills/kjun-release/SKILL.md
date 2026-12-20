---
name: "kjun-release"
description: "여러 worktree에서 main에 모인 KJUN 작업을 main에서 한 번에 검증하고, 버전·CHANGELOG를 올려 태그 직전까지 준비한다. 태그 push와 배포 확인은 사용자가 요청할 때만 한다. 사용자가 /kjun-release [X.Y.Z]로 실행할 때만 쓴다."
disable-model-invocation: true
---

# kjun-release

## 1. 범위와 버전
- 범위는 마지막 태그부터 main까지다. 다른 worktree의 미반영 커밋이나 main의 미커밋 변경이 있으면 기다릴지 묻는다(건드리지 않는다).
- 검사 범위는 바뀐 코드를 쓰는 페이지·컴포넌트로 정한다(`docs/maintenance.md`). `output/component-review/index.md`에서 "릴리즈 대기"인 컴포넌트의 `history.md` `scope:` 줄도 포함한다.
- 버전은 `CHANGELOG.md`의 `## 미출시`로 정한다. 0.x에서는 호환성 변경·새 컴포넌트·새 기능이 있으면 minor, 버그 수정만 있으면 patch. 커밋에는 있는데 CHANGELOG에 빠진 항목도 알린다.
- ⛔ 제안 버전과 검사 범위(full 필요 여부 포함)를 보여 주고 확정받기 전에는 아무 파일도 바꾸지 않는다.

## 2. 버전 올리기
- 다섯 패키지와 루트 `package.json`의 버전, 패키지끼리의 `@kjun-ui/*` 의존 버전을 올린다.
- 루트 `package-lock.json`은 `@kjun-ui/*`·workspace 버전 줄만 바꾼다. 전체 치환은 다른 의존성까지 바꿔 CI의 `npm ci`를 깬다. `apps/docs`의 package.json·잠금 파일은 빌드가 갱신한다.
- `npm run tokens:generate`를 실행하고, 빌드 전에 `## 미출시`를 `## X.Y.Z — YYYY-MM-DD`로 바꾼다(빌드가 CHANGELOG를 패키지에 복사한다).

## 3. 검증
`npm run build` → `npm test` → 관련 browser·docs 검사 → `test:browser:smoke`·`test:docs:smoke` → `npm run workflow -- npm --prefix apps/docs run build`.
- 빌드 뒤 버전 관련 파일 밖의 추적 파일이 바뀌었으면 커밋 안 된 생성 결과다. 함께 커밋하고 다시 빌드한다.
- 4174 포트가 사용 중이면 `KJUN_DOCS_TEST_PORT=4175`.

검증이 통과하면 "KJUN UI X.Y.Z"로 커밋한다. ⛔ 결과를 보여 주고 태그 push 여부를 묻는다.

## 4. 태그와 배포 (요청받았을 때만)
태그 `vX.Y.Z`를 push하면 `release.yml`이 검증 → npm 게시 → 문서 배포를 한다. 상태는 `api.github.com/repos/kjun-studio/kjun-ui/actions/runs`로 본다.
- 검증 단계 실패는 아무것도 게시되지 않은 상태다. 고친 뒤 태그를 다시 만들지 묻는다.
- 게시 도중 실패는 태그를 지우지 말고 job을 다시 실행한다(게시된 버전은 건너뛴다). 수동 publish는 하지 않는다. 단, 새 패키지의 첫 버전은 사용자가 직접 게시해야 한다.
- 끝나면 npm의 다섯 패키지 새 버전(몇 분 늦을 수 있음)과 `ui.kjun.dev/downloads/kjun-ui-react-X.Y.Z.tgz`를 확인하고, component-review 기록의 "릴리즈 대기"를 `vX.Y.Z`로 바꾼다.

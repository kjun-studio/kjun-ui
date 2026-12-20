---
name: "kjun-release"
description: "여러 worktree에서 main에 모인 KJUN 작업을 로컬에서 최소 검사하고 버전·CHANGELOG를 올린 뒤 GitHub Actions에서 검증해 태그 직전까지 준비한다. 태그 push와 배포 확인은 사용자가 요청할 때만 한다. 사용자가 /kjun-release [X.Y.Z]로 실행할 때만 쓴다."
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

## 3. 로컬 확인과 GitHub Actions 검증

- 로컬에서는 `./scripts/check-local.sh`에 변경과 직접 관련된 단위 테스트 파일만 지정한다. 버전 파일만 바꿨다면 인자 없이 실행한다. 빌드·전체 타입 검사·브라우저 검사는 GitHub Actions에서 한다.
- 로컬 확인이 통과하면 이번 작업 파일만 지정해 "KJUN UI X.Y.Z"로 커밋한다. push 요청이 없으면 로컬 커밋과 원격 미검증 범위를 보고한다. 배포 요청과 검증용 push를 구분한다.
- 사용자가 허용한 브랜치에 push한 뒤 해당 SHA의 CI를 확인한다. 관련 검사는 Actions의 CI를 수동 실행해 `browser_scope`·`docs_scope`·`docs_files`로 지정한다. 양쪽 전체 검사가 필요하면 Full test를 실행한다. 방법은 `docs/maintenance.md`의 ‘CI와 릴리스’를 따른다.
- CI가 만든 `generated.patch`가 있으면 해당 SHA와 파일별 변경을 확인한다. 다른 작업과 겹치지 않는 생성 결과만 반영해 별도 커밋하고, 허용된 범위에서 push 후 최종 SHA를 다시 검증한다. 실패·취소·미실행은 통과로 처리하지 않는다.
- 최종 SHA의 검사 결과와 생략한 범위를 보여 주고 태그 push 여부를 묻는다. 이미 승인한 범위는 다시 묻지 않는다.

## 4. 태그와 배포 (요청받았을 때만)
태그 `vX.Y.Z`를 push하면 `release.yml`이 검증 → npm 게시 → 문서 배포를 한다. 상태는 `api.github.com/repos/kjun-studio/kjun-ui/actions/runs`로 본다.
- 검증 단계 실패는 아무것도 게시되지 않은 상태다. 고친 뒤 태그를 다시 만들지 묻는다.
- 게시 도중 실패는 태그를 지우지 말고 job을 다시 실행한다(게시된 버전은 건너뛴다). 수동 publish는 하지 않는다. 단, 새 패키지의 첫 버전은 사용자가 직접 게시해야 한다.
- 끝나면 npm의 다섯 패키지 새 버전(몇 분 늦을 수 있음)과 `ui.kjun.dev/downloads/kjun-ui-react-X.Y.Z.tgz`를 확인하고, component-review 기록의 "릴리즈 대기"를 `vX.Y.Z`로 바꾼다.

---
name: "component-review"
description: "KJUN 컴포넌트를 코드 검토(기능 시안 PNG 포함) → 코드 수정 → 디자인 검토(비교 시안 PNG) → 디자인 수정 순서로 처리한다. 다시 실행하면 새 회차로 진행한다. 사용자가 /component-review <컴포넌트...> [--code|--design]로 실행할 때만 쓴다."
disable-model-invocation: true
---

# component-review

인자: 컴포넌트 이름 1개 이상(작은 컴포넌트는 3~5개 묶음), 선택 플래그 `--code`(1·2단계만) / `--design`(3·4단계만).
사용자에게 하는 말과 기록은 모두 한국어로 쓴다.

## 기록 위치

```
output/component-review/
├── index.md              ← 컴포넌트당 한 줄. 현재 상태만
└── <컴포넌트>/
    ├── history.md        ← 이 컴포넌트의 회차별 항목 결과
    └── r<N>/
        ├── logs/         ← 테스트·빌드 로그
        └── design/       ← F<n>-compare.*(기능 시안), F<n>-check.png, D<n>-compare.*, before-after.png
```

- `index.md`가 없으면 `shared/component-catalog.json`의 공개 컴포넌트로 만든다. 순서는 의존 순서를 따른다: Text·Stack·Inline·Icon → Button 계열 → Input·폼 계열 → List 계열 → Navigation → 레이어(Modal·Drawer·Popover·Dropdown·Tooltip) → 피드백(Alert·Toast·DataState 등) → 데이터 표시(Table·Market·KPI) → 차트·스켈레톤.
- `index.md` 형식: `| 순서 | 컴포넌트 | 최근 회차 | 상태 | 날짜 | 커밋 |`. 회차가 늘어도 줄을 늘리지 않고 그 줄을 갱신한다.
- 시작할 때는 `index.md`와 **대상 컴포넌트의 `history.md`만** 읽는다. 다른 컴포넌트 기록은 열지 않는다.

## 0. 시작

1. 대상의 다음 회차 번호를 정한다(r1, r2 …). 끝난 컴포넌트라도 건너뛰지 않는다.
2. 이전 회차가 있으면:
   - 거절·보류 항목을 확인한다. 다시 내지 않는다. 관련 코드가 그 뒤에 바뀐 경우에만 "다시 확인"으로 표시해 낸다.
   - `git log <지난 회차 커밋>..HEAD -- <컴포넌트 관련 경로>`로 그 사이 바뀐 부분을 먼저 본다.
   - 반영했던 항목이 되돌아가지 않았는지 짧게 점검한다.
3. 작업은 main HEAD에서 만든 detached worktree에서 한다(`.superpowers/` 아래). 브랜치는 만들지 않는다. main 반영과 worktree 삭제는 5단계에서 한다.
4. `index.md` 상태를 "코드 검토 중"(또는 플래그에 맞는 단계)으로 갱신한다.

## 1. 코드 검토 (수정 금지)

범위: React · Vue 3 · Native 소스, `shared/package-runtime`의 관련 로직, 토큰 사용, docs 예제·usage-examples·API reference, 관련 테스트.
파일은 필요한 범위만 읽는다(grep, 줄 범위). 아주 큰 컴포넌트(Table, SideNavigation 급)만 Explore subagent로 읽기를 맡긴다.

### A. 고칠 점 (C1, C2 …)

- 분류: **부족**(버그, 빠진 상태, 접근성, 키보드) / **리팩터링**(중복, 500줄 초과, 하드코딩 값, shared runtime으로 옮길 로직) / **플랫폼 맞춤**(React·Vue 3·Native의 DOM·클래스·`data-*`·`aria-*`·동작 차이)
- 항목마다: 심각도(높음/중간/낮음) · 근거 `file:line` · 제안

### B. 추가할 기능 추천 (F1, F2 …)

최대 5개. 근거가 약하거나 다른 컴포넌트 영역과 겹치면 뺀다(겹치면 그 이유를 한 줄로 적는다).

- 필요한 이유: 실제로 막히는 경우(docs 예제, 이 컴포넌트를 쓰는 다른 KJUN 컴포넌트, 이전 피드백 기록)
- 참고 사례: 주요 디자인 시스템(Material, Radix, Ant, Toss 등)에 있는지, 어떤 형태인지
- API 초안: prop · slot · 이벤트 이름과 타입. 세 플랫폼이 같은 이름을 쓴다
- 비용: 세 플랫폼 구현량, 새 토큰 필요 여부, 깨지는 변경 여부
- 대안: 새 기능 없이 기존 prop이나 조합으로 해결하는 방법
- 추천도: 꼭 필요 / 있으면 좋음 / 보류 추천

### C. 기능 시안 (화면에 보이는 F 항목만)

- 대상: 추천도가 "꼭 필요" / "있으면 좋음"이고 화면이 바뀌는 F 항목. 동작만 바뀌는 기능(키보드, 이벤트 등)은 글로만 남긴다.
- 형태: **현재 / 시안 A / 시안 B**. A·B는 API 초안이나 배치가 다른 안이다(예: prop으로 켜는 형태 vs slot 조합).
- 만드는 법: 아직 구현 전이므로 소스는 고치지 않는다. packed `styles.css`와 현재 컴포넌트의 DOM·클래스를 그대로 쓴 정적 HTML로 만든다. 새 요소에도 기존 토큰(`--kjun-*` 간격·크기 역할)만 쓴다. 새 토큰이 필요하면 칸 아래에 "새 토큰 필요: …"라고 적는다.
- 상태: 기본 상태와 기능에 관련된 상태(hover/disabled/loading 등)를 한 줄에 함께 둔다.
- 플랫폼: React 기준 1벌. 플랫폼마다 모양이 다른 기능만 Native Web 칸을 더한다.
- `r<N>/design/F<n>-compare.html` → Playwright로 `F<n>-compare.png`(deviceScaleFactor 2). 각 칸 아래에 API 사용 예 한 줄과 측정값 한 줄을 적는다.
- PNG를 SendUserFile로 보낸다.

보고를 `history.md`에 회차 섹션으로 적고 사용자에게 보여준다.

⛔ **멈춤**: 사용자가 "C1, C3, F2 A 진행"처럼 고를 때까지 기다린다. 시안이 있는 F 항목은 시안까지 고른다.

## 2. 코드 수정

- 고른 항목만 수정한다. 기능은 세 플랫폼에 함께 구현한다.
- 기능을 추가하면 API reference · docs 예제 · usage-examples · 테스트를 함께 갱신한다. 생성 파일은 `*:generate`로 다시 만들고 손으로 고치지 않는다.
- 새 치수는 토큰 역할을 거친다. 색은 역할 토큰만 쓴다.
- 검증(모두 `kjun_ui_dev` 컨테이너, workflow 잠금 유지):
  1. 수정 중: typecheck + 관련 `node --test` 파일 + 직접 관련 spec 파일
  2. related 검사(`test:browser:related`, `test:docs:related`)는 worktree에서 돌리지 않는다. 5단계에서 scope만 기록하고 `/kjun-release`가 main에서 한 번에 돌린다. 시안 비교 PNG처럼 빌드가 필요하면 `docs/maintenance.md`의 worktree 빌드 방식을 따르고, worktree에서 `docs:install`은 하지 않는다.
  - scope는 바뀐 파일 위치가 아니라 그 코드를 실제로 쓰는 페이지·컴포넌트로 고른다(`docs/maintenance.md`의 범위 목록).
- 시안을 고른 F 항목은 구현 뒤 같은 칸 구성으로 **고른 시안 / 실제 구현** PNG(`r<N>/design/F<n>-check.png`)를 만들어 보내고, 어긋난 부분을 측정값으로 보고한다.
- 로그는 `r<N>/logs/`에 저장하고 실패 부분만 읽는다.
- `history.md`에 항목별 결과를 기록한다: 반영 / 거절(이유) / 보류. 커밋 해시는 5단계에서 main 해시로 채운다.

## 3. 디자인 검토 (D1, D2 …)

시니어 프로덕트 디자이너 / 비주얼 디자인 디렉터 관점으로 본다.

- docs 페이지(`shared/docs-pages.json`에서 경로 확인)를 React · Vue 3 · Native Web 세 플랫폼으로 렌더링한다. 확인용 스크린샷은 deviceScaleFactor 1, 필요한 영역만 찍는다.
- 기준: 위계, 간격 리듬, 정렬, 밀도, 상태 표현(hover/focus/pressed/disabled/loading/error/empty), 타이포, 화면 폭 변화, 다른 KJUN 컴포넌트와의 일관성.
- 기준에 관계 없이 기존과 다른 느낌의 새로운 디자인을 추천할 수 있으면 해당 디자인도 포함한다.
- 프로젝트 원칙:
  - 장식용 줄(브랜드 줄, 강조선)을 쓰지 않는다. 채움과 타이포로 구분한다.
  - 흐름 안 컴포넌트는 채움만 쓴다. 바깥 1px 테두리는 떠 있는 레이어에만 쓴다.
  - 색은 역할 토큰만 쓰고, 제품별로 geometry를 나누지 않는다.
- 문제마다 비교 시안을 만든다: **현재 / 시안 A / 시안 B**(재실행이면 지난 회차 화면도 함께).
  - `r<N>/design/D<n>-compare.html` → Playwright로 `D<n>-compare.png`(deviceScaleFactor 2)
  - 각 칸 아래에 무엇이 다른지 측정값으로 한 줄 적는다.
- PNG를 SendUserFile로 보내고, 항목마다 문제·근거·추천 시안을 짧게 설명한다.

⛔ **멈춤**: 사용자가 "D1 B, D2 A"처럼 고를 때까지 기다린다.

## 4. 디자인 수정

- 고른 시안을 적용하고 수정 전/후 PNG 1장(`r<N>/design/before-after.png`)을 보낸다.
- 검증은 2단계와 같다. preview나 docs 셸을 건드렸으면 `:smoke`를 더한다.
- `history.md`와 `index.md`를 갱신한다. 커밋과 main 반영은 5단계에서 한다.

## 5. 마무리 (마지막으로 실행한 단계 뒤에 항상)

`--code`만 돌렸어도 이 단계를 거친다.

1. worktree에서 컴포넌트 단위로 커밋하고, `docs/maintenance.md`의 "worktree 작업 마무리" 순서대로 main에 반영한 뒤 worktree를 지운다.
2. main의 커밋 해시로 `history.md`·`index.md`의 커밋 칸을 채운다. `index.md` 상태는 "릴리즈 대기"로 둔다(`/kjun-release`가 배포 뒤 지운다).
3. 이 단계에서 돌리지 않은 브라우저·docs 검사 scope를 `history.md` 회차 섹션에 `scope: select, table`처럼 한 줄로 적는다. `/kjun-release`가 이 줄을 모아 main에서 한 번에 돌린다.

## history.md 정리

회차가 3개를 넘으면 오래된 회차를 요약한다.
- 남긴다: 거절·보류 항목과 그 이유
- 줄인다: 반영 항목은 `r1-C2 반영 (a1b2c3d)`처럼 한 줄과 커밋 해시만

형식 예:

```markdown
## r1 — 2026-11-17 (커밋 a1b2c3d)
- C2 아이콘 전용 버튼 aria-label 누락 → 반영
- C4 size prop 단순화 → 거절: 기존 사용처 호환
- F1 loading 중 너비 고정 → 시안 A 반영
- F3 split button → 보류
- D1 loading 상태 대비 부족 → 시안 B 반영
```

## 규칙

- 세션 안에서 모델을 바꾸지 않는다. subagent는 읽을 양이 많을 때만 쓴다.
- 전체 테스트(`:full`, 전체 docs)는 사용자가 요청할 때만 돌린다. 부분 테스트 결과를 전체 검증이라고 말하지 않는다.
- Native 결과는 React Native Web 결과다. 기기·시뮬레이터 검증이라고 말하지 않는다.
- 다른 적용 프로젝트는 수정하지 않는다. 배포·레지스트리 publish는 하지 않는다.
- 끝나면 `index.md` 기준으로 다음 대상을 제안하고, 새 세션이나 `/clear` 뒤에 이어가라고 안내한다.

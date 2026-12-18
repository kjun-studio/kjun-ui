# API 설명과 사용 계약

공개 컴포넌트의 Vue 3·React·Native Web 문서용 API는 `apps/docs/lib/generated/api-reference.json`에 생성한다. FormGroup·Select·SwatchGroup·SearchInput·Table·DataState·피드백 서비스는 상태 소유권과 콜백·이벤트·슬롯의 상세 계약을 포함한다. API 화면은 공통 문서 플랫폼 선택을 구독하며 기존 `#api`와 `#preview` 주소를 사용한다.

## 데이터와 생성

- `scripts/api.mjs`가 생성하는 `api.json`에서 공개 prop의 타입과 필수 여부를 읽는다.
- `scripts/prop-values.mjs`는 Vue 공개 prop 타입의 유한한 문자열·숫자 선택지를 `kjunPropValues`로 생성한다. 예: `kjunPropValues.KjunButton.size`, `kjunPropValues.KjunInput.size`. 개발 모드 validator도 같은 목록을 사용한다. `build:packages`가 자동 갱신하며 `props:check`로 타입과의 일치를 검사한다. 임의 문자열·숫자, boolean 전용 prop, 중첩 객체 필드·함수·HTML 속성은 목록에서 제외하고 null·생략 허용 여부는 prop 타입을 따른다.
- `scripts/api-reference-source.mjs`는 현재 패키지 소스에서 React·Native의 확인 가능한 리터럴 기본값과 Vue 이벤트·슬롯을 읽는다. props를 받는 내부 모델 함수의 기본값, Vue의 조건부 이벤트명·동적/전달 슬롯도 포함한다.
- `shared/api-reference/`의 분류별 JSON에는 검토한 컴포넌트·플랫폼·prop 이름을 명시한다. `terms.json`은 같은 목적의 항목에 재사용할 짧은 설명이며, 같은 이름이라도 의미가 다른 것은 `overrides.mjs`에서 구분한다.
- 핵심 문서의 `.mjs` 메타데이터는 적용 조건·발생 시점·인자·반환값·상태 책임·중첩 데이터를 관리한다. `contracts.mjs`의 명시적 재사용과 플랫폼별 차이를 함께 검토한다.
- `scripts/api-reference.mjs`는 위 데이터를 결합한다. 이 단계는 **패키지 선언·구현을 쓰지 않는다**. 기본 예제의 props를 패키지 기본값으로 읽지 않는다. 훅·조건에 의존하는 기본값은 검토한 문구를 사용하고, 확인되지 않은 기본값은 `—`로 둔다.
- `scripts/discovery.mjs`는 설명과 계약 키워드를 검색 색인에 추가한다. API 이름 검색의 우선순위와 `#api` 목적지는 유지한다.
- `scripts/package-docs.mjs`는 API 설명·검색 색인·컴포넌트 가이드·기본 사용 코드로 Vue 3·React·Native 패키지의 `llms.txt`와 `docs/<slug>.md`를 생성한다. 적용 프로젝트의 AI가 설치된 버전의 컴포넌트를 찾고 읽는 용도이며 생성 결과는 커밋해 패키지에 함께 배포한다. 빌드는 이 파일을 다시 생성하기 전에 패키지를 묶으므로, `tests/package-docs.test.mjs`가 묶인 사본과 작업 트리의 일치를 검사한다. 불일치하면 `docs:generate` 결과를 커밋한 뒤 다시 빌드한다.

`shared/component-guides.json`은 컴포넌트별 역할·상태·플랫폼 안내의 원본이다. Button·Input·Modal도 전용 사용 안내에 이 가이드를 함께 표시한다. 상세 콜백·슬롯 설명이 없는 다른 문서는 실제 추출한 이름과 짧은 설명까지만 표시한다.

## 변경 절차

[실행과 검증](maintenance.md#실행과-검증)의 빌드 순서를 따른다. `docs:generate`는 API 설명과 검색 색인을 함께 갱신한다. `docs:check`는 생성 결과가 원본과 일치하는지 확인한다.

공개 prop이 바뀌면 분류별 바인딩과 설명을 구현과 대조한 뒤 함께 수정한다. 생성 검사는 설명 누락, 잘못된 prop·이벤트·슬롯·서비스 API 참조, 중복, 존재하지 않는 예제, 내부 절대경로와 오래된 생성 결과를 차단한다. 타입·기본값·행동의 의미는 소스 대조와 packed 소비 테스트로 확인한다.

브라우저의 `api-contracts-*` 테스트는 `artifacts/consumer.json`이 가리키는 독립 소비 환경에서 패키지를 읽는다. API 설명을 바꾸면 플랫폼별 이벤트·슬롯, 키보드 조작, 좁은 화면에서의 표시와 검색 결과도 확인한다.

## 입력과 선택

- Vue IconToggle은 `ariaLabel` 대신 일반 `aria-label` 또는 `aria-labelledby`로 이름을 붙일 수 있다. 이름은 계속 필요하며 없으면 개발 경고를 낸다. 기본 Tooltip은 이름의 텍스트를 사용하고 명시한 `tooltip`이 우선한다.
- Vue Input·Textarea·DatePicker의 `modelValue`는 null을 허용한다. 빈 필드로 표시하되 부모 값은 바꾸지 않으며, 입력·날짜 선택·지우기는 종전처럼 문자열을 내보낸다. Input의 숫자 0은 빈 값으로 바꾸지 않는다.
- Select는 세 플랫폼 모두 boolean `open`을 제어형으로 사용하고, 생략·`undefined`는 내부 상태를 사용한다. 부모가 닫힘 요청을 거절하면 검색어와 팝업을 유지하며 실제 닫힘에서 검색어·더 보기 제한을 초기화한다. Vue에서 `open`을 초기값처럼 쓰던 경우 prop을 생략하거나 `v-model:open`으로 연결한다. 지우기는 단일 `null`, 복수 `[]`를 전달한다. `searchable`·`clearable` 기본값은 false다.
- Select 옵션은 필터링 전에 값과 타입으로 식별한다. 숫자 `0`과 문자열 `"0"`을 구분하며 키가 없으면 원본 인덱스를 사용한다. 옵션 내부 상태를 안정적으로 유지하려면 고유한 `valueKey`가 필요하다. React·Vue 검색창은 조합 중 방향키·Enter·Escape의 기본 동작과 포커스를 보존한다.
- Tabs의 빈 값은 동적으로 도착하거나 활성화된 첫 후보의 선택을 요청한다. 같은 빈 값 기간의 같은 후보는 한 번만 요청한다. 초기 선택도 Vue `update:modelValue → change`, React·Native `onValueChange → onChange` 순서를 따른다.
- Checkbox의 `indeterminate`는 일부 선택을 표시한다. 값과 변경 이벤트는 원래의 boolean 또는 배열 형식을 유지한다.
- Accordion을 단일 모드로 바꾸면 마지막으로 연 항목만 유지한다. 복수 모드로 돌아가도 닫힌 항목은 복원하지 않으며 제거된 자식은 열린 목록에서 정리한다. 단일 모드의 여러 `defaultOpen`은 첫 등록 항목만 연다.

## 메뉴와 검색

- React Dropdown은 `항목 action → onClose 1회` 순서로 통지하며 중복 닫힘 요청과 퇴장 애니메이션 완료는 추가 통지를 만들지 않는다.
- SearchInput의 자동 완성 요청은 고정 300ms이며 `debounce`는 일반 입력 통지에만 적용한다. 세 플랫폼 모두 외부 값·비활성화·지연 시간·입력 모드 변경과 해제 시 예약된 입력 통지를 취소한다. Vue의 키보드 선택은 IME 조합이 끝난 뒤 처리한다. `itemKey`는 세 플랫폼 모두 결과의 안정된 식별자로 읽으며 숫자 0과 문자열 키를 구분한다. 지우기는 대기 중인 통지·요청을 취소하고 빈 값 변경 한 번 → clear 한 번 순서로 즉시 알린다. 소비자가 AbortSignal을 요청에 연결하고 결과 배열로 변환한다.

## 표와 그룹

- Table 선택은 행 객체 배열, 확장은 키 배열이다. 정렬 해제는 `{ key: '', order: 'asc' }`이며 검색은 data를 필터링하지 않는다. 세 플랫폼 모두 `expandedRows=[]`는 제어형 전체 닫힘이고, prop을 생략하면 내부 상태를 사용한다. 기존 Vue 코드에서 빈 배열을 전달한 채 내부 토글에 의존했다면 prop을 생략하거나 변경 이벤트의 배열을 반영해야 한다. `cell-*`와 전달 슬롯을 `default`로 오인하지 않는다.
- Table 그룹 펼침은 expandedGroups에 groupBy 필드의 원래 값 배열을 연결한다. []는 모두 닫힘, 생략은 내부 관리이며 초기에는 모두 펼친다. Vue v-model:expandedGroups와 React·Native onExpandedGroupsChange로 연결하며 표·카드·list가 같은 상태를 사용한다. expandedRows는 행 상세 확장만 제어한다.

## 레이어와 피드백

- React Modal은 명시적 ariaLabel, 표시 제목, 기본 이름 순서로 접근성 이름을 정한다. React Dropdown은 실제 트리거 버튼에 메뉴·펼침 상태를 연결하며, 사용자 정의 버튼은 받은 id·aria 속성과 disabled를 DOM 버튼에 전달해야 한다.
- React·Vue Modal의 returnFocus는 Popover처럼 요소·ref·함수를 받는다. 닫힘 애니메이션이 끝날 때 최신 대상을 읽으므로 반응형 헤더에서 버튼이 교체되면 ref나 `() => document.getElementById('current-menu')`를 전달한다. 대상이 없거나 제거되면 기존 열기 버튼, 상위 창 순서로 복귀하며 Native에는 이 DOM API를 제공하지 않는다.
- 피드백은 공개 Provider 서비스와 토큰의 대기열 계약을 따른다. Confirm 실패는 reject, 취소·해제는 false, Prompt 취소·해제는 null이다.

## 조회와 입력 상태

- 세 플랫폼 DataState는 생략한 resultKey와 null을 구분한다. 현재 조건과 다른 결과 키는 해당 조건의 성공 결과가 아니다. 요청 취소·응답 커밋은 소비자 책임이다. Vue 오류 슬롯의 `{ error, retry }`와 React·Native의 ReactNode인 errorContent를 구분한다.
- FormGroup은 값·비활성 상태를 소유하지 않는다. 필수 표시가 제출 검증을 대신하지 않으며 error가 hint보다 우선한다. Native 접근성 연결을 HTML label 클릭과 동일하게 설명하지 않는다.
- Progress의 `value`를 생략하면 0이다. `null`이나 유효하지 않은 수치는 데이터 없음으로 처리하며, 작업 중 진행률을 알 수 없을 때는 `indeterminate`를 켠다. 이 상태가 `null`보다 우선한다. 두 경우 모두 웹에서 `aria-valuenow`를 생략한다.

## 카드와 목록

- Card의 `header`는 제목·부제를 대체하며 `headerActions`와 함께 쓸 수 있다. 제목이 없어도 동작 버튼을 표시한다. `footerAlign="end"`는 하단 동작을 끝에 모은다.
- `padding`은 각 영역의 여백이다. 카드 안 표를 양쪽 끝까지 채울 때는 `bodyPadding="none"`으로 본문 여백만 없앤다. `surface`, `radius`, `border`, `elevation`은 각각 독립적이다. `dividers`는 섹션 사이만 구분한다.
- 미디어는 기본적으로 위에 놓고, `mediaPosition="start"`로 앞쪽 열에 배치한다. `mediaAspect`는 `wide`(16:9), `standard`(4:3), `square`(1:1)를 지원한다. 미디어만 잘라내고 본문·팝업·초점 표시는 가리지 않는다.
- `pressable` 또는 `href`로 카드 전체를 누르게 하면 안에 버튼이나 링크를 중첩하지 않는다. 제목이 일반 텍스트가 아니면 `ariaLabel`을 지정한다. 일반 카드의 `headingLevel`은 기본 3이며, 카드 전체가 동작하는 경우 제목을 헤딩으로 표시하지 않는다. Native 기기의 링크 이동은 `onPress`에서 앱 라우터에 연결한다.
- ListRow의 보조 동작은 주 동작과 나란히 `actions`로 분리한다. ListSection은 목록 구조를 담당한다.
- Chip은 삭제 요청을 보낸다. 앱에서 항목을 지우고 다음 항목이나 입력란으로 초점을 옮긴다.

## 탐색과 미디어

- TopNavigation·BottomNavigation의 현재 `value`는 앱의 라우팅 결과로 갱신한다. 웹의 기본 링크 이동을 직접 처리할 때만 기본 동작을 취소한다.
- `KjunProvider`의 `safeArea`로 안전 영역을 한 번 전달한다. 하단 여백은 마지막에 보이는 영역에만 적용한다. 앱에서 키보드 표시를 알리면 기본적으로 Navigation은 숨기고 ActionBar는 유지한다.
- Image는 주소가 바뀌면 이전 요청의 성공·실패를 무시한다. Native에서는 `source`가 `src`보다 우선한다. Avatar는 `fallback`, 이름 첫 글자, 기본 아이콘 순으로 표시하되 접근성 이름은 온전히 유지한다.

## 숫자와 시간

- Slider·RangeSlider는 `min` 기준으로 `step`에 맞춰 이동한다. `max`가 단계와 맞지 않으면 그 이하 마지막 단계가 상한이다. 입력 변경과 조작 완료는 별도 이벤트다.
- QuantityStepper는 소수점 0~6자리와 안전한 정수 범위를 지원한다. Enter·blur에서 절반은 0에서 먼 쪽으로 반올림하고 범위로 제한한다. `step`은 버튼 증감에 적용한다. 공백·잘못된 형식·안전 범위 초과는 이전 확정값으로 복원하고 `invalid-input` 또는 `onInvalidInput`으로 알린다. 한글 조합 중에는 확정하지 않으며 Escape로 취소한다.
- TimePicker의 분 단위는 `HH:mm`, 초 단위는 `HH:mm:ss`이며 빈 값은 `null`이다. `min`과 `max`는 같은 날의 같은 형식으로 지정한다. 분·초 간격은 각각 0부터 시작하며 빈 상태에서 한 구간을 고르면 나머지는 가능한 최솟값으로 채운다.

## Vue 적용 계약

다음 예시는 `@kjun-ui/vue3` 기준이다. React와 Native의 이벤트와 콘텐츠 전달 방식은 각 플랫폼의 API에서 확인한다.

### 빈 배지와 값

- `TabItem.badge`·`KjunTabPane.badge`·`KpiRowItem.badge`의 `null`은 배지를 숨긴다. Tabs의 숫자 배지 `0`은 표시한다.
- KpiRow는 전체 또는 항목의 `loading` 중에 스켈레톤을 표시한다. 로딩이 끝나면 `null`·`undefined`·NaN·Infinity는 `missingText`(기본 `—`)로 표시한다. 이때 formatter·숫자 애니메이션·접두/접미 단위는 적용하지 않는다. 실제 `0`은 숫자로 처리한다. `value` 슬롯과 `valueSegments`는 앱이 제공한 표시를 사용한다.

### 메뉴 상태와 이벤트

```vue
<KjunMenuButton v-model:open="menuOpen" label="작업">
  <KjunDropdownItem @click.stop="save">저장</KjunDropdownItem>
</KjunMenuButton>
```

`open`을 생략하면 메뉴가 열림 상태를 관리한다. 전달하면 부모 값이 표시 상태를 결정한다. `update:open`은 변경 요청이고 `open`·`close`는 실제 전환을 알린다. 부모가 반영하지 않으면 메뉴와 초점은 유지된다. 비활성·로딩 중에는 열리지 않고, 열린 상태에서 비활성화되면 닫힘을 요청하고 팝업을 숨긴다. 열 때 첫 활성 항목에 초점을 주고 닫을 때 `returnFocus`를 따른다.

DropdownItem의 `click`은 마우스로 누르면 `MouseEvent`, Enter·Space로 누르면 `KeyboardEvent`를 전달한다. 비활성 항목은 호출하지 않는다. `.stop`으로 전파를 막을 수 있다. `.prevent`는 브라우저 기본 동작만 막으며 메뉴 닫힘 요청은 부모가 `open`으로 처리한다.

### Table 행 타입

`data: Row[]`의 행 타입은 열의 format/render, `formatValue`·`rowClass`·`onRowClick`, 셀·펼침·선택 도구 슬롯, `update:selected`까지 유지된다. `KjunTableProps<Row>`·`KjunTableSlots<Row>`·`TableColumn<Row>`로 명시할 수도 있다. 셀 값은 열마다 달라 `cell.value`는 `unknown`이다.

```vue
<KjunTable :data="rows" :columns="columns" v-model:selected="selected" expandable>
  <template #expand="{ row }">{{ row.amount.toFixed(2) }}</template>
</KjunTable>
```

### Fragment 속성 대상

| 컴포넌트 | 일반 class·style | 나머지 속성/DOM 이벤트 | 팝업 스타일 |
| --- | --- | --- | --- |
| Select | `.kjun-select-shell` | 실제 선택 버튼. 설명 ID는 FormGroup과 병합 | 기존 패키지 규격 |
| Dropdown / MenuButton | 트리거 래퍼 | 트리거 래퍼. 실제 버튼 ID는 `triggerId` | Dropdown `menuClass`는 메뉴 본문 |
| Popover | 트리거 래퍼 | 트리거 래퍼 | `panelClass`·`panelStyle`은 dialog |
| Tooltip | 단일 트리거 자식 | 같은 자식. 이벤트·설명 ID·클래스를 병합 | `panelClass`·`panelStyle`은 말풍선 |
| CopyButton | 실제 복사 버튼 | 실제 복사 버튼 | 해당 없음 |

Popover에 트리거 없이 `anchorRect`만 주면 일반 속성도 dialog에 적용한다. Tooltip은 단일 Element를 기준으로 삼는다. 반응형 폭·여백은 위 대상에 지정하고 팝업 크기는 별도 prop으로 전달한다.

### 고정 탭 헤더와 슬라이더 출력

- Tabs의 `stickyHeader`를 켜면 가장 가까운 스크롤 컨테이너 안에서 헤더만 고정한다. 기본값은 false다. `stickyOffset`은 숫자(px) 또는 CSS 길이이며 기본 0이다. 조상의 overflow와 탭 전체 높이가 적용 범위를 결정한다.
- Slider·RangeSlider의 `showValue` 기본값은 true다. false면 출력만 숨기며 label은 유지한다. `formatValue(number): string`은 각 손잡이의 화면 출력과 `aria-valuetext`에 적용한다. 출력을 숨겨도 접근성 값 설명은 유지하며 `modelValue`·`update:modelValue`·`change`는 숫자 형식을 유지한다.

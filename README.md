# KJUN UI

여러 제품에서 함께 사용하는 Vue 3·React·React Native 컴포넌트와 한국어 사용 가이드입니다. KJUN은 컴포넌트의 구조·크기·간격·상태·동작을 정의하고, 적용 프로젝트는 색상·서체·모드 전환과 데이터를 연결합니다.

## 시작하기

문서는 https://ui.kjun.dev 에서 볼 수 있습니다. [시작하기](https://ui.kjun.dev/getting-started)에서 플랫폼을 선택하고 설치 명령을 확인하세요. 로컬 문서는 [CI에서 만든 개발용 파일을 준비](docs/maintenance.md#로컬-문서-서버)한 뒤 `./scripts/dev.sh`로 실행합니다.

| 플랫폼 | 패키지 |
| --- | --- |
| 공통 아이콘 데이터 | `@kjun-ui/icons` |
| 공통 토큰과 타입 | `@kjun-ui/tokens` |
| Vue 3 (3.5 이상) | `@kjun-ui/vue3` |
| React (19.2.3 이상) | `@kjun-ui/react` |
| React Native (0.86.3 이상, `react-native-svg` 15.15.5 이상) | `@kjun-ui/native` |

사용하는 플랫폼의 패키지와 `@kjun-ui/tokens`·`@kjun-ui/icons`를 함께 설치합니다. Vue 2용 `@kjun-ui/vue2`는 0.5.x가 마지막 버전입니다. Vue 3로 옮기는 방법은 [CHANGELOG](CHANGELOG.md)의 0.6.0 항목을 참고하세요.

문서 페이지도 패키징된 `@kjun-ui/react`·`@kjun-ui/tokens`·`@kjun-ui/icons`를 사용합니다. 색상·서체는 문서 앱이 제공하고 컨트롤의 규격·동작은 패키지에서 가져옵니다. 로컬에서는 `./scripts/check-local.sh`에 관련 단위 테스트 파일을 지정합니다. 패키지 빌드와 독립 소비 검증, 문서 빌드, 브라우저 검사는 [GitHub Actions](docs/maintenance.md#ci와-릴리스)에서 실행합니다.

## 컴포넌트와 사용 가이드

[전체 컴포넌트](https://ui.kjun.dev/components)에서 이름·용도·API로 컴포넌트를 찾을 수 있습니다. 각 문서에는 조작 가능한 예제, 플랫폼별 기본 사용 코드, 구조·상태·크기 비교와 API가 있습니다. 미리보기의 입력값을 바꿔도 기본 사용 코드는 유지됩니다. 문서 검색은 Cmd/Ctrl+K로 열 수 있습니다.

- [전체 지원 현황](https://ui.kjun.dev/catalog): 컴포넌트·서비스의 플랫폼별 사용 범위
- [접근성](https://ui.kjun.dev/accessibility)에서 키보드 조작, 라벨 연결, 포커스 이동과 글자 확대 확인
- [사용 가이드](https://ui.kjun.dev/usage-guide): 컴포넌트 선택, 버튼 배치, 오류·빈 상태, 문구의 전후 비교
- [화면 배치](https://ui.kjun.dev/layout): 최대 폭, 열 전환, 스크롤과 하단 CTA
- [레이어·Elevation](https://ui.kjun.dev/elevation): 그림자와 Modal·Toast·하단 CTA의 겹침
- [피드백 서비스](https://ui.kjun.dev/feedback): Toast·Confirm·Prompt

KjunProvider로 색상·서체 변수와 레이어 영역을 만들고 KjunFeedbackProvider로 영역별 피드백을 제공합니다. Provider로 앱 전체를 감싸도 앱 마크업의 스타일은 바뀌지 않습니다. KjunProvider의 `locale`·`messages`로 KJUN 문구의 언어를, `safeArea`로 화면 안전 영역을 전달합니다. Native의 KjunFormLayout은 여러 FormGroup의 간격을 연결합니다. `@kjun-ui/icons`는 Tabler 3.48.0 선형 5,166개와 채움형 1,054개를 제공합니다. 기본 제공 범위는 선형 153개와 채움형 12개(heart·star·info-circle·circle-check·alert-triangle·alert-circle·home·search·bell·user·settings·list)이며, 추가 아이콘은 개별 import 후 KjunProvider의 icons에 등록합니다.

## 프로젝트에 연결하기

웹은 프로젝트 CSS에서 `--kjun-*` 색상 역할을 연결합니다. Native는 `KjunColors<ColorValue>`를 `colors`로 전달합니다. 금융 컴포넌트를 사용할 때는 `KjunDomainColors<ColorValue>`도 연결합니다. 필수 색상 역할은 27개이며 선택 역할은 `colorRoleFallbacks`에 정의되며, 생략하면 연결된 프로젝트 값을 사용합니다. 기존 전체 매핑도 사용할 수 있습니다. 실제 색상과 라이트·다크 전환은 프로젝트가 관리합니다.

본문 서체는 웹의 `--kjun-font`와 Native의 `fontFamily`, 숫자 서체는 `--kjun-font-numeric`와 `numericFontFamily`로 연결합니다. 패키지는 서체를 선택하거나 로드하지 않습니다. 자세한 연결 방법은 [색상·서체 가이드](https://ui.kjun.dev/styling)를 참고하세요.

데이터 요청·저장·이동은 프로젝트의 코드로 처리합니다. 컴포넌트별 입력값과 콜백·이벤트·슬롯은 각 API 문서에서 확인하세요.

## React Native 사용 범위

React Native 예제는 Native Web을 이용한 브라우저 미리보기입니다. iOS·Android 실제 기기·시뮬레이터 검증은 수행하지 않았습니다. 기기의 입력·접근성·안전 영역과 플랫폼별 지원 옵션은 적용 전에 확인해야 합니다.

## 개발과 유지보수

실행 환경, 빌드·검사 명령, 패키지 생성과 문서별 관리 방법은 [유지보수 안내](docs/maintenance.md)에 정리했습니다.

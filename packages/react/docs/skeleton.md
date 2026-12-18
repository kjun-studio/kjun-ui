# KjunSkeleton

텍스트·카드·표·통계·아바타·블록의 조회 대기 모양을 표시합니다.

- 분류: Feedback (상태와 안내)
- 문서: https://ui.kjun.dev/components/skeleton?platform=react
- 다른 이름: 스켈레톤, 로딩 자리표시자
- 쓰임: 데이터 갱신, 로딩 표시

## 동작과 책임

type별 자리 표시자의 크기와 반복 수를 구성합니다. text는 role 글자 역할(생략하면 본문)의 문단, line은 role 글자 역할(웹에서 생략하면 주변 글자)의 한 줄, card는 기본 KjunCard(제목·부제·본문 줄), stat은 KpiRow 항목(라벨·값·설명)과 같은 높이라 로딩 후 화면이 움직이지 않습니다. table은 테두리·헤더 채움 없이 행 구분선만 그리고 첫 열 뒤의 열은 값처럼 끝에 맞춥니다. 막대는 해당 글자 역할 줄 높이의 절반이며 줄 상자 가운데에 놓입니다(stat의 값 막대는 숫자 높이). KJUN 컴포넌트의 로딩 자리(KPI·표·시세 값)도 같은 line 규칙을 씁니다. DataState 밖에서 단독으로 쓸 때는 loadingText로 화면 낭독기에 로딩을 알립니다. 로딩 판단과 실제 콘텐츠 교체는 소비자가 합니다.

## 상태·크기

지정한 행·열·크기와 슬롯 영역을 로딩 모양으로 유지합니다. 움직임은 animated 설정과 동작 줄이기 환경을 따릅니다. 입력·선택 이벤트는 없습니다.

## 플랫폼 차이

웹의 width·height는 CSS 길이, Native는 Native 크기 타입을 따릅니다. 크기를 지정할 때 선택 플랫폼의 API를 확인하세요.

## 기본 사용법

```jsx
import { KjunSkeleton } from "@kjun-ui/react";

export default function Example() {
  return (
    <KjunSkeleton type={"card"} animated={true} rows={3} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `type` · `"text" | "block" | "line" | "avatar" | "card" | "table" | "stat" | undefined` · 기본값 `"text"` — text는 본문 줄, line은 한 줄, card는 기본 Card, stat은 KpiRow 항목(넓은 곳에서도 라벨 80·값 160·설명 96px에서 멈춤), table·avatar·block은 표·아바타·블록 자리입니다. 글자 자리 막대는 그 글자 역할 줄 높이의 절반이며 줄 상자 가운데에 놓입니다.
- `role` · `"label" | "caption" | "meta" | "captionStrong" | "controlSmall" | "body" | "bodyLong" | "labelStrong" | "control" | "bodyLg" | "input" | "cardTitle" | "controlLarge" | "sectionTitle" | "pageTitle" | "numberSm" | "numberMd" | "numberLg" | "displaySm" | "displayMd" | "displayLg" | undefined` — type="line"·"text"가 대신하는 글자 역할입니다(예: caption, numberSm, displaySm). 막대는 그 역할 줄 높이의 절반입니다. 생략하면 text는 body, line은 웹에서 주변 글자의 줄 높이(Native는 body)를 따릅니다.
- `loadingText` · `string | undefined` — 화면 낭독기에 알릴 로딩 문구입니다. 주면 status 역할로 한 번 알리고 화면에는 보이지 않습니다. DataState 안에서는 중복 알림을 피하도록 생략합니다.
- `rows` · `number | undefined` · 기본값 `3` — text·card의 줄 수, table의 본문 행 수입니다. 0–100 정수로 내림합니다.
- `columns` · `number | undefined` · 기본값 `4` — table의 열 수입니다. 0–100 정수로 내림합니다.
- `height` · `Property.Height<string | number> | undefined` — 콘텐츠 또는 표시 영역의 높이입니다. 플랫폼별 타입의 단위를 따릅니다.
- `width` · `Property.Width<string | number> | undefined` — 컨테이너 또는 표시 영역의 너비입니다.
- `animated` · `boolean | undefined` · 기본값 `true` — 표시 값 또는 스켈레톤의 애니메이션을 사용합니다.
- `rounded` · `boolean | undefined` · 기본값 `true` — 컨테이너 또는 스켈레톤의 모서리 표현입니다.
- `className` · `string | undefined` — 바깥 요소의 class입니다.
- `style` · `CSSProperties | undefined` — 바깥 요소의 style입니다. 컴포넌트가 정하는 크기(width·height) 위에 합칩니다.
- `id` · `string | undefined` — 바깥 요소의 id입니다.

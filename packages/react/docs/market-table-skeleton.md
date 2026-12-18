# KjunMarketTableSkeleton

실제 시장 표의 열·행·액션 영역을 유지합니다.

- 분류: Finance (금융 데이터 표현)
- 문서: https://ui.kjun.dev/components/market-table-skeleton?platform=react
- 다른 이름: 시세 표 로딩
- 쓰임: 로딩 표시

## 동작과 책임

열 구성과 rows로 시장 표의 자리를 유지합니다. showActions는 관심·즐겨찾기 행동 영역의 자리 표시 여부입니다. 단독으로 쓸 때는 loadingText로 화면 낭독기에 로딩을 알립니다.

## 상태·크기

rows·columns·showActions로 행·열과 행동 영역의 자리를 구성합니다. 실제 선택·정렬은 수행하지 않습니다.

## 플랫폼 차이

웹의 alignClass·widthClass는 Native에 없습니다. Native는 columns 구성과 자체 크기 규칙으로 배치합니다.

## 기본 사용법

```jsx
import { KjunMarketTableSkeleton } from "@kjun-ui/react";

const columns = [
  {
    "key": "name",
    "label": "이름",
    "sortable": true
  },
  {
    "key": "price",
    "label": "가격",
    "type": "number",
    "align": "right",
    "sortable": true
  },
  {
    "key": "change",
    "label": "변동",
    "type": "number",
    "align": "right",
    "sortable": true
  }
];

export default function Example() {
  return (
    <KjunMarketTableSkeleton columns={columns} rows={3} showActions={true} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `columns` · `(string | { key?: string; label?: string; width?: string | number; align?: "left" | "right" | "center"; })[] | undefined` · 기본값 `[]` — MarketTable과 동일한 열 구성입니다. 기본 폭은 이름 240px·기타 160px·액션 96px이며 지정한 너비를 우선합니다.
- `rows` · `number | undefined` · 기본값 `8` — 자리 표시자로 출력할 행 수입니다. 0–100 정수로 내림합니다.
- `showActions` · `boolean | undefined` · 기본값 `false` — 관심·즐겨찾기 열을 그립니다. 머리글은 불러온 표와 같은 하트·별 표시를 그대로 보이고, 행에는 IconToggle xs(24px) 자리 두 개를 그립니다.
- `alignClass` · `((align: unknown) => string) | undefined` — 선택적 웹 정렬 클래스 콜백입니다. 생략하면 columns[].align을 사용합니다.
- `widthClass` · `((column: unknown) => string) | undefined` — 선택적 웹 너비 클래스 콜백입니다. 생략하면 공통 열 배치를 사용합니다.
- `loadingText` · `string | undefined` — 화면 낭독기에 알릴 로딩 문구입니다. 주면 status 역할로 한 번 알리고 화면에는 보이지 않습니다. MarketTable·DataState 안에서는 중복 알림을 피하도록 생략합니다.
- `className` · `string | undefined` — 바깥 요소의 class입니다.
- `style` · `CSSProperties | undefined` — 바깥 요소의 style입니다. 컴포넌트가 정하는 크기(width·height) 위에 합칩니다.
- `id` · `string | undefined` — 바깥 요소의 id입니다.

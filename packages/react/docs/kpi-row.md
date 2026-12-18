# KjunKpiRow

여러 KPI를 같은 행에 놓고 모바일에서 정보 위계를 유지합니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/kpi-row?platform=react
- 다른 이름: 지표 행, 지표 요약
- 쓰임: 반응형 데이터 화면

## 동작과 책임

items로 지표 목록을 제공하고 실행 가능한 지표의 행동을 연결합니다. 지표 계산·조회와 loading 갱신은 소비자가 합니다.

## 상태·크기

각 지표의 값·접두·접미사·설명을 표시합니다. loading에서는 값 영역을 Skeleton으로 유지하며 semantic=price 지표에 금융 역할을 적용합니다.

## 플랫폼 차이

Vue value 슬롯·item-click 이벤트에 대응해 React·Native는 renderValue·onItemClick을 제공합니다. 모바일 요약은 mobileSummary로 선택합니다.

## 기본 사용법

```jsx
import { KjunKpiRow } from "@kjun-ui/react";

const items = [
  {
    "label": "평가 금액",
    "value": 1234567,
    "suffix": "원"
  },
  {
    "label": "수익률",
    "value": 2.35,
    "decimals": 2,
    "suffix": "%",
    "semantic": "price"
  },
  {
    "label": "상태",
    "value": "정상",
    "valueKind": "text",
    "badge": {
      "text": "연결",
      "variant": "success"
    }
  }
];

export default function Example() {
  return (
    <KjunKpiRow loading={false} mobileSummary={true} items={items} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다. 이 예제는 금융 색상 역할 연결(README.md)도 필요합니다.

## Props

- `loading` · `boolean | undefined` · 기본값 `false` — 진행 중인 작업을 표시합니다. 실제 작업의 시작·완료는 소비자가 관리합니다.
- `items` · `KpiRowItem[]` · 필수 — KpiRowItem 배열입니다. value가 null·undefined 또는 유한하지 않은 숫자면 missingText(기본 —)를 표시합니다. loading 중에는 스켈레톤이 우선하며 실제 0은 숫자로 표시합니다. badge=null은 숨김이고, 배지는 라벨 바로 뒤에 놓입니다. labelAside(React·Native)는 라벨과 배지 사이에 앱 컨트롤(설명 툴팁 등)을 두며, 그 클릭과 키는 셀을 열지 않습니다(Vue 3는 labelAside({ item, index }) 슬롯). clickable 또는 href 항목은 값 줄 끝에 chevron을 그리고 누르면 한 단계 진한 면으로 채웁니다. href 항목은 실제 링크(Native는 RN Web에서만 링크, 기기에서는 버튼)로 그리고, 클릭 콜백·item-click에 세 번째 인자로 이벤트를 넘겨 라우터가 preventDefault할 수 있게 합니다. Enter는 한 번만(자동 반복 무시), Space는 키를 뗄 때 동작합니다. 숫자는 표시 자릿수로 반올림한 값으로 방향 색을 정합니다. 칸 폭이 160px 이하이면 숫자를 한 단계 작게 써서 자릿수 사이에서 끊지 않습니다. mobileSecondary: true인 항목만 모바일 요약의 인라인 줄로 내려갑니다.
- `size` · `"sm" | "md" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `surface` · `"none" | "card" | undefined` · 기본값 `"card"` — none이면 자체 카드 배경·패딩·반경을 그리지 않습니다. 카드·모달 안이나 모바일 전폭 목록에 넣을 때 표면이 겹치지 않게 합니다.
- `mobileSummary` · `boolean | undefined` · 기본값 `true` — 좁은 화면에서 항목을 2열 요약으로 흐르게 합니다. mobileSecondary: true로 표시한 항목만 끝의 작은 인라인 줄로 내려가고, 홀수 개의 마지막 일반 항목은 전폭으로 마감합니다.
- `masked` · `boolean | undefined` · 기본값 `false` — 숫자 값과 valueSegments를 •••• 로 가리고 방향 색을 칠하지 않습니다. 텍스트 값·배지·설명은 그대로 둡니다. 스크린 리더는 '숨김'을 읽습니다.
- `onItemClick` · `((item: KpiRowItem, index: number, event: MouseEvent | KeyboardEvent) => void) | undefined` — 사용자가 실행한 지표 항목을 전달합니다.
- `renderValue` · `((item: KpiRowItem, index: number) => ReactNode) | undefined` — 지표 항목의 값을 렌더링합니다.

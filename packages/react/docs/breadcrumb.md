# KjunBreadcrumb

현재 위치와 상위 경로를 표시합니다.

- 분류: Navigation (이동과 탐색)
- 문서: https://ui.kjun.dev/components/breadcrumb?platform=react
- 다른 이름: 경로, 브레드크럼
- 쓰임: 화면 이동

## 동작과 책임

items로 상위 경로와 현재 위치를 전달합니다. to가 없는 마지막 항목이 현재 위치이고, 마지막 항목에도 to를 주면 링크가 됩니다. 프로젝트 라우터를 사용하면 이동 콜백이나 렌더 링크를 직접 연결합니다.

## 상태·크기

이동 가능한 경로와 현재 위치를 구분합니다. 포인터를 올리거나(웹·Native Web) 누르고 있는(Native) 경로는 브랜드색과 밑줄로 표시합니다. 현재 항목은 이동 동작을 갖지 않으며 라우터 연결은 프로젝트에서 처리합니다.

## 플랫폼 차이

Vue는 link 슬롯, React·Native는 renderLink로 라우터 링크를 주입합니다. 세 플랫폼 모두 onNavigate(Vue는 navigate 이벤트)로 이동을 알립니다. 웹은 링크의 href를 그대로 두고 클릭 이벤트를 함께 넘기므로 라우터로 옮길 때 event.preventDefault()를 부르세요. "…" 메뉴로 접힌 단계는 renderLink·link 슬롯을 거치지 않으므로, onNavigate를 주면 이벤트 없이 호출하고 href로 이동하지 않습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunBreadcrumb } from "@kjun-ui/react";

const items = [
  {
    "label": "홈",
    "to": "#home"
  },
  {
    "label": "목록",
    "to": "#list"
  },
  {
    "label": "현재 위치"
  }
];

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function navigate() {
    setState(state => ({ ...state, result: "탐색" }));
  }
  return (
    <div>
      <KjunBreadcrumb items={items} onNavigate={navigate} />
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `items` · `{ label: string; to?: string; icon?: string; current?: boolean }[]` · 필수 — 경로 단계입니다. to가 있으면 링크입니다. 현재 페이지는 기본으로 to가 없는 마지막 단계이며, current로 직접 정할 수 있습니다(링크인 현재 단계도 aria-current로 알립니다). 빈 배열이면 아무것도 그리지 않습니다.
- `renderLink` · `((item: BreadcrumbItem, children: ReactNode) => ReactNode) | undefined` — 이동 항목을 프로젝트의 링크 요소로 렌더링합니다.
- `onNavigate` · `((item: BreadcrumbItem, event?: MouseEvent<HTMLAnchorElement>) => void) | undefined` — to가 있는 단계를 고르면 그 단계로 호출합니다. 경로의 링크는 href를 그대로 두고 클릭 이벤트를 함께 넘기므로, 앱 라우터로 옮길 때 event.preventDefault()를 부르세요. "…" 메뉴로 접힌 단계는 이벤트 없이 호출하고 href로 이동하지 않으므로, 라우터를 쓰는 앱도 접힌 단계로 옮길 수 있습니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `maxItems` · `number | undefined` — 긴 경로를 접습니다. 첫 단계와 마지막 maxItems - 1개 단계만 보이고, 사이 단계는 "…" 버튼의 메뉴로 엽니다. 2 이상일 때 적용합니다.

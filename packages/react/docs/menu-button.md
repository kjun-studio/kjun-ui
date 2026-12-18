# KjunMenuButton

버튼과 메뉴를 연결하며 compact 표현을 지원합니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/menu-button?platform=react
- 다른 이름: 메뉴 버튼

## 동작과 책임

라벨 버튼에 Dropdown 메뉴를 연결합니다. icon으로 라벨 앞 아이콘(compact이면 dots-vertical 대신)을 바꾸고, 도구 모음에서는 chevron={false}로 chevron을 뺄 수 있습니다. compact일 때도 ariaLabel이나 tooltip으로 행동 목적을 제공하세요.

## 상태·크기

일반 레이블·아이콘·compact·loading·disabled 상태를 구분합니다. 열린 동안 chevron이 위를 향하고 채움 색이 active로 바뀌며, chevron을 끈 경우에는 채움 색으로만 표시합니다. 툴팁과 메뉴는 같은 호출 영역의 색상·서체를 사용합니다.

## 플랫폼 차이

Vue default 슬롯과 React·Native children에 메뉴 항목을 넣습니다. Native 팝업은 Modal 기반이며 웹 도움말 배치와 기기 동작은 별도입니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunDropdownItem, KjunDropdownDivider, KjunMenuButton } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function selectFirst() {
    setState(state => ({ ...state, result: "첫 항목 선택" }));
  }
  function selectLast() {
    setState(state => ({ ...state, result: "마지막 항목 선택" }));
  }
  return (
    <div>
      <KjunMenuButton label={"작업 메뉴"} size={"md"} variant={"secondary"} compact={false} disabled={false} loading={false}>
        <KjunDropdownItem disabled={false} onClick={selectFirst}>
          {"첫 항목"}
        </KjunDropdownItem>
        <KjunDropdownDivider />
        <KjunDropdownItem disabled={true}>
          {"비활성 항목"}
        </KjunDropdownItem>
        <KjunDropdownItem variant={"danger"} onClick={selectLast}>
          {"마지막 항목"}
        </KjunDropdownItem>
      </KjunMenuButton>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `label` · `ReactNode` — 트리거의 보이는 라벨입니다. 색 견본·아이콘이 든 노드도 받습니다. 문자열이면 접근성 이름으로도 쓰고, 노드면 그 안의 글자를 이름으로 읽으므로 읽을 글자가 없으면 ariaLabel을 주세요.
- `size` · `"xs" | "sm" | "md" | "lg" | "xl" | undefined` · 기본값 `md` — Button과 같은 높이·모서리·아이콘 크기를 사용합니다. 기본 md는 40px이며 좁은 도구 모음에는 sm을 명시하세요.
- `variant` · `"text" | "primary" | "secondary" | "ghost" | "danger" | "danger-ghost" | "success" | "warning" | "link" | undefined` · 기본값 `secondary` — 세 플랫폼 모두 secondary가 기본입니다. 열린 동안 해당 변형의 active 색상 역할을 유지합니다.
- `compact` · `boolean | undefined` · 기본값 `false` — true이면 정사각형 아이콘 버튼(기본 dots-vertical)을 표시합니다. label은 화면에서 숨기고 접근성 이름으로 유지합니다.
- `icon` · `string | undefined` — 트리거 아이콘 이름입니다. label이 보이면 라벨 앞에, compact이거나 label이 없으면 dots-vertical 대신 표시합니다.
- `chevron` · `boolean | undefined` · 기본값 `true` — 보이는 label 뒤에 열림 방향 chevron을 표시합니다. 아이콘만으로 메뉴임이 드러나는 도구 모음에서는 false로 끕니다. 열린 상태는 채움 색으로 계속 표시합니다.
- `loading` · `boolean | undefined` · 기본값 `false` — 라벨과 너비를 유지하며 아이콘 위치에 스피너를 표시합니다. 최소 400ms 동안 메뉴 열기를 막고, 열려 있던 메뉴는 닫습니다. disabled가 별도로 true인 경우에만 흐리게 표시합니다.
- `tooltip` · `string | undefined` — 메뉴 버튼의 도움말 문구입니다.
- `tooltipPlacement` · `"top" | "bottom" | "left" | "right" | undefined` — 메뉴 버튼 도움말의 위치입니다.
- `tooltipDelay` · `number | undefined` — 메뉴 버튼 도움말의 표시 지연 시간(ms)입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `disabled` · `boolean | undefined` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `children` · `ReactNode` · 필수 — 기본 콘텐츠 영역에 배치할 요소입니다.
- `open` · `boolean | undefined` — 표시 상태를 제어합니다. 생략하면 내부 상태를 사용합니다. 주면 onOpenChange에서 값을 바꿔야 열리고 닫힙니다. disabled 또는 로딩 중인 트리거는 열리지 않습니다.
- `onOpenChange` · `((open: boolean) => void) | undefined` — 열기·닫기 요청입니다. onOpen·onClose는 실제 표시 전환을 알립니다.
- `placement` · `"top-start" | "top-end" | "bottom-start" | "bottom-end" | undefined` — 트리거에 대한 팝업·도움말의 선호 위치입니다.
- `menuId` · `string | undefined` — 접근성 연결에 사용할 메뉴 식별자입니다.
- `triggerId` · `string | undefined` — 메뉴와 접근성으로 연결할 트리거 식별자입니다.
- `menuClass` · `string | undefined` — 팝업 메뉴에 추가할 웹 CSS 클래스입니다.
- `density` · `"comfortable" | "compact" | undefined` · 기본값 `"comfortable"` — compact는 32px 행으로 표·툴바 같은 데스크톱 화면에 씁니다. 터치 기기는 44px를 유지합니다.
- `onOpen` · `(() => void) | undefined` — 메뉴가 열리는 행동을 통지합니다.
- `onClose` · `(() => void) | undefined` — 닫기 행동 또는 메뉴 닫힘을 통지합니다.
- `returnFocus` · `FocusReturn | undefined` — 메뉴가 항목 선택이나 Escape로 닫힐 때 트리거 대신 초점을 옮길 요소입니다(요소, ref, 또는 요소를 돌려주는 함수. 닫히는 순간에 읽습니다). 바깥을 눌러 다른 요소로 초점이 간 경우에는 옮기지 않습니다. 웹 전용입니다.

# KjunFab

화면 오른쪽 아래에 떠 있는 주요 행동 버튼입니다. 일정 추가처럼 화면에서 가장 자주 쓰는 행동 하나에 씁니다. 원형이 기본이고, label을 넘기면 글자가 붙는 캡슐이 됩니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/fab?platform=react
- 다른 이름: 플로팅 버튼, FAB, 추가 버튼, 떠 있는 버튼

## 동작과 책임

누르면 onClick(Vue click, Native onPress)을 호출합니다. 아이콘만 있으면 ariaLabel로 행동을 알리고, 아이콘만으로 뜻이 통하지 않으면 label을 씁니다. 한 화면에 하나만 둡니다. 라벨 FAB은 collapsed로 원형으로 접을 수 있어, 스크롤하는 동안 콘텐츠를 덜 가립니다. loading 중에는 아이콘이 스피너로 바뀌고 누름을 막습니다.

## 상태·크기

크기는 md 56(아이콘 24)과 sm 48(아이콘 20)이며, 두 크기 모두 원형·확장형·loading과 모든 상태를 씁니다. 끝 쪽·아래 여백은 16이고, 아래에는 하단 안전 영역과 하단 바 높이 중 큰 값과 offsetBottom을 더합니다. hover는 마우스에서만 나타나고, 누르면 색이 진해지며 살짝 줄어듭니다. 비활성은 아래 콘텐츠가 비치지 않도록 불투명하게 흐려지고, 로딩은 흐려지지 않습니다.

## 플랫폼 차이

웹은 화면(viewport)에 고정되고, Native는 부모 기준으로 놓이므로 화면 최상위 View에 둡니다. KjunBottomNavigation·KjunBottomActionBar가 있으면 그 높이만큼 자동으로 위에 놓입니다. Native에서 FAB의 부모가 탭바 위에서 끝나면 avoidBottomBar를 끕니다. 직접 만든 하단 바는 offsetBottom에 높이를 넘깁니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunFab } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function add() {
    setState(state => ({ ...state, result: "일정 추가" }));
  }
  return (
    <div>
      <KjunFab icon={"plus"} ariaLabel={"일정 추가"} loading={false} disabled={false} onClick={add} />
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `icon` · `string` · 필수 — 아이콘 이름입니다. 크기는 md 24, sm 20으로 고정됩니다.
- `label` · `string | undefined` — 아이콘 옆에 보이는 글자입니다. 넘기면 같은 높이의 캡슐(확장형)이 되고, 화면 너비를 넘으면 말줄임합니다.
- `collapsed` · `boolean | undefined` · 기본값 `false` — label이 있는 FAB을 원형으로 접습니다. 스크롤 중 콘텐츠를 덜 가릴 때 씁니다. 라벨 폭·간격이 줄어드는 전환을 쓰고(동작 줄이기 설정이면 즉시), 접힌 동안에도 label이 버튼 이름입니다. label이 없으면 효과가 없습니다.
- `ariaLabel` · `string | undefined` — 버튼 이름입니다. label이 없으면 반드시 넘기고(개발 모드에서 빠지면 경고), label이 있으면 생략할 수 있습니다.
- `size` · `"sm" | "md"` · 기본값 `"md"` — md는 56, sm은 48입니다. 두 크기 모두 label·loading과 모든 상태를 씁니다.
- `loading` · `boolean | undefined` · 기본값 `false` — 아이콘을 스피너로 바꾸고 누름을 막습니다. 색은 흐려지지 않고, 최소 표시 시간 동안 유지합니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 누를 수 없게 합니다. 아래 콘텐츠가 비치지 않도록 불투명한 채로 흐려집니다.
- `safeArea` · `boolean | undefined` · 기본값 `true` — KjunProvider의 하단 안전 영역을 반영합니다.
- `avoidBottomBar` · `boolean | undefined` · 기본값 `true` — 화면의 KjunBottomNavigation·KjunBottomActionBar 높이만큼 자동으로 위에 놓입니다. 바가 FAB 아래에 있지 않은 배치(Native에서 FAB의 부모가 탭바 위에서 끝나는 경우 등)에서는 false로 끕니다.
- `offsetBottom` · `number | undefined` · 기본값 `0` — 추가로 띄울 거리(px)입니다. KJUN 하단 바 높이는 자동으로 반영되므로 직접 만든 바가 있을 때만 넘깁니다.
- `onClick` · `((event: MouseEvent<HTMLButtonElement>) => void) | undefined` — 버튼을 누를 때 호출합니다. Vue는 click 이벤트입니다.
- `className` · `string | undefined` · 기본값 `""` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `onKeyDown` · `KeyboardEventHandler<HTMLButtonElement> | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.

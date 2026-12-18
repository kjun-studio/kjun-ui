# KjunButton

행동의 중요도, 크기와 실행 가능 상태를 표현합니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/button?platform=react
- 다른 이름: 버튼, 실행, 버튼 실행
- 쓰임: 저장 폼, 삭제 확인

## 동작과 책임

행동을 실행하는 컨트롤입니다. 요청 코드에서 loading·disabled를 갱신하고 성공·실패에 따른 후속 처리를 구현하세요. 클릭은 다른 클릭처럼 부모로 전파됩니다. 표·시세 행은 안쪽 컨트롤의 클릭을 행 클릭으로 처리하지 않습니다. 글자만 있는 보조 행동은 variant="text", 본문 문장 안의 행동은 link·text에 inline을 씁니다. 텍스트가 있는 켜고 끄는 토글은 FilterGroup의 단일 옵션을 쓰세요. 긴 라벨은 wrap으로 줄바꿈합니다. onLongPress(Vue @long-press)를 주면 길게 눌러 보조 동작을 실행합니다. 이때 일반 클릭과 폼 제출은 발생하지 않습니다.

## 상태·크기

크기별 모서리는 공통 반경 토큰을 따릅니다. 높이와 반경은 아래 기본 규격에서 확인하세요. 같은 크기의 텍스트·아이콘 전용 버튼과 모든 변형에 동일하게 적용합니다. 텍스트 전용 버튼은 로딩 중 라벨의 공간을 유지하고 중앙에 스피너를 표시합니다. 아이콘이 있으면 같은 위치에서 스피너로 전환합니다. 비활성·로딩 중 실행과 hover·pressed 효과를 막고, loading은 최소 400ms 표시합니다.

## 플랫폼 차이

Vue type·click, React type·onClick, Native onPress를 사용합니다. Native에는 HTML 폼 제출 동작이 없습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunButton } from "@kjun-ui/react";

export default function Example() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <KjunButton
        size={"md"} variant={"primary"}
        disabled={false} loading={false} block={false}
        onClick={() => setCount(count => count + 1)}
      >계속하기</KjunButton>
      <output>{count}번 실행했습니다</output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `onLongPress` · `(() => void) | undefined` — 길게 눌러 보조 동작을 한 번 실행합니다.
- `variant` · `"text" | "primary" | "secondary" | "ghost" | "danger" | "danger-ghost" | "success" | "warning" | "link" | undefined` · 기본값 `"primary"` — 행동의 중요도와 의미입니다. primary·secondary·ghost·danger·danger-ghost·success·warning은 높이와 채움이 있는 버튼, link와 text는 높이·여백 없이 글자만 있는 행동입니다. link는 brand 색에 늘 밑줄이 있고, text는 text-secondary 색이며 hover·포커스·누르는 동안에만 밑줄과 text 색이 됩니다. text는 "비밀번호 찾기"처럼 brand 색이 필요 없는 보조 행동에 씁니다.
- `size` · `"xs" | "sm" | "md" | "lg" | "xl" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `shape` · `"default" | "circle" | "pill" | undefined` · 기본값 `"default"` — "circle"이면 버튼을 원형으로 그립니다. 폭은 크기별 높이와 같고 모서리는 완전히 둥급니다. 아이콘 하나만 있거나 날짜·개수처럼 한두 글자 라벨만 있을 때 씁니다. 라벨에 아이콘이 함께 있으면 폭을 유지합니다. "pill"은 글자가 있는 버튼의 모서리를 완전히 둥글게 하고 폭은 그대로 둡니다(둥근 작업 바 안의 버튼).
- `loading` · `boolean | undefined` · 기본값 `false` — 진행 중인 작업을 표시합니다. 로딩 중에도 버튼은 포커스를 유지하고(aria-disabled·aria-busy) 누름·제출을 막습니다. 짧은 요청에서도 최소 400ms 동안 표시합니다. 실제 작업의 시작·완료는 소비자가 관리합니다.
- `block` · `boolean | undefined` · 기본값 `false` — 버튼이 가용 너비 전체를 사용하게 합니다.
- `wrap` · `boolean | undefined` · 기본값 `false` — 긴 라벨을 줄바꿈합니다. 크기별 높이는 최소 높이가 되고, 버튼이 칸을 넘지 않고 세로로 늘어납니다.
- `prefixIcon` · `string | undefined` — 내용 앞에 표시할 아이콘입니다.
- `suffixIcon` · `string | undefined` — 내용 뒤에 표시할 아이콘입니다.
- `prefix` · `ReactNode` — 앞 아이콘 자리에 둘 노드입니다(다색 브랜드 로고, 작은 아바타). 크기별 아이콘 칸(md 16px)에 맞춰 가운데 놓고 넘치는 부분은 자릅니다. 여백·로딩 스피너 교체는 prefixIcon과 같고, prefixIcon보다 우선합니다. 비활성이면 웹은 회색·반투명, Native는 반투명으로 그립니다. Vue 3는 prefix 슬롯을 씁니다.
- `suffix` · `ReactNode` — 뒤 아이콘 자리에 둘 노드입니다. 칸·여백·로딩 규칙은 suffixIcon과 같고 suffixIcon보다 우선합니다. Vue 3는 suffix 슬롯을 씁니다.
- `prefixIconFilled` · `boolean | undefined` — 앞 아이콘에 채움 형태를 사용합니다.
- `suffixIconFilled` · `boolean | undefined` — 뒤 아이콘에 채움 형태를 사용합니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `spinOnLoading` · `boolean | undefined` · 기본값 `refresh 아이콘이면 true` — 로딩 중 앞 아이콘 회전 여부입니다. 생략하면 prefixIcon이 refresh인지에 따라 결정합니다.
- `inline` · `boolean | undefined` · 기본값 `false` — link·text를 본문 문장 안에 둘 때 씁니다. 글자 크기와 줄 높이를 둘러싼 문단에서 받고, 굵기만 버튼 값을 씁니다. 웹은 문장의 기준선에 맞춰 한 덩어리로 놓이고(긴 글자는 그 안에서 줄바꿈), Native는 부모 Text 안에 넣으면 중첩 Text로 그립니다. 다른 변형에서는 무시합니다.
- `type` · `"submit" | "reset" | "button" | undefined` · 기본값 `"button"` — 기본 입력 또는 버튼 요소에 전달할 HTML 동작 유형입니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `name` · `string | undefined` — 폼 제출 또는 항목 식별에 사용하는 이름입니다.
- `autoFocus` · `boolean | undefined` — 마운트 시 기본 요소에 포커스를 요청합니다.
- `className` · `string | undefined` · 기본값 `""` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `onChange` · `ChangeEventHandler<HTMLButtonElement, Element> | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onKeyDown` · `KeyboardEventHandler<HTMLButtonElement> | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
- `onClick` · `MouseEventHandler<HTMLButtonElement> | undefined` — 기본 웹 요소의 클릭 이벤트를 전달합니다.

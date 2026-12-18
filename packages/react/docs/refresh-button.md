# KjunRefreshButton

갱신 요청과 갱신 중 회전 표시를 연결합니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/refresh-button?platform=react
- 다른 이름: 새로고침, 갱신
- 쓰임: 조회 실패, 데이터 갱신

## 동작과 책임

새로고침 요청을 업무 코드에 연결합니다. loading은 회전과 실행 제한을 표시하며 데이터를 직접 조회하지 않습니다.

## 상태·크기

기본·새로고침 중·비활성을 구분합니다. 클릭/누름 이벤트는 요청 신호이며 데이터 조회와 loading 변경은 프로젝트 책임입니다.

## 플랫폼 차이

Vue refresh 이벤트와 React·Native onRefresh를 사용합니다. 웹 button과 Native Pressable의 이벤트 객체를 같은 것으로 가정하지 마세요.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunRefreshButton } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  async function refresh() {
    await new Promise(resolve => setTimeout(resolve, 1200)); // 목록을 다시 불러오는 지점입니다.
    setState(state => ({ ...state, result: "갱신 완료" }));
  }
  return (
    <div>
      <KjunRefreshButton targetName={"목록"} mode={"icon"} size={"sm"} disabled={false} loading={false} onRefresh={refresh} />
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `targetName` · `string | undefined` · 기본값 `""` — 아이콘 행동의 접근성 이름에 포함할 대상 이름입니다.
- `mode` · `"text" | "icon" | undefined` · 기본값 `"icon"` — icon은 정사각형 아이콘 버튼, text는 새로고침 아이콘과 라벨을 함께 표시합니다. 로딩 중에도 라벨을 유지합니다.
- `text` · `string | undefined` — 표시할 문구입니다.
- `tooltip` · `string | undefined` · 기본값 `icon 모드의 접근성 이름` — 공통 Tooltip으로 표시할 설명입니다. text 모드에서는 기본으로 생략하며 빈 문자열로 끌 수 있습니다.
- `tooltipPlacement` · `"top" | "bottom" | "left" | "right" | undefined` — 메뉴 버튼 도움말의 위치입니다.
- `tooltipDelay` · `number | undefined` — 메뉴 버튼 도움말의 표시 지연 시간(ms)입니다.
- `onRefresh` · `(() => void | Promise<unknown>) | undefined` — 새로고침을 요청합니다. Promise를 반환하면 끝날 때까지 loading으로 표시하고, 반환하지 않으면 loading은 앱이 정합니다. 실패한 Promise는 표시를 멈춘 뒤 그대로 다시 던집니다.
- `size` · `"xs" | "sm" | "md" | "lg" | "xl" | undefined` · 기본값 `"sm"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `type` · `"submit" | "reset" | "button" | undefined` — 기본 요소 또는 표시 종류입니다. 허용값은 해당 타입을 따릅니다.
- `disabled` · `boolean | undefined` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `name` · `string | undefined` — 폼 제출 또는 항목 식별에 사용하는 이름입니다.
- `autoFocus` · `boolean | undefined` — 마운트 시 기본 요소에 포커스를 요청합니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `onChange` · `ChangeEventHandler<HTMLButtonElement, Element> | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onKeyDown` · `KeyboardEventHandler<HTMLButtonElement> | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
- `variant` · `"text" | "primary" | "secondary" | "ghost" | "danger" | "danger-ghost" | "success" | "warning" | "link" | undefined` · 기본값 `"ghost"` — 시각적 강조 방식을 선택합니다. 허용값은 타입을 따릅니다.
- `shape` · `"default" | "circle" | "pill" | undefined` · 기본값 `"default"` — "circle"이면 버튼을 원형으로 그립니다. 폭은 크기별 높이와 같고 모서리는 완전히 둥급니다. 아이콘 하나만 있거나 날짜·개수처럼 한두 글자 라벨만 있을 때 씁니다. 라벨에 아이콘이 함께 있으면 폭을 유지합니다. "pill"은 글자가 있는 버튼의 모서리를 완전히 둥글게 하고 폭은 그대로 둡니다(둥근 작업 바 안의 버튼).
- `loading` · `boolean | undefined` · 기본값 `false` — 진행 중인 작업을 표시합니다. 실제 작업의 시작·완료는 소비자가 관리합니다.
- `block` · `boolean | undefined` — 버튼이 가용 너비 전체를 사용하게 합니다.
- `wrap` · `boolean | undefined` · 기본값 `false` — Button의 wrap과 같습니다. 텍스트 모드의 긴 문구를 줄바꿈합니다.
- `prefixIcon` · `string | undefined` — 내용 앞에 표시할 아이콘입니다.
- `suffixIcon` · `string | undefined` — 내용 뒤에 표시할 아이콘입니다.
- `prefixIconFilled` · `boolean | undefined` — 앞 아이콘에 채움 형태를 사용합니다.
- `suffixIconFilled` · `boolean | undefined` — 뒤 아이콘에 채움 형태를 사용합니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `spinOnLoading` · `boolean | undefined` · 기본값 `true` — 일반 모션 설정에서 새로고침 아이콘을 회전합니다. false이거나 모션 감소 설정이면 별도 로더를 표시합니다.

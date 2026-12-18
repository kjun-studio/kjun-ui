# KjunCopyButton

프로젝트가 지정한 값을 복사하고 결과를 알립니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/copy-button?platform=react
- 다른 이름: 복사, 클립보드

## 동작과 책임

value를 복사하고 성공·실패를 통지합니다. 프로젝트 클립보드 기능이 있으면 copyText를 연결하고 실패도 처리하세요.

## 상태·크기

복사 대기·성공·실패를 구분합니다. Native는 copyText 콜백을 필수로 받으며 성공 후 피드백을 표시하고 실패를 이벤트로 전달합니다.

## 플랫폼 차이

웹은 기본 클립보드 경로가 있으며 Native는 copyText 함수를 필수로 제공합니다. 복사 결과는 Vue copied·copy-error 이벤트와 React·Native 콜백으로 받습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunCopyButton } from "@kjun-ui/react";

async function copyText(value) {
  // 프로젝트의 클립보드 연결 지점입니다.
  console.log("복사 요청:", value);
}

export default function Example() {
  const [state, setState] = useState({
    "result": ""
  });
  function copied() {
    setState(state => ({ ...state, result: "복사 완료" }));
  }
  return (
    <div>
      <KjunCopyButton value={"KJUN UI"} text={"복사"} disabled={false} copyText={copyText} onCopied={copied} />
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `string` · 필수 — 클립보드에 복사할 문자열입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `text` · `string | undefined` — 표시할 문구입니다.
- `successText` · `string | undefined` — 복사가 완료됐을 때 표시할 문구입니다.
- `inline` · `boolean | undefined` · 기본값 `false` — 문구를 줄이고 본문 안에 배치할 복사 버튼 표현을 사용합니다.
- `size` · `"xs" | "sm" | "md" | undefined` · 기본값 `"sm"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `copyText` · `((value: string) => void | Promise<void>) | undefined` — 복사할 문자열을 받는 실행 함수입니다. Native에서는 기기 클립보드 연동을 제공하세요.
- `onCopied` · `((value: string) => void) | undefined` — 복사가 성공하면 복사한 문자열을 전달합니다.
- `onCopyError` · `((error: unknown) => void) | undefined` — 복사 실행이 실패하면 오류를 전달합니다.
- `name` · `string | undefined` — 폼 제출 또는 항목 식별에 사용하는 이름입니다.
- `autoFocus` · `boolean | undefined` — 마운트 시 기본 요소에 포커스를 요청합니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `onChange` · `ChangeEventHandler<HTMLButtonElement, Element> | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onKeyDown` · `KeyboardEventHandler<HTMLButtonElement> | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
- `onClick` · `MouseEventHandler<HTMLButtonElement> | undefined` — 버튼의 클릭 이벤트를 먼저 전달합니다. preventDefault하면 복사하지 않습니다.

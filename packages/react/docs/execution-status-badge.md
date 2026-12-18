# KjunExecutionStatusBadge

실행 상태와 사용자가 읽을 상태명을 함께 표시합니다.

- 분류: Finance (금융 데이터 표현)
- 문서: https://ui.kjun.dev/components/execution-status-badge?platform=react
- 다른 이름: 체결 상태, 실행 상태
- 쓰임: 자산 목록

## 동작과 책임

실행 상태 코드인 status를 전달합니다. 업무의 진행·완료 판단은 소비자가 하고 label로 기본 문구를, states로 앱 고유 상태의 색·문구·점을 정할 수 있습니다.

## 상태·크기

실행 상태에 맞는 레이블과 의미 색상을 표시합니다. 상태 전환은 프로젝트가 제공한 값에 따라 반영됩니다.

## 플랫폼 차이

세 플랫폼에서 status·label·size·states·indicator로 표시를 구성합니다. React·Native는 className·style·testID 같은 배지 루트 속성을, Vue는 class·style을 루트로 전달합니다. 상태를 변경하는 이벤트는 없습니다.

## 기본 사용법

```jsx
import { KjunExecutionStatusBadge } from "@kjun-ui/react";

export default function Example() {
  return (
    <div>
      <KjunExecutionStatusBadge status={"queued"} />
      <KjunExecutionStatusBadge status={"running"} />
      <KjunExecutionStatusBadge status={"completed"} />
      <KjunExecutionStatusBadge status={"failed"} />
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `status` · `(string & {}) | KjunExecutionStatus | null | undefined` — 실행 상태 코드입니다. 기본 8개(queued·starting·running·stopping·stopped·completed·completed_with_errors·failed)는 자동 완성되고, states에 등록한 앱 상태도 받습니다. 둘 다 아니면 "알 수 없음", 없으면 "실행 이력 없음"을 표시합니다.
- `label` · `string | undefined` — 상태의 기본 문구 대신 표시할 문구입니다. states의 label보다 우선합니다.
- `states` · `Partial<Record<string, KjunExecutionStateSpec>> | undefined` — 앱 고유 상태를 등록하거나 기본 상태를 바꿉니다. 키는 status 값이고 { variant, label, dot }를 받습니다. 빠진 항목은 기본 상태의 값을 쓰고, dot은 indicator보다 우선합니다.
- `indicator` · `KjunExecutionIndicator | undefined` · 기본값 `"running"` — 점을 그릴 상태입니다. running은 실행 중만, active는 시작 중·실행 중·중단 중, all은 모든 상태에 톤 색 점을 그립니다. 점은 6px(lg·xl 8px)이고 글자와 4px 떨어집니다.
- `size` · `DisplaySize | undefined` · 기본값 `"md"` — 배지 크기입니다. KjunBadge(기본 sm)와 달리 기본값이 md입니다. 표·목록 안에는 sm이나 xs를 권장합니다.
- `autoFocus` · `boolean | undefined` — 마운트 시 기본 요소에 포커스를 요청합니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `onChange` · `ChangeEventHandler<HTMLSpanElement, Element> | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onKeyDown` · `KeyboardEventHandler<HTMLSpanElement> | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
- `onClick` · `MouseEventHandler<HTMLSpanElement> | undefined` — 기본 웹 요소의 클릭 이벤트를 전달합니다.

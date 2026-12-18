# KjunSwitch

즉시 적용되는 켜짐·꺼짐 상태를 변경합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/switch?platform=react
- 다른 이름: 스위치, 켜기 끄기
- 쓰임: 설정 화면

## 동작과 책임

켜짐 여부인 value를 boolean으로 연결하고 변경 통지에서 갱신합니다. 서버 저장은 소비자가 하고 중복 변경 제한이 필요하면 disabled를 지정합니다.

## 상태·크기

켜짐·꺼짐·비활성·저장 중 상태를 제공합니다. 꺼짐은 테두리 없는 옅은 트랙, 켜짐은 강조색 트랙이며, 손잡이는 두 상태 모두 같은 크기로 얕은 그림자를 두고 위치만 바뀝니다. 마우스를 올리면 트랙 색이 한 단계 진해집니다. 비활성은 흐리지 않고, 라벨과 켜진 트랙을 비활성 글자 역할 색으로 칠합니다. 비동기 저장 중에는 loading으로 손잡이 안에 스피너를 돌리고 누름을 무시합니다. 변경 이벤트를 받은 프로젝트가 value를 갱신합니다. 손잡이 색은 switch-thumb(꺼짐)·switch-thumb-on(켜짐) 색 역할이며, switch-thumb을 정하지 않으면 두 상태가 같은 색입니다.

## 플랫폼 차이

Vue v-model·change와 React·Native onValueChange·onChange를 사용합니다. 웹 체크 동작과 Native 누름 동작은 동일한 boolean 값을 전달합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunSwitch } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "switch": false
  });
  return (
    <KjunSwitch
      value={state.switch}
      onValueChange={value => setState(state => ({ ...state, switch: value }))}
      disabled={false}
      label={"자동 갱신"}
      size={"md"}
      loading={false} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `boolean` · 필수 — 현재 켜짐 여부입니다. 변경 통지 결과를 boolean 값으로 반영합니다.
- `label` · `string | undefined` — 사용자에게 표시할 주된 라벨입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `description` · `string | undefined` — 라벨 아래 보조 설명입니다. 시작 위치는 라벨과 같고, 웹은 aria-describedby, Native는 accessibilityHint로 스위치를 설명합니다.
- `loading` · `boolean | undefined` · 기본값 `false` — 저장 중 상태입니다. 손잡이 안에 작은 스피너를 돌리고 누름을 무시하며, disabled와 달리 흐리게 하지 않습니다. 화면 낭독기에는 "저장 중"(KjunProvider 문구 saving)을 설명으로 알리고, 웹은 aria-busy, Native는 accessibilityState.busy도 둡니다. 동작 줄이기에서는 스피너가 멈춥니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `name` · `string | undefined` — 폼 제출 이름입니다. 켜져 있을 때 formValue를 제출합니다.
- `formValue` · `string | undefined` · 기본값 `"on"` — 켜져 있을 때 폼이 제출할 값입니다.
- `id` · `string | undefined` — 스위치 입력의 id입니다. 바깥 <label for>와 연결할 때 씁니다.
- `autoFocus` · `boolean | undefined` — 처음 그릴 때 스위치에 초점을 둡니다.
- `onFocus` · `(() => void) | undefined` — 스위치가 초점을 받을 때 알립니다.
- `onBlur` · `(() => void) | undefined` — 스위치가 초점을 잃을 때 알립니다.
- `inputRef` · `Ref<HTMLInputElement>` — 스위치 입력 요소입니다. 저장이 실패한 뒤 초점을 되돌릴 때 씁니다.
- `onValueChange` · `((value: boolean) => void) | undefined` — 다음 입력·선택값을 전달합니다. 제어값에 반영해야 화면 값이 유지됩니다.
- `onChange` · `((value: boolean) => void) | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.

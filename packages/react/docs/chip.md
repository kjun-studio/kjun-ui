# KjunChip

고른 값의 라벨과 선택적인 삭제 행동을 표시합니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/chip?platform=react
- 다른 이름: 칩, 태그, Tag, 삭제 태그
- 쓰임: 범용 목록

## 동작과 책임

라벨은 눌리지 않고 삭제 버튼만 동작합니다. remove는 삭제 요청이며 실제 항목 제거는 소비자가 수행하고 선택값은 소유하지 않습니다. 칩의 ref(Vue는 노출된 focus())는 삭제 버튼을 가리키므로, 칩을 지운 뒤 이웃 칩의 삭제 버튼으로 초점을 옮길 수 있습니다. 삭제할 수 없는 칩에서는 비어 있습니다.

## 상태·크기

Chip은 고른 값을 보여 주는 라벨이라 알약 모양입니다. 고르는 동작은 모서리가 있는 FilterGroup, 표시 전용은 Badge를 사용합니다. 긴 라벨은 한 줄 말줄임으로 끝납니다. removable로 삭제 버튼을 표시하고 disabled로 삭제 요청을 막습니다.

## 플랫폼 차이

Native는 칩 높이를 크기대로 두고 삭제 버튼의 누르는 영역만 44px로 넓힙니다. 웹은 라벨에 전체 문구를 title로 둡니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunChip, KjunButton } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "removed": false
  });
  function remove() {
    setState(state => ({ ...state, removed: true }));
  }
  function restore() {
    setState(state => ({ ...state, removed: false }));
  }
  return (
    <div>
      {state.removed ? (
      <KjunButton onClick={restore}>
        {"태그 복원"}
      </KjunButton>
      ) : (
      <KjunChip label={"프로젝트"} icon={"folder"} removable={true} disabled={false} size={"md"} onRemove={remove} />
      )}
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `label` · `string` · 필수 — 표시하거나 조절하는 값의 목적을 설명하는 라벨입니다.
- `icon` · `string | undefined` — 라벨 앞에 배치할 KJUN 아이콘 이름입니다.
- `removable` · `boolean | undefined` · 기본값 `false` — 라벨 옆의 삭제 요청 버튼을 표시합니다. 항목을 자동 제거하지 않습니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 이 컴포넌트의 사용자 입력 또는 주 행동을 막습니다. 별도 자식 컨트롤의 비활성은 직접 연결합니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 공개된 크기 중 하나를 선택합니다. Native 상호작용 영역은 최소 터치 크기를 확보합니다.
- `removeLabel` · `string | undefined` — 삭제 버튼의 접근성 이름입니다. 생략하면 라벨 뒤에 ‘삭제’를 붙입니다.
- `onRemove` · `(() => void) | undefined` — 라벨 삭제를 요청합니다.
- `autoFocus` · `boolean | undefined` — 바깥 span에 그대로 전달합니다. span은 초점을 받지 않으므로 삭제 버튼에는 영향이 없습니다.
- `className` · `string | undefined` — 바깥 span에 더할 클래스입니다. 크기·여백은 size로 정하세요.
- `id` · `string | undefined` — 바깥 span의 ID입니다.
- `style` · `CSSProperties | undefined` — 바깥 span에 더할 스타일입니다. 바깥 여백이나 폭 제한에 쓰세요.
- `onChange` · `ChangeEventHandler<HTMLSpanElement, Element> | undefined` — 바깥 span에 그대로 전달합니다.
- `onKeyDown` · `KeyboardEventHandler<HTMLSpanElement> | undefined` — 바깥 span으로 올라오는 키 입력을 받습니다.
- `onClick` · `MouseEventHandler<HTMLSpanElement> | undefined` — 바깥 span의 클릭을 받습니다.

## 상태 소유

- 라벨은 눌리지 않고 삭제 버튼만 동작합니다. remove는 삭제 요청이며 실제 항목 제거는 소비자가 수행하고 선택값은 소유하지 않습니다. 칩의 ref(Vue는 노출된 focus())는 삭제 버튼을 가리키므로, 칩을 지운 뒤 이웃 칩의 삭제 버튼으로 초점을 옮길 수 있습니다. 삭제할 수 없는 칩에서는 비어 있습니다.
- Native는 칩 높이를 크기대로 두고 삭제 버튼의 누르는 영역만 44px로 넓힙니다. 웹은 라벨에 전체 문구를 title로 둡니다.

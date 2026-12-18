# KjunFormSkeleton

폼 항목과 열 구성을 유지하면서 조회를 기다립니다.

- 분류: Feedback (상태와 안내)
- 문서: https://ui.kjun.dev/components/form-skeleton?platform=react
- 다른 이름: 폼 로딩
- 쓰임: 로딩 표시

## 동작과 책임

fields·columns·multiline으로 입력 폼의 자리를 구성하고, actions로 필드 아래 FormActions 줄의 버튼 자리를 그립니다(마지막이 주 버튼). 실제 FormActions에 같은 size를 주면 로딩 후 버튼 줄이 새로 붙으며 아래 내용이 밀리지 않습니다. 각 필드의 입력값이나 검증 상태를 소유하지 않습니다.

## 상태·크기

fields·columns·multiline·actions로 필드와 버튼 자리, 배치를 설정합니다. 입력·검증 상태는 없습니다.

## 플랫폼 차이

세 플랫폼 모두 같은 필드 구성 prop을 사용합니다. 자체 animated 조절기는 없으며 기본 Skeleton 표현을 사용합니다.

## 기본 사용법

```jsx
import { KjunFormSkeleton } from "@kjun-ui/react";

export default function Example() {
  return (
    <KjunFormSkeleton fields={[
      "",
      "",
      ""
    ]} columns={1} size={"md"} multiline={false} actions={2} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `fields` · `(string | { label?: string; height?: CSSProperties["height"]; })[] | undefined` · 기본값 `["", "", "", ""]` — 필드 라벨 또는 { label, height } 배열입니다. 개별 height가 size와 multiline보다 우선합니다.
- `columns` · `number | undefined` · 기본값 `1` — 1 또는 2입니다. 2는 넓은 화면에서 필드를 두 열로 놓고 좁은 화면에서는 한 열로 쌓습니다. 다른 값은 한 열입니다.
- `multiline` · `boolean | undefined` · 기본값 `false` — 개별 높이를 지정하지 않은 필드를 3줄 Textarea와 같은 높이(sm 92px, md 100px, lg 108px)로 표시합니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `md` — 대상 Input과 같은 크기입니다. sm 32px, md 40px, lg 48px이며 모서리도 공유합니다.
- `actions` · `number | undefined` · 기본값 `0` — 필드 아래 FormActions 줄 자리에 그릴 버튼 막대 수입니다. 끝에 맞춰 8px 간격으로 놓고 마지막이 주 버튼(96px), 앞은 72px입니다. 높이와 모서리는 size의 Button(sm 32·md 40·lg 48)과 같으므로, 실제 FormActions에 같은 size를 주면 로딩 전후 자리가 맞습니다. 2열에서도 모든 열 아래 한 줄입니다.
- `loadingText` · `string | undefined` — 화면 낭독기에 알릴 로딩 문구입니다. 주면 status 역할로 한 번 알리고 화면에는 보이지 않습니다. DataState 안에서는 중복 알림을 피하도록 생략합니다.
- `className` · `string | undefined` — 바깥 요소의 class입니다.
- `style` · `CSSProperties | undefined` — 바깥 요소의 style입니다. 컴포넌트가 정하는 크기(width·height) 위에 합칩니다.
- `id` · `string | undefined` — 바깥 요소의 id입니다.

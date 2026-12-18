# KjunTextarea

여러 줄의 텍스트를 입력합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/textarea?platform=react
- 다른 이름: 여러 줄 입력, 텍스트 영역, 메모
- 쓰임: 저장 폼

## 동작과 책임

여러 줄 문자열을 자식 입력의 변경 통지에 연결합니다. 내용 검증·길이 제한과 오류 설명은 소비자가 관리합니다.

## 상태·크기

빈 입력·작성 중·읽기 전용·비활성·오류를 구분합니다. rows 행으로 시작해 내용에 맞춰 maxRows(기본 6)까지 늘어나고, 그 뒤로는 필드 안에서 스크롤합니다. 크기 조절 손잡이는 기본으로 두지 않습니다. showCount는 필드 안 오른쪽 아래에 글자 수를 표시하고, maxLength를 넘으면 위험 색과 오류 테두리로 표시합니다. 작성기형은 actions와 submitLabel로 필드 안 아래 줄에 첨부 같은 컨트롤과 보내기 버튼을 둡니다. 보내기는 내용이 있고 maxLength 안일 때만 누를 수 있으며, 웹에서는 Ctrl/⌘+Enter로도 보냅니다. 오류 설명은 FormGroup 등으로 연결합니다.

## 플랫폼 차이

Vue v-model·readOnly, React onValueChange·readOnly, Native onChangeText·readOnly를 구분하세요. resize는 웹에서만 사용하고 Native rows는 초기 표시 높이에 반영합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunTextarea, KjunFormGroup } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "textarea": ""
  });
  return (
    <div style={{
      "width": "360px",
      "maxWidth": "100%"
    }}>
      <KjunFormGroup label={"목록 설명"} hint={"목록의 목적을 간단히 설명해 주세요."} error={""}>
        <KjunTextarea
          value={state.textarea}
          onValueChange={value => setState(state => ({ ...state, textarea: value }))}
          placeholder={"목록의 목적과 공유할 내용을 입력하세요."}
          ariaLabel={"목록 설명"}
          rows={3}
          maxRows={6}
          size={"md"}
          disabled={false}
          error={false}
          readOnly={false} />
      </KjunFormGroup>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `string` · 필수 — 소비자가 보유한 입력값입니다. 입력 변경 통지 결과를 이 값에 반영합니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `variant` · `InputVariant | undefined` · 기본값 `"default"` — plain은 배경, 좌우 테두리, 좌우 여백을 빼서 글자가 주변 글과 같은 선에 놓이게 합니다. 문서 제목이나 메모 본문처럼 화면 자체가 편집 영역인 자리에만 씁니다. 키보드 포커스 링은 유지하고, 오류는 테두리 없이 아래 문구로 표시합니다.
- `error` · `boolean | undefined` · 기본값 `false` — 필드를 오류 상태로 표시합니다. 오류 설명과 검증 결과는 소비자가 별도로 제공합니다.
- `resize` · `"none" | "horizontal" | "vertical" | "both" | undefined` · 기본값 `"none"` — 웹에서 사용자가 크기를 직접 조절하는 방향입니다. 필드가 내용에 맞춰 늘어나므로 기본은 none입니다. vertical·both면 사용자가 끈 높이를 지키도록 내용에 맞춰 늘어나지 않습니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `maxRows` · `TextareaMaxRows | undefined` · 기본값 `6` — 내용에 맞춰 늘어나는 최대 행 수입니다. 넘으면 필드 안에서 스크롤합니다. rows와 같게 두면 높이가 고정됩니다. "none"이면 한도 없이 글 길이만큼 늘어나고 필드 안에서는 스크롤하지 않습니다(노트·문서 본문).
- `maxLength` · `number | undefined` — 입력할 수 있는 최대 글자 수(UTF-16 단위)입니다. showCount와 함께 쓰면 "길이/최대"로 표시하고, 값이 넘치면 위험 색과 오류 상태로 표시합니다.
- `showCount` · `boolean | undefined` · 기본값 `false` — 필드 안 오른쪽 아래에 글자 수를 표시합니다. 화면 낭독기에는 필드 설명으로 연결합니다.
- `actions` · `ReactNode` — 작성기형: 필드 안 아래 줄 앞쪽에 둘 첨부·언급 같은 컨트롤입니다(Vue는 actions 슬롯). 소비자가 기능을 연결합니다.
- `submitLabel` · `string | undefined` — 작성기형: 지정하면 필드 안 아래 줄 끝에 보내기 버튼을 두고 이 문구를 접근성 이름으로 씁니다. 내용이 비었거나 maxLength를 넘거나 비활성·읽기 전용이면 누를 수 없습니다.
- `onSubmit` · `((value: string) => void) | undefined` — 보내기 버튼이나 웹의 Ctrl/⌘+Enter로 보내기를 요청합니다. 인자는 현재 값이며, 입력을 비우는 것은 소비자가 합니다.
- `submitOn` · `"mod-enter" | "enter"` · 기본값 `"mod-enter"` — 보내기 키입니다. mod-enter는 Ctrl/⌘+Enter, enter는 Enter로 보내고 Shift+Enter로 줄을 바꿉니다. 한글처럼 조합 중인 Enter로는 보내지 않습니다. submit을 받으면 보내기 버튼이 없어도 동작합니다.
- `submitting` · `boolean | undefined` · 기본값 `false` — 보내는 중입니다. 보내기 버튼이 돌고, 끝날 때까지 다시 보내지 않습니다. 웹은 필드에 aria-busy를 둡니다.
- `onValueChange` · `((value: string) => void) | undefined` — 다음 입력·선택값을 전달합니다. 제어값에 반영해야 화면 값이 유지됩니다.
- `disabled` · `boolean | undefined` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `name` · `string | undefined` — 폼 제출 또는 항목 식별에 사용하는 이름입니다.
- `autoFocus` · `boolean | undefined` — 마운트 시 기본 요소에 포커스를 요청합니다.
- `className` · `string | undefined` · 기본값 `""` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `onChange` · `ChangeEventHandler<HTMLTextAreaElement, HTMLTextAreaElement> | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onKeyDown` · `KeyboardEventHandler<HTMLTextAreaElement> | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
- `onClick` · `MouseEventHandler<HTMLTextAreaElement> | undefined` — 기본 웹 요소의 클릭 이벤트를 전달합니다.
- `placeholder` · `string | undefined` — 값이 없을 때 표시할 입력·선택 안내입니다.
- `readOnly` · `boolean | undefined` — 입력값 편집을 막고 읽기·선택을 허용합니다.
- `required` · `boolean | undefined` — 필수 여부를 표시하거나 기본 입력 요소에 전달합니다. 검증 규칙은 소비자가 관리합니다.
- `rows` · `number | undefined` · 기본값 `3` — 처음 표시하는 행 수이자 최소 높이입니다.

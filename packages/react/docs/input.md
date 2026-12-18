# KjunInput

한 줄 입력, 앞뒤 콘텐츠, 지우기와 오류 상태를 표현합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/input?platform=react
- 다른 이름: 입력, 입력창, 텍스트 필드
- 쓰임: 저장 폼

## 동작과 책임

입력값은 소비자가 관리하고 변경 통지에서 갱신합니다. FormGroup은 라벨·설명 맥락만 제공하며 입력값 저장·검증을 대신하지 않습니다. 값은 항상 제어형입니다(defaultValue 없음). KJUN 입력 컨트롤 전체가 같은 규칙을 따릅니다.

## 상태·크기

빈 값·입력 중·focus·읽기 전용·비활성·오류를 구분합니다. clearable과 앞뒤 콘텐츠를 연결하며 오류 상태가 포커스 색상보다 우선합니다.

## 플랫폼 차이

Vue v-model은 null을 빈 필드로 표시하고 숫자 0은 유지합니다. 입력·지우기 이벤트는 문자열을 전달합니다. Vue readOnly·HTML 입력 속성, React onValueChange·readOnly, Native onChangeText·TextInput 속성을 구분합니다. Native의 키보드 종류만으로 값 검증을 보장하지 않습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunInput, KjunFormGroup } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "input": ""
  });
  return (
    <div style={{
      "width": "360px",
      "maxWidth": "100%"
    }}>
      <div
        data-kjun-layout={"form"}
        style={{
          "display": "flex",
          "flexDirection": "column",
          "gap": "20px"
        }}>
        <KjunFormGroup label={"목록 이름"} hint={"동료가 구분할 수 있는 이름을 입력하세요."} error={""}>
          <KjunInput
            value={state.input}
            onValueChange={value => setState(state => ({ ...state, input: value }))}
            size={"md"}
            disabled={false}
            readOnly={false}
            error={false}
            clearable={true}
            placeholder={"예: 장기 보유 자산"} />
        </KjunFormGroup>
      </div>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `variant` · `InputVariant | undefined` · 기본값 `"default"` — plain은 배경, 좌우 테두리, 좌우 여백을 빼서 글자가 주변 글과 같은 선에 놓이게 합니다. 문서 제목이나 메모 본문처럼 화면 자체가 편집 영역인 자리에만 씁니다. 키보드 포커스 링은 유지하고, 오류는 테두리 없이 아래 문구로 표시합니다.
- `value` · `string | number` · 필수 — 소비자가 보유한 입력값입니다. 입력 변경 통지 결과를 이 값에 반영합니다.
- `error` · `boolean | undefined` · 기본값 `false` — 필드를 오류 상태로 표시합니다. 오류 설명과 검증 결과는 소비자가 별도로 제공합니다.
- `errorMessage` · `string | undefined` · 기본값 `""` — 입력 아래 표시할 오류 설명입니다.
- `clearable` · `boolean | undefined` · 기본값 `false` — 값이 있을 때 지우기 버튼을 표시합니다. 숫자 0도 값으로 봅니다. 비활성·읽기 전용이면 나타나지 않습니다.
- `revealable` · `boolean | undefined` · 기본값 `false` — 비밀번호 필드 끝에 ‘보기’ 글자 버튼을 둡니다. 누르면 입력값을 글자로 보이고 ‘숨기기’로 바뀝니다. 두 낱말 중 넓은 폭을 유지해 입력 칸 폭이 흔들리지 않습니다. 버튼 이름은 KjunProvider 문구(revealPasswordLabel·concealPasswordLabel)를 따릅니다. 웹은 type="password", Native는 secureTextEntry일 때만 나타납니다.
- `showCount` · `boolean | undefined` · 기본값 `false` — 필드 끝에 글자 수를 표시합니다. maxLength가 있으면 "길이/최대"로 쓰고, 넘치면 위험 색과 오류 상태로 표시합니다. Textarea와 같은 규칙이며 화면 낭독기에는 필드 설명으로 연결하고 한도에 가까우면 남은 글자 수를 알립니다.
- `prefixIcon` · `string | undefined` — 내용 앞에 표시할 아이콘입니다.
- `suffixIcon` · `string | undefined` — 내용 뒤에 표시할 아이콘입니다.
- `prefix` · `ReactNode` — 값이나 입력 앞에 배치할 내용입니다.
- `suffix` · `ReactNode` — 값이나 입력 뒤에 배치할 내용입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `onClear` · `(() => void) | undefined` — 지우기 행동을 통지합니다.
- `onValueChange` · `((value: string) => void) | undefined` — 다음 입력·선택값을 전달합니다. 제어값에 반영해야 화면 값이 유지됩니다.
- `onEnter` · `(() => void) | undefined` — 조합 중이 아니고 onKeyDown에서 preventDefault로 소비하지 않은 Enter에 한 번 호출합니다. 한글 조합 확정은 제출로 처리하지 않습니다.
- `type` · `HTMLInputTypeAttribute | undefined` — 기본 입력 또는 버튼 요소에 전달할 HTML 동작 유형입니다.
- `disabled` · `boolean | undefined` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `name` · `string | undefined` — 폼 제출 또는 항목 식별에 사용하는 이름입니다.
- `autoFocus` · `boolean | undefined` — 마운트 시 기본 요소에 포커스를 요청합니다.
- `className` · `string | undefined` · 기본값 `""` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `onChange` · `ChangeEventHandler<HTMLInputElement, HTMLInputElement> | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onKeyDown` · `KeyboardEventHandler<HTMLInputElement> | undefined` — 기본 웹 요소의 키보드 이벤트를 전달합니다.
- `onClick` · `MouseEventHandler<HTMLInputElement> | undefined` — 기본 웹 요소의 클릭 이벤트를 전달합니다.
- `max` · `string | number | undefined` — 값 범위의 최댓값입니다.
- `min` · `string | number | undefined` — 값 범위의 최솟값입니다.
- `placeholder` · `string | undefined` — 값이 없을 때 표시할 입력·선택 안내입니다.
- `readOnly` · `boolean | undefined` — 입력값 편집을 막고 읽기·선택을 허용합니다.
- `required` · `boolean | undefined` — 필수 여부를 표시하거나 기본 입력 요소에 전달합니다. 검증 규칙은 소비자가 관리합니다.

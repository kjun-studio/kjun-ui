# KjunFormGroup

라벨·필수 표시·안내·오류를 입력 컨트롤과 연결합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/form-group?platform=react
- 다른 이름: 폼 그룹, 라벨, 입력 설명
- 쓰임: 저장 폼

## 동작과 책임

필드의 라벨·도움말·오류를 묶는 컨테이너입니다. value나 값 변경 이벤트가 없으며 값·disabled·검증은 자식 입력과 소비자가 관리합니다. 텍스트형 입력(Input·Textarea·Select·DatePicker 등)을 위한 그룹입니다. Checkbox·Switch는 자기 label로 이름을 붙이고, 그룹 안에 두면 도움말·오류·필수 상태만 받습니다(웹). labelHidden으로 라벨을 화면에서만 숨길 수 있습니다.

## 상태·크기

label·required·hint·error에 따라 필드 설명을 구성합니다. 오류가 있으면 오류가 도움말 자리를 대신해 필드 높이가 바뀌지 않고, 입력은 그동안 오류만 설명으로 연결합니다.

## 플랫폼 차이

Vue·React는 생략한 id를 생성해 label과 필드를 연결하고, Native는 필드 맥락을 접근성 이름·설명에 사용합니다. 자세한 연결 규칙은 API에서 확인하세요.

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
      <KjunFormGroup label={"내용"} hint={"도움말을 입력에 연결합니다."} required={false} error={""}>
        <KjunInput
          value={state.input}
          onValueChange={value => setState(state => ({ ...state, input: value }))}
          disabled={false}
          error={false}
          clearable={true}
          placeholder={"내용을 입력하세요"} />
      </KjunFormGroup>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `label` · `string | undefined` — 입력의 목적을 설명하는 라벨입니다.
- `id` · `string | undefined` · 기본값 `자동 생성` — 자식 필드와 라벨을 연결할 ID입니다.
- `required` · `boolean | undefined` · 기본값 `false` — 필수 표시와 자식 필드 맥락을 제공합니다.
- `optional` · `boolean | undefined` · 기본값 `false` — 라벨 뒤에 선택 입력 표시를 붙입니다. 문구는 KjunProvider의 locale·messages(optional)를 따르며 required와 함께 주면 required가 우선합니다.
- `error` · `string | undefined` · 기본값 `""` — 오류 메시지입니다. 표시하는 동안 hint 자리를 대신합니다.
- `hint` · `string | undefined` · 기본값 `""` — 입력 도움말입니다.
- `labelHidden` · `boolean | undefined` · 기본값 `false` — 라벨을 화면에서만 숨깁니다. 라벨은 계속 입력의 이름이 됩니다.
- `labelEnd` · `ReactNode` — 라벨 줄 끝에 둘 보조 내용입니다. 글자 수나 "전액" 같은 작은 동작에 씁니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `as` · `FormGroupElement | undefined` · 기본값 `"div"` — "fieldset"이면 여러 선택지(체크박스 여러 개, 라디오, FilterGroup, ButtonGroup)를 한 이름으로 묶습니다.
- `children` · `ReactNode` · 필수 — 필드 맥락을 사용할 입력을 배치합니다.

## 상태 소유

- 입력값·검증·요청·비활성 상태: 소비자가 자식 입력과 업무 코드에서 관리합니다. FormGroup에는 value prop이나 값 변경 이벤트가 없습니다.
- 라벨·도움말·오류 연결: FormGroup이 필드 맥락과 설명 요소를 제공하고 KJUN 입력이 이를 소비합니다.
- 아래 간격: 일반 문서 흐름에서는 마지막 그룹이 아니면 아래에 form itemGap(20px)을 둡니다. KjunStack·KjunInline 바로 안에서는 이 간격 없이 gap만 따릅니다. 앱 CSS의 flex·grid로 나란히 둘 때는 부모 요소에 data-kjun-layout="form"을 붙이면 바로 아래 그룹의 아래 간격이 사라지고 부모 gap만 남습니다.

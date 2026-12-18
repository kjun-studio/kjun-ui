# KjunInput

한 줄 입력, 앞뒤 콘텐츠, 지우기와 오류 상태를 표현합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/input?platform=native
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
import { KjunInput, KjunFormGroup, KjunFormLayout } from "@kjun-ui/native";
import { View } from "react-native";

export default function Example() {
  const [state, setState] = useState({
    "input": ""
  });
  return (
    <View style={{
      "width": 360,
      "maxWidth": "100%"
    }}>
      <KjunFormLayout gap={20}>
        <KjunFormGroup label={"목록 이름"} hint={"동료가 구분할 수 있는 이름을 입력하세요."} error={""}>
          <KjunInput
            value={state.input}
            onChangeText={value => setState(state => ({ ...state, input: value }))}
            size={"md"}
            disabled={false}
            readOnly={false}
            error={false}
            clearable={true}
            placeholder={"예: 장기 보유 자산"} />
        </KjunFormGroup>
      </KjunFormLayout>
    </View>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `string | number` · 필수 — 소비자가 보유한 입력값입니다. 입력 변경 통지 결과를 이 값에 반영합니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `variant` · `InputVariant | undefined` · 기본값 `"default"` — plain은 배경, 좌우 테두리, 좌우 여백을 빼서 글자가 주변 글과 같은 선에 놓이게 합니다. 문서 제목이나 메모 본문처럼 화면 자체가 편집 영역인 자리에만 씁니다. 키보드 포커스 링은 유지하고, 오류는 테두리 없이 아래 문구로 표시합니다.
- `error` · `boolean | undefined` · 기본값 `false` — 필드를 오류 상태로 표시합니다. 오류 설명과 검증 결과는 소비자가 별도로 제공합니다.
- `errorMessage` · `string | undefined` · 기본값 `""` — 입력 아래 표시할 오류 설명입니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `clearable` · `boolean | undefined` · 기본값 `false` — 값이 있을 때 지우기 버튼을 표시합니다. 숫자 0도 값으로 봅니다. 비활성·읽기 전용이면 나타나지 않습니다.
- `revealable` · `boolean | undefined` · 기본값 `false` — 비밀번호 필드 끝에 ‘보기’ 글자 버튼을 둡니다. 누르면 입력값을 글자로 보이고 ‘숨기기’로 바뀝니다. 두 낱말 중 넓은 폭을 유지해 입력 칸 폭이 흔들리지 않습니다. 버튼 이름은 KjunProvider 문구(revealPasswordLabel·concealPasswordLabel)를 따릅니다. 웹은 type="password", Native는 secureTextEntry일 때만 나타납니다.
- `showCount` · `boolean | undefined` · 기본값 `false` — 필드 끝에 글자 수를 표시합니다. maxLength가 있으면 "길이/최대"로 쓰고, 넘치면 위험 색과 오류 상태로 표시합니다. Textarea와 같은 규칙이며 화면 낭독기에는 필드 설명으로 연결하고 한도에 가까우면 남은 글자 수를 알립니다.
- `prefixIcon` · `string | undefined` — 내용 앞에 표시할 아이콘입니다.
- `suffixIcon` · `string | undefined` — 내용 뒤에 표시할 아이콘입니다.
- `prefix` · `ReactNode` — 값이나 입력 앞에 배치할 내용입니다.
- `suffix` · `ReactNode` — 값이나 입력 뒤에 배치할 내용입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `onClear` · `(() => void) | undefined` — 지우기 행동을 통지합니다.
- `containerStyle` · `StyleProp<ViewStyle>` — 입력 바깥 Native 컨테이너의 추가 스타일입니다.
- `children` · `ReactNode` — 기본 콘텐츠 영역에 배치할 요소입니다.
- `style` · `StyleProp<TextStyle>` — 기본 요소에 추가할 플랫폼 스타일입니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `onPress` · `((e: NativeSyntheticEvent<NativeTouchEvent>) => void) | undefined` — Native 요소의 누름 이벤트를 전달합니다.
- `autoFocus` · `boolean | undefined` — 마운트 시 기본 요소에 포커스를 요청합니다.
- `onChangeText` · `((text: string) => void) | undefined` — 입력한 문자열을 전달합니다. 값을 소비자 상태에 반영하세요.
- `placeholder` · `string | undefined` — 값이 없을 때 표시할 입력·선택 안내입니다.
- `readOnly` · `boolean | undefined` — 입력값 편집을 막고 읽기·선택을 허용합니다.

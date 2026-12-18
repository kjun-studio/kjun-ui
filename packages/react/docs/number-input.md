# KjunNumberInput

금액·퍼센트·단위가 붙은 수를 천 단위 구분과 소수 자릿수를 지키며 직접 입력합니다. 버튼은 없습니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/number-input?platform=react
- 다른 이름: 숫자 입력, 금액 입력, 가격 입력, 퍼센트 입력, 단위 입력, Amount, Currency, Percent, NumberInput
- 쓰임: 송금 폼, 설정 폼

## 동작과 책임

값은 그룹 구분 문자가 없는 문자열입니다(빈 값 "", 예 "1250000", "-3.5", "12.50"). format은 기본값 묶음만 고르고 동작은 나누지 않습니다. number는 천 단위 쉼표·정수, amount는 같은 규칙에 앱이 "원"을 suffix로 붙이며, percent는 쉼표 없이 소수 1자리·음수 허용·"%" suffix입니다. 개별 prop(decimals, grouping, allowNegative, prefix, suffix)이 항상 프리셋을 덮습니다. 새 format은 편집 규칙이 다를 때만 늘립니다. 붙는 글자만 다르면 suffix로, 0.125와 12.5% 또는 kg과 lb 같은 값 변환은 앱이 맡습니다. 퍼센트는 보이는 그대로라 화면의 12.5%가 값 "12.5"이고, KjunSignedValue의 format="percent"와 같은 기준입니다. 수량처럼 ±버튼으로 조절하는 값은 KjunQuantityStepper를 고르고, 이 컴포넌트는 금액·비율처럼 버튼 없이 직접 치는 값에 씁니다. 입력과 붙여넣기에서는 숫자·점 하나·허용 시 -만 남기므로 "₩1,234,000원"은 1234000이 됩니다. 빼기 기호(−)와 en dash(–)도 -로 읽습니다. 소수가 없는 필드에서 직접 친 점은 무시하고, 붙여 넣은 값은 첫 점 뒤 소수부를 반올림 없이 버립니다("1,234,000.00" → 1234000). 정수부는 15 - decimals자리까지 받고 한도에서 더 친 숫자는 받지 않으며, 앞자리 0은 지우며, 소수부는 반올림 없이 자릿수에서 잘라 냅니다. 한글 입력 조합 중에는 정리하지 않고 조합이 끝나면 정리합니다. 쉼표 바로 뒤에서 Backspace를 누르면 쉼표 앞 숫자를, 쉼표 바로 앞에서 Delete를 누르면 뒤 숫자를 지웁니다. onValueChange(Vue update:modelValue)는 편집마다 채우지 않은 값을 알리고, Enter·포커스 이탈에서 소수 자릿수를 채운 값(3.5 → 3.50)을 onChangeCommit(Vue change)으로 한 번 더 알립니다. 확정으로 값이 바뀌면 onValueChange로도 보내므로 value는 늘 화면과 같습니다. min·max를 벗어난 값은 편집 중에는 그대로 두고, 확정할 때 오류 상태와 내장 문구("100% 이하로 입력해 주세요")를 보입니다. 값을 고치지는 않으므로 앱이 거부할지 정합니다. 앱이 바꾼 value(편집 중 빠른 금액 버튼 포함)와 바뀐 min·max도 바로 다시 확인합니다. 편집 중에 value가 바뀌면 편집을 끝내고 그 값을 보이며, 초안과 같은 수("12."에 대한 "12")는 무시해 입력을 지킵니다. FormGroup의 error나 error prop이 있으면 그쪽이 우선합니다. readingAid를 켜면 정수부가 1만 이상일 때 입력 바로 아래에 "1억 2,003만 5,000 원" 같은 읽기 문구를 보이고, FormGroup hint는 그 아래 줄에 놓입니다. 퍼센트에서는 꺼집니다. 빠른 금액 버튼(+1만·전액)은 컴포넌트에 넣지 않고 앱이 Button으로 옆에 구성합니다.

## 상태·크기

KjunInput과 같은 크기(sm·md·lg)·모서리·초점·오류·비활성 표현을 그대로 쓰고 새 토큰은 없습니다. 숫자는 숫자 글꼴과 고정폭 숫자로 그리며 align="end"이면 오른쪽(끝)으로 맞춥니다. prefix·suffix는 KjunInput의 앞뒤 장식 자리에 붙습니다. 읽기 문구는 입력 아래 보조 글자 한 줄이며 화면 낭독기에는 aria-describedby로만 연결해 입력 중 계속 읽지 않습니다. 오류 문구는 입력 아래에 오류 색으로 표시하고 FormGroup 오류가 있으면 그 문구로 바뀝니다.

## 플랫폼 차이

웹은 inputMode를 정합니다(음수 허용이면 text, 소수가 있으면 decimal, 아니면 numeric). Native는 keyboardType을 정합니다(음수 허용이면 iOS는 numbers-and-punctuation, Android는 numeric, 아니면 decimal-pad 또는 number-pad). prefix·suffix는 웹이 ReactNode(Vue는 슬롯), Native가 문자열입니다. Escape로 편집을 마지막 확정값으로 되돌리는 동작은 웹과 하드웨어 키보드의 동작이며, 화면 키보드만 있는 Native 기기에는 해당하지 않습니다. Native는 React Native Web에서만 확인했고 기기 키보드·IME는 별도로 확인해야 합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunNumberInput, KjunFormGroup } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "amount": "12480",
    "result": ""
  });
  function commit(value) {
    setState(state => ({ ...state, result: "확정: " + value }));
  }
  return (
    <div>
      <div style={{
        "width": "360px",
        "maxWidth": "100%"
      }}>
        <KjunFormGroup label={"참여 인원"} error={""}>
          <KjunNumberInput
            value={state.amount}
            onValueChange={value => setState(state => ({ ...state, amount: value }))}
            suffix={"명"}
            min={1}
            max={100000}
            disabled={false}
            error={false}
            size={"md"}
            onChangeCommit={commit} />
        </KjunFormGroup>
      </div>
      <output>
        {state.result}
      </output>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `string` · 필수 — 정규화된 값 문자열입니다. 빈 값은 "", 예는 "1250000"·"-3.5"·"12.50"이며 그룹 구분 문자(쉼표)는 없습니다. 퍼센트는 보이는 그대로라 화면의 12.5%가 "12.5"입니다. 편집 중에 앱이 바꾸면 편집을 끝내고 그 값을 보이며, 초안과 같은 수("12."에 대한 "12")는 무시합니다.
- `prefix` · `ReactNode` — 숫자 앞에 붙는 단위 장식입니다. 문자열이 아니면 화면 장식으로만 쓰고 내장 문구에는 붙지 않습니다.
- `suffix` · `ReactNode` — 숫자 뒤에 붙는 단위 장식입니다(예: "원", "kg"). 생략하면 format 프리셋(percent의 "%")을 씁니다. 문자열이면 읽기 문구와 범위 문구에도 붙습니다.
- `readingAid` · `boolean | undefined` · 기본값 `false` — 정수부가 1만 이상일 때 입력 바로 아래에 "1억 2,003만 5,000 원" 같은 읽기 문구를 보입니다. suffix가 문자열이면 공백 뒤에 붙고, percent에서는 꺼집니다. 한국어 메시지에서만 만들며 화면 낭독기에는 aria-describedby로만 연결해 입력 중 계속 읽지 않습니다. FormGroup 도움말은 이 문구 아래 줄입니다.
- `align` · `"start" | "end" | undefined` · 기본값 `"start"` — 숫자의 가로 정렬입니다. end는 숫자를 끝 쪽에 맞춥니다. 금액을 세로로 나열할 때 씁니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — KjunInput과 같은 크기(sm·md·lg)입니다. 높이·글자·모서리가 같습니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 입력을 막고 Tab 순서에서 뺍니다.
- `readOnly` · `boolean | undefined` · 기본값 `false` — 값을 보여 주기만 하고 바꾸지 않습니다. 초점은 받습니다.
- `error` · `boolean | undefined` · 기본값 `false` — 입력 영역을 오류로 표현합니다. 이 값이나 FormGroup 오류가 있으면 범위 밖 내장 문구보다 우선합니다.
- `id` · `string | undefined` — 실제 입력의 ID입니다. 외부 라벨과 명시적으로 연결할 때 사용합니다. FormGroup 안에서는 FormGroup이 정합니다.
- `ariaLabel` · `string | undefined` — 화면 낭독기가 읽는 이름입니다. 보이는 라벨이 없을 때 필요하며, FormGroup 라벨이 있으면 생략합니다.
- `placeholder` · `string | undefined` — 값이 비었을 때 보이는 안내 문구입니다. 값을 대신하지 않습니다.
- `name` · `string | undefined` — 폼 제출용 숨은 input의 이름입니다. 쉼표 없이 소수 자릿수를 채운 값("1250000", "12.50")을 제출하고, 비활성이면 제출하지 않습니다.
- `onValueChange` · `((value: string) => void) | undefined` — 값 변경을 소비자에게 알립니다.
- `onChangeCommit` · `((value: string) => void) | undefined` — 편집이 확정됐음을 알립니다.
- `className` · `string | undefined` — 루트(kjun-number-input)에 더할 클래스입니다.
- `style` · `CSSProperties | undefined` — 루트에 더할 인라인 스타일입니다.
- `format` · `NumberInputFormat | undefined` · 기본값 `"number"` — 기본값 묶음을 고릅니다. number는 천 단위 쉼표·정수, amount는 같은 규칙에 앱이 suffix를 지정하는 금액, percent는 쉼표 없이 소수 1자리·음수 허용·"%"입니다. 동작은 갈라지지 않고 아래 개별 prop이 항상 프리셋을 덮습니다.
- `decimals` · `number | undefined` — 소수 자릿수 상한(0~6의 정수)입니다. 확정할 때 이 자릿수까지 0으로 채웁니다(3.5 → 3.50). 생략하면 format 프리셋(number·amount 0, percent 1)을 씁니다.
- `grouping` · `boolean | undefined` — 정수부에 천 단위 쉼표를 보입니다. 값에는 쉼표가 들어가지 않습니다. 생략하면 format 프리셋(percent만 false)을 씁니다.
- `allowNegative` · `boolean | undefined` — 음수를 받습니다. 허용하면 텍스트 어디에 -가 있어도 음수로 보고, 허용하지 않으면 -를 무시합니다. 생략하면 format 프리셋(percent만 true)을 씁니다. 음수를 받는 입력은 웹 inputMode가 text, Native 키보드가 iOS는 numbers-and-punctuation, Android는 numeric입니다.
- `min` · `number | undefined` — 허용하는 최솟값입니다.
- `max` · `number | undefined` — 허용하는 최댓값입니다.
- `step` · `number | undefined` — 값이 놓이는 단위입니다(예: 색온도 100).

## 상태 소유

- 값은 그룹 구분 문자가 없는 문자열입니다(빈 값 "", 예 "1250000", "-3.5", "12.50"). format은 기본값 묶음만 고르고 동작은 나누지 않습니다. number는 천 단위 쉼표·정수, amount는 같은 규칙에 앱이 "원"을 suffix로 붙이며, percent는 쉼표 없이 소수 1자리·음수 허용·"%" suffix입니다. 개별 prop(decimals, grouping, allowNegative, prefix, suffix)이 항상 프리셋을 덮습니다. 새 format은 편집 규칙이 다를 때만 늘립니다. 붙는 글자만 다르면 suffix로, 0.125와 12.5% 또는 kg과 lb 같은 값 변환은 앱이 맡습니다. 퍼센트는 보이는 그대로라 화면의 12.5%가 값 "12.5"이고, KjunSignedValue의 format="percent"와 같은 기준입니다. 수량처럼 ±버튼으로 조절하는 값은 KjunQuantityStepper를 고르고, 이 컴포넌트는 금액·비율처럼 버튼 없이 직접 치는 값에 씁니다. 입력과 붙여넣기에서는 숫자·점 하나·허용 시 -만 남기므로 "₩1,234,000원"은 1234000이 됩니다. 빼기 기호(−)와 en dash(–)도 -로 읽습니다. 소수가 없는 필드에서 직접 친 점은 무시하고, 붙여 넣은 값은 첫 점 뒤 소수부를 반올림 없이 버립니다("1,234,000.00" → 1234000). 정수부는 15 - decimals자리까지 받고 한도에서 더 친 숫자는 받지 않으며, 앞자리 0은 지우며, 소수부는 반올림 없이 자릿수에서 잘라 냅니다. 한글 입력 조합 중에는 정리하지 않고 조합이 끝나면 정리합니다. 쉼표 바로 뒤에서 Backspace를 누르면 쉼표 앞 숫자를, 쉼표 바로 앞에서 Delete를 누르면 뒤 숫자를 지웁니다. onValueChange(Vue update:modelValue)는 편집마다 채우지 않은 값을 알리고, Enter·포커스 이탈에서 소수 자릿수를 채운 값(3.5 → 3.50)을 onChangeCommit(Vue change)으로 한 번 더 알립니다. 확정으로 값이 바뀌면 onValueChange로도 보내므로 value는 늘 화면과 같습니다. min·max를 벗어난 값은 편집 중에는 그대로 두고, 확정할 때 오류 상태와 내장 문구("100% 이하로 입력해 주세요")를 보입니다. 값을 고치지는 않으므로 앱이 거부할지 정합니다. 앱이 바꾼 value(편집 중 빠른 금액 버튼 포함)와 바뀐 min·max도 바로 다시 확인합니다. 편집 중에 value가 바뀌면 편집을 끝내고 그 값을 보이며, 초안과 같은 수("12."에 대한 "12")는 무시해 입력을 지킵니다. FormGroup의 error나 error prop이 있으면 그쪽이 우선합니다. readingAid를 켜면 정수부가 1만 이상일 때 입력 바로 아래에 "1억 2,003만 5,000 원" 같은 읽기 문구를 보이고, FormGroup hint는 그 아래 줄에 놓입니다. 퍼센트에서는 꺼집니다. 빠른 금액 버튼(+1만·전액)은 컴포넌트에 넣지 않고 앱이 Button으로 옆에 구성합니다.
- 웹은 inputMode를 정합니다(음수 허용이면 text, 소수가 있으면 decimal, 아니면 numeric). Native는 keyboardType을 정합니다(음수 허용이면 iOS는 numbers-and-punctuation, Android는 numeric, 아니면 decimal-pad 또는 number-pad). prefix·suffix는 웹이 ReactNode(Vue는 슬롯), Native가 문자열입니다. Escape로 편집을 마지막 확정값으로 되돌리는 동작은 웹과 하드웨어 키보드의 동작이며, 화면 키보드만 있는 Native 기기에는 해당하지 않습니다. Native는 React Native Web에서만 확인했고 기기 키보드·IME는 별도로 확인해야 합니다.

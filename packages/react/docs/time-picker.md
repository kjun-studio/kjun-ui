# KjunTimePicker

시·분(·초) 칸이나 한 줄 버튼에서 휠을 열어, 또는 페이지에 펼친 휠로 하루 안의 시각을 입력합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/time-picker?platform=react
- 다른 이름: 시간 선택, 시분초, 초 단위
- 쓰임: 설정 폼

## 동작과 책임

value는 HH:mm 또는 HH:mm:ss와 null입니다. layout="auto"(기본)는 마우스 화면에서 팝오버, 터치 화면과 Native 기기에서 아래 시트로 휠을 엽니다. 팝오버·시트의 휠은 초안이라 확인을 눌러야 값이 바뀌고, 취소·Esc·바깥 누름은 값을 그대로 둡니다. ‘지금’은 현재 시각을 분 간격에 맞춰 휠만 옮깁니다. layout="inline"은 필드 없이 휠을 펼쳐 두고 열이 멈출 때마다 값을 바꿉니다. 칸(trigger="segments")에 초점을 두고 숫자를 치면 그 값을 바로 고르고, 더 이어질 수 없으면 다음 칸으로 넘어갑니다(예: 1·4 → 14시, 분 간격이 15면 3·0 → 30분). 두 자리 사이 간격이 1초를 넘으면 새로 시작합니다. ↑↓는 칸 값을 한 단계씩 바꾸고, 오전/오후 칸은 a·p로 바꿉니다. 칸을 누르거나 Enter·Space를 누르면 그 단위 열에 초점을 둔 휠이 열립니다. 휠에서는 ←→로 열을 옮기고 ↑↓·PageUp·PageDown·Home·End로 돌리며 Enter로 확정합니다. id를 주면 FormGroup 없이 바깥 <label for>가 첫 칸을 가리킵니다(웹).

## 상태·크기

칸 필드는 시각 폭만 차지하며 block이면 부모 너비를 채웁니다. 시·분·초 칸은 숫자 두 자리에 양옆 4px만 두고 6px 콜론으로 이어져 한 시각으로 읽히고, 첫 값은 다른 필드의 값과 같은 위치에서 시작합니다. 빈 칸은 --로 표시합니다. 하나의 배경을 공유하고 초점과 열린 휠은 Input과 같은 안쪽 테두리, 키보드 초점은 안쪽 링, 오류는 오류 테두리로 표시합니다. 휠이 열려 있는 동안에는 휠에서 고치는 열의 칸이 진한 면으로 표시되고 ←→로 열을 옮기면 함께 옮겨집니다. 오른쪽 끝에는 값이 있으면 지우기 아이콘을, 비어 있거나 비활성이면 시계 아이콘을 둡니다. 지운 뒤 첫 칸으로 초점이 이동합니다. trigger="button"은 ‘오전 9:30’처럼 읽히는 DatePicker 모양의 필드입니다. 휠은 44px 줄 다섯 개(220px) 높이, 열 64px 폭이며 가운데 띠(팝오버·시트는 진한 면, inline은 surface 면)가 고른 시각이고 위아래로 흐려집니다. 숫자 열 사이에는 필드처럼 콜론이 놓여 띠가 ‘09:30’으로 읽힙니다. 시·분·초 열은 끝없이 돌고 오전/오후 열만 양 끝에서 멈춥니다. min·max 밖의 시각은 흐린 글자로 남고, 그곳에 멈추면 가장 가까운 허용 시각으로 돌아갑니다. 분·초 간격과 같은 날짜 안의 min·max를 지원합니다. 날짜·시간대·자정 너머 범위는 처리하지 않습니다.

## 플랫폼 차이

웹은 CSS scroll-snap 스크롤 열, Native는 snapToInterval ScrollView 열로 같은 휠을 그립니다. 팝오버는 DatePicker와 같은 떠 있는 패널, 시트는 아래 Drawer입니다. Native 기기에서는 숫자 입력 대신 휠을 쓰고, 휠 열은 스크린리더의 증감 동작(adjustable)으로 바꿉니다. 시스템 시간 선택기는 사용하지 않습니다. Native는 RN Web에서만 확인했습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunTimePicker, KjunFormGroup } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "time": null,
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
        <KjunFormGroup label={"알림 시각"} error={""}>
          <KjunTimePicker
            value={state.time}
            onValueChange={value => setState(state => ({ ...state, time: value }))}
            precision={"minute"}
            minuteStep={1}
            secondStep={1}
            disabled={false}
            error={false}
            clearable={true}
            size={"md"}
            block={false}
            ariaLabel={"알림 시각"}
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

- `value` · `string | null` · 필수 — 분 단위는 HH:mm, 초 단위는 HH:mm:ss이며 비어 있으면 null입니다. 날짜·시간대는 포함하지 않습니다.
- `precision` · `TimePrecision | undefined` · 기본값 `"minute"` — minute는 시·분, second는 시·분·초를 제공합니다.
- `min` · `string | undefined` — 선택할 수 있는 가장 이른 시각입니다.
- `max` · `string | undefined` — 선택할 수 있는 가장 늦은 시각입니다.
- `minuteStep` · `number | undefined` · 기본값 `1` — 분 선택지의 간격입니다. 1~59의 정수이며 0분부터 시작합니다.
- `secondStep` · `number | undefined` · 기본값 `1` — 초 선택지의 간격입니다. 1~59의 정수이며 0초부터 시작합니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 이 컴포넌트의 사용자 입력 또는 주 행동을 막습니다. 별도 자식 컨트롤의 비활성은 직접 연결합니다.
- `error` · `boolean | undefined` · 기본값 `false` — 입력 영역을 오류로 표현합니다. 검증과 오류 설명은 소비자가 제공합니다.
- `clearable` · `boolean | undefined` · 기본값 `true` — 값이 있을 때 선택한 시각을 null로 바꾸는 지우기 버튼을 표시합니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 공개된 크기 중 하나를 선택합니다. Native 상호작용 영역은 최소 터치 크기를 확보합니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨이 부족한 경우 사용할 접근성 이름입니다. ListRow에서는 누르는 행·링크 행의 이름이 되며, 금액처럼 화면 낭독기가 함께 읽어야 할 값을 넣습니다.
- `hourCycle` · `12 | 24` · 기본값 `24` — 시계 방식입니다. 24는 00~23시, 12는 오전/오후 칸과 1~12시를 보입니다.
- `layout` · `"auto" | "popover" | "sheet" | "inline"` · 기본값 `"auto"` — 휠을 여는 방식입니다.
- `trigger` · `"segments" | "button"` · 기본값 `layout이 sheet면 "button", 그 밖에는 "segments"` — 휠을 여는 필드의 모양입니다. inline에서는 쓰지 않습니다.
- `readOnly` · `boolean | undefined` · 기본값 `false` — 시각을 보여 주기만 하고 바꾸지 않습니다. 칸은 초점을 받지만 휠을 열지 않고 지우기 버튼도 숨깁니다. inline 휠은 움직이지 않습니다.
- `name` · `string | undefined` — 폼 제출용 숨은 input의 이름입니다. 비어 있으면 빈 문자열을 제출합니다.
- `id` · `string | undefined` — 첫 칸(button 필드면 그 버튼)의 id입니다. FormGroup 없이 바깥 <label for>가 첫 구간을 가리킬 때 씁니다. 생략하면 FormGroup의 id를 씁니다.
- `block` · `boolean | undefined` · 기본값 `false` — 부모의 전체 너비를 채웁니다. 기본값 false는 시각 폭만 차지합니다.
- `onValueChange` · `((value: string | null) => void) | undefined` — 값 변경을 소비자에게 요청합니다.
- `onChangeCommit` · `((value: string | null) => void) | undefined` — 변경 조작이 완료됐음을 알립니다.

## 상태 소유

- value는 HH:mm 또는 HH:mm:ss와 null입니다. layout="auto"(기본)는 마우스 화면에서 팝오버, 터치 화면과 Native 기기에서 아래 시트로 휠을 엽니다. 팝오버·시트의 휠은 초안이라 확인을 눌러야 값이 바뀌고, 취소·Esc·바깥 누름은 값을 그대로 둡니다. ‘지금’은 현재 시각을 분 간격에 맞춰 휠만 옮깁니다. layout="inline"은 필드 없이 휠을 펼쳐 두고 열이 멈출 때마다 값을 바꿉니다. 칸(trigger="segments")에 초점을 두고 숫자를 치면 그 값을 바로 고르고, 더 이어질 수 없으면 다음 칸으로 넘어갑니다(예: 1·4 → 14시, 분 간격이 15면 3·0 → 30분). 두 자리 사이 간격이 1초를 넘으면 새로 시작합니다. ↑↓는 칸 값을 한 단계씩 바꾸고, 오전/오후 칸은 a·p로 바꿉니다. 칸을 누르거나 Enter·Space를 누르면 그 단위 열에 초점을 둔 휠이 열립니다. 휠에서는 ←→로 열을 옮기고 ↑↓·PageUp·PageDown·Home·End로 돌리며 Enter로 확정합니다. id를 주면 FormGroup 없이 바깥 <label for>가 첫 칸을 가리킵니다(웹).
- 웹은 CSS scroll-snap 스크롤 열, Native는 snapToInterval ScrollView 열로 같은 휠을 그립니다. 팝오버는 DatePicker와 같은 떠 있는 패널, 시트는 아래 Drawer입니다. Native 기기에서는 숫자 입력 대신 휠을 쓰고, 휠 열은 스크린리더의 증감 동작(adjustable)으로 바꿉니다. 시스템 시간 선택기는 사용하지 않습니다. Native는 RN Web에서만 확인했습니다.

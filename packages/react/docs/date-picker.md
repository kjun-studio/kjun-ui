# KjunDatePicker

허용 날짜 범위 안에서 날짜 문자열을 선택합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/date-picker?platform=react
- 다른 이름: 날짜, 달력, 날짜 선택

## 동작과 책임

YYYY-MM-DD 문자열을 value에 연결합니다. min·max로 선택 범위를 정하고 저장·업무 유효성 검증은 소비자가 수행합니다.

## 상태·크기

빈 값·선택 날짜·비활성·읽기 전용·오류 상태를 구분합니다. 달력은 16px 제목과 40px 날짜 칸을 쓰고 숫자는 16px 600입니다. 오늘은 옅은 강조색 알약, 선택한 날은 강조색의 둥근 사각형(숫자 800)으로 표시하며 테두리 링은 그리지 않습니다. 일요일은 danger, 토요일은 info 색이고 markSunday·markSaturday로 끕니다. 앞뒤 달 날짜는 투명도 0.2로 흐리게, min·max 밖 날짜는 흐린 취소선으로 보이며 고를 수 없고, 범위 끝에서는 이전·다음 달 버튼이 비활성입니다. 제목을 누르면 월 격자로, 한 번 더 누르면 12년 격자로 바뀌어 먼 날짜로 빠르게 이동합니다. 아래 줄의 '오늘'은 오늘이 범위 안일 때만 누를 수 있고, clearable이면 '날짜 지우기'를 함께 둡니다. 날짜 이름은 '2026년 9월 12일 토요일'처럼 읽습니다.

## 플랫폼 차이

세 플랫폼 모두 같은 KJUN 달력을 엽니다. 웹은 필드를 누르거나 ↓ 키로 열고, 달력 안에서 방향키(하루·한 주), Home·End(주의 처음·끝), PageUp·PageDown(한 달, Shift와 함께 한 해)으로 이동한 뒤 Enter로 고릅니다. 날짜를 직접 타이핑하지는 않습니다. Vue v-model·change와 React·Native onValueChange·onChange를 사용합니다. 달력을 앱에서 열고 닫으려면 open·onOpenChange(Vue v-model:open)를 연결합니다. 연도를 고르면 초점은 보이는 달의 월 칸으로 옮겨 갑니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunDatePicker, KjunFormGroup } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "date": "2026-09-12"
  });
  return (
    <div style={{
      "width": "360px",
      "maxWidth": "100%"
    }}>
      <KjunFormGroup label={"시작일"} hint={"목록을 사용하기 시작할 날짜를 선택하세요."} error={""}>
        <KjunDatePicker
          value={state.date}
          onValueChange={value => setState(state => ({ ...state, date: value }))}
          min={"2026-09-01"}
          max={"2026-09-30"}
          ariaLabel={"시작일"}
          size={"md"}
          disabled={false}
          error={false} />
      </KjunFormGroup>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `string` · 필수 — 현재 선택 날짜입니다. YYYY-MM-DD 문자열이며 비어 있으면 빈 문자열입니다.
- `onValueChange` · `((value: string) => void) | undefined` — 다음 입력·선택값을 전달합니다. 제어값에 반영해야 화면 값이 유지됩니다.
- `onChange` · `((value: string) => void) | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `size` · `"sm" | "md" | "lg" | undefined` — 이 컴포넌트의 크기 규격을 선택합니다.
- `clearable` · `boolean | undefined` · 기본값 `false` — 값이 있을 때 달력 아이콘 앞에 지우기 버튼을 보입니다. 누르면 빈 문자열로 바꿉니다. 버튼 이름은 KjunProvider 문구(clearDate)를 따릅니다.
- `placeholder` · `string | undefined` — 값이 없을 때 표시할 입력·선택 안내입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `error` · `boolean | undefined` — 필드를 오류 상태로 표시합니다. 오류 설명과 검증 결과는 소비자가 별도로 제공합니다.
- `disabled` · `boolean | undefined` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `readOnly` · `boolean | undefined` — 값을 보여 주기만 하고 달력을 열지 않습니다.
- `min` · `string | undefined` — 선택 가능한 가장 이른 날짜(YYYY-MM-DD)입니다. 그보다 앞선 날짜는 흐린 취소선으로 보이고 고를 수 없습니다.
- `max` · `string | undefined` — 선택 가능한 가장 늦은 날짜(YYYY-MM-DD)입니다. 그보다 뒤의 날짜는 흐린 취소선으로 보이고 고를 수 없습니다.
- `id` · `string | undefined` — 트리거 버튼의 id입니다. 바깥 <label for>와 연결할 때 쓰며, 생략하면 FormGroup의 id를 씁니다.
- `name` · `string | undefined` — 폼 제출용 숨은 input의 이름입니다. DatePicker는 날짜, DateRangePicker는 'start/end' 문자열을 제출합니다.
- `open` · `boolean` — 달력이 열려 있는지 앱이 정합니다(Vue는 v-model:open). 생략하면 필드가 직접 관리합니다. 주면 onOpenChange에서 값을 바꿔야 열리고 닫히며, disabled면 열리지 않습니다.
- `onOpenChange` · `(open: boolean) => void` — 트리거·Escape·바깥 누르기·날짜 확정으로 열림 상태가 바뀌어야 할 때 호출합니다.
- `weekStart` · `0 | 1 | 2 | 3 | 4 | 5 | 6` · 기본값 `0` — 주의 첫 요일입니다. 0은 일요일, 1은 월요일입니다. 요일 머리글과 Home·End 이동이 함께 바뀝니다.
- `markSunday` · `boolean | undefined` · 기본값 `true` — 일요일을 danger 역할로 칠합니다. 한국 달력 관례를 따르는 기본값이며, 끄면 일요일도 다른 요일과 같은 색입니다.
- `markSaturday` · `boolean | undefined` · 기본값 `true` — 토요일을 info 역할로 칠합니다. 끄면 토요일도 다른 요일과 같은 색입니다.
- `isDateUnavailable` · `(iso: string) => boolean` — min·max 안에서 고를 수 없는 날짜(휴일·마감일 등)를 앱이 알려 줍니다. 그런 날은 흐린 취소선으로 보이고, 방향키로는 지나갈 수 있지만 고를 수 없습니다. 기간은 이런 날을 가로지를 수 없어 그 너머를 고르면 거기서 새 기간을 시작합니다.

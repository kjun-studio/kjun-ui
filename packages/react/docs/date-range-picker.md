# KjunDateRangePicker

하나의 달력에서 시작일과 종료일을 골라 기간을 입력합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/date-range-picker?platform=react
- 다른 이름: 기간, 기간 선택, 날짜 범위, 시작일 종료일

## 동작과 책임

{ start, end } 값을 YYYY-MM-DD 문자열로 연결합니다. 첫 번째로 고른 날이 시작일, 두 번째가 종료일이 되며(먼저 고른 날보다 앞이면 순서를 바꿉니다) '적용'을 눌러야 값이 바뀝니다. 달력을 닫으면 고르던 기간은 버립니다. minDays·maxDays로 기간 길이(양 끝 포함 일수)를 정하면 시작일을 고른 동안 길이를 벗어나는 날이 흐려지고, 그런 날을 누르면 거기서 새 기간을 시작합니다.

## 상태·크기

빈 값·기간 선택·비활성·읽기 전용·오류 상태를 구분합니다. 시작·종료일은 강조색의 둥근 사각형, 그 사이는 옅은 강조 띠로 잇고 띠의 양 끝은 사각형 모서리에 맞춥니다. 띠가 주의 첫날·마지막 날에서 끊길 때는 칸 경계에서 멈추고 날짜 칸과 같은 반지름으로 둥글게 닫습니다. 기간 안의 오늘은 알약 없이 숫자만 강조색으로 그립니다. 필드는 '2026. 09. 08. – 09. 16.'처럼 같은 해의 연도를 한 번만 씁니다. 아래 줄은 '날짜 지우기'와 '적용'이며, 시작일과 종료일이 모두 있어야 적용할 수 있습니다. 길이 제한이 있으면 시작일을 고른 동안 '날짜 지우기' 자리에 '최대 7일까지 고를 수 있어요' 같은 안내가 보이고, 길이를 벗어나는 날은 숫자를 투명도 0.32로 흐리게 그립니다. 날짜 위 프리셋은 글자만 보이고 고른 프리셋만 옅은 회색(secondary) 채움에 굵게 표시하며, 묶음은 '빠른 선택'으로 읽습니다. 아래 줄은 구분선 없이 간격으로만 나눕니다.

## 플랫폼 차이

달력과 키보드 동작은 DatePicker와 같습니다. Vue는 v-model·change, React·Native는 onValueChange·onChange로 { start, end }를 받습니다. 웹의 name은 'start/end' 문자열로 제출합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunDateRangePicker, KjunFormGroup } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "range": {
      "start": "2026-09-08",
      "end": "2026-09-16"
    }
  });
  return (
    <div style={{
      "width": "360px",
      "maxWidth": "100%"
    }}>
      <KjunFormGroup label={"사용 기간"} hint={"목록을 공유할 기간을 선택하세요."} error={""}>
        <KjunDateRangePicker
          value={state.range}
          onValueChange={value => setState(state => ({ ...state, range: value }))}
          min={"2026-09-01"}
          max={"2026-10-31"}
          ariaLabel={"사용 기간"}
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

- `value` · `{ start: string; end: string }` · 필수 — 현재 기간입니다. 시작일·종료일을 YYYY-MM-DD 문자열로 담고, 비어 있으면 빈 문자열입니다.
- `onValueChange` · `((value: DateRange) => void) | undefined` — 다음 입력·선택값을 전달합니다. 제어값에 반영해야 화면 값이 유지됩니다.
- `onChange` · `((value: DateRange) => void) | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `presets` · `{ label: string; value: { start: string; end: string } }[]` — 날짜 위에 칩으로 보이는 미리 정한 기간입니다(예: 최근 7일). 누르면 초안 기간이 바뀌고 적용으로 확정합니다. 순서가 뒤집히거나 범위를 벗어난 값은 정리해서 씁니다.
- `autoApply` · `boolean | undefined` · 기본값 `false` — 두 번째 날짜를 고르는 즉시 확정하고 닫습니다. 적용 버튼은 보이지 않습니다.
- `minDays` · `number` — 고를 수 있는 가장 짧은 기간(양 끝 포함 일수)입니다. 시작일을 고른 동안 더 짧아지는 날은 흐리게 보이고, 누르면 그 날에서 새 기간을 시작합니다. 바닥에 길이 안내가 보입니다.
- `maxDays` · `number` — 고를 수 있는 가장 긴 기간(양 끝 포함 일수)입니다. 시작일을 고른 동안 더 길어지는 날은 흐리게 보이고, 누르면 그 날에서 새 기간을 시작합니다. 바닥에 길이 안내가 보입니다. value와 presets에는 적용하지 않습니다.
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

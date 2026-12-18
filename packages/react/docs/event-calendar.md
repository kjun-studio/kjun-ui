# KjunEventCalendar

일정이 있는 한 달 또는 한 주를 보여 주는 달력입니다. 요일 줄과 날짜 칸만 그리고, 날짜 아래에는 앱이 넘긴 표시(점·아이콘·막대)를 그립니다.

- 분류: Data Display (데이터 표현)
- 문서: https://ui.kjun.dev/components/event-calendar?platform=react
- 다른 이름: 일정 달력, 캘린더, 월간 달력, 주간 달력, 스케줄, Event calendar, Calendar
- 쓰임: 모바일 화면 구성

## 동작과 책임

완전 제어형입니다. 앱이 month(YYYY-MM)나 week(그 주의 아무 날)와 value(고른 날, 없으면 null)를 넘기고, 달·주를 바꾸려는 요청은 onMonthChange·onWeekChange로 받아 값을 바꿉니다. 이 콜백을 주지 않으면 화면은 바뀌지 않습니다. 제목(예: 2026년 11월)과 이전·다음 버튼은 컴포넌트가 그리지 않으므로 화면이 제목 줄을 만들고 버튼으로 month를 바꿉니다. 제목과 다음·이전 값은 함께 내보내는 kjunCalendarPeriod.title·step으로 구합니다. 일정을 받는 동안 loading을 켜면 오늘과 다른 달을 뺀 날의 숫자가 흐려지고, today로 서버 시각 등 앱이 정한 오늘을 넘길 수 있습니다. 날짜를 누르면 onSelect(iso)를 알리며 고르기를 풀지는 앱이 정합니다. 한 달 보기에서 다른 달 날짜를 누르면 onSelect 다음에 그 달로 onMonthChange를 부릅니다. marks(iso)는 날짜마다 spans·icon·dots·count를 돌려주고 표시 색은 앱이 정합니다. 여러 날 막대는 날마다 spans의 첫 항목만 그리므로, 일정이 겹치는 날에도 같은 일정을 그 기간 내내 첫 항목으로 넘겨야 막대가 끊기지 않습니다. isHoliday(iso)는 true나 휴일 이름을 돌려주며 숫자를 danger 색으로 그리고 이름은 읽기 이름에 넣습니다. onDayLongPress를 주면 길게 누르기가 켜지고, 주지 않으면 관련 동작이 모두 꺼집니다.

## 상태·크기

한 달 보기는 항상 6주를 그려 달을 넘겨도 높이가 변하지 않고, 한 주 보기는 다른 달 날짜도 흐리게 하지 않습니다. 칸은 폭을 7등분해 쓰고 높이는 49px입니다. 오늘은 brand 알약에 onBrand 글자이고, 고른 날은 숫자와 표시를 함께 감싸는 active 색 둥근 사각형이며 숫자가 800입니다. 오늘을 고르면 active 색 사각형 안에 알약이 놓입니다. 테두리와 외곽선은 없습니다. 일요일과 휴일은 danger, 토요일은 info 색이며 markSunday·markSaturday로 끕니다. 지난 날은 기본으로 흐리게 하지 않아 어느 달로 넘겨도 그 달 날짜는 진하게 보입니다. dimPast를 켜면 오늘 이전 날의 숫자와 점·아이콘을 흐리게 하고 막대는 흐리게 하지 않습니다. 다른 달 날짜는 투명도 0.2이고 그 칸의 막대는 0.45입니다. 표시는 지름 5px 점 최대 3개, 11px 아이콘 하나, 높이 5px 막대 하나입니다. 막대는 숫자 바로 아래(1px)에 밑줄처럼 놓이고, 점·아이콘은 막대가 있는 날에는 막대 아래에, 없는 날에는 막대 자리(숫자 바로 아래)에 놓이며, count는 읽기 이름에만 쓰입니다. 달·주가 바뀌면 140ms 밀려 나가고 220ms 들어오며 동작 줄이기 설정에서는 바로 바뀝니다. 날짜 이름은 '2026년 11월 10일 화요일, 임시 휴일, 일정 1개'처럼 읽고, 기기에서는 오늘 칸에 '오늘'이 붙습니다.

## 플랫폼 차이

웹은 날짜 칸이 버튼이고 한 칸만 Tab 대상입니다. 화살표, Home·End, PageUp·PageDown으로 칸 사이를 옮기며 보이는 달(주)을 벗어나면 onMonthChange(onWeekChange)를 부르고 포커스가 따라갑니다. 길게 누르기는 터치로 길게 누르기, 마우스 오른쪽 클릭, 키보드 Shift+Enter이며 Enter는 날짜 고르기입니다. 터치 스와이프는 지원하지만 마우스 끌기는 달을 바꾸지 않습니다. Native는 눌러서 고르고 가로 스와이프로 달·주를 바꾸며, 길게 누르기를 화면 낭독기의 동작으로도 알립니다. Native 웹 미리보기도 웹과 같은 키보드 이동과 Shift+Enter를 받고 마우스 끌기는 무시합니다. 기기에서는 오늘 칸의 읽기 이름에 '오늘'이 붙습니다. Vue 3는 v-model(고른 날), v-model:month, v-model:week와 @select를 쓰고, 길게 누르기는 @day-long-press입니다. Native는 RN Web에서만 확인했습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { kjunCalendarPeriod, KjunEventCalendar, KjunText, KjunButton } from "@kjun-ui/react";

// Each event passes its own color; an event that spans days keeps the same bar across its whole period.
const events = [
  { start: "2026-11-03", end: "2026-11-03", color: "var(--kjun-success)" },
  { start: "2026-11-08", end: "2026-11-08", color: "var(--kjun-brand)" },
  { start: "2026-11-08", end: "2026-11-08", color: "var(--kjun-warning)" },
  { start: "2026-11-10", end: "2026-11-10", color: "var(--kjun-brand)", icon: "heart" },
  { start: "2026-11-12", end: "2026-11-14", color: "var(--kjun-warning)", bar: true },
];
const holidays = { "2026-11-05": "임시 휴일" };

export default function Example() {
  const [state, setState] = useState({
    "month": "2026-11",
    "picked": null
  });
  function marksOf(iso) {
    const onDay = events.filter(event => event.start <= iso && iso <= event.end);
    const bar = onDay.find(event => event.bar);
    const icon = onDay.find(event => event.icon);
    return {
      spans: bar ? [{ color: bar.color, start: bar.start, end: bar.end }] : undefined,
      icon: icon ? { name: icon.icon, color: icon.color } : undefined,
      dots: [...onDay.filter(event => !event.bar && !event.icon).map(event => event.color)],
      count: onDay.length,
    };
  }
  function holidayOf(iso) {
    return holidays[iso] ?? false;
  }
  function pick(iso) {
    setState(state => ({ ...state, picked: iso }));
  }
  function previousMonth() {
    setState(state => ({ ...state, month: kjunCalendarPeriod.step("month", state.month, -1) }));
  }
  function nextMonth() {
    setState(state => ({ ...state, month: kjunCalendarPeriod.step("month", state.month, 1) }));
  }
  return (
    <div>
      <div style={{
        "display": "flex",
        "alignItems": "center",
        "justifyContent": "space-between"
      }}>
        <KjunButton
          variant={"ghost"}
          shape={"circle"}
          prefixIcon={"chevron-left"}
          ariaLabel={"이전 달"}
          onClick={previousMonth} />
        <KjunText variant={"cardTitle"}>
          {kjunCalendarPeriod.title("month", state.month)}
        </KjunText>
        <KjunButton
          variant={"ghost"}
          shape={"circle"}
          prefixIcon={"chevron-right"}
          ariaLabel={"다음 달"}
          onClick={nextMonth} />
      </div>
      <KjunEventCalendar
        month={state.month}
        onMonthChange={value => setState(state => ({ ...state, month: value }))}
        value={state.picked}
        onSelect={pick}
        marks={marksOf}
        isHoliday={holidayOf} />
      <KjunText tone={"secondary"}>
        {"고른 날: " + (state.picked || "없음")}
      </KjunText>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `view` · `"month" | "week"` · 기본값 `"month"` — 한 달 전체(month) 또는 한 주(week)를 그립니다. 한 달 보기는 항상 6주를 그려 달을 넘겨도 높이가 변하지 않고, 한 주 보기는 다른 달 날짜를 흐리게 하지 않습니다.
- `month` · `string` — 보여 줄 달(YYYY-MM)입니다. 제어 값이며 없거나 형식이 틀리면 이번 달입니다. 제목과 이전·다음 버튼은 컴포넌트가 그리지 않으므로 앱이 제목 줄을 만들고 버튼으로 이 값을 바꿉니다. 제목과 다음·이전 값은 함께 내보내는 kjunCalendarPeriod로 구할 수 있습니다.
- `onMonthChange` · `((month: string) => void) | undefined` — 다른 달을 보여 달라고 요청합니다.
- `week` · `string` — 한 주 보기에서 보여 줄 주입니다. 그 주의 아무 날(YYYY-MM-DD)이며 weekStart에 맞춰 그 주의 첫날로 정리하고, 없으면 이번 주입니다. 제어 값입니다. 날짜 칸 묶음은 그 주의 첫날과 끝날로 읽습니다(예: 2026년 11월 29일 – 12월 5일).
- `onWeekChange` · `((week: string) => void) | undefined` — 다른 주를 보여 달라고 요청합니다.
- `value` · `string | null` · 기본값 `null` — 고른 날(YYYY-MM-DD)입니다. null이면 아무것도 고르지 않은 상태로 그립니다. 날짜를 눌러도 값은 앱이 바꾸며, 고르기를 풀지도 앱이 정합니다.
- `onSelect` · `((iso: string) => void) | undefined` — 누른 날을 알립니다.
- `onDayLongPress` · `((iso: string) => void) | undefined` — 날짜를 길게 눌렀음을 알립니다.
- `dayLongPressLabel` · `string` — 길게 누르기가 무슨 동작인지 화면 낭독기에 알리는 문구입니다(예: "이날 약속 추가"). onDayLongPress가 있을 때만 쓰입니다.
- `marks` · `(iso: string) => DayMarks | undefined` — 날짜마다 칸 아래에 그릴 표시를 돌려줍니다. 없으면 undefined를 돌려줍니다.
- `isHoliday` · `(iso: string) => string | boolean` — 휴일이면 숫자를 danger 색으로 그립니다.
- `dimPast` · `boolean` · 기본값 `false` — 켜면 오늘 이전 날의 숫자와 점·아이콘을 투명도 0.45로 흐리게 합니다. 빨강·파랑 숫자는 0.7입니다. 여러 날 막대는 흐리게 하지 않습니다(다른 달 날짜의 막대만 0.45).
- `weekStart` · `0 | 1 | 2 | 3 | 4 | 5 | 6` · 기본값 `0` — 주의 첫 요일입니다. 0은 일요일, 1은 월요일입니다. 요일 줄과 한 주 보기의 시작, 키보드 Home·End가 함께 바뀝니다.
- `markSunday` · `boolean` · 기본값 `true` — 일요일을 danger 역할로 칠합니다. 끄면 일요일도 다른 요일과 같은 색입니다. 휴일은 이 값과 상관없이 danger입니다.
- `markSaturday` · `boolean` · 기본값 `true` — 토요일을 info 역할로 칠합니다. 끄면 토요일도 다른 요일과 같은 색입니다.
- `today` · `string` — 앱이 정한 오늘(YYYY-MM-DD)입니다. 서버 시각이나 다른 시간대를 쓸 때 넘깁니다. 오늘 알약, 지난 날 흐림, month·week가 없을 때의 기본 달(주), 키보드 시작 칸이 이 날을 따릅니다. 없거나 형식이 틀리면 기기의 오늘입니다.
- `loading` · `boolean` · 기본값 `false` — 앱이 그 달(주)의 일정을 아직 받는 중임을 알립니다. 오늘·다른 달 날짜를 뺀 날의 숫자를(dimPast를 켜면 이미 흐린 지난 날도 그대로) 지난 날과 같은 투명도 0.45(빨강·파랑 0.7)로 흐리고 날짜 칸 묶음을 aria-busy로 알립니다. 새 요소는 그리지 않고, 넘긴 표시는 그대로 그리며, 날짜는 계속 누를 수 있습니다. 일정을 받으면 false로 돌립니다.
- `swipeable` · `boolean` · 기본값 `true` — 가로로 넘겨 달(주)을 바꿉니다. 가로 이동이 20을 넘고 세로 이동의 2배보다 클 때만 잡아 바깥 세로 스크롤과 다투지 않습니다. 웹(Native 웹 미리보기 포함)에서는 터치 입력만 잡고 마우스 끌기는 달을 바꾸지 않습니다. 달을 바꾸려는 요청은 onMonthChange·onWeekChange로 알립니다.
- `className` · `string | undefined` — 루트에 KJUN 클래스 뒤로 더할 클래스입니다. 바깥 여백·배치에 씁니다.
- `style` · `CSSProperties | undefined` — 루트에 더할 스타일입니다. 바깥 여백·배치에 씁니다.
- `id` · `string | undefined` — 루트 요소의 id입니다. 레이블이나 앵커가 달력을 가리킬 때 씁니다.

## 상태 소유

- 완전 제어형입니다. 앱이 month(YYYY-MM)나 week(그 주의 아무 날)와 value(고른 날, 없으면 null)를 넘기고, 달·주를 바꾸려는 요청은 onMonthChange·onWeekChange로 받아 값을 바꿉니다. 이 콜백을 주지 않으면 화면은 바뀌지 않습니다. 제목(예: 2026년 11월)과 이전·다음 버튼은 컴포넌트가 그리지 않으므로 화면이 제목 줄을 만들고 버튼으로 month를 바꿉니다. 제목과 다음·이전 값은 함께 내보내는 kjunCalendarPeriod.title·step으로 구합니다. 일정을 받는 동안 loading을 켜면 오늘과 다른 달을 뺀 날의 숫자가 흐려지고, today로 서버 시각 등 앱이 정한 오늘을 넘길 수 있습니다. 날짜를 누르면 onSelect(iso)를 알리며 고르기를 풀지는 앱이 정합니다. 한 달 보기에서 다른 달 날짜를 누르면 onSelect 다음에 그 달로 onMonthChange를 부릅니다. marks(iso)는 날짜마다 spans·icon·dots·count를 돌려주고 표시 색은 앱이 정합니다. 여러 날 막대는 날마다 spans의 첫 항목만 그리므로, 일정이 겹치는 날에도 같은 일정을 그 기간 내내 첫 항목으로 넘겨야 막대가 끊기지 않습니다. isHoliday(iso)는 true나 휴일 이름을 돌려주며 숫자를 danger 색으로 그리고 이름은 읽기 이름에 넣습니다. onDayLongPress를 주면 길게 누르기가 켜지고, 주지 않으면 관련 동작이 모두 꺼집니다.
- 웹은 날짜 칸이 버튼이고 한 칸만 Tab 대상입니다. 화살표, Home·End, PageUp·PageDown으로 칸 사이를 옮기며 보이는 달(주)을 벗어나면 onMonthChange(onWeekChange)를 부르고 포커스가 따라갑니다. 길게 누르기는 터치로 길게 누르기, 마우스 오른쪽 클릭, 키보드 Shift+Enter이며 Enter는 날짜 고르기입니다. 터치 스와이프는 지원하지만 마우스 끌기는 달을 바꾸지 않습니다. Native는 눌러서 고르고 가로 스와이프로 달·주를 바꾸며, 길게 누르기를 화면 낭독기의 동작으로도 알립니다. Native 웹 미리보기도 웹과 같은 키보드 이동과 Shift+Enter를 받고 마우스 끌기는 무시합니다. 기기에서는 오늘 칸의 읽기 이름에 '오늘'이 붙습니다. Vue 3는 v-model(고른 날), v-model:month, v-model:week와 @select를 쓰고, 길게 누르기는 @day-long-press입니다. Native는 RN Web에서만 확인했습니다.

## 관련 타입

### DayMarks

marks가 돌려주는 날짜 하나의 표시입니다.

- `spans` · `DaySpan[] | undefined` — 여러 날에 걸친 막대입니다. 첫 항목만 그리므로 겹치는 일정은 같은 일정을 기간 내내 첫 항목으로 넘깁니다.
- `icon` · `{ name: string; color: string } | undefined` — 점 앞에 그릴 11px 아이콘입니다.
- `dots` · `string[] | undefined` — 점의 색 배열입니다. 지름 5px로 최대 3개를 그립니다.
- `count` · `number | undefined` — 일정 수입니다. 화면에는 그리지 않고 읽기 이름에만 씁니다.

### kjunCalendarPeriod

컴포넌트와 함께 내보내는 함수 묶음입니다. 달력은 제목 줄과 이전·다음 버튼을 그리지 않으므로 앱이 이것으로 제목과 다음 값을 구합니다. key는 달(YYYY-MM)이나 그 주의 아무 날(YYYY-MM-DD)입니다.

- `step(view, key, delta, weekStart?)` · `(view: "month" | "week", key: string, delta: number, weekStart?: 0–6) => string` — delta만큼 떨어진 달(YYYY-MM)이나 그 주의 첫날(YYYY-MM-DD)을 돌려줍니다. month·week에 그대로 넘깁니다.
- `title(view, key, options?)` · `(view, key, { locale?: string; weekStart?: 0–6 }) => string` — 달력이 날짜 칸 묶음을 읽는 이름과 같은 제목입니다. 예: 2026년 11월, 한 주는 2026년 11월 29일 – 12월 5일. locale을 주면 Intl로 씁니다(KjunProvider와 같은 값).

### DaySpan

막대 하나입니다. 시작·끝 날과 주의 양 끝만 모서리를 둥글게 그립니다.

- `color` · `string` — 막대 색입니다.
- `start` · `string` — 시작 날(YYYY-MM-DD)입니다.
- `end` · `string` — 끝 날(YYYY-MM-DD)입니다. 시작 날보다 앞서면 그리지 않습니다.

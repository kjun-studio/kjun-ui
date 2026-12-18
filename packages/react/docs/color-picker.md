# KjunColorPicker

색 버튼을 눌러 여는 패널에서 견본, 채도·명도 영역, 색상·투명도 슬라이더, HEX 입력으로 색을 고릅니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/color-picker?platform=react
- 다른 이름: 색 선택, 컬러 피커, 색상 선택, 견본 색, Color picker
- 쓰임: 설정 폼

## 동작과 책임

값은 대문자 #RRGGBB이고 alpha를 켜면 항상 #RRGGBBAA, 색 없음은 null입니다. onValueChange(Vue update:modelValue)는 드래그 중에도 계속, onChangeCommit(Vue change)은 손을 떼거나 견본·키·스포이드로 고를 때, HEX·% 칸은 Enter나 포커스 이탈 때 한 번 알립니다(입력 도중에는 값만 바뀝니다). 견본은 하나의 라디오 묶음이라 화살표로 옮기면 바로 고르고, 채도·명도 영역은 화살표 1%·Shift 10%, 색상·투명도는 슬라이더 키로 조절합니다. HEX는 6자리(alpha면 8자리)가 다 차면 바로 반영하고 #3B8 같은 짧은 형식은 Enter나 포커스 이탈 때 펼칩니다. 회색까지 내려도 색상(hue)을 잃지 않습니다. recentColors를 주면 견본 아래 ‘최근 사용 색’ 줄을 그리고, 새 값으로 패널을 닫을 때 그 값을 맨 앞에 둔 다음 목록(최대 8개)을 onRecentColorsChange(Vue v-model:recentColors)로 알립니다. 패널이 열려 있는 동안에는 줄 순서가 바뀌지 않습니다. 견본에 이미 있는 색은 최근 줄에서 빼고 그리며(앱 목록에는 남습니다), 두 줄이 함께 보이면 각각 캡션(‘견본 색’, ‘최근 사용 색’)을 붙입니다. label을 준 견본을 고르면 트리거에 이름을 먼저, 코드를 흐린 색으로 뒤에 보여 주고, 웹에서는 견본에 마우스를 올리면 이름이 뜹니다. inline 패널은 닫히지 않으므로 최근 사용 색이 고르기를 마칠 때마다(견본·손 뗌·HEX 확정) 앞으로 옮겨지고, 최근 줄에서 고른 색은 줄을 그대로 둡니다. 열린 패널은 FormGroup 라벨(없으면 ariaLabel)을 이름으로 갖는 dialog입니다.

## 상태·크기

옵션 swatches·custom·alpha·input·clearable을 섞어 씁니다. 패널은 240px(터치 화면은 트리거 폭, 최대 360px), 안쪽 여백 12px, 영역 높이 160px, 견본은 한 줄 8칸 고정·8px 간격(칸은 20px 정사각형, 체크 14px)입니다. 영역·트랙·입력·견본은 같은 폭으로 줄을 맞추고, 손잡이는 끝에서 반 칸 안쪽에서 멈춰 영역·트랙 밖으로 나가지 않습니다. 직접 조절하는 부분은 촘촘히(영역 12px, 색상·투명도 사이 8px), 견본 묶음 앞은 20px 띄웁니다. 영역 모서리는 입력 칸과 같은 10px입니다. HEX·% 칸에는 흐린 #과 %를 붙이고, 스포이드는 채움 없는 아이콘 버튼입니다. 값이 없으면 영역에 손잡이 대신 안내 문구를, HEX 칸에 RRGGBB 자리 표시를 둡니다. ‘색 없음’ 칸의 사선은 오류 색이 아닌 흐린 글자 색입니다. 견본 색과 값은 앱이 정하고, 패키지가 직접 그리는 색은 영역·색상·투명도 그라데이션뿐입니다. 체크무늬는 surface·border 역할 색입니다. 선택된 견본과 키보드 초점은 같은 brand 링 하나로 그리고, 선택된 견본에는 체크를 더합니다. 영역·슬라이더의 초점은 손잡이 둘레 링입니다. 트리거 크기는 Input과 같은 sm·md·lg입니다. variant="swatch"는 툴바용으로 input 높이와 같은 정사각 버튼(sm 32·md 40·lg 48)에 색 칩만 두고, icon을 함께 주면 채움 없는 버튼에 아이콘과 그 아래 16×3px 색 막대를 그립니다(hover·열림 때만 채움). inline은 트리거 없이 240px 패널을 페이지 흐름에 바로 놓습니다. 떠 있는 레이어가 아니므로 테두리·그림자 대신 input 채움과 12px 모서리를 쓰고, 그 위의 HEX·% 칸은 surface 채움으로 구분합니다.

## 플랫폼 차이

세 플랫폼 모두 DatePicker처럼 필드 아래 떠 있는 패널로 엽니다. 웹은 포인터 캡처로, Native는 PanResponder로 끌고 그라데이션과 체크무늬는 react-native-svg로 그립니다. Native 기기에서는 화살표 키 대신 스크린리더 동작으로 바꿉니다. 영역은 위아래 쓸기로 채도, 동작 메뉴의 ‘명도 올리기·내리기’로 명도를 바꿉니다. 스포이드(eyeDropper)는 브라우저 EyeDropper가 있을 때만 그리므로 웹은 Chromium 데스크톱, Native는 RN Web에서만 보이고 기기에서는 그리지 않습니다. Native는 터치 기준이라 패널이 트리거 폭을 따라 넓어지고(최대 360px) 색상·투명도 트랙 사이를 20px로 벌려 손가락이 닿는 높이를 넓힙니다. 웹도 터치 화면(pointer: coarse)에서는 같습니다. Native는 RN Web에서만 확인했습니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunColorPicker, KjunFormGroup } from "@kjun-ui/react";

export default function Example() {
  const [state, setState] = useState({
    "color": "#3B82F6",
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
        <KjunFormGroup label={"라벨 색"} error={""}>
          <KjunColorPicker
            value={state.color}
            onValueChange={value => setState(state => ({ ...state, color: value }))}
            swatches={[
              "#EF4444",
              "#F97316",
              "#EAB308",
              "#22C55E",
              "#14B8A6",
              "#3B82F6",
              "#8B5CF6",
              "#EC4899",
              "#64748B",
              "#111111"
            ]}
            custom={false}
            alpha={false}
            input={false}
            clearable={true}
            eyeDropper={false}
            disabled={false}
            error={false}
            size={"md"}
            ariaLabel={"라벨 색"}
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

- `value` · `string | null | undefined` — 대문자 #RRGGBB(alpha면 #RRGGBBAA)이고 색 없음은 null입니다. 짧은 형식·소문자도 받아 정규화합니다.
- `defaultValue` · `string | null | undefined` · 기본값 `null` — 제어하지 않을 때의 시작 값입니다. 생략하면 색 없음(null)에서 시작합니다.
- `onValueChange` · `((value: string | null) => void) | undefined` — 값 변경을 알립니다.
- `onChangeCommit` · `((value: string | null) => void) | undefined` — 한 번의 선택이 끝났음을 알립니다.
- `swatches` · `ColorSwatchInput[] | undefined` — 앱이 고를 수 있게 내놓는 색 목록입니다. 문자열 또는 { value, label }이며 label이 없으면 HEX를 읽습니다. label을 준 견본을 고르면 트리거에 이름을 먼저, 코드를 뒤에 보여 주고 웹에서는 견본에 마우스를 올리면 이름이 뜹니다. 형식이 틀린 항목은 빼고 개발 모드에서 한 번 경고합니다.
- `custom` · `boolean | undefined` · 기본값 `false` — 채도·명도 영역과 색상 슬라이더를 켭니다. 회색까지 내려도 색상(hue)을 잃지 않습니다.
- `alpha` · `boolean | undefined` · 기본값 `false` — 투명도 슬라이더와 % 입력을 켭니다. 켜면 값은 항상 #RRGGBBAA이고, 끄면 들어온 값의 투명도를 버립니다.
- `input` · `boolean | undefined` · 기본값 `false` — HEX 입력을 켭니다. 칸 앞에 흐린 #, 투명도 칸 뒤에 %를 붙이고 값이 없으면 RRGGBB를 자리 표시로 둡니다. 6자리(alpha면 8자리)가 다 차면 값에 바로 반영하고, 확정은 Enter나 포커스 이탈 때 한 번 알립니다. #3B8 같은 짧은 형식은 그때 펼치고, 틀린 값은 되돌립니다.
- `clearable` · `boolean | undefined` · 기본값 `false` — 견본 맨 앞에 ‘색 없음’ 칸(흐린 사선)을 둡니다. 고르면 값이 null이 됩니다. HEX 칸을 비우고 확정해도 같습니다.
- `recentColors` · `ColorSwatchInput[] | undefined` — 앱이 보관하는 최근 사용 색입니다. 문자열 또는 { value, label }이며, 주면 견본 아래 ‘최근 사용 색’ 줄(최대 8칸)을 그립니다. 견본에 이미 있는 색은 줄에서 빼고 그리며(앱 목록에는 남습니다), 남는 색이 없으면 줄을 그리지 않습니다. 두 줄이 함께 보이면 각각 캡션을 붙입니다. 새 값으로 패널을 닫을 때 다음 목록을 알리므로 앱이 저장해서 다시 넘겨 주세요. Vue는 v-model:recentColors입니다.
- `onRecentColorsChange` · `((colors: string[]) => void) | undefined` — 다음 최근 사용 색 목록을 알립니다.
- `eyeDropper` · `boolean | undefined` · 기본값 `false` — HEX 칸 앞에 화면에서 색을 고르는 스포이드 아이콘 버튼(채움 없음)을 둡니다. 브라우저에 EyeDropper가 있을 때(Chromium 데스크톱, Native는 RN Web)만 그리고 다른 곳에서는 그리지 않습니다. 고른 색은 바로 확정하고, alpha면 현재 투명도를 유지합니다.
- `open` · `boolean | undefined` — 제어할 때의 패널 열림 상태입니다.
- `defaultOpen` · `boolean | undefined` · 기본값 `false` — 제어하지 않을 때 처음부터 패널을 열어 둡니다.
- `onOpenChange` · `((open: boolean) => void) | undefined` — 패널 열림 상태의 변경을 알립니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 트리거 크기입니다. Input과 같은 sm·md·lg(32·40·48px)입니다.
- `placeholder` · `string | undefined` — 값이 없을 때 트리거 문구입니다. 기본값은 ‘색 선택’입니다.
- `ariaLabel` · `string | undefined` — 트리거 이름입니다. 현재 값(예: #3B82F6, 투명도 80%)을 이름 뒤에 붙여 읽습니다. FormGroup 안에서는 라벨이 이름을 정합니다.
- `error` · `boolean | undefined` — 오류 상태를 표시하고 aria-invalid를 붙입니다.
- `disabled` · `boolean | undefined` — 트리거를 비활성으로 두고 패널을 열지 않습니다.
- `readOnly` · `boolean | undefined` — 값을 보여 주기만 하고 패널을 열지 않습니다. name이 있으면 폼 제출에는 포함됩니다.
- `id` · `string | undefined` — 트리거 버튼의 ID입니다. 바깥 <label for>와 연결할 때 씁니다.
- `name` · `string | undefined` — 폼 제출용 숨은 input의 이름입니다. 색 없음이면 빈 문자열을 제출합니다.
- `inline` · `boolean | undefined` · 기본값 `false` — 트리거 없이 240px 패널을 페이지 흐름에 바로 놓습니다. 설정 화면처럼 늘 펼쳐 둘 때 씁니다. 떠 있는 레이어가 아니므로 테두리·그림자 대신 input 채움과 12px 모서리를 쓰고, 패널 이름은 FormGroup 라벨이나 ariaLabel입니다. open·size·placeholder·variant·renderTrigger는 쓰지 않습니다. 닫히지 않으므로 최근 사용 색은 고르기를 마칠 때마다(견본·손 뗌·HEX 확정) 앞으로 옮기고, 최근 줄에서 고른 색은 줄을 그대로 둡니다.
- `variant` · `"field" | "swatch" | undefined` · 기본값 `"field"` — "field"(기본)는 Input 모양 트리거입니다. "swatch"는 툴바용으로 input 높이와 같은 정사각 버튼(sm 32·md 40·lg 48)에 색 칩만 둡니다. 이름은 ariaLabel과 현재 값으로 읽습니다.
- `icon` · `string | undefined` — variant="swatch"와 함께 쓰는 아이콘 이름입니다. 주면 채움 없는 버튼에 아이콘과 그 아래 16×3px 색 막대를 그려 글자 색 같은 도구 버튼이 됩니다. hover와 열림 때만 채움이 생깁니다.
- `renderTrigger` · `((state: { value: string | null; open: boolean; }) => ReactNode) | undefined` — 트리거 안 내용을 직접 그립니다. ({ value, open })를 받습니다. 버튼과 접근성 이름은 KJUN이 계속 맡습니다.
- `className` · `string | undefined` — 바깥 요소에 더할 클래스입니다.
- `style` · `CSSProperties | undefined` — 바깥 요소에 더할 스타일입니다.

## 상태 소유

- 값은 대문자 #RRGGBB이고 alpha를 켜면 항상 #RRGGBBAA, 색 없음은 null입니다. onValueChange(Vue update:modelValue)는 드래그 중에도 계속, onChangeCommit(Vue change)은 손을 떼거나 견본·키·스포이드로 고를 때, HEX·% 칸은 Enter나 포커스 이탈 때 한 번 알립니다(입력 도중에는 값만 바뀝니다). 견본은 하나의 라디오 묶음이라 화살표로 옮기면 바로 고르고, 채도·명도 영역은 화살표 1%·Shift 10%, 색상·투명도는 슬라이더 키로 조절합니다. HEX는 6자리(alpha면 8자리)가 다 차면 바로 반영하고 #3B8 같은 짧은 형식은 Enter나 포커스 이탈 때 펼칩니다. 회색까지 내려도 색상(hue)을 잃지 않습니다. recentColors를 주면 견본 아래 ‘최근 사용 색’ 줄을 그리고, 새 값으로 패널을 닫을 때 그 값을 맨 앞에 둔 다음 목록(최대 8개)을 onRecentColorsChange(Vue v-model:recentColors)로 알립니다. 패널이 열려 있는 동안에는 줄 순서가 바뀌지 않습니다. 견본에 이미 있는 색은 최근 줄에서 빼고 그리며(앱 목록에는 남습니다), 두 줄이 함께 보이면 각각 캡션(‘견본 색’, ‘최근 사용 색’)을 붙입니다. label을 준 견본을 고르면 트리거에 이름을 먼저, 코드를 흐린 색으로 뒤에 보여 주고, 웹에서는 견본에 마우스를 올리면 이름이 뜹니다. inline 패널은 닫히지 않으므로 최근 사용 색이 고르기를 마칠 때마다(견본·손 뗌·HEX 확정) 앞으로 옮겨지고, 최근 줄에서 고른 색은 줄을 그대로 둡니다. 열린 패널은 FormGroup 라벨(없으면 ariaLabel)을 이름으로 갖는 dialog입니다.
- 세 플랫폼 모두 DatePicker처럼 필드 아래 떠 있는 패널로 엽니다. 웹은 포인터 캡처로, Native는 PanResponder로 끌고 그라데이션과 체크무늬는 react-native-svg로 그립니다. Native 기기에서는 화살표 키 대신 스크린리더 동작으로 바꿉니다. 영역은 위아래 쓸기로 채도, 동작 메뉴의 ‘명도 올리기·내리기’로 명도를 바꿉니다. 스포이드(eyeDropper)는 브라우저 EyeDropper가 있을 때만 그리므로 웹은 Chromium 데스크톱, Native는 RN Web에서만 보이고 기기에서는 그리지 않습니다. Native는 터치 기준이라 패널이 트리거 폭을 따라 넓어지고(최대 360px) 색상·투명도 트랙 사이를 20px로 벌려 손가락이 닿는 높이를 넓힙니다. 웹도 터치 화면(pointer: coarse)에서는 같습니다. Native는 RN Web에서만 확인했습니다.

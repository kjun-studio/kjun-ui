# KjunCombobox

입력한 조건에 맞는 옵션을 검색하고 선택합니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/combobox?platform=react
- 다른 이름: 검색, 자동완성, 콤보박스
- 쓰임: 검색 필터

## 동작과 책임

검색어 초안과 확정한 옵션 값을 구분합니다. 검색 통지는 후보 요청·자유 입력 처리에 활용하고 선택값은 value에 반영합니다.

## 상태·크기

목록을 열면 모든 옵션과 현재 선택 체크를 보여 주고, 입력한 뒤부터 label 접두·포함·searchKeys 순으로 거릅니다. loading이면 검색 중 행을, 결과가 없으면 빈 결과 문구를 표시합니다. clearable·disabled·error를 구분하며 비활성 옵션은 선택할 수 없습니다.

## 플랫폼 차이

Vue v-model·change·search와 React·Native의 해당 콜백을 연결합니다. Native에서는 팝업 내부 입력으로 검색을 이어갑니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunCombobox, KjunFormGroup } from "@kjun-ui/react";

const options = [
  {
    "value": "a",
    "label": "한빛테크"
  },
  {
    "value": "b",
    "label": "그린에너지",
    "disabled": true
  },
  {
    "value": "c",
    "label": "오로라모빌리티"
  }
];

export default function Example() {
  const [state, setState] = useState({
    "combo": null
  });
  return (
    <div style={{
      "width": "360px",
      "maxWidth": "100%"
    }}>
      <KjunFormGroup label={"자산 선택"} hint={"자산 이름을 입력해 후보를 찾아보세요."} error={""}>
        <KjunCombobox
          value={state.combo}
          onValueChange={value => setState(state => ({ ...state, combo: value }))}
          options={options}
          ariaLabel={"자산 선택"}
          clearable={true}
          size={"md"}
          disabled={false}
          loading={false}
          error={false} />
      </KjunFormGroup>
    </div>
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `value` · `OptionValue | null` · 필수 — 선택된 옵션의 실제 값입니다. 숫자 0도 유효한 선택값입니다. 검색 초안은 선택을 확정할 때만 value 변경으로 통지하고, Escape·바깥 클릭·필드 이탈로 닫으면 기존 선택 라벨을 표시합니다. 지우면 null을 전달합니다.
- `options` · `T[] | undefined` · 기본값 `[]` — 검색 후보입니다. 같은 선택값·라벨을 가진 옵션 객체를 다시 만들어도 검색 초안을 유지합니다. 선택값이나 선택 라벨이 바뀌면 표시값을 동기화합니다.
- `placeholder` · `string | undefined` — 값이 없을 때 표시할 입력·선택 안내입니다.
- `ariaLabel` · `string | undefined` — 시각적 라벨과 별도로 접근성 이름을 제공합니다.
- `labelKey` · `string | undefined` · 기본값 `"label"` — 옵션에서 라벨을 읽을 필드 이름입니다.
- `valueKey` · `string | undefined` · 기본값 `"value"` — 옵션에서 실제 선택값을 읽을 필드 이름입니다.
- `filterFn` · `((option: T, query: string) => boolean) | undefined` — 검색 일치 판정을 대신합니다. 주면 순위를 매기지 않고 원래 순서를 유지합니다. 서버에서 받은 후보를 그대로 보이려면 () => true를 넘깁니다.
- `searchKeys` · `string[] | undefined` · 기본값 `[]` — label 외에 검색할 옵션 필드입니다. 목록을 연 뒤 입력하면 label이 검색어로 시작하는 항목, label에 포함된 항목, 이 필드에 포함된 항목 순으로 정렬합니다. 입력 전에는 모든 옵션을 보여 줍니다.
- `size` · `"sm" | "md" | "lg" | undefined` · 기본값 `"md"` — 이 컴포넌트의 크기 규격을 선택합니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 사용자 입력·선택·실행을 막는 비활성 상태입니다.
- `error` · `boolean | undefined` · 기본값 `false` — 필드를 오류 상태로 표시합니다. 오류 설명과 검증 결과는 소비자가 별도로 제공합니다.
- `clearable` · `boolean | undefined` · 기본값 `false` — 현재 값을 지우는 동작을 제공합니다.
- `emptyText` · `string | undefined` — 데이터나 검색 결과가 없을 때 표시할 문구입니다.
- `loading` · `boolean | undefined` · 기본값 `false` — 후보를 불러오는 중입니다. 목록 자리에 검색 중 행을 보여 주고 옵션 선택과 Enter를 막습니다. onSearch로 후보를 받아 올 때 씁니다.
- `renderOption` · `((option: T, selected: boolean) => ReactNode) | undefined` — 옵션 내용을 바꿉니다. 두 번째 인자는 현재 선택된 옵션인지 여부이며, 선택 표시 체크는 함께 그려집니다.
- `onValueChange` · `((v: OptionValue | null) => void) | undefined` — 다음 입력·선택값을 전달합니다. 제어값에 반영해야 화면 값이 유지됩니다.
- `onChange` · `((v: OptionValue | null) => void) | undefined` — 값 변경 또는 기본 요소의 change 이벤트를 전달합니다. 인자 타입을 확인하세요.
- `onSearch` · `((v: string) => void) | undefined` — 변경된 검색어를 전달합니다. 외부 데이터 필터링은 소비자가 수행합니다.
- `onClear` · `(() => void) | undefined` — 지우기 행동을 통지합니다.
- `returnFocus` · `FocusReturn | undefined` — 옵션을 고르거나 Escape로 닫을 때 초점을 옮길 요소입니다. 입력 중 목록이 닫히거나 입력에서 벗어날 때는 입력에 그대로 둡니다. 웹 전용입니다.

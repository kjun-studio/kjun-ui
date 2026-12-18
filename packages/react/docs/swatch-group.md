# KjunSwatchGroup

원형 또는 사각 견본에서 색, 이미지, 아이콘, 이모지 또는 짧은 글자 하나를 고릅니다.

- 분류: Inputs (입력과 선택)
- 문서: https://ui.kjun.dev/components/swatch-group?platform=react
- 다른 이름: 색 고르기, 색상 팔레트, 이모지 고르기, Swatch, Color palette
- 쓰임: 아바타 배경색 고르기, 포인트 색 고르기, 이모지 고르기

## 동작과 책임

미리 정한 후보 중 하나를 고를 때 사용합니다. 양의 정수 columns로 열 수를 정하면 그룹 폭을 균등하게 나누고 줄 간격을 열 간격과 맞춥니다. 열 수를 생략하거나 견본과 링이 들어갈 폭이 부족하면 자동으로 줄바꿈합니다. 폭이 넓어지면 지정한 열 수로 돌아갑니다. 웹에서는 Tab으로 선택된 견본 또는 첫 활성 견본에 진입하고, 방향키로 비활성 견본을 건너뛰며 선택을 옮깁니다. 견본 뒤의 추가 버튼에 초점이 있을 때 버튼이 사라지면 선택된 활성 견본 또는 첫 활성 견본으로 초점이 옮겨갑니다. 펼침 상태와 추가할 후보는 앱에서 관리하세요. 임의의 색을 직접 입력해야 할 때는 ColorPicker를 사용합니다.

## 상태·크기

기본 크기는 md(40px)이며 sm(32px)과 lg(48px)를 고를 수 있습니다. 모양은 원형이 기본이며 shape="square"는 sm 8px, md 10px, lg 12px 모서리의 사각형입니다. 선택된 견본은 ColorPicker 견본과 같은 brand 색 바깥 링으로, 키보드 초점은 focus ring 색 링으로 표시합니다. hover하면 견본과 추가 버튼에 흐린 링이 생기고, 누르는 동안 흐려집니다. 내용은 아이콘, 짧은 글자, 이미지, 선택 체크 순으로 표시합니다. 이미지 견본은 이미지를 가리지 않도록 체크 없이 링으로만 선택을 표시합니다. 그룹 전체 또는 개별 견본을 비활성화할 수 있습니다. 추가 버튼은 기본으로 점선 테두리이며 add.variant="filled"면 테두리 없이 secondary로 채웁니다. 추가 버튼은 그룹의 disabled가 true일 때만 비활성화됩니다.

## 플랫폼 차이

React·Native는 value와 onValueChange로 선택을 연결하고 add.onPress로 추가 요청을 받습니다. Vue 3는 v-model과 add 이벤트를 사용합니다. Native Web도 웹 방향키 탐색을 지원합니다. Native는 실제 기기에서 별도로 확인해야 합니다.

## 기본 사용법

```jsx
import { useState } from "react";
import { KjunSwatchGroup } from "@kjun-ui/react";

const swatches = [
  {
    "value": "peach",
    "label": "복숭아색",
    "color": "#F6BFAE"
  },
  {
    "value": "rose",
    "label": "장밋빛",
    "color": "#EAA7BA",
    "disabled": true
  },
  {
    "value": "butter",
    "label": "버터색",
    "color": "#F1DA98"
  },
  {
    "value": "lime",
    "label": "연둣빛",
    "color": "#D0E3A7"
  },
  {
    "value": "mint",
    "label": "민트색",
    "color": "#A8DCCC"
  },
  {
    "value": "sky",
    "label": "하늘색",
    "color": "#AED8F0"
  },
  {
    "value": "blue",
    "label": "푸른색",
    "color": "#AABFE8"
  },
  {
    "value": "lilac",
    "label": "라일락색",
    "color": "#C8B6E9"
  },
  {
    "value": "sand",
    "label": "모래색",
    "color": "#D9C7B4"
  },
  {
    "value": "stone",
    "label": "회색",
    "color": "#BDC5CB"
  }
];

export default function Example() {
  const [state, setState] = useState({
    "swatch": "peach"
  });
  return (
    <KjunSwatchGroup
      options={swatches}
      ariaLabel={"아바타 배경색"}
      columns={5}
      value={state.swatch}
      onValueChange={value => setState(state => ({ ...state, swatch: value }))} />
  );
}
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `options` · `readonly KjunSwatchOption[]` · 필수 — 색·아이콘·짧은 글자로 표시할 견본입니다. 각 견본의 value는 그룹 안에서 고유해야 합니다.
- `value` · `string | null | undefined` — 앱이 제어하는 견본의 value입니다. null이면 선택이 없으며, 생략하면 내부 상태를 사용합니다.
- `defaultValue` · `string | null | undefined` · 기본값 `null` — 앱이 선택값을 제어하지 않을 때 처음 선택할 견본의 value입니다.
- `onValueChange` · `((value: string) => void) | undefined` — 선택 요청을 전달합니다.
- `ariaLabel` · `string` · 필수 — 화면 낭독기에 그룹의 선택 목적을 전하는 이름입니다.
- `size` · `SwatchSize | undefined` · 기본값 `"md"` — 견본과 추가 버튼의 지름입니다. sm은 32px, md는 40px, lg는 48px입니다.
- `shape` · `SwatchShape | undefined` · 기본값 `"circle"` — 견본과 추가 버튼의 모양입니다. square는 지름에 비례한 둥근 모서리(sm 8px, md 10px, lg 12px)를 씁니다.
- `columns` · `number | undefined` — 한 줄의 열 수입니다. 양의 정수일 때 각 열에 견본을 중앙 정렬합니다. 견본과 링이 들어갈 폭이 부족하거나 유효한 열 수가 없으면 자동으로 줄바꿈합니다. 공간이 확보되면 지정한 열 수로 돌아갑니다.
- `disabled` · `boolean | undefined` · 기본값 `false` — 그룹의 모든 견본과 추가 버튼을 비활성화합니다.
- `add` · `{ label: string; expanded?: boolean; controls?: string; icon?: string; variant?: SwatchAddVariant; onPress: () => void; } | undefined` — 견본 뒤에 별도의 추가 버튼을 표시하는 설정입니다. add.onPress로 추가 요청을 처리합니다.
- `id` · `string | undefined` — 기본 요소 또는 연결할 필드의 식별자입니다.
- `className` · `string | undefined` — 기본 웹 요소에 추가할 CSS 클래스입니다.
- `style` · `CSSProperties | undefined` — 기본 요소에 추가할 플랫폼 스타일입니다.

## 상태 소유

- 견본 선택은 앱에서 제어하거나 defaultValue로 초기화한 내부 상태에 맡깁니다.
- 추가 버튼이 여는 내용과 expanded 상태, 견본 추가는 앱에서 관리합니다.

## 관련 타입

### KjunSwatchOption

견본의 값과 표시 내용을 정의합니다.

- `value` · `string` — 그룹 안에서 고유한 선택값입니다.
- `label` · `string` — 견본의 접근성 이름입니다.
- `color` · `string` — 견본 배경색입니다. 생략하면 secondary 색 역할을 사용합니다.
- `ink` · `"light" | "dark"` — 색을 지정한 견본의 콘텐츠를 흰색 또는 검은색으로 표시합니다. 생략하면 HEX 배경색에서 대비색을 고르며, 다른 색 표기는 검은색을 사용합니다.
- `icon` · `KjunIconName` — 표시할 아이콘 이름입니다. 글자보다 우선합니다.
- `text` · `string` — 아이콘을 생략했을 때 표시할 짧은 글자나 이모지입니다.
- `image` · `string` — 아이콘과 글자를 생략했을 때 견본을 채울 이미지 URL입니다. 선택은 바깥 링으로만 표시합니다. 아이콘·글자·이미지를 모두 생략하면 선택된 견본에 체크가 나타납니다.
- `disabled` · `boolean` — 이 견본을 비활성화합니다.

### add

추가 버튼을 표시할 때 넘기는 객체입니다.

- `label` · `string` — 추가 버튼의 접근성 이름입니다.
- `expanded` · `boolean` — 앱이 여는 내용의 펼침 상태입니다. 펼치는 UI가 있을 때 설정합니다.
- `controls` · `string` — 웹에서 버튼과 연결할 대상의 ID입니다. Native Web에서도 연결할 수 있습니다.
- `icon` · `KjunIconName` — 추가 버튼의 아이콘입니다. 기본은 plus입니다.
- `variant` · `"dashed" | "filled"` — 추가 버튼 모양입니다. 기본 dashed는 점선 테두리, filled는 테두리 없이 secondary로 채웁니다.
- `onPress` · `() => void` — 추가 버튼을 실행할 때 호출합니다.

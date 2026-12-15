import { event, fields } from "./helpers.mjs";

export const swatchGroupOverrides = {
  common: {
    options: { summary: "색·아이콘·짧은 글자로 표시할 견본입니다. 각 견본의 value는 그룹 안에서 고유해야 합니다." },
    defaultValue: { default: "null", summary: "앱이 선택값을 제어하지 않을 때 처음 선택할 견본의 value입니다." },
    ariaLabel: { summary: "화면 낭독기에 그룹의 선택 목적을 전하는 이름입니다." },
    size: { default: '"md"', summary: "견본과 추가 버튼의 지름입니다. sm은 32px, md는 40px, lg는 48px입니다." },
    shape: { default: '"circle"', summary: "견본과 추가 버튼의 모양입니다. square는 지름에 비례한 둥근 모서리(sm 8px, md 10px, lg 12px)를 씁니다." },
    columns: { summary: "한 줄의 열 수입니다. 양의 정수일 때 각 열에 견본을 중앙 정렬합니다. 견본과 링이 들어갈 폭이 부족하거나 유효한 열 수가 없으면 자동으로 줄바꿈합니다. 공간이 확보되면 지정한 열 수로 돌아갑니다." },
    disabled: { default: "false", summary: "그룹의 모든 견본과 추가 버튼을 비활성화합니다." },
  },
  vue3: {
    value: { summary: "v-model로 연결하는 견본의 value입니다. null이면 선택이 없으며, 생략하면 내부 상태를 사용합니다." },
    add: { summary: "견본 뒤에 별도의 추가 버튼을 표시하는 설정입니다. 버튼을 누르면 add 이벤트를 받습니다." },
  },
};
const webAndNativeOverrides = {
  value: { summary: "앱이 제어하는 견본의 value입니다. null이면 선택이 없으며, 생략하면 내부 상태를 사용합니다." },
  add: { summary: "견본 뒤에 별도의 추가 버튼을 표시하는 설정입니다. add.onPress로 추가 요청을 처리합니다." },
};
swatchGroupOverrides.react = webAndNativeOverrides;
swatchGroupOverrides.native = webAndNativeOverrides;

const selection = event("선택 요청을 전달합니다.", "활성 견본을 새로 선택할 때 호출합니다.",
  "선택한 견본의 value(string)", undefined, "제어 중인 경우 앱이 새 값을 반영합니다.");
const ownership = [
  "견본 선택은 앱에서 제어하거나 defaultValue로 초기화한 내부 상태에 맡깁니다.",
  "추가 버튼이 여는 내용과 expanded 상태, 견본 추가는 앱에서 관리합니다.",
];
const option = fields("KjunSwatchOption", "견본의 값과 표시 내용을 정의합니다.", [
  ["value", "string", "그룹 안에서 고유한 선택값입니다."],
  ["label", "string", "견본의 접근성 이름입니다."],
  ["color", "string", "견본 배경색입니다. 생략하면 secondary 색 역할을 사용합니다."],
  ["ink", '"light" | "dark"', "색을 지정한 견본의 콘텐츠를 흰색 또는 검은색으로 표시합니다. 생략하면 HEX 배경색에서 대비색을 고르며, 다른 색 표기는 검은색을 사용합니다."],
  ["icon", "KjunIconName", "표시할 아이콘 이름입니다. 글자보다 우선합니다."],
  ["text", "string", "아이콘을 생략했을 때 표시할 짧은 글자나 이모지입니다."],
  ["image", "string", "아이콘과 글자를 생략했을 때 견본을 채울 이미지 URL입니다. 선택은 바깥 링으로만 표시합니다. 아이콘·글자·이미지를 모두 생략하면 선택된 견본에 체크가 나타납니다."],
  ["disabled", "boolean", "이 견본을 비활성화합니다."],
]);
const addFields = [
  ["label", "string", "추가 버튼의 접근성 이름입니다."],
  ["expanded", "boolean", "앱이 여는 내용의 펼침 상태입니다. 펼치는 UI가 있을 때 설정합니다."],
  ["controls", "string", "웹에서 버튼과 연결할 대상의 ID입니다. Native Web에서도 연결할 수 있습니다."],
  ["icon", "KjunIconName", "추가 버튼의 아이콘입니다. 기본은 plus입니다."],
  ["variant", '"dashed" | "filled"', "추가 버튼 모양입니다. 기본 dashed는 점선 테두리, filled는 테두리 없이 secondary로 채웁니다."],
];
const addType = (vue) => fields("add", "추가 버튼을 표시할 때 넘기는 객체입니다.", vue ? addFields : [
  ...addFields, ["onPress", "() => void", "추가 버튼을 실행할 때 호출합니다."],
]);
const reactContract = {
  props: { onValueChange: selection }, ownership, types: [option, addType(false)],
};

export default {
  react: reactContract,
  native: reactContract,
  vue3: {
    ownership, types: [option, addType(true)],
    events: {
      "update:modelValue": selection,
      add: event("추가 요청을 전달합니다.", "활성 추가 버튼을 실행할 때 발생합니다.", undefined, undefined,
        "앱이 추가할 후보와 펼침 상태를 갱신합니다. 현재 선택은 유지됩니다."),
    },
  },
};

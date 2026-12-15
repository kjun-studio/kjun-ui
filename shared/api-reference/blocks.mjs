import { detail, event, fields, slot } from "./helpers.mjs";

const collapseOwner = [
  "앱이 여는 버튼과 open을 관리합니다. 웹에서는 버튼의 aria-expanded에 open을, aria-controls에 본문의 id를 연결합니다.",
  "처음 열기 전에는 본문을 생성하지 않습니다. 접은 뒤에도 입력 상태가 필요하다면 keepMounted를 켜세요.",
];
const afterOpen = event("본문을 펼친 뒤에 알립니다.", "닫혀 있던 본문이 완전히 열린 때입니다. 처음 표시하거나 본문의 높이만 바뀌면 알리지 않습니다.");
const afterClose = event("본문을 접은 뒤에 알립니다.", "열려 있던 본문이 완전히 닫힌 때입니다. 닫히기 전에 다시 열면 알리지 않습니다.");
const collapseReact = { ownership: collapseOwner, props: { onAfterOpen: afterOpen, onAfterClose: afterClose } };
export const collapse = {
  vue3: {
    ownership: collapseOwner,
    events: { "after-open": afterOpen, "after-close": afterClose },
    slots: { default: slot("접고 펼칠 본문을 넣습니다.") },
  },
  react: collapseReact,
  native: collapseReact,
};

const ownership = [
  "앱이 겹치지 않는 문자열 또는 숫자 ID의 순서를 관리합니다. 이동할 때마다 새 순서를 반영하고, 저장은 이동이 끝날 때 한 번 처리하세요.",
  "항목에 입력한 값은 ID별로 보관합니다. 중첩 목록마다 별도 순서를 사용하며 목록 사이로 옮길 수 없습니다.",
];
const change = event("새 순서를 요청합니다.", "버튼으로 한 칸 옮기거나 손잡이로 위치를 바꿀 때입니다. 취소할 때는 되돌릴 순서를 요청합니다.",
  "새로운 ID 배열", undefined, "앱이 요청받은 순서를 order에 적용하면 화면에 반영됩니다.");
const moved = event("이동을 마친 항목과 순서를 전달합니다.", "버튼·메뉴로 요청한 전체 순서가 반영되거나 손잡이를 놓고 위치가 바뀌었을 때 한 번 알립니다. 취소하거나 외부 변경으로 중단된 이동은 제외합니다.",
  "KjunReorderMove 객체", undefined, "최종 순서를 저장할 때 이 이벤트를 사용합니다.");
const itemData = "value는 항목 ID, index는 0부터 시작하는 위치, moveControls는 직접 배치할 이동 버튼이나 손잡이입니다.";
const types = [fields("KjunReorderMove", "순서 변경을 마친 결과입니다.", [
  ["value", "string | number", "옮긴 항목의 ID입니다."],
  ["from", "number", "처음 위치입니다. 첫 항목은 0입니다."],
  ["to", "number", "마지막 위치입니다. 첫 항목은 0입니다."],
  ["order", "(string | number)[]", "이동을 반영한 전체 순서입니다."],
])];
const props = {
  onOrderChange: change, onReorder: moved,
  renderItem: detail("항목의 내용을 그립니다.", {
    전달값: itemData, 반환값: "카드나 입력 폼 등 항목에 표시할 내용입니다.",
    "직접 배치": 'controlsPlacement="custom"일 때 moveControls를 카드 헤더 등 버튼 바깥에 한 번 배치합니다.',
  }),
};
export const reorder = {
  vue3: {
    ownership, types, events: { "update:order": change, reorder: moved },
    slots: { item: slot("각 ID의 내용을 구성합니다.", itemData,
      'controlsPlacement="custom"일 때 <component :is="moveControls" />를 버튼 바깥에 한 번 배치합니다.') },
  },
  react: { ownership, types, props },
  native: { ownership: [...ownership, "Native는 controls 설정과 관계없이 위·아래 버튼을 표시합니다."], types, props },
};

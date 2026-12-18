# KjunDropdownSubmenu

자기 항목을 메뉴 자리에 펼치는 하위 메뉴 행입니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/dropdown-submenu?platform=vue3
- 다른 이름: 하위 메뉴, 서브메뉴

## 동작과 책임

행을 누르면(웹은 →도) 메뉴가 하위 항목으로 바뀌고, 맨 위의 돌아가기 행이나 ←로 이전 메뉴로 돌아갑니다. 하위 항목을 실행하면 메뉴 전체가 닫힙니다.

## 상태·크기

끝에 › 표시를 둡니다. 하위 메뉴의 첫 행은 ‹와 굵은 라벨의 돌아가기 행입니다. disabled면 열 수 없습니다.

## 플랫폼 차이

세 플랫폼 모두 같은 자리 바꿈 방식입니다. 옆으로 펼쳐지는 메뉴는 쓰지 않아 좁은 화면과 Native에서도 같게 동작합니다.

## 기본 사용법

```vue
<template>
  <div>
    <KjunDropdown>
      <KjunDropdownItem :disabled="false" @click="selectFirst">
        첫 항목
      </KjunDropdownItem>
      <KjunDropdownDivider />
      <KjunDropdownItem :disabled="true">
        비활성 항목
      </KjunDropdownItem>
      <KjunDropdownItem variant="danger" @click="selectLast">
        마지막 항목
      </KjunDropdownItem>
      <KjunDropdownDivider />
      <KjunDropdownSection v-model="state.sort" title="정렬">
        <KjunDropdownItem value="recent">
          최근 수정순
        </KjunDropdownItem>
        <KjunDropdownItem value="name">
          이름순
        </KjunDropdownItem>
      </KjunDropdownSection>
      <KjunDropdownSubmenu label="공유" icon="send">
        <KjunDropdownItem shortcut="⌘L" @click="copyLink">
          링크 복사
        </KjunDropdownItem>
        <KjunDropdownItem description="팀원 모두에게 보입니다" @click="shareTeam">
          팀에 공유
        </KjunDropdownItem>
      </KjunDropdownSubmenu>
      <template #trigger>
        <KjunButton>
          메뉴 열기
        </KjunButton>
      </template>
    </KjunDropdown>
    <output>
      {{ state.result }}
    </output>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { KjunDropdownItem, KjunDropdownDivider, KjunDropdownSection, KjunDropdownSubmenu, KjunButton, KjunDropdown } from "@kjun-ui/vue3";

const state = reactive({
  "result": "",
  "sort": "recent"
});

function selectFirst() {
  state.result = "첫 항목 선택";
}

function selectLast() {
  state.result = "마지막 항목 선택";
}

function copyLink() {
  state.result = "링크 복사";
}

function shareTeam() {
  state.result = "팀에 공유";
}
</script>
```

공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다.

## Props

- `id` · `string` — 하위 메뉴를 구분하는 안정적인 키입니다. 생략하면 label을 씁니다. 같은 단계에 라벨이 같은 하위 메뉴가 둘 이상이면 각각 id를 주세요. 주지 않으면 둘이 함께 열립니다.
- `label` · `string` · 필수 — 하위 메뉴 행과 돌아가기 행의 라벨입니다.
- `icon` · `string` — 하위 메뉴 행 앞쪽 열의 아이콘 이름입니다.
- `disabled` · `boolean` · 기본값 `false` — 하위 메뉴를 열 수 없게 합니다.

## Slots

- `default` · `제공 데이터 없음` — default 영역의 기본 내용을 교체합니다.

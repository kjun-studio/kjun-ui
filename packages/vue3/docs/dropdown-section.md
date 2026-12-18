# KjunDropdownSection

메뉴 항목을 작은 제목 아래로 묶습니다.

- 분류: Actions (실행과 작업)
- 문서: https://ui.kjun.dev/components/dropdown-section?platform=vue3
- 다른 이름: 메뉴 묶음, 메뉴 제목

## 동작과 책임

Dropdown 안에서 관련 항목을 하나의 묶음으로 둡니다. title은 화면에 작은 제목으로 보이고 화면 낭독기에는 묶음 이름으로 읽힙니다.

## 상태·크기

12px 보조색 제목 아래에 항목을 둡니다. 실행·선택·포커스 상태를 가지지 않습니다.

## 플랫폼 차이

세 플랫폼 모두 title과 자식 항목만 받습니다.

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

- `title` · `string` — 묶음 위의 작은 제목입니다. 화면 낭독기에는 묶음 이름으로 읽힙니다.
- `ariaLabel` · `string` — 제목 없이 묶을 때 화면 낭독기에 알릴 묶음 이름입니다. title이 있으면 title이 이름이 됩니다.
- `modelValue` · `string | null` — 현재 표시·입력·선택값입니다.

## Events

- `update:modelValue` — update:modelValue 이벤트를 통지합니다.
- `change` — change 이벤트를 통지합니다.

## Slots

- `default` · `제공 데이터 없음` — default 영역의 기본 내용을 교체합니다.

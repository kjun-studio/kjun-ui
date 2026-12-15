import type { ExampleControl, ExamplePreset, Settings } from './example-registry';
import type { GuideCase } from './visual-guides/types';
import { tableProjectRows } from '../previews/catalog/example-tools.ts';

export const tableControls: ExampleControl[] = [
  { key: 'design', label: '데이터 구성', kind: 'choice', default: '기본', options: ['기본', '문서 목록', '프로젝트', '수치 비교'] },
  { key: 'compact', label: '촘촘한 행', kind: 'boolean', default: false },
  { key: 'striped', label: '줄무늬', kind: 'boolean', default: false },
  { key: 'edgeInset', label: '가장자리 여백 없음', kind: 'boolean', default: false },
  { key: 'hoverable', label: '행 강조', kind: 'boolean', default: true },
  { key: 'stickyHeader', label: '고정 헤더', kind: 'boolean', default: false },
  { key: 'grouped', label: '묶음·합계', kind: 'boolean', default: false },
  { key: 'lockDone', label: '완료 행 선택 잠금', kind: 'boolean', default: false, when: { design: ['프로젝트'] } },
  { key: 'cardLayout', label: '카드 모양', kind: 'choice', default: 'stacked', options: ['stacked', 'rows', 'tiles'], when: { design: ['프로젝트'], responsive: ['card'] } },
  { key: 'clientSearch', label: '표 안 검색', kind: 'boolean', default: false, when: { searchable: [true] } },
  { key: 'selectionSearch', label: '선택 중 검색 유지', kind: 'boolean', default: false, when: { searchable: [true], selectable: [true] } },
  { key: 'groupSelection', label: '묶음별 선택 버튼', kind: 'boolean', default: false, when: { design: ['프로젝트'], grouped: [true], selectable: [true] } },
  { key: 'stickyFirst', label: '첫 열 고정', kind: 'boolean', default: false },
];
const base: Settings = { selectable: false, expandable: false, searchable: false, responsive: 'none' };
export const tableDesignExamples: GuideCase[] = [
  { id: 'table-simple', label: '간결한 목록', description: '문서 이름과 분류, 작성자, 수정일을 비교합니다. 선택 도구 없이 읽기에 집중하는 구성입니다.', settings: { ...base, design: '문서 목록', hoverable: false } },
  { id: 'table-dense', label: '촘촘한 줄무늬 표', description: '여러 행을 빠르게 훑는 관리 화면에 사용합니다. 행 간격을 줄이고 교차 배경으로 읽던 행을 구분합니다.', settings: { ...base, design: '문서 목록', compact: true, striped: true } },
  { id: 'table-projects', label: '상태·진행률·행별 작업', description: '프로젝트 상태는 배지, 진행률은 막대, 예산은 우측 정렬 숫자로 표시합니다. 보기 버튼으로 해당 행을 확인하세요.', settings: { ...base, design: '프로젝트' } },
  { id: 'table-metrics', label: '수치 비교', description: '주문 수와 매출, 증감률과 목표 달성을 한눈에 비교합니다. 열 제목을 누르면 수치 순서로 정렬됩니다.', settings: { ...base, design: '수치 비교', striped: true } },
  { id: 'table-selection', label: '일괄 선택', description: '선택한 행에 대한 작업을 표 위에 모읍니다. 체크박스로 항목을 추가하거나 선택을 해제해 보세요.', settings: { ...base, design: '프로젝트', selectable: true }, values: { selected: [tableProjectRows[0]] } },
  { id: 'table-locked-search', label: '선택 잠금과 표 안 검색', description: '‘브랜드’를 검색해 선택한 뒤 ‘고객센터’를 검색해 추가하세요. 검색어가 바뀌어도 선택이 유지되고 완료한 프로젝트는 선택할 수 없습니다.', settings: { ...base, design: '프로젝트', selectable: true, searchable: true, lockDone: true, clientSearch: true, selectionSearch: true } },
  { id: 'table-expansion', label: '행 안에서 상세 펼치기', description: '요약은 표에 남기고 일정과 작업 메모를 펼쳐 봅니다. 첫 번째 행을 펼친 상태로 시작합니다.', settings: { ...base, design: '프로젝트', expandable: true }, values: { expanded: ['p1'] } },
  { id: 'table-sticky-column', label: '첫 열 고정 · 375px', description: '좁은 화면에서도 열 비교가 필요한 수치 표입니다. 가로로 밀어도 판매 채널 열은 앞에 남고, 밀린 동안만 그 끝에 경계가 생깁니다.', settings: { ...base, design: '수치 비교', stickyFirst: true }, viewportWidth: 375 },
  { id: 'table-sticky', label: '고정 헤더와 긴 목록', description: '높이가 정해진 영역에서 목록만 스크롤합니다. 열 제목은 위에 남아 각 값의 의미를 확인할 수 있습니다.', settings: { ...base, design: '문서 목록', compact: true, striped: true, stickyHeader: true } },
  { id: 'table-groups', label: '상태별 묶음과 합계', description: 'expandedGroups로 진행 중 그룹만 펼쳐 시작합니다. 전체 펼치기·접기와 묶음 머리의 화살표가 같은 상태를 갱신하며, 소계·합계는 유지합니다.', settings: { ...base, design: '프로젝트', grouped: true }, values: { expandedGroups: ['진행 중'] } },
  { id: 'table-group-selection', label: '묶음별 선택', description: '진행 중인 두 프로젝트를 한 번에 선택합니다. 접힌 묶음에서도 선택할 수 있고, 완료 묶음의 버튼은 꺼져 있습니다.', settings: { ...base, design: '프로젝트', selectable: true, grouped: true, lockDone: true, groupSelection: true }, values: { expandedGroups: ['진행 중'] } },
  { id: 'table-list', label: '모바일 두 줄 목록 · 375px', description: '머리 행 없이 프로젝트 이름 아래 담당자를, 오른쪽에 예산과 상태를 둡니다. 좁은 화면에서 열을 비교하기보다 훑어보기에 맞습니다.', settings: { ...base, design: '프로젝트', responsive: 'list' }, viewportWidth: 375 },
  { id: 'table-cards', label: '모바일 카드 · 375px', description: '같은 프로젝트 데이터를 제목·상태·담당자·진행 현황으로 나눕니다. 행별 작업은 카드 하단에 둡니다.', settings: { ...base, design: '프로젝트', responsive: 'card' }, viewportWidth: 375 },
  { id: 'table-card-rows', label: '모바일 카드 · 라벨-값 줄 · 375px', description: 'cardLayout="rows"는 필드마다 라벨을 왼쪽, 값을 오른쪽에 둔 한 줄로 그립니다. 담당자는 제목 아래, 예산은 크게 둡니다.', settings: { ...base, design: '프로젝트', responsive: 'card', cardLayout: 'rows' }, viewportWidth: 375 },
  { id: 'table-card-tiles', label: '모바일 타일 · 375px', description: 'cardLayout="tiles"는 제목·담당자·상태·예산만 담은 작은 카드를 한 줄에 둘씩 놓습니다. 행 작업과 펼치기는 그리지 않으니 상세는 행 클릭으로 엽니다.', settings: { ...base, design: '프로젝트', responsive: 'card', cardLayout: 'tiles' }, viewportWidth: 375 },
];
export const tableDesignPresets: ExamplePreset[] = tableDesignExamples.map(({ id, label, settings, values, viewportWidth }) => ({ id, label, settings, values, narrow: viewportWidth === 375 }));

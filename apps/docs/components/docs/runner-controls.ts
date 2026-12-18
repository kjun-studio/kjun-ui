import { visibleControls, type ExampleControl, type Settings } from '../../../../shared/example-registry';
import type { PlatformName } from '../../../../shared/demo-config';

const appearance = new Set(['size', 'variant', 'tone', 'density', 'surface', 'padding', 'bodyPadding', 'radius', 'elevation', 'border', 'dividers', 'compact', 'striped', 'hoverable', 'block', 'fullWidth', 'fit', 'aspectRatio', 'shape', 'align', 'noPadding', 'responsive', 'mobileSummary', 'orientation', 'layout']);
const state = new Set(['disabled', 'loading', 'error', 'readOnly', 'childDisabled', 'itemDisabled', 'empty', 'stale', 'queryState', 'imageState', 'response']);
const behavior = new Set(['multiple', 'searchable', 'clearable', 'sortable', 'selectable', 'expandable', 'stickyHeader', 'minChars', 'debounce', 'animated', 'spin', 'removable', 'decimal', 'negative', 'format', 'readingAid', 'decimals', 'precision', 'minuteStep', 'secondStep', 'bounded', 'preserveContent', 'skeleton', 'keyboardVisible', 'hideOnKeyboard', 'safeAreaTop', 'safeAreaBottom', 'required', 'validate', 'closable', 'duration', 'confirmAction']);

export function runnerControlGroups(name: string, settings: Settings, platform: PlatformName) {
  const controls = visibleControls(name, settings, platform).filter(control => control.key !== 'comparison');
  const groups: { id: string; label: string; controls: ExampleControl[] }[] = [
    { id: 'appearance', label: '모양', controls: [] },
    { id: 'behavior', label: '동작', controls: [] },
    { id: 'state', label: '상태', controls: [] },
    { id: 'content', label: '콘텐츠', controls: [] },
  ];
  for (const control of controls) {
    const group = appearance.has(control.key) ? 0 : behavior.has(control.key) ? 1 : state.has(control.key) ? 2 : 3;
    groups[group].controls.push(control);
  }
  return groups.filter(group => group.controls.length);
}

const hints: Record<string, string> = {
  KjunButton: '버튼을 눌러 실행 결과를 확인하거나, 예제를 바꿔 크기와 상태를 비교해 보세요.',
  KjunInput: '직접 입력한 뒤 오류·읽기 전용 상태를 바꿔 보세요.',
  KjunSelect: '공개 범위를 선택해 보세요. 복수 선택·긴 옵션도 비교할 수 있습니다.',
  KjunCombobox: '자산 이름을 입력하고 검색된 후보를 선택해 보세요.',
  KjunSearchInput: 'AAA를 검색해 보세요. 예제를 바꾸면 지연·빈 결과·요청 실패를 확인할 수 있습니다.',
  KjunDatePicker: '날짜를 열어 2026년 9월 안에서 선택해 보세요.',
  KjunDateRangePicker: '달력을 열어 시작일과 종료일을 차례로 고른 뒤 적용해 보세요.',
  KjunFileUpload: '선택 영역을 눌러 파일을 고르거나 끌어다 놓아 보세요. 고른 파일은 바로 완료 상태로 들어가고, 설정에서 여러 상태·한 줄 빈 필드·버튼으로 고르기·사진 타일을 볼 수 있습니다.',
  KjunColorPicker: '색 버튼을 눌러 견본을 고르거나, 설정에서 자유 선택·투명도·HEX 입력을 켜 보세요.',
  KjunNumberInput: '숫자를 입력해 보세요. 서식을 바꾸면 쉼표·소수·단위가 달라지고, 읽기 보조는 1만 이상일 때 입력 아래에 보입니다.',
  KjunTimePicker: '칸을 누르면 휠이 열리고, 숫자를 바로 입력할 수도 있습니다. 설정에서 여는 방식(팝오버·시트·인라인), 초 단위와 허용 범위를 바꿀 수 있습니다.',
  KjunTable: '열 제목으로 정렬하고 행을 선택하거나 펼쳐 보세요.',
  KjunModal: '모달을 열어 입력·저장·닫기를 확인하세요. 레이어는 이 미리보기 안에서 열립니다.',
  KjunDrawer: '패널을 열어 입력해 보세요. 레이어는 이 미리보기 안에서 열립니다.',
  KjunSheet: '시트를 열고 손잡이를 누르거나 끌어 보세요. 레이어는 이 미리보기 안에서 열립니다.',
  KjunTooltip: '도움말 버튼에 포인터를 올리거나 키보드로 초점을 옮겨 보세요.',
  KjunPopover: '추가 정보를 눌러 가까이 열리는 작업 영역을 확인하세요.',
  KjunDataState: '조건 변경 → 조회 완료를 눌러 이전 결과가 바뀌는 흐름을 확인하세요.',
  KjunErrorBoundary: '오류를 발생시켜 대체 화면을 확인한 뒤 예제를 복구해 보세요.',
  KjunScrollFade: '가로로 스크롤해 화면 밖의 항목을 확인하세요.',
  KjunCopyButton: '콜백 연결을 보여주는 모의 복사입니다. 실제 클립보드는 변경하지 않습니다.',
  KjunExternalLink: '링크 열기 콜백을 확인하는 예제입니다. 외부 페이지로 이동하지 않습니다.',
  KjunBottomNavigation: '목적지를 선택해 보세요. 안전 영역과 키보드는 설정으로 모의 적용합니다.',
  KjunZoneGauge: '값을 바꿔 표식의 위치와 구간 이름이 따라 바뀌는지 확인하세요. 표시 전용이라 누를 수 없습니다.',
  KjunStackedBar: '데이터를 바꿔 작은 조각, 모두 0, 데이터 없음이 어떻게 다른지 확인하세요.',
  KjunSplitPane: '가운데 경계를 끌어 보세요. 경계에 포커스를 두면 화살표·Home·End·Enter로도 조절합니다.',
  KjunSteps: '현재 단계를 바꾸고 오류·축약형·세로 배치를 비교해 보세요. 완료된 단계를 누르면 선택 결과가 표시됩니다(축약형 제외).',
  KjunCarousel: '옆으로 넘기거나 점을 눌러 보세요. 영역에 포커스를 두면 화살표 키로도 넘어갑니다.',
  KjunPressable: '짧게 눌러 지도를 열거나 길게 눌러 미리보기 동작을 확인하세요. 웹에서는 우클릭과 Shift+Enter도 사용할 수 있습니다.',
  KjunEventCalendar: '날짜를 눌러 고르고 이전·다음 버튼으로 달을 넘겨 보세요. 설정에서 한 주 보기와 길게 눌러 추가를 켤 수 있습니다.',
  KjunFloatingNavigation: '목적지를 선택해 보세요. 아이콘만 보이는 목적지도 이름으로 읽힙니다.',
  KjunBottomActionBar: '긴 안내 문구와 안전 영역을 바꿔 하단 행동의 배치를 확인하세요.',
  KjunTopNavigation: '긴 제목과 안전 영역을 바꿔 탐색·저장 버튼의 배치를 확인하세요.',
  KjunFeedbackProvider: '알림·확인·입력 요청을 실행하고 결과를 이벤트 기록에서 확인하세요.',
};

export function runnerHint(name: string) {
  return hints[name] || '미리보기를 조작하거나 예제 설정을 바꿔 표현과 동작을 확인하세요.';
}

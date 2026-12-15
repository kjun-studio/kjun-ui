import { detail, event, slot, fields } from "./helpers.mjs";
const ownership = [
  "data·페이지 데이터: 소비자가 소유합니다. selected는 행 객체 배열이며 rowKey로 선택을 비교합니다. selected를 생략하면 선택을 내부에서 관리하고 변경만 통지합니다.",
  "정렬: sort를 생략하면 내부 상태, 객체 또는 null을 전달하면 소비자 제어 상태입니다. sortMode=client는 받은 data를 정렬하고 server는 소비자가 전달한 순서를 유지합니다. 검색어는 내부 상태입니다. searchMode=server(기본)이면 검색 결과는 소비자가 제공하고, client이면 표가 data를 직접 거릅니다.",
  "행 확장: expandedRows를 제공하면 소비자가 제어하고, 생략하면 내부에서 관리합니다. 선택 배열과 달리 행의 키 배열을 사용합니다.",
  "그룹 확장: expandedGroups는 groupBy 필드의 원래 값 배열입니다. 행 상세용 expandedRows와 독립적이며 표·카드·list에서 같은 상태를 사용합니다.",
];
const common = {
  columns: detail("표시 열과 정렬·셀 렌더링을 정의합니다.", {
    "열 연결":
      "key는 행에서 값을 읽을 경로, label은 헤더입니다. sortable은 표와 열에서 모두 허용해야 동작합니다.",
    렌더링:
      "사용자 셀 렌더링은 아래 TableColumn·renderCell 계약을 참고하세요. 객체 데이터의 정렬·필터링 목적과 표시 형식을 구분합니다.",
  }),
  selected: { default: "undefined", ...detail("현재 선택된 행 객체 배열입니다.", {
    전달값:
      "selection-change 또는 onSelectionChange는 다음 행 객체 배열 전체를 전달합니다. 키 배열이 아닙니다.",
    "제어 방식":
      "생략하면 표가 선택을 내부에서 관리하고 변경만 통지합니다(정렬·행 확장과 같은 방식). 배열을 전달하면 제어 상태이므로 다음 배열을 selected에 반영하세요. 반영하지 않으면 표시가 바뀌지 않습니다.",
    "상태 책임":
      "전체 선택은 현재 표시 데이터 범위를 사용합니다. 재조회 후 객체가 달라도 rowKey가 같으면 선택으로 판정합니다.",
    "내부 선택과 재조회":
      "selected를 생략했을 때 pagination이 없으면 data에서 사라진 행(삭제 등)은 선택에서 빠지고, 남은 행은 새 data의 객체로 바뀝니다. pagination이 있으면 다른 페이지의 선택을 지키므로 그대로 둡니다. 이 정리는 통지하지 않으며 다음 선택 변경부터 반영된 배열을 통지합니다.",
    "범위 선택":
      "웹에서 Shift를 누른 채 체크박스를 누르면 마지막으로 누른 체크박스부터 이 행까지 보이는 순서대로(닫힌 묶음 제외) 같은 상태로 바꿉니다. 잠긴 행(rowSelectable)은 건너뜁니다. Native는 한 행씩 선택합니다.",
    "검색 중 선택 줄":
      "selectionSearch를 생략하고 검색어가 있으면 선택 줄에 ‘검색어’ 검색 결과를 함께 표시하고, 전체 선택 버튼은 \"검색 결과 전체 선택\"이 됩니다. 이때 전체 선택은 걸러진 행만 더합니다.",
  }) },
  rowSelectable: { type: "(row: Row) => boolean", default: "undefined", ...detail("행마다 선택할 수 있는지 정합니다.", {
    표시: "false인 행은 체크박스를 끈 채 그립니다. 행 클릭·펼치기·셀 버튼은 그대로 동작합니다.",
    "전체 선택": "머리 체크박스와 선택 줄의 전체 선택은 선택할 수 있는 행만 더하고 뺍니다. 선택할 수 있는 행이 모두 골라지면 머리 체크박스가 찹니다. 선택할 수 있는 행이 없으면 머리 체크박스가 꺼집니다.",
    "이미 선택된 행": "잠긴 행은 선택을 유지합니다. 선택 줄의 ×는 페이지와 검색 범위에 관계없이 잠기지 않은 선택만 해제합니다. 잠긴 선택만 남으면 ×가 꺼지고 검색과 일반 도구를 다시 쓸 수 있습니다.",
  }) },
  selectionSearch: { type: '"inline"', default: "undefined", ...detail("선택 줄에서 검색어를 바꾸며 여러 결과의 행을 모읍니다.", {
    사용: 'selectable과 searchable을 켜고 "inline"을 지정하면 선택 줄에 검색칸이 남습니다. 폭이 좁으면 다음 줄로 이어집니다. 생략하면 기본 선택 줄을 사용합니다.',
    범위: '선택 개수는 전체 선택을 셉니다. 검색 결과 전체 선택은 현재 결과에만 적용합니다. searchMode="client"이면 앞서 선택한 행은 검색으로 가려져도 유지됩니다. 서버 검색으로 페이지 없이 data를 교체할 때는 selected를 직접 관리하세요.',
  }) },
  groupSelection: { type: '"button"', default: "undefined", ...detail("묶음마다 모두 선택·선택 해제 버튼을 표시합니다.", {
    사용: 'selectable과 groupBy를 켜고 "button"을 지정합니다. 격자·카드·목록에서 묶음을 접어도 버튼은 남고, 선택할 수 있는 행이 없으면 꺼집니다.',
    범위: "현재 페이지의 검색 결과 중 해당 묶음의 선택 가능한 행만 바뀝니다. 잠긴 행과 다른 묶음의 선택은 유지합니다. 일부만 선택했으면 나머지를 더하고, 선택 가능한 행이 모두 선택됐으면 그 행들을 해제합니다. 변경할 때마다 다음 선택 배열 전체를 한 번 통지합니다.",
  }) },
  rowKey: detail("행 선택·확장에 사용할 안정된 식별 필드입니다.", {
    조건: "모든 행에 고유하고 안정된 값을 제공하세요. 누락된 키·중복 키는 선택 구분을 깨뜨릴 수 있습니다.",
    "플랫폼 차이":
      "세 플랫폼 모두 표시·확장 키 계산에는 인덱스 대체가 있지만 선택 비교는 rowKey 값을 사용합니다. 점 경로 키도 읽을 수 있으며 선택 가능한 표에서는 모든 행에 값이 있어야 합니다.",
  }),
  sortable: detail("정렬 기능을 활성화합니다.", {
    전이: "같은 열을 누르면 오름차순 → 내림차순 → 정렬 없음으로 순환합니다. 정렬 해제 시 key는 빈 문자열입니다.",
    "좁은 화면": "card·list 형태에는 머리 행이 없으므로 sortable 열이 하나라도 있으면 도구 줄에 정렬 선택(기본 순서, 열마다 오름차순·내림차순)을 둡니다. 같은 sort 상태와 통지를 씁니다.",
    "상태 책임":
      "false이면 헤더 조작과 정렬 표시를 끄고 data의 순서를 그대로 유지하며 변경을 통지하지 않습니다. 서버 정렬은 sortable=true와 sortMode=server를 함께 사용하세요.",
  }),
  sort: { type: "TableSort | null", default: "undefined", ...detail("표시할 정렬 키와 방향을 외부에서 제어합니다.", {
    "제어 방식": "undefined이면 내부 상태입니다. { key, order } 또는 null이면 완전한 제어 상태이며 변경 통지만으로 표시가 바뀌지 않습니다. null과 빈 key는 정렬 없음입니다.",
    "상태 연결": "React·Native는 onSortChange의 값을 sort에 반영합니다. Vue는 v-model:sort 또는 update:sort를 사용합니다. 외부 필터 초기화 시 sort=null로 정렬 표시도 초기화할 수 있습니다.",
  }) },
  sortMode: { default: '"client"', ...detail("정렬을 수행할 위치를 선택합니다.", {
    client: "기본값입니다. 정렬 상태를 data 복사본에 적용합니다.",
    server: "data의 순서를 그대로 표시하고 헤더 상태와 변경 통지만 제공합니다. 소비자가 정렬 조건·페이지를 갱신하고 서버 결과를 data로 전달합니다. 이 모드에서도 sortable=true를 유지하세요.",
  }) },
  searchable: detail("검색어 입력과 통지를 제공합니다.", {
    "상태 책임":
      "검색어는 내부에 보관합니다. searchMode=server(기본)이면 data를 거르지 않으므로 통지받은 검색어로 소비자가 요청 또는 필터링을 수행합니다. client이면 표가 입력하는 대로 data를 거릅니다.",
    시점: "세 플랫폼 모두 일반 입력과 지우기를 300ms 뒤 통지합니다. 새 입력은 예약된 통지를 대체하고 종료 시 예약된 검색은 취소됩니다.",
  }),
  searchMode: { default: '"server"', ...detail("검색어로 행을 거르는 위치를 고릅니다.", {
    server: "기본값입니다. 표는 거르지 않고 검색어만 통지합니다. 서버 검색이나 앱의 필터에 씁니다.",
    client: "표가 받은 data에서 searchKeys(생략하면 모든 열 key)의 값에 검색어가 들어 있는 행만 보입니다. 대소문자를 가리지 않고 앞뒤 공백을 무시하며, 입력하는 대로 바로 거릅니다. 통지는 그대로 300ms 뒤에 옵니다. 정렬·전체 선택·순서 이동은 걸러진 행을 기준으로 합니다.",
  }) },
  searchEmptyText: { type: "string", default: "‘검색어’에 맞는 결과가 없습니다", summary: "검색어가 있는데 행이 없을 때 emptyText 대신 보일 문구입니다. searchMode와 관계없이 검색칸에 글자가 있으면 씁니다. emptyContent·empty 슬롯을 주면 그것이 먼저입니다." },
  searchKeys: { type: "string[]", default: "모든 열 key", summary: "searchMode=client에서 검색할 행 필드(점 경로) 목록입니다. 화면에 없는 필드도 넣을 수 있습니다. 문자열·숫자·불리언 값만 비교합니다." },
  stickyOffset: { type: "number", default: "0", summary: "maxHeight 없이 페이지 스크롤에 고정할 때 화면 위에서 띄울 거리(px)입니다. 웹 전용이며 Native는 표 안 스크롤에서만 고정하므로 쓰지 않습니다." },
  mobileColumns: { type: "string[]", summary: "responsive=\"compact\"일 때 좁은 화면에 남길 열 key 목록입니다. card·list 형태에서는 쓰지 않습니다." },
  stickyHeader: detail("머리 행을 고정합니다.", {
    "고정 기준": "maxHeight가 있으면 표 안 스크롤 영역 위에, 없으면 페이지 스크롤에서 화면 위 stickyOffset(px, 기본 0) 위치에 고정합니다. 페이지 고정에서는 표 바깥 래퍼가 스크롤 영역이 되지 않으므로 넓은 표의 가로 스크롤은 앱이 감싸야 합니다.",
    "표시": "행이 머리 아래로 지나가면 그림자 대신 머리 아래 선이 border-strong으로 진해집니다. Native는 표 안 스크롤에서만 고정하며, 화면 스크롤 고정은 앱의 ScrollView stickyHeaderIndices를 사용하세요.",
  }),
  columnGroups: { type: "{ label: string; columns: string[] }[]", ...detail("여러 열 위에 묶음 이름을 붙입니다(예: 실적 아래 매출·영업이익).", {
    "머리 행": "묶음이 보이는 열에 하나라도 걸리면 머리가 두 줄이 됩니다. 묶음 이름은 그 열들 위에 걸치고(colgroup), 묶이지 않은 열과 선택·펼침 열은 두 줄을 차지합니다. 정렬 버튼은 아래 줄의 열 머리에 그대로 있습니다.",
    "열 순서": "columns 순서를 바꾸지 않습니다. 한 묶음의 열 사이에 다른 열이 있으면 같은 이름이 두 번 나옵니다. 숨긴 열은 묶음에서 빠지고, 두 묶음에 든 열은 앞 묶음에 속합니다.",
    "좁은 화면": "cardSections가 없으면 묶음이 카드의 구역이 됩니다. 카드는 구역 이름을 그리지 않고 스크린리더에 묶음 이름으로 알립니다.",
  }) },
  cellSpan: { type: "(row: Row, column: TableColumn<Row>) => number | null | undefined", ...detail("한 행에서 셀이 뒤 열까지 차지할 칸 수입니다(자신 포함).", {
    "인자와 반환": "2면 다음 열과 합칩니다. 2 이상의 정수만 적용하고, 행 끝을 넘으면 끝에서 자릅니다. 가려진 열의 셀은 그리지 않으며 그 열의 cellSpan은 무시합니다.",
    "범위": "같은 행 안의 가로 병합만 합니다. 정렬·검색·페이지가 바뀌어도 행 단위로 다시 계산하므로 병합이 어긋나지 않습니다. 소계·합계 행에는 적용하지 않습니다.",
    "좁은 화면": "카드에서는 부제·강조값·배지·행 작업을 포함해 가려진 열의 칸을 그리지 않습니다. 병합한 셀은 한 줄 전체를 쓰고, 첫 열의 라벨 대신 열 묶음(columnGroups) 이름을 라벨로 씁니다. 묶음이 없으면 라벨 없이 값만 보입니다. 병합 범위는 표와 같은 열 순서로 계산합니다. list와 tiles 레이아웃은 cellSpan을 쓰지 않습니다.",
    "정렬": "두 열 이상 병합한 셀은 가운데 정렬·보조 글자색으로 그립니다. 웹에서는 cellProps의 style로 바꿀 수 있습니다.",
  }) },
  reorderable: { default: "false", ...detail("사용자가 행 순서를 바꿀 수 있게 합니다.", {
    "표시": "order에 있는 행마다 위·아래 이동 버튼을 그립니다. 표에서는 행 끝 열, 카드에서는 아래쪽 줄, list에서는 행 끝에 둡니다. tiles 카드에는 그리지 않습니다.",
    "순서 책임": "순서는 앱이 관리합니다. 앱이 order 순서로 data를 넘기고 저장하며, KJUN은 행을 직접 옮기지 않습니다. KjunListSection의 순서 변경과 같은 규칙입니다.",
    "잠금": "열로 정렬한 동안(sort.key가 있을 때)과 groupBy로 묶은 동안에는 버튼이 꺼집니다. 화면의 순서가 앱의 순서가 아니기 때문입니다. 이유 문구를 표 아래에 보이고 버튼 설명으로 읽습니다.",
    "일부만 보일 때": "페이지나 검색으로 order의 일부 행만 화면에 있으면, 보이지 않는 행을 지나가는 방향의 버튼은 꺼집니다. 옮긴 행이 화면에서 사라지지 않게 하기 위해서입니다.",
    "알림·포커스": "앱이 새 순서를 적용하면 행 이름과 새 위치를 알리고, 웹에서는 포커스가 옮긴 행의 같은 버튼에 남습니다(꺼지면 반대 버튼). 앱이 적용하지 않은 이동은 알리지 않습니다.",
  }) },
  order: { type: "(string | number)[]", summary: "보이는 순서대로 나열한 행 rowKey 값 배열입니다. 배열에 없는 행은 이동 버튼이 없습니다. reorderable에 필요합니다." },
  reorderDisabled: { default: "false", summary: "이동 버튼을 모두 끕니다. 열 정렬·묶음 중에는 이 값과 관계없이 꺼집니다." },
  reorderDisabledText: { summary: "이동을 끈 이유입니다. 표 아래에 보이고 이동 버튼의 설명으로 읽습니다. 생략하면 정렬·묶음 중에는 기본 문구(정렬하거나 묶은 동안에는 순서를 바꿀 수 없습니다.)를 씁니다." },
  expandedRows: detail("펼친 행의 키 배열입니다.", {
    "제어 방식":
      "모든 플랫폼에서 undefined이면 내부 상태를 사용하고, []는 모두 닫힌 제어 상태입니다. 전달된 배열을 기준으로 다음 확장 상태를 계산합니다.",
    "상태 책임":
      "제어형으로 사용할 때는 update:expandedRows 또는 onExpandedRowsChange의 다음 배열을 expandedRows에 반영하세요. 통지를 무시하면 표시 상태는 바뀌지 않습니다. 내부 토글만 필요하면 prop을 생략하세요.",
  }),
  expandedGroups: { default: "undefined", ...detail("펼친 그룹의 원래 값 배열입니다. 행 상세 확장용 expandedRows와 구분합니다.", {
    "제어 방식": "생략하면 처음에는 모든 그룹을 펼치고 이후 내부 상태로 관리합니다. 배열을 전달하면 외부 제어이며 []는 모두 닫힘입니다. 예: groupBy=\"status\", expandedGroups=[\"진행 중\"].",
    "값 비교": "행 키나 라벨이 아니라 groupBy 필드의 원래 값을 사용합니다. 숫자 1과 문자열 \"1\"은 다르고 null·undefined는 같은 묶음입니다. 객체는 기존 문자열 분류 규칙을 따르므로 원시 값 필드를 권장합니다.",
    "상태 연결": "Vue는 v-model:expandedGroups 또는 update:expandedGroups, React·Native는 onExpandedGroupsChange의 다음 배열을 반영합니다. 반영하지 않으면 표시 상태는 바뀌지 않습니다. 현재 data에 없는 제어 값도 토글 통지에 유지됩니다.",
    "데이터 변경": "제어 모드에서 새 그룹은 목록에 있을 때만 펼칩니다. 내부 모드에서는 새 그룹을 펼치고 기존 그룹의 접힘을 유지합니다. groupBy 변경 시 내부 접힘은 초기화하며 외부 배열은 소비자가 갱신합니다. 외부 변경 자체는 이벤트를 발생시키지 않습니다.",
    "표시 범위": "표·카드(stacked·rows·tiles)·list에서 동일하게 접고 펼칩니다. 그룹을 닫아도 머리·개수·소계와 전체 합계는 유지하며 행 선택·행 상세 확장 상태를 바꾸지 않습니다.",
  }) },
  pagination: detail("페이지 표시와 이동 통지를 연결합니다.", {
    전달값:
      "{ page, total, pageSize? }. total은 전체 행 수이며 pageSize(기본 20)로 전체 페이지 수를 계산합니다. 이동 시 다음 페이지 번호를 통지하며 서버 요청과 data 교체는 소비자가 합니다.",
  }),
  responsive: detail("좁은 화면에서 card·list·compact 또는 전환 없음을 선택합니다.", {
    "생략": "생략(null)하면 열이 4개 이상일 때 card, 3개 이하일 때 표를 그대로 씁니다. none은 열 수와 관계없이 항상 표입니다.",
    compact: "표를 유지하고 mobileColumns에 적은 열만 남깁니다. mobileColumns가 비면 모든 열을 그립니다.",
    list: "머리 행 없이 행마다 제목(cardTitle, 기본 첫 열)과 한 줄 보조 정보(cardSubtitle, 없으면 다음 일반 열)를 두 줄로 쓰고, 첫 오른쪽 정렬·숫자 열 값과 badge 열을 끝에 둡니다. 선택 체크박스는 앞, 펼침 버튼은 끝에 둡니다.",
    "적용 조건":
      "세 플랫폼 모두 화면 너비가 768px 미만일 때 모바일 표현으로 전환하고, 768px부터 표를 표시합니다. card에서는 cardLayout·cardTitle·cardSubtitle·cardHighlight·cardSections와 열별 카드 표시 규칙을 적용합니다. mobileColumns는 compact 모드에서 표시할 열을 고릅니다. 전환 시 선택·확장 상태를 유지합니다.",
  }),
  cardLayout: detail("좁은 화면 카드의 모양을 고릅니다.", {
    stacked: "기본값. 제목 줄(선택·제목·배지) 아래 부제(cardSubtitle), 핵심 값(cardHighlight), 두 칸 필드 격자를 두고, 펼치기와 행 작업은 맨 아래 한 줄에 둡니다. cardSections는 필드 묶음 간격으로만 나뉘고 섹션 이름·구분선은 그리지 않습니다.",
    rows: "stacked와 같고 필드를 라벨 왼쪽·값 오른쪽의 한 줄씩 씁니다. 열이 많아도 한 줄씩 읽힙니다.",
    tiles: "작은 카드를 한 줄에 두 개 이상(카드 폭 160px 이상을 지키는 만큼) 놓습니다. 선택·배지, 제목, 부제, 핵심 값만 보여 주고 다른 필드·펼치기·행 작업은 그리지 않으며, 그런 설정이 있으면 개발 콘솔에 한 번 경고합니다. 카드 전체나 제목 버튼을 눌러 onRowClick으로 상세를 여세요. 합계와 묶음 머리줄은 전체 폭입니다.",
  }),
  cardHighlight: detail("카드에서 크게 보여 줄 열 key입니다.", {
    표시: "stacked·rows는 부제 아래 라벨과 20px 굵은 값으로, tiles는 제목 아래 14px 굵은 값으로 씁니다(라벨은 화면 낭독기만 읽음). 이 열은 필드 격자에서 빠지며, cardTitle·cardSubtitle·badge 열·actions 열·hideInCard 열이면 무시합니다.",
  }),
  groupBy: detail("행을 묶을 필드(점 경로)입니다.", {
    "묶음 규칙": "값마다 묶음 머리(접기 버튼·이름·개수)를 두고, 묶음은 그 값의 첫 행이 나온 순서를 따릅니다. 정렬은 묶음 안에서 적용됩니다. 펼침은 expandedGroups로 외부 제어하거나 생략해 내부에서 관리하며 행·선택·상세 확장 상태와 독립적입니다.",
    "표시 범위": "표·카드·list 형태 모두에 적용합니다. 카드와 list도 머리의 버튼으로 접고 펼치며, 행이 둘 이상이면 summary 소계를 머리줄 끝에 유지합니다.",
  }),
  summary: detail("열 key별 소계·합계 방식입니다.", {
    "값": '"sum" | "count" | "average" | "min" | "max" 또는 (rows, column) → 표시 내용. count는 행 수, 나머지는 유한한 숫자만 계산합니다.',
    "표시": "groupBy가 있으면 행이 둘 이상인 묶음마다 소계 행을, 항상 맨 아래에 합계 행을 둡니다. 계산값은 summaryFormat, 없으면 열의 format으로 표시하고, 값이 없는 첫 열에는 '소계'·'합계'를 씁니다.",
  }),
  summaryFormat: detail("계산한 소계·합계 값을 표시합니다.", {
    "사용": "셀을 renderCell·cell 슬롯으로 그려 열 format이 없는 열도 행과 같은 단위로 보이게 합니다. (value: number | null, column, kind)를 받아 표시 내용을 반환합니다.",
  }),
  formatValue: event(
    "기본 셀 표시를 포맷합니다.",
    "기본 셀을 렌더링할 때",
    "(value, column, row)",
    "ReactNode. 문자열 또는 표시할 요소를 반환합니다.",
    "renderCell → 열 render → 열 format → formatValue 순으로 처음 제공된 렌더 경로를 사용합니다. 원본 행 값을 변경하지 말고 표시 결과를 반환하세요.",
  ),
};
const selection = event(
  "다음 선택 행 객체 배열을 전달합니다.",
  "개별 행 선택·해제 또는 현재 범위 전체 선택·해제 시",
  "Row[]",
  "반환값은 사용하지 않습니다.",
  "selected에 전체 배열을 반영하세요.",
);
const sort = event(
  "정렬 상태가 변경됐음을 통지합니다.",
  "정렬 가능한 헤더를 실행한 다음",
  '{ key: string, order: "asc" | "desc" } — 정렬 없음은 key: ""',
  "반환값은 사용하지 않습니다.",
  "제어형에서는 다음 값을 sort에 반영하세요. sortMode=server에서는 정렬 요청과 페이지 초기화를 소비자가 수행합니다.",
);
const search = event(
  "검색어를 통지합니다.",
  "입력 변경 또는 지우기 후 300ms",
  "string",
  "반환값은 사용하지 않습니다.",
  "searchMode=server(기본)이면 소비자가 data를 필터링하거나 재조회하세요. client이면 표가 이미 걸렀으므로 기록·분석에만 씁니다.",
);
const expanded = event(
  "다음 확장 행 키 배열을 전달합니다.",
  "행 확장 토글 이후",
  "Array<string | number>",
  "반환값은 사용하지 않습니다.",
  "제어형에서는 expandedRows에 반영합니다. []를 전달하면 모든 행을 닫습니다.",
);
const orderChange = event(
  "행을 옮긴 뒤의 새 순서를 알립니다.",
  "행의 위·아래 이동 버튼을 누를 때. 끝에서 더 갈 수 없는 방향과 이동이 꺼진 동안에는 발생하지 않습니다.",
  "(string | number)[]: 옮긴 뒤의 rowKey 배열",
  "반환값은 사용하지 않습니다.",
  "소비자가 order와 data 순서를 갱신합니다. 갱신하지 않으면 행은 움직이지 않습니다. 저장도 소비자가 맡습니다.",
);
const reorderEvent = event(
  "같은 이동을 자세히 알립니다.",
  "새 순서 통지와 같은 시점",
  "{ value, from, to, order }: 옮긴 행의 rowKey, 원래 위치와 새 위치(0부터), 새 순서",
  "반환값은 사용하지 않습니다.",
  "서버에 한 건의 이동만 보내는 식으로 쓸 때 사용합니다. 순서 갱신은 새 순서 통지에서 합니다.",
);
const expandedGroups = event(
  "다음에 펼칠 그룹의 원래 값 배열을 전달합니다.",
  "표·카드·list에서 그룹 펼침 버튼을 실행할 때 한 번",
  "unknown[] — groupBy 필드 값 목록이며 행 키 배열이 아닙니다.",
  "반환값은 사용하지 않습니다.",
  "제어 모드에서는 expandedGroups에 반영하세요. 생략한 내부 모드에서도 통지합니다. 외부 prop·data·groupBy 변경 자체는 통지하지 않습니다.",
);
const retry = event(
  "데이터 재조회를 요청합니다.",
  "오류 표시의 재시도 버튼 실행 시",
  "없음",
  "반환값은 사용하지 않습니다.",
  "소비자가 요청을 시작하고 loading·error·resultKey를 갱신합니다.",
);
const types = [
  fields("TableSort", "세 플랫폼이 공유하는 정렬 상태입니다.", [
    ["key", "string", "열 key. 빈 문자열은 정렬 없음"],
    ["order", '"asc" | "desc"', "오름차순 또는 내림차순"],
  ]),
  fields("TableColumn<Row>", "열의 값과 표시·모바일 배치를 구성합니다.", [
    ["key / label", "string", "행 값 경로와 헤더 라벨"],
    ["sortable", "boolean", "표 sortable과 함께 허용해야 정렬 가능"],
    ["type", '"number" | "date" | "datetime" | "text"', "number는 align이 없으면 머리와 셀을 오른쪽에 맞추고(넓은 표), 숫자 칸 스타일을 쓰며, format·render가 없으면 KjunProvider 언어로 자릿수를 묶어 표시합니다. 날짜 형식은 칸 스타일에만 씁니다"],
    ["compare", "(a, b) → number", "이 열의 오름차순 비교. 생략하면 날짜는 시간, 숫자는 크기, 글자는 언어 순서로 비교합니다. 빈 값은 방향과 관계없이 맨 끝입니다"],
    ["pill / badge", "boolean", "pill은 값의 부호로 상승·하락 색 알약을 그립니다. badge는 좁은 화면 카드·list에서 제목 줄 끝 배지 자리에 둡니다"],
    ["className / headerClass", "string", "웹 본문 셀과 머리 칸에 더할 클래스"],
    ["width / align", "number | string / left | center | right", "열 너비와 기본 셀 정렬. 비율(\"30%\")은 표 전체 폭에 대한 몫입니다. Native는 숫자·px·비율을 받고, 그 밖의 단위는 기본 폭으로 표시합니다"],
    ["render", "(value, row, index) → ReactNode", "React·Native의 해당 열 셀 표시"],
    ["sticky", "boolean", "넓은 표를 가로로 밀어도 이 열을 앞에 고정합니다. 표가 자리보다 넓을 때만 밀리므로, 열 너비를 지켜 넘치게 하려면 layout=\"fixed\"를 함께 쓰세요(auto는 자리에 맞춰 열을 줄입니다). 맨 앞부터 이어진 sticky 열만 고정하고(중간 열은 무시), 선택 체크박스 열도 함께 고정합니다. 행이 밑으로 지나가면 마지막 고정 열 끝에 border 색 경계가 생기고, 묶음 이름도 앞에 남습니다. 열 묶음(columnGroups)의 이름 칸은 고정하지 않습니다. 페이지 스크롤에 붙인 stickyHeader(maxHeight 없음)는 가로 스크롤이 없어 쓰이지 않습니다. 카드·list에는 쓰지 않습니다"],
    ["format", "(value, row) → ReactNode", "React·Vue·Native의 열별 기본 포맷. 함수만 받으며, 문자열 등 함수가 아닌 값은 무시하고 경고합니다"],
    ["hideInCard / inlineInCard / fullWidthInCard", "boolean", "모바일 카드의 열 배치. key가 \"actions\"인 열은 카드 필드에서 빠져 맨 아래 줄(inlineInCard면 제목 줄)에 놓이고, list 값 자리에도 쓰지 않습니다"],
    ["hideEmptyInCard / secondary", "boolean", "빈 값 숨김과 보조 값 표시"],
    ["onCellPress", "(row, index) → void", "셀을 버튼으로 만들어 이 동작을 실행합니다. 행 클릭·키보드는 실행하지 않습니다. onRowClick이 있으면 좁은 화면의 카드·list 제목은 행을 여는 버튼이므로 셀 버튼으로 만들지 않습니다"],
    ["cellLabel", "(row, index) → string", "셀 버튼의 접근성 이름. 내용만으로 동작이 드러나지 않을 때(예: 목표가 82,000원, 근거 보기)"],
    ["cellProps", "(row, index) → Record<string, unknown>", "웹 표 셀(td)에 더할 속성(data-*·aria-*·title·class·style). class·style은 KJUN 것과 합칩니다. 여기의 onClick은 행 클릭으로도 전달되므로 셀만의 동작은 onCellPress를 쓰세요. Native는 무시합니다"],
  ]),
];
export default {
  vue3: {
    ownership,
    types,
    props: {
      ...common,
      onRetry: retry,
      onRowClick: event(
        "실행한 행과 표시 인덱스를 전달합니다.",
        "행 클릭 또는 행 자신에 포커스한 Enter·Space 실행 시. 내부 버튼의 키보드 이벤트는 행을 실행하지 않습니다.",
        "(row: Row, index: number)",
        "반환값은 사용하지 않습니다.",
        "@row-click으로 연결하면 행이 키보드로 실행할 수 있는 대상이 됩니다.",
      ),
    },
    events: {
      "update:selected": selection,
      "update:sort": sort,
      search,
      "update:expandedRows": expanded,
      "update:expandedGroups": expandedGroups,
      "update:order": orderChange,
      reorder: reorderEvent,
      "page-change": event(
        "이동할 페이지 번호를 전달합니다.",
        "페이지 이동 행동 시",
        "number",
        "반환값은 사용하지 않습니다.",
        "pagination.page와 data를 소비자가 갱신합니다.",
      ),
    },
    slots: {
      selectionToolbar: slot("선택된 행에 대한 행동을 배치합니다.", "{ selected: Row[] }"),
      group: slot("묶음 머리의 이름을 교체합니다.", "{ value: 묶음 값, rows: Row[] }"),
      toolbar: slot("검색 입력 옆 도구를 배치합니다."),
      empty: slot("행이 없을 때 기본 안내를 교체합니다."),
      cell: slot(
        "모든 열의 셀 내용을 교체합니다.",
        "{ value: 해당 열 값, column: TableColumn<Row>, row: Row, index: 표시 인덱스 }",
        "열별 cell-<key> 슬롯이 있으면 그 열에서는 cell-<key>를 우선합니다. 모바일 카드의 기본 셀에도 적용됩니다.",
      ),
      "cell-<key>": slot(
        "열별 셀 내용을 교체합니다.",
        "{ value: 해당 열 값, column: TableColumn<Row>, row: Row, index: 표시 인덱스 }",
        "열 key가 price면 #cell-price를 제공합니다. 모바일 카드에도 같은 슬롯과 데이터를 사용합니다.",
      ),
      expand: slot("펼친 행의 상세 콘텐츠를 배치합니다.", "{ row: Row, index: 표시 인덱스 }"),
    },
  },
  react: {
    ownership,
    types,
    props: {
      ...common,
      onSelectionChange: selection,
      onSortChange: sort,
      onSearch: search,
      onExpandedRowsChange: expanded,
      onExpandedGroupsChange: expandedGroups,
      onOrderChange: orderChange,
      onReorder: reorderEvent,
      onRetry: retry,
      onRowClick: event(
        "실행한 행과 표시 인덱스를 전달합니다.",
        "행 클릭·누름 또는 웹에서 행 자신에 포커스한 Enter·Space 실행 시. 내부 버튼의 키보드 이벤트는 행을 실행하지 않습니다.",
        "(row: Row, index: number)",
      ),
      onPageChange: event(
        "이동할 페이지 번호를 전달합니다.",
        "페이지 이동 행동 시",
        "number",
        "반환값은 사용하지 않습니다.",
        "pagination.page와 data를 소비자가 갱신합니다.",
      ),
      renderCell: slot(
        "표의 셀 표시를 교체합니다.",
        "(value, column: TableColumn<Row>, row: Row, index: number) → ReactNode",
        "모바일 카드의 기본 셀에도 적용됩니다. 행 객체는 변경하지 마세요.",
      ),
      renderExpand: slot(
        "펼친 행의 상세 내용을 반환합니다.",
        "(row: Row, index: number) → ReactNode",
      ),
      renderSelectionToolbar: slot(
        "선택 행에 대한 도구 영역을 반환합니다.",
        "(selected: Row[]) → ReactNode",
      ),
      renderGroupLabel: slot(
        "묶음 머리의 이름을 반환합니다.",
        "(value, rows: Row[]) → ReactNode",
      ),
    },
  },
};

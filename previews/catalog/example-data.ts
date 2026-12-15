import {
  rows,
  columns,
  options,
  priceFormat,
  tableExample,
  loadOptions,
  sparklineSample,
  type ExampleTools,
  executionAppStates,
} from "./example-tools";
export function renderDataExample(name: string, tools: ExampleTools): any {
  const {
    h,
    platform,
    values,
    set,
    feedback,
    disabled,
    loading,
    error,
    get,
    change,
    action,
    button,
    message,
    input,
    menuItems,
    market,
    marketStatus,
    query,
    settings, rows, options,
  } = tools;
  switch (name) {
    case "KjunEmpty":
      return h(
        name,
        {
          text: "항목이 없습니다",
          description: "조건을 바꾸거나 새 항목을 추가하세요.",
          icon: "search",
          size: settings.size,
        },
        button("추가", () => message((JSON.parse(settings.visual || "{}").KjunButton?.text || "추가") + " 요청"))
      );
    case "KjunSkeleton":
      return h(name, {
        type: settings.type || "card",
        role: ["text", "line"].includes(String(settings.type)) && settings.role && settings.role !== "auto" ? settings.role : undefined,
        animated: settings.animated !== false,
        rows: 3,
      });
    case "KjunListSkeleton":
      return h(name, {
        rows: 3,
        variant: settings.variant || "row",
        avatar: settings.avatar !== false,
        trailing: (settings.variant || "row") === "row" ? settings.trailing || "value" : undefined,
      });
    case "KjunFormSkeleton":
      return h(name, { fields: ["", "", ""], size: settings.size || "md", multiline: !!settings.multiline, columns: 1, actions: Number(settings.actions ?? 2) });
    case "KjunChartSkeleton":
      return h(name, { kind: settings.kind, skeleton: settings.skeleton, loadingText:settings.loadingText, height: 180 });
    case "KjunMarketTableSkeleton":
      return h(name, {
        columns,
        rows: 3,
        showActions: true,
        alignClass: (v: string) => "catalog-align-" + (v || "left"),
        widthClass: () => "",
      });
    case "KjunTooltip":
      return h(
        name,
        { content: "이 버튼의 도움말", delay: 100 },
        button("도움말", () => {})
      );
    case "KjunPopover":
      return h(
        name,
        // The trigger opens and closes it on its own; the actions sit in the fixed footer.
        { noPadding:settings.noPadding, ariaLabel: "추가 정보", open: get("popoverOpen", false), onOpenChange: change("popoverOpen") },
        h("Text", { style: { lineHeight: platform === "native" ? 20 : "20px" } }, "팝오버 내용"),
        {
          trigger: h("KjunButton", { variant: "ghost" }, "추가 정보"),
          footer: h("KjunFormActions", { showCancel: false, confirmText: "실행", onConfirm: () => message("팝오버 실행") }),
        }
      );
    case "KjunDataState":
      return h("Stack", {}, [
        // Demo controls are peers, so none of them claims the primary emphasis.
        h("Group", {}, [
          h("KjunButton", { variant: "secondary", ...action(() => {
            set("queryKey", "b");
            set("queryLoading", true);
          }) }, "조건 변경"),
          h("KjunButton", { variant: "secondary", ...action(() => set("queryLoading", true)) }, "동일 조건 갱신"),
          h("KjunButton", { variant: "secondary", ...action(() => {
            set("resultKey", query.queryKey);
            set("queryLoading", false);
            set("queryError", null);
          }) }, "조회 완료"),
          h("KjunButton", { variant: "secondary", ...action(() => {
            set("queryLoading", false);
            set("queryError", "조회에 실패했습니다");
          }) }, "조회 실패"),
        ]),
        h(
          name,
          {
            ...query,
            preserveContent: settings.preserveContent,
            skeleton: settings.skeleton,
            empty: settings.empty,
            size: settings.size,
            loadingText: settings.loadingText,
            refreshingText: settings.refreshingText,
            emptyText: settings.emptyText,
            emptyDescription: settings.emptyDescription || undefined,
            emptyIcon: settings.emptyIcon,
            emptyActionText: settings.emptyActionText,
            retryText: settings.retryText,
            onEmptyAction: () => message("조건 초기화 요청"),
            skeletonCount: 1,
            onRetry: () => {
              set("queryError", null);
              set("queryLoading", true);
            },
          },
          h(
            "KjunCard",
            { title: "조회 결과", surface: "muted" },
            "이전 결과와 현재 조건을 구분합니다."
          )
        ),
      ]);
    case "KjunErrorBoundary":
      return h("Stack", {}, [
        // Demo controls are peers, so none of them claims the fallback's primary emphasis.
        h("Group", {}, [
          h("KjunButton", { variant: "secondary", ...action(() => set("renderFailure", true)) }, "오류 발생"),
          h("KjunButton", { variant: "secondary", ...action(() => {
            set("renderFailure", false);
            set("boundaryRun", get("boundaryRun", 0) + 1);
            message("예제를 복구했습니다.");
          }) }, "예제 복구"),
        ]),
        h(name, {
          key: get("boundaryRun", 0),
          fallbackMessage: "예제를 표시할 수 없습니다",
          onReset: () => { set("renderFailure", false); message("다시 시도했습니다."); },
        }, h("ExampleFailure", { failed: get("renderFailure", false) })),
      ]);
    case "KjunTable": {
      const example = tableExample(settings);
      const status = (row: any) => h('KjunBadge', { size: 'sm', variant: row.status === '완료' ? 'success' : row.status === '검토 대기' ? 'warning' : 'primary', dot: true }, row.status);
      const progress = (row: any) => h('KjunProgressCell', { value: row.progress, max: 100 });
      const money = (row: any, key: string) => h('KjunPriceCell', { value: row[key], formatter: priceFormat });
      const delta = (row: any) => h('KjunSignedValue', { value: row.change, format: 'percent' });
      const view = (row: any) => h('KjunButton', { size: 'xs', variant: 'ghost', ariaLabel: row.name + ' 보기', ...action(() => message(row.name + ' 상세 보기')) }, '보기');
      const detail = (row: any) => example.project ? h('KjunAlert', { type: 'info' }, row.summary + ' 담당자 ' + row.owner + ' · 마감 ' + row.due) : '상세: ' + row.name;
      const selectionAction = () => h('KjunButton', { size: 'sm', variant: 'primary', ...action(() => message(get('selected', []).map((row: any) => row.name).join(', ') + ' 선택 확인')) }, '선택 항목 확인');
      const grouped = !!settings.grouped && example.project;
      const groupValues = [...new Set(example.data.map((row: any) => row.status))];
      const table = h(
        name,
        {
          columns: example.columns,
          data: example.data,
          compact: settings.compact,
          // Sticky columns matter once the grid is wider than its box: fixed keeps the given widths instead of squeezing them.
          layout: settings.stickyFirst ? "fixed" : undefined,
          striped: settings.striped,
          edgeInset: settings.edgeInset ? "none" : undefined,
          hoverable: settings.hoverable,
          stickyHeader: settings.stickyHeader,
          maxHeight: settings.stickyHeader ? 240 : undefined,
          selectable: settings.selectable,
          sortable: settings.sortable,
          selected: get("selected", []),
          onSelectionChange: change("selected"),
          // A finished project cannot be picked for bulk actions; its checkbox stays off.
          rowSelectable: settings.lockDone && example.project ? (row: any) => row.status !== '완료' : undefined,
          expandable: settings.expandable,
          expandedRows: get("expanded", []),
          onExpandedRowsChange: change("expanded"),
          renderExpand: detail,
          renderSelectionToolbar: selectionAction,
          selectionSearch: settings.searchable && settings.selectable && settings.selectionSearch ? 'inline' : undefined,
          groupSelection: grouped && settings.selectable && settings.groupSelection ? 'button' : undefined,
          onRowClick: example.project && settings.cardLayout === 'tiles' ? (row: any) => message(row.name + ' · ' + row.summary) : undefined,
          groupBy: settings.grouped && example.project ? 'status' : undefined,
          expandedGroups: grouped ? get('expandedGroups', groupValues) : undefined,
          onExpandedGroupsChange: grouped ? change('expandedGroups') : undefined,
          summary: settings.grouped ? (example.project ? { budget: 'sum' } : example.metrics ? { orders: 'sum', revenue: 'sum' } : undefined) : undefined,
          summaryFormat: settings.grouped ? (value: number | null, column: any) => value == null ? '' : ['budget', 'revenue'].includes(column.key) ? priceFormat(value) : new Intl.NumberFormat('ko-KR').format(value) : undefined,
          renderCell: (value: any, column: any, row: any) => {
            if (example.project && column.key === 'status') return status(row);
            if (example.project && column.key === 'actions') return view(row);
            if ((example.project || example.metrics) && column.key === 'progress') return progress(row);
            if (example.project && column.key === 'budget') return money(row, 'budget');
            if (example.metrics && column.key === 'revenue') return money(row, 'revenue');
            if (example.metrics && column.key === 'change') return delta(row);
            return column.type === 'number' ? new Intl.NumberFormat('ko-KR').format(Number(value)) : value;
          },
          responsive: settings.responsive,
          cardTitle: "name",
          cardSections: example.cardSections,
          ...example.card,
          ariaLabel: example.ariaLabel,
          loading,
          error: error ? "조회 오류" : null,
          hasLoadedOnce: true,
          searchable: settings.searchable,
          // The table filters the projects itself as the query is typed.
          searchMode: settings.clientSearch ? 'client' : undefined,
          searchKeys: settings.clientSearch ? ['name', 'owner'] : undefined,
          onSearch: (q: string) => message("프로젝트 검색: " + q),
          onSortChange: (s: any) => message("정렬 " + s.key + " " + s.order),
        },
      );
      return grouped ? h('KjunStack', { gap: 'sm' }, [
        h('KjunInline', { justify: 'end', gap: 'sm' }, [
          h('KjunButton', { size: 'sm', variant: 'ghost', ...action(() => set('expandedGroups', groupValues)) }, '전체 펼치기'),
          h('KjunButton', { size: 'sm', variant: 'ghost', ...action(() => set('expandedGroups', [])) }, '전체 접기'),
        ]),
        table,
      ]) : table;
    }
    case "KjunKpiHero":
      return h(name, {
        label: "총 평가 금액",
        value: 123456789,
        suffix: "원",
        deltaAbsolute: 2345678,
        deltaPercent: 1.9,
        deltaDescription: "전일 대비",
        loading,
        animated: false,
        formatter: (n: number) => new Intl.NumberFormat("ko-KR").format(n),
        secondary: [
          {
            label: "수익률",
            value: 12.3,
            suffix: "%",
            decimals: 1,
            semantic: "price",
          },
        ],
      });
    case "KjunKpiRow":
      return h(name, {
        loading, mobileSummary:settings.mobileSummary,
        items: [
          { label: "평가 금액", value: 1234567, suffix: "원" },
          {
            label: "수익률",
            value: 2.35,
            decimals: 2,
            suffix: "%",
            semantic: "price",
          },
          {
            label: "상태",
            value: "정상",
            valueKind: "text",
            badge: { text: "연결", variant: "success" },
          },
        ],
      });
    case "KjunAnimatedNumber":
      return h("Stack", {}, [
        h(name, {
          value: get("number", 1234567),
          suffix: "원",
          fromPrevious: true,
        }),
        button("숫자 변경", () => set("number", get("number", 1234567) + 123)),
      ]);
    case "KjunPriceCell":
      return h("Stack", {}, [
        h(name, {
          value: get("price", 84200),
          formatter: priceFormat,
          stale: settings.stale,
          flash: true,
        }, undefined, { status: settings.stale ? h("KjunBadge", { variant: "warning", size: "xs" }, "지연") : null }),
        h("Group", {}, [
          button("오름", () => set("price", get("price", 84200) + 100)),
          button("내림", () => set("price", get("price", 84200) - 100)),
        ]),
      ]);
    case "KjunSignedValue":
      return h(
        "Group",
        {},
        [-1.25, 0, 2.35].map((value) =>
          h(name, {
            value,
            format: "percent",
            loading,
            stale: settings.stale,
          })
        )
      );
    case "KjunDeviation":
      return h(
        "Group",
        {},
        [-1.25, 0, 2.35].map((value) => h(name, { value, variant: "badge" }))
      );
    case "KjunHeatmapCell":
      return h(
        "Group",
        {},
        [-4, -1, 0, 2, 6, 10].map((value) =>
          h(name, { value, min: -5, max: 10, center: 0, mode: "price" }, (value > 0 ? "+" : "") + value + "%")
        )
      );
    case "KjunProgressCell":
      return h("Stack", {}, [
        h(name, { value: 42, max: 100, showLabel: true, ariaLabel: "A팀 진척" }),
        h(name, { value: 12, max: 20, valueText: "12/20건", ariaLabel: "B팀 진척" }),
      ]);
    case "KjunCollectionMark":
      return h("Group", {}, [
        h(name, { kind: "favorite", active: true }),
        h(name, { kind: "interest", active: true }),
      ]);
    case "KjunExecutionStatusBadge": {
      // appStates: the app's own statuses beside the built-in ones; indicator picks which carry the dot.
      const states = settings.appStates ? executionAppStates : undefined;
      return h(
        "Group",
        {},
        [...(settings.indicator !== "running" || settings.appStates ? ["queued", "starting", "running", "stopping"] : ["queued", "running"]), "completed", "failed", ...(settings.appStates ? ["timed_out", "paused"] : [])].map((status) =>
          h(name, { status, indicator: settings.indicator === "running" ? undefined : settings.indicator, states })
        )
      );
    }
    case "KjunSparkline": {
      // The same series the usage example shows: null marks a gap, and the baseline is the previous close.
      const spark = sparklineSample(String(settings.data ?? "상승"));
      const chart = h(name, { data: spark.data, width: 240, height: 64, variant: settings.variant, fill: settings.fill, stretch: settings.stretch, semantic: "price",
        baseline: settings.baseline === false ? undefined : spark.baseline, ariaLabel: spark.label });
      return settings.stretch ? h("Box", { width: 480 }, chart) : chart;
    }
    case "KjunMarketSimpleList":
      return h(name, {
        ...market,
        priceValue: (r: any) => r.price,
        changeValue: (r: any) => r.change,
      }, undefined, marketStatus);
    case "KjunMarketTable": {
      // flash: "시세 갱신" moves the prices so the price column flashes; wide adds columns that scroll under the pinned
      // name; active keeps the row the reader opened filled.
      const tick = Number(get("tick", 0));
      const tableRows = market.rows.map((r: any, i: number) => ({ ...r, price: r.price + (i === 1 ? -100 : 100) * tick,
        volume: ["12,340", "5,120", "880"][i] ?? "-", cap: ["8.2조", "1.1조", "320억"][i] ?? "-" }));
      const tableColumns = [
        ...market.columns.map((column: any) => column.type === "price" && settings.flash ? { ...column, flash: true } : column),
        ...(settings.wide ? [{ key: "volume", label: "거래량", align: "right" }, { key: "cap", label: "시가총액", align: "right" }] : []),
      ];
      const table = h(name, {
        ...market,
        rows: tableRows,
        columns: tableColumns,
        activeKey: settings.active ? get("active", "b") : undefined,
        divider: settings.divider !== false,
        onRowClick: (r: any) => { set("active", r.id); message(r.name); },
        onToggleFavorite: (r: any) => message("즐겨찾기 " + r.name),
        onToggleInterest: (r: any) => message("관심 " + r.name),
        onSort: (key: string) => message((tableColumns.find((column: any) => column.key === key)?.label || "선택한 항목") + " 기준으로 정렬했습니다."),
      }, undefined, marketStatus);
      return settings.flash ? h("Stack", {}, [table, h("Group", {}, [button("시세 갱신", () => set("tick", tick + 1))])]) : table;
    }
    case "KjunMarketCards":
      return h(name, {
        ...market,
        storageNamespace: "kjun-docs-market",
        metricConfig: {
          price: { label: "가격", format: "price", sortKey: "price" },
          change: { label: "변동", format: "percent", sortKey: "change" },
        },
        priceMetricKeys: ["price"],
        changeMetricKey: "change",
        onSort: (key: string) => message((market.columns.find(column => column.key === key)?.label || "선택한 항목") + " 기준으로 정렬했습니다."),
      });
    case "KjunMarketListPanel":
      return h(name, {}, h("KjunMarketSimpleList", { ...market, priceValue: (r: any) => r.price, changeValue: (r: any) => r.change }), {
        controls: h("KjunFilterGroup", {
          value: "a",
          options,
          onValueChange: (v: any) => message(String(v)),
        }),
      });
    default:
      throw Error("Missing example: " + name);
  }
}

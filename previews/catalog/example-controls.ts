import { textExample } from "../../shared/text-examples";
import {
  buttonComparisons,
  buttonRowHeight,
  formActionsComparisons,
  formActionsFill,
  inputComparisons,
  inputCaseProps,
  fieldOptions,
  groupedFieldOptions,
  rows,
  columns,
  options,
  viewOptions,
  statusFilterOptions,
  priceFormat,
  searchLoader,
  type ExampleTools,
} from "./example-tools";
export function renderControlExample(name: string, tools: ExampleTools): any {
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
    singleField,
    market,
    query,
    settings, rows, options,
    domainColors,
  } = tools;
  switch (name) {
    case "KjunButton": {
      const cases = buttonComparisons[String(settings.comparison)];
      // Captions share one line; each button sits centred in a row as tall as the row's tallest button.
      if (cases) return h("Group", { style: { alignItems: "flex-start" } }, cases.map(item => h("Stack", {}, [
        h("Text", { "data-caption": "" }, item.caption),
        h("Group", { style: { minHeight: buttonRowHeight(cases.map(other => other.props?.size ?? settings.size)), flexDirection: "column", justifyContent: "center", alignItems: "flex-start" } }, [h(name, { size: settings.size, variant: settings.variant, disabled, loading,
          ...item.props, ...action(() => set("count", get("count", 0) + 1)),
        }, item.label, item.prefixNode ? { prefix: h("KjunIcon", item.prefixNode) } : {})]),
      ])));
      return h("Stack", {}, [h("Group", {}, [h(name, {
        size: settings.size, variant: settings.variant, shape: settings.shape, disabled, loading,
        block: settings.block, ...(settings.iconOnly ? { prefixIcon: "plus", ariaLabel: "항목 추가" } : {}),
        ...action(() => set("count", get("count", 0) + 1)),
      }, settings.iconOnly ? undefined : settings.shape === "circle" ? "7" : "계속하기")]),
      h("Text", {}, get("count", 0) ? get("count", 0) + "번 실행했습니다" : "버튼을 눌러보세요")]);
    }
    case "KjunIcon":
      return h("Group", {}, [
        h(name, { name: "heart", size: 28 }),
        h(name, { name: "heart", filled: true, size: 28 }),
        h(name, { name: "star", filled: true, size: 28 }),
        h(name, { name: "refresh", spin: settings.spin, size: 28 }),
      ]);
    case "KjunBadge":
      return h(
        "Group",
        {},
        [
          "default",
          "primary",
          "success",
          "warning",
          "danger",
          "price-up",
          "price-down",
        ].map((variant) => h(name, { variant, dot: true }, variant))
      );
    case "KjunSpinner":
      return h(name, { size: "md", text: "조회 중" });
    case "KjunText": {
      const { title, description, pairs, details } = textExample;
      return h("KjunStack", {}, [
        h("KjunStack", { gap: "xs" }, [h(name, { variant: "sectionTitle" }, title), h(name, { tone: "secondary" }, description)]),
        h("KjunTiles", { minItem: "sm", maxColumns: 2 }, pairs.flatMap(({ variants, sample }) =>
          variants.map(variant => h("KjunStack", { gap: "xs" }, [
            h(name, { variant: "caption", tone: "secondary" }, variant),
            h(name, { variant }, sample),
          ])))),
        h(name, { maxLines: 2, expandable: true }, details),
      ]);
    }
    case "KjunStack": {
      // Card content groups title and description tightly (smMd) and keeps the action a step apart (the chosen gap);
      // a settings list shows divider; a fixed height shows Spacer and justify; a product card turns into a row on wide screens.
      const own = { gap: settings.gap, align: settings.align, justify: settings.justify, padding: settings.padding,
        divider: settings.divider === "없음" ? false : settings.divider,
        direction: settings.direction === "좁으면 세로" ? { base: "column", medium: "row" } : settings.direction };
      const spacer = settings.spacer ? [h("KjunSpacer", {})] : [];
      if (settings.content === "설정 목록") return h(name, own,
        ["푸시 알림", "이메일 요약", "야간 방해 금지"].map((label, index) => h("KjunSwitch", { label, value: get("switch" + index, index === 0), onValueChange: change("switch" + index) })));
      if (settings.content === "높이 채우기") return h("Box", { width: 240, height: 280 }, h(name, { ...own, style: { height: "100%" } }, [
        h(name, { gap: "xs" }, ["홈", "자산", "와치리스트"].map(label => h("KjunText", {}, label))), ...spacer,
        h(name, { gap: "xs" }, [h("KjunText", { variant: "label" }, "김하늘 · 관리자"), h("KjunText", {}, "설정")])]));
      if (settings.content === "상품 카드") return h(name, { ...own, align: settings.align === "stretch" ? "center" : settings.align }, [
        h("KjunAvatar", { name: "무선 이어폰", size: "xl", shape: "square" }),
        h(name, { gap: "xs" }, [h("KjunText", { variant: "cardTitle" }, "무선 이어폰"), h("KjunText", { tone: "secondary" }, "39,000원")]), ...spacer,
        h("KjunButton", {}, "담기")]);
      return h(name, own, [
        h(name, { gap: "smMd" }, [h("KjunText", { variant: "cardTitle" }, "알림 설정"), h("KjunText", { tone: "secondary" }, "받을 알림을 고르세요.")]), h("KjunButton", {}, "저장")]);
    }
    case "KjunInline":
      return h(name, { gap: "sm", justify: "end" }, [h("KjunButton", { variant: "secondary" }, "취소"), h("KjunButton", {}, "저장")]);
    case "KjunSpacer":
      // A filled panel shows where the far end is: a side menu with the profile at its foot, and a toolbar with its actions at the right.
      return h("KjunStack", { gap: "md" }, [
        h("Box", { width: 240 }, h("KjunCard", { surface: "muted" }, h("KjunStack", { gap: "xs", style: { height: platform === "vue3" ? "168px" : 168 } }, [
          ...["홈", "자산", "혜택"].map(label => h("KjunText", {}, label)), h(name, {}), h("KjunText", {}, "프로필"), h("KjunText", {}, "설정")]))),
        h("KjunCard", { surface: "muted" }, h("KjunInline", { gap: "sm" }, [h("KjunText", { variant: "cardTitle" }, "프로젝트"), h(name, {}),
          h("KjunButton", { variant: "secondary" }, "취소"), h("KjunButton", {}, "저장")])),
      ]);
    case "KjunTiles":
      // Filled cards with different lengths show the shared row height and a last row that keeps the cell width.
      return h(name, { minItem: "md" }, [["모바일 앱 리뉴얼", "진행 중 · 11월 30일 마감"], ["파트너 대시보드", "검토 중 · 디자인 시안 3건과 API 문서 정리가 남았습니다"],
        ["온보딩 개선", "진행 중"], ["결제 화면 정리", "완료 · 12월 배포"]].map(([title, body]) =>
        h("KjunCard", { title, surface: "muted" }, [h("KjunText", { tone: "secondary" }, body)])));
    case "KjunAlert":
      return h(name, {
        variant: settings.tone, size: settings.size, title: settings.title,
        // "기본" keeps the tone's icon; a name replaces it and "없음" draws none.
        ...(settings.icon && settings.icon !== "기본" ? { icon: settings.icon === "없음" ? false : settings.icon } : {}),
        closable: settings.closable, onClose: () => message("알림 닫힘"),
      }, settings.body, settings.action
        ? { actions: h("KjunButton", { variant: "secondary", ...action(() => message("재시도 요청")) }, "다시 시도") }
        : {});
    case "KjunProgress":
      return h("Stack", {}, [
        h(name, {
          value: get("progress", 42),
          showLabel: true,
          label: "완료율",
          // A reference point on the value's own scale, such as where the work should be by today.
          ...(settings.marker ? { marker: 60, markerLabel: "오늘 기준 60%", subLabel: "오늘 기준 60%" } : {}),
        }),
        button("진행", () => set("progress", (get("progress", 42) + 10) % 101)),
      ]);
    case "KjunInput": {
      const cases = inputComparisons[String(settings.comparison)];
      if (cases) return h("Box", { width: 360 }, h("FieldStack", {}, cases.map((item, index) => h("KjunFormGroup", {
        label: item.caption, error: item.props?.error ? "목록 이름을 입력해 주세요." : "",
      }, h(name, { size: settings.size, value: get("inputCase" + index, item.value || ""),
        onValueChange: change("inputCase" + index), placeholder: "목록 이름", ...inputCaseProps(item.props, platform === "native"),
      }, undefined, item.suffix ? { suffix: h("Text", {}, item.suffix) } : {})))));
      return h("Box", { width: 360 }, h("KjunFormGroup", { label: "목록 이름", hint: "동료가 구분할 수 있는 이름을 입력하세요.", error: error ? "목록 이름을 입력해 주세요." : "" },
        h(name, { value: get("input", ""), onValueChange: change("input"), size: settings.size, disabled,
          readOnly: settings.readOnly, error, clearable: true, placeholder: "예: 장기 보유 자산" })));
    }
    case "KjunFormGroup":
      return h(
        name,
        {
          label: settings.label,
          hint: settings.hint,
          required: settings.required,
          error: settings.errorMessage,
        },
        input(),
        // The character count as a string: Vue takes it as the labelEnd slot, React and Native as a prop; each draws it in the
        // label row's caption style (a preview Text would bring its own size and colour).
        settings.labelEnd ? { labelEnd: `${String(get("input", "")).length}/30` } : undefined
      );
    case "KjunFormActions": {
      const props = { ...Object.fromEntries(['size', 'variant', 'cancelVariant', 'confirmText', 'cancelText', 'showCancel', 'showConfirm', 'cancelDisabled'].map(key => [key, settings[key]])), fill: formActionsFill(settings.fill) };
      const cases = formActionsComparisons[String(settings.comparison)] || [{ caption: '', props: {} }];
      return h('Box', { width: Number(settings.exampleWidth || 360) },
        h('Stack', {}, cases.map(item => h('Stack', {}, [item.caption ? h('Text', { "data-caption": "" }, item.caption) : null,
          h(name, { ...props, loading, confirmDisabled: disabled, ...item.props,
            onConfirm: () => message('확인'), onCancel: () => message('취소') }),
        ]))));
    }
    case "KjunTextarea":
      return singleField("목록 설명", "목록의 목적을 간단히 설명해 주세요.", h(name, {
        value: get("textarea", ""),
        onValueChange: change("textarea"),
        placeholder: "목록의 목적과 공유할 내용을 입력하세요.",
        ariaLabel: "목록 설명",
        rows: 3,
        maxRows: Number(settings.maxRows),
        variant: settings.plain ? "plain" : undefined,
        maxLength: settings.showCount || settings.composer ? 200 : undefined,
        showCount: settings.showCount || settings.composer,
        submitLabel: settings.composer ? "보내기" : undefined,
        onSubmit: settings.composer ? (value: string) => { set("message", "보내기: " + value); set("textarea", ""); } : undefined,
        readOnly: settings.readOnly,
        size: settings.size,
        disabled,
        error,
      }, undefined, settings.composer ? { actions: h("KjunButton", { variant: "ghost", size: "sm", prefixIcon: "plus", ariaLabel: "첨부 추가", disabled, ...action(() => set("message", "파일 첨부 요청")) }) } : undefined), error ? "목록 설명을 입력해 주세요." : "");
    case "KjunSelect":
      return singleField("공개 범위", "선택한 범위의 사용자만 목록을 볼 수 있습니다.", h(name, {
        value: get("select", settings.multiple ? [] : null),
        multiple: settings.multiple,
        multipleDisplay: settings.multiple ? settings.multipleDisplay : undefined,
        size: settings.size,
        readOnly: settings.readOnly,
        open: get("selectOpen", false),
        onOpenChange: change("selectOpen"),
        onValueChange: change("select"),
        options: settings.grouped ? groupedFieldOptions(settings.data) : fieldOptions(name, settings.data),
        ariaLabel: "공개 범위",
        searchable: settings.searchable,
        clearable: settings.clearable,
        disabled,
        loading,
        error,
      }), error ? "공개 범위를 선택해 주세요." : "");
    case "KjunCombobox":
      return singleField("자산 선택", "자산 이름을 입력해 후보를 찾아보세요.", h(name, {
        value: get("combo", null),
        onValueChange: change("combo"),
        options: fieldOptions(name, settings.data),
        ariaLabel: "자산 선택",
        clearable: true,
        size: settings.size,
        loading,
        error,
        disabled,
      }), error ? "목록에 있는 자산을 선택해 주세요." : "");
    case "KjunSearchInput":
      return singleField("자산 검색", "이름이나 종목 코드를 입력하세요.", h(name, {
        value: get("search", ""),
        onValueChange: change("search"),
        clearable: settings.clearable,
        searchIcon: settings.searchIcon,
        size: settings.size,
        error,
        ariaLabel: "자산 검색",
        placeholder: "한국어 또는 AAA 검색",
        disabled,
        ...(settings.mode === "일반 입력" ? {
          debounce: settings.debounce,
          loading: settings.loading,
          onEnter: (query: string) => message(query ? query + " 검색" : "검색어 없음"),
        } : {
          loadOptions: searchLoader(settings.response),
          labelField: "name",
          minChars: settings.minChars,
          highlightMatch: settings.highlightMatch,
          // The code a query can match sits at the row's end, so a result found by "AAA" shows why it matched.
          renderOption: (r: any, { highlight }: { highlight: (text: string) => unknown }) =>
            h("KjunInline", { justify: "between", wrap: false, gap: "sm", style: { flex: 1, minWidth: 0 } }, [
              h("KjunText", { variant: platform === "native" ? "body" : "inherit", maxLines: 1 }, settings.highlightMatch ? highlight(r.name) : r.name),
              h("KjunText", { variant: platform === "native" ? "body" : "inherit", tone: "tertiary", numeric: true },
                settings.highlightMatch ? highlight(r.symbol) : r.symbol),
            ]),
          onSelect: (r: any) => message(r.name),
          onSearchError: () => message("검색 오류"),
        }),
      }), error ? "검색어를 다시 확인해 주세요." : "");
    case "KjunDatePicker":
      return singleField("시작일", "목록을 사용하기 시작할 날짜를 선택하세요.", h(name, {
        value: get("date", "2026-09-12"),
        onValueChange: change("date"),
        min: "2026-09-01",
        max: "2026-09-30",
        ariaLabel: "시작일",
        size: settings.size,
        clearable: settings.clearable,
        disabled,
        error,
      }), error ? "시작일을 선택해 주세요." : "");
    case "KjunDateRangePicker":
      return singleField("사용 기간", "목록을 공유할 기간을 선택하세요.", h(name, {
        value: get("range", { start: "2026-09-08", end: "2026-09-16" }),
        onValueChange: change("range"),
        min: "2026-09-01",
        max: "2026-10-31",
        ariaLabel: "사용 기간",
        size: settings.size,
        clearable: settings.clearable,
        maxDays: settings.maxDays ? 7 : undefined,
        disabled,
        error,
      }), error ? "사용 기간을 선택해 주세요." : "");
    case "KjunButtonGroup":
      return settings.iconOnly ? h(name, {
        size: settings.size,
        fullWidth: settings.fullWidth,
        value: get("view", "line"),
        options: viewOptions,
        onValueChange: change("view"),
        ariaLabel: "차트 형태",
        disabled,
      }) : h(name, {
        size: settings.size,
        fullWidth: settings.fullWidth,
        value: get("group", "a"),
        options,
        onValueChange: change("group"),
        ariaLabel: "과일 보기",
        disabled,
      });
    case "KjunFilterGroup":
      // Counts and the scrolling row use status filters; a 280px box makes the row overflow so its edges fade.
      if (settings.count || settings.scroll) {
        const group = h(name, {
          value: get("status", ["doing"]),
          multiple: true,
          scroll: !!settings.scroll,
          options: statusFilterOptions(!!settings.count),
          onValueChange: change("status"),
          ariaLabel: "상태 필터",
          disabled,
        });
        return settings.scroll ? h("Box", { width: 280 }, group) : group;
      }
      return h(name, {
        value: get("filters", ["a"]),
        multiple: true,
        options,
        onValueChange: change("filters"),
        ariaLabel: "과일 필터",
        disabled,
      });
    case "KjunTabs":
    case "KjunTabPane":
      // Many tabs overflow the 320px box: the row scrolls, fades at the edges with more tabs and keeps the selected tab in view.
      return h("Box", { width: settings.many ? 320 : undefined }, h(
        "KjunTabs",
        { ariaLabel: "예제 보기", value: get("tab", "one"), onValueChange: change("tab"), variant: settings.variant, density: settings.density, fullWidth: !!settings.fullWidth },
        [
          h("KjunTabPane", { name: "one", label: "첫 탭", ...(settings.detail ? { icon: "home" } : {}) }, "첫 내용"),
          h("KjunTabPane", { name: "two", label: "둘째 탭", ...(settings.detail ? { icon: "bell", badge: 3, badgeVariant: "danger" } : {}) }, "둘째 내용"),
          h(
            "KjunTabPane",
            { name: "blocked", label: "비활성 탭", disabled: true },
            "비활성 내용"
          ),
          ...(settings.many ? [["archive", "보관"], ["trash", "휴지통"], ["shared", "공유됨"], ["starred", "중요"]].map(([name, label]) => h("KjunTabPane", { name, label }, label + " 내용")) : []),
        ]
      ));
    case "KjunDropdown":
    case "KjunDropdownItem":
    case "KjunDropdownDivider":
    case "KjunDropdownSection":
    case "KjunDropdownSubmenu":
      return h("KjunDropdown", { disabled, density: settings.density }, menuItems(), {
        trigger: button("메뉴 열기", () => {}),
      });
    case "KjunMenuButton":
      return h(name, { label: "작업 메뉴", size: settings.size, variant: settings.variant, compact: settings.compact, ...(settings.icon && settings.icon !== "없음" ? { icon: settings.icon } : {}), ...(settings.chevron === false ? { chevron: false } : {}), density: settings.density, disabled, loading }, menuItems());
    case "KjunAccordion":
    case "KjunAccordionItem":
      return h("KjunAccordion", { tone: settings.tone, multiple: settings.multiple, divider: !!settings.divider, separated: !!settings.separated }, [
        h("KjunAccordionItem", { title: "첫 항목", disabled: !!settings.itemDisabled, ...(settings.detail ? { icon: "cash", description: "카드 2개 등록됨" } : {}) }, "첫 내용"),
        h("KjunAccordionItem", { title: "둘째 항목", ...(settings.detail ? { icon: "bell", description: "푸시와 이메일" } : {}) }, "둘째 내용",
          settings.trailing ? { trailing: h("KjunBadge", { variant: "info" }, "새 알림 2") } : undefined),
      ]);
    case "KjunModal":
    case "KjunDrawer":
      return h("Stack", {}, [
        button(name === "KjunModal" ? "모달 열기" : "패널 열기", () =>
          set("open", true)
        ),
        h(
          name,
          {
            open: get("open", false),
            onOpenChange: change("open"),
            title: settings.title || "작업 확인",
            ...(name === "KjunModal" ? {
              size: settings.size || "md", confirmText: settings.confirmText || "확인", showFooter: true,
              confirmVariant: settings.confirmVariant || "primary", showHeader: settings.showHeader !== false,
              closeOnOverlay: settings.closeOnOverlay !== false, noPadding: !!settings.noPadding,
              loading, confirmDisabled: disabled,
              onConfirm: () => { set("open", false); message("저장했습니다"); },
            } : {
              position: settings.position || "right",
            }),
          },
          h("Stack", {}, [
            input(),
            // A secondary body action leaves the footer's confirm as the layer's one primary action; in a row it keeps its own
            // width on every platform, so only the footer spans the window.
            h("Group", {}, h("KjunButton", { variant: "secondary", ...action(() =>
              feedback.toast.info("열린 레이어의 영역 알림", { duration: 0 })
            ) }, "알림 표시")),
          ]),
          name === "KjunDrawer" ? {
            ...(settings.footer === false ? {} : { footer: h("KjunFormActions", { confirmText: "적용", onCancel: () => set("open", false), onConfirm: () => { set("open", false); message("적용했습니다"); } }) }),
            ...(settings.headerActions ? { headerActions: h("KjunButton", { variant: "ghost", size: "sm", ...action(() => message("초기화했습니다")) }, "초기화") } : {}),
          } : undefined
        ),
      ]);
    case "KjunSheet": {
      const detents = settings.detents === "half·full" ? ["half", "full"] : settings.detents === "auto·full" ? ["auto", "full"] : ["auto"];
      const rows = settings.content ? Array.from({ length: 24 }, (_, i) => "항목 " + (i + 1)) : ["최신순", "인기순", "가격 낮은순"];
      return h("Stack", {}, [
        button("시트 열기", () => set("open", true)),
        h("KjunSheet", {
          open: get("open", false), onOpenChange: change("open"), title: settings.title || "필터",
          ...(settings.description ? { description: "적용할 조건을 고르세요." } : {}),
          detents, closable: !!settings.closable,
          ...(settings.dimFull ? { dimFrom: "full" } : {}),
          onDetentChange: (detent: string) => message("높이: " + detent),
        },
          h("KjunRadioGroup", { value: get("sort", rows[0]), onValueChange: change("sort"), ariaLabel: "정렬", options: rows.map(label => ({ value: label, label })) }),
          {
            ...(settings.footer === false ? {} : { footer: h("KjunFormActions", { confirmText: "적용", onCancel: () => set("open", false), onConfirm: () => { set("open", false); message("적용했습니다"); } }) }),
            ...(settings.headerActions ? { headerActions: h("KjunButton", { variant: "ghost", size: "sm", ...action(() => message("초기화했습니다")) }, "초기화") } : {}),
          }),
      ]);
    }
    case "KjunBreadcrumb":
      // A long trail folds the steps between the first and the last two into the "…" menu.
      return h(name, {
        items: settings.long
          ? [{ label: "홈", to: "#home" }, { label: "프로젝트", to: "#projects" }, { label: "디자인 시스템", to: "#system" }, { label: "컴포넌트", to: "#components" }, { label: "현재 위치" }]
          : [{ label: "홈", to: "#home" }, { label: "목록", to: "#list" }, { label: "현재 위치" }],
        maxItems: settings.long ? 3 : undefined,
        onNavigate: (item: { label: string }) => message(item.label + "(으)로 탐색"),
      });
    case "KjunPagination":
      return h(name, {
        currentPage: get("page", 1),
        totalPages: 10,
        totalRows: 195,
        pageSize: get("pageSize", 20),
        showInfo: true,
        showSizeSelector: true,
        layout: settings.layout,
        disabled,
        onPageChange: change("page"),
        onPageSizeChange: (n: number) => { set("pageSize", n); message("페이지 크기 " + n); },
      });
    case "KjunFab":
      // A sized frame keeps the FAB, which is fixed (web) or absolute (Native), inside the example.
      return h("Box", { width: 280, height: 160 }, h(name, { icon: "plus", ariaLabel: settings.label ? undefined : "일정 추가", label: settings.label || undefined, collapsed: !!settings.collapsed, size: settings.size, loading, disabled, ...action(() => set("count", get("count", 0) + 1)) }));
    case "KjunIconToggle": {
      const kind = settings.usage === "즐겨찾기" ? "favorite" : settings.usage === "관심" ? "interest" : null;
      const label = kind === "favorite" ? "즐겨찾기" : "관심";
      return h(name, {
        active: get("active", false),
        activeIcon: kind === "favorite" ? "star" : "heart",
        ariaLabel: kind ? "예제 항목 " + label + (get("active", false) ? " 해제" : " 등록") : "좋아요",
        ...(kind ? { activeColor: platform === "native" ? domainColors[kind] : `var(--kjun-${kind})` } : {}),
        size: settings.size,
        disabled,
        loading,
        onToggle: () => set("active", !get("active", false)),
      });
    }
    case "KjunCopyButton":
      return h(name, {
        value: "KJUN UI",
        text: "복사",
        disabled,
        copyText: async (value: string) => {
          message("프로젝트 복사 콜백: " + value);
        },
        onCopied: () => message("복사 완료"),
      });
    case "KjunRefreshButton":
      return h(name, {
        targetName: "목록",
        mode: settings.mode,
        size: settings.size,
        loading,
        disabled,
        // A returned promise keeps the button loading until the list has reloaded.
        onRefresh: () => new Promise(resolve => setTimeout(resolve, 1200)).then(() => message("갱신 완료")),
      });
    case "KjunExternalLink":
      return h(
        name,
        {
          href: "https://example.com",
          openUrl: () => message("프로젝트 링크 열기 콜백"),
        },
        "외부 페이지"
      );
    case "KjunScrollFade":
      return h(
        name,
        {},
        h(
          "ScrollItems",
          {},
          Array.from({ length: 12 }, (_, i) =>
            h(
              "KjunButton",
              { variant: "secondary", size: "sm", key: i },
              "항목 " + (i + 1)
            )
          )
        )
      );
    case "KjunProvider":
      return h("KjunCard", { title: "프로젝트 영역" }, input());
    case "KjunFeedbackProvider":
      return h("Group", {}, [
        ...(["전체", "Toast"].includes(settings.service) ? [button("Toast 표시", () =>
          feedback.toast[settings.tone === "danger" ? "error" : settings.tone as "success"](settings.message, {
            title: settings.title, duration: settings.duration, closable: settings.closable,
            ...(settings.toastIcon === "없음" ? { icon: false } : settings.toastIcon && settings.toastIcon !== "기본" ? { icon: settings.toastIcon } : {}),
          }))] : []),
        ...(["전체", "Confirm"].includes(settings.service) ? [button("Confirm 요청", async () => {
          // A failed onConfirm stays in the dialog as its error; the promise ends only with true or false.
          const confirmed = await feedback.confirm({ title: settings.confirmTitle, message: settings.confirmMessage,
            type: settings.tone, confirmText: settings.confirmText, cancelText: settings.cancelText,
            onConfirm: async () => {
              if (settings.confirmAction !== "즉시 완료") await new Promise(resolve => setTimeout(resolve, 600));
              if (settings.confirmAction === "비동기 실패") throw Error("저장에 실패했습니다");
            },
          });
          message(String(confirmed));
          return confirmed;
        })] : []),
        ...(["전체", "Prompt"].includes(settings.service) ? [button("Prompt 요청", async () => {
          const result = await feedback.prompt({ title: settings.promptTitle, message: settings.promptMessage,
            type: settings.tone, confirmText: settings.confirmText, cancelText: settings.cancelText,
            initialValue: settings.initialValue, label: "목록 이름", maxLength: 20,
            // A danger prompt asks for the exact name before its confirm button turns on.
            requiredValue: settings.tone === "danger" ? "주말 장보기" : undefined,
            validator: settings.validate ? value => value.trim().length > 1 || "두 글자 이상 입력하세요." : undefined,
          });
          message(String(result));
          return result;
        })] : []),
        ...(["전체", "Alert"].includes(settings.service) ? [button("Alert 요청", async () => {
          await feedback.alert({ title: settings.alertTitle, message: settings.alertMessage, type: settings.tone, confirmText: settings.confirmText });
          message("확인함");
          return "acknowledged";
        })] : []),
      ]);
    default:
      throw Error("Missing example: " + name);
  }
}

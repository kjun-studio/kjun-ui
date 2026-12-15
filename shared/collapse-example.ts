import type { PlatformName } from "./demo-config";

/** 본문 자식이 검색어를 직접 보관해야 keepMounted의 효과를 확인할 수 있다. */
export function collapseDraftSource(platform: PlatformName) {
  if (platform === "vue3") return `import { h, ref } from "vue";

const DraftInput = {
  setup() {
    const query = ref("");
    return () => h(KjunInput, {
      ariaLabel: "검색어",
      placeholder: "검색어",
      modelValue: query.value,
      "onUpdate:modelValue": value => { query.value = value; },
    });
  },
};`;
  return `function DraftInput() {
  const [query, setQuery] = useState("");
  return (
    <KjunInput
      ariaLabel="검색어"
      placeholder="검색어"
      value={query}
      ${platform === "native" ? "onChangeText" : "onValueChange"}={setQuery}
    />
  );
}`;
}

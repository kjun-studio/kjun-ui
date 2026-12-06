import { swatchColors, swatchImages, swatchSymbols } from "../../shared/swatch-examples";
import type { ExampleTools } from "./example-tools";

export function renderChoiceExample(name: string, tools: ExampleTools) {
  const { h, platform, disabled, error, set, get, change, settings, options } = tools;
  switch (name) {
    case "KjunCheckbox": {
      // The error state comes from an enclosing FormGroup, as in a real form.
      const box = h(name, {
        value: get("checked", false),
        onValueChange: change("checked"),
        label: "알림 받기",
        description: settings.description ? "새 활동이 있으면 이메일로 알려드립니다." : undefined,
        size: settings.size,
        disabled,
      });
      return error ? h("KjunFormGroup", { label: "알림", error: "알림 받기에 동의해 주세요." }, box) : box;
    }
    case "KjunSwitch":
      return h(name, {
        value: get("switch", false),
        onValueChange: change("switch"),
        label: "자동 갱신",
        description: settings.description ? "새 데이터가 있으면 바로 보여줍니다." : undefined,
        size: settings.size,
        loading: settings.loading,
        disabled,
      });
    case "KjunRadio": {
      const group = h(
        "KjunRadioGroup",
        { value: get("radio", error ? null : "a"), onValueChange: change("radio"), direction: settings.description ? "vertical" : "horizontal", size: settings.size },
        [
          h(name, { val: "a", label: "일반 배송", description: settings.description ? "2~3일 · 무료" : undefined, disabled }),
          h(name, { val: "c", label: "빠른 배송", description: settings.description ? "내일 도착 · 3,000원" : undefined }),
        ]
      );
      return error ? h("KjunFormGroup", { label: "배송 방법", error: "배송 방법을 골라 주세요." }, group) : group;
    }
    case "KjunRadioGroup": {
      const group = h(name, {
        value: get("radio", error ? null : "a"),
        options,
        size: settings.size,
        disabled,
        ariaLabel: error ? undefined : "과일 라디오",
        onValueChange: change("radio"),
      });
      return error ? h("KjunFormGroup", { label: "과일", error: "과일을 하나 골라 주세요." }, group) : group;
    }
    case "KjunSwatchGroup": {
      const grid = settings.arrangement === "색상 팔레트";
      const symbols = settings.arrangement === "이모지·글자";
      const images = settings.arrangement === "이미지";
      const swatches = symbols ? swatchSymbols : images ? swatchImages : swatchColors;
      // The add button adds the next candidate and selects it, until every candidate is in the group.
      const count = get("swatchCount", 5);
      const append = () => {
        set("swatchCount", count + 1);
        set("swatch", swatches[count].value);
      };
      const label = symbols ? "이모지 추가" : "색 견본 추가";
      const add = grid || images || count >= swatches.length ? undefined
        : { label, variant: settings.addVariant, ...(platform === "vue3" ? {} : { onPress: append }) };
      // Images get the full row so the five materials sit on one line; the wrap example stays narrow to show wrapping.
      return h("Box", images ? {} : { width: grid ? 260 : 192 }, h(name, {
        options: grid || images ? swatches : swatches.slice(0, count),
        value: get("swatch", swatches[0].value),
        onValueChange: change("swatch"),
        ariaLabel: symbols ? "프로필 이모지" : images ? "소재" : "아바타 배경색",
        columns: grid ? 5 : undefined,
        size: symbols ? "lg" : settings.size,
        shape: symbols ? undefined : settings.shape,
        disabled,
        add,
        ...(add && platform === "vue3" ? { onAdd: append } : {}),
      }));
    }
  }
}

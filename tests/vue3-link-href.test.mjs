import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { assertCurrentConsumer } from "../scripts/package-state.mjs";
import { safeLinkHref } from "../shared/package-runtime/external-link.ts";

test("an in-app link keeps ordinary addresses and drops ones that run as script", () => {
  for (const value of [undefined, "", "/data:1", "docs/javascript:x", "#top", "?q=javascript:", "https://example.com/a b", "mailto:a@b.c", "tel:+8210", "kjun://open", "//example.com"])
    assert.equal(safeLinkHref(value), value, String(value));
  for (const value of ["javascript:alert(1)", "JaVaScRiPt:alert(1)", " \u0001javascript:alert(1)", "java\nscript:alert(1)", "java\tscript\r:alert(1)", "vbscript:x", "data:text/html,<script>1</script>"])
    assert.equal(safeLinkHref(value), undefined, JSON.stringify(value));
});

// Vue writes href as given, so every component that renders a link must check it. Runs the installed package.
test("Vue 3 link components never render a script address", async () => {
  const { vue3Directory } = await assertCurrentConsumer();
  const modules = vue3Directory + "/node_modules";
  const output = await build({
    stdin: {
      contents: `
        import { createSSRApp, h } from 'vue';
        import { renderToString } from 'vue/server-renderer';
        import * as K from '@kjun-ui/vue3';
        const RouterLink = { props: { to: { type: String, required: true } }, setup: (props, { slots }) => () => h('a', { href: props.to, 'data-routed': '' }, slots.default?.()) };
        const destination = href => [{ key: 'a', label: 'A', href, icon: 'home' }];
        const cases = {
          KjunCard: href => h(K.KjunCard, { href, ariaLabel: 'A' }, () => 'A'),
          KjunListRow: href => h(K.KjunListRow, { href, title: 'A' }),
          KjunBreadcrumb: href => h(K.KjunBreadcrumb, { items: [{ label: 'A', to: href }, { label: 'B' }] }),
          KjunDropdownItem: href => h(K.KjunDropdownItem, { href }, () => 'A'),
          KjunKpiRow: href => h(K.KjunKpiRow, { items: [{ label: 'A', value: '1', href }] }),
          KjunBottomNavigation: href => h(K.KjunBottomNavigation, { items: destination(href), value: 'a' }),
          KjunFloatingNavigation: href => h(K.KjunFloatingNavigation, { items: destination(href), value: 'a' }),
          KjunSideNavigation: href => h(K.KjunSideNavigation, { items: destination(href), value: 'a' }),
          'KjunSideNavigation linkAs': href => h(K.KjunSideNavigation, { items: destination(href), value: 'a', linkAs: RouterLink, linkProp: 'to' }),
        };
        export const names = Object.keys(cases);
        export const render = (name, href) => renderToString(createSSRApp(() => cases[name](href)));`,
      resolveDir: process.cwd(), loader: "js",
    },
    bundle: true, write: false, format: "esm", platform: "node",
    alias: { vue: modules + "/vue/index.mjs", "vue/server-renderer": modules + "/vue/server-renderer/index.mjs", "@kjun-ui/vue3": modules + "/@kjun-ui/vue3" },
    nodePaths: [modules], define: { "process.env.NODE_ENV": '"production"' },
  });
  const { names, render } = await import("data:text/javascript;base64," + Buffer.from(output.outputFiles[0].contents).toString("base64"));
  for (const name of names) {
    assert.match(await render(name, "/safe"), /href="\/safe"/, name);
    const html = await render(name, "java\nscript:alert(1)");
    assert.match(html, />A<|aria-label="A"/, name); // FloatingNavigation names its icons by aria-label only.
    assert.doesNotMatch(html, /script:/, name);
  }
});

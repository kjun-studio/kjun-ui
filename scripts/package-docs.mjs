// Writes llms.txt and docs/<slug>.md into each platform package so coding agents in an
// adopting project can find and read the components of the installed version offline.
// Sources are the generated docs data, so run after api:generate and discovery.
import { readFile, writeFile, readdir, mkdir, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { presetConfig } from "../shared/example-registry.ts";
import { usageTools } from "./usage-tools.mjs";

const root = resolve(import.meta.dirname, "..");
const check = process.argv.includes("--check");
const platforms = ["vue3", "react", "native"];
const site = "https://ui.kjun.dev";
const json = async (path) => JSON.parse(await readFile(resolve(root, path), "utf8"));
const [reference, discovery, guides] = await Promise.all([
  json("apps/docs/lib/generated/api-reference.json"),
  json("apps/docs/lib/generated/discovery.json"),
  json("shared/component-guides.json"),
]);
const fail = (message) => {
  throw Error("Package docs: " + message);
};

const fence = (platform) => (platform === "vue3" ? "vue" : "jsx");
const oneLine = (text) => String(text ?? "").replace(/\s*\n\s*/g, " ").trim();
const code = (text) => "`" + oneLine(text).replace(/`/g, "'") + "`";
const pageUrl = (path, platform) => `${site}${path}?platform=${platform}`;

function memberLine(member) {
  const parts = [code(member.name)];
  if (member.type && member.type !== "이벤트") parts.push(code(member.type));
  if (member.required) parts.push("필수");
  if (member.default && member.default !== "—") parts.push("기본값 " + code(member.default));
  const text = oneLine(member.summary || member.description);
  return "- " + parts.join(" · ") + (text ? " — " + text : "");
}

function typeSection(types) {
  return types.flatMap((type) => [
    `### ${type.name}`,
    "",
    oneLine(type.summary),
    "",
    ...type.fields.map(memberLine),
    "",
  ]);
}

function list(title, items, render = memberLine) {
  return items?.length ? [`## ${title}`, "", ...items.map(render), ""] : [];
}

async function usageSection(name, platform) {
  const config = presetConfig(name);
  const usage = await usageTools.usageExample({ name, platform, settings: config.settings, values: config.values });
  const needs = [
    usage.feedback && "`KjunFeedbackProvider`로 감싼 영역(docs/feedback.md)",
    usage.domainColors && "금융 색상 역할 연결(README.md)",
  ].filter(Boolean);
  return [
    "## 기본 사용법",
    "",
    "```" + fence(platform),
    usage.code.trimEnd(),
    "```",
    "",
    "공통 설정(`KjunProvider`, `styles.css`, 색상·서체 연결)은 README.md를 따릅니다." +
      (needs.length ? " 이 예제는 " + needs.join(", ") + "도 필요합니다." : ""),
    "",
  ];
}

async function componentDoc(entry, platform, category) {
  const guide = guides[entry.component];
  const api = reference.components[entry.component]?.[platform];
  if (!guide || !api) fail("missing guide or API for " + entry.component);
  const meta = [
    `- 분류: ${category.label} (${category.description})`,
    `- 문서: ${pageUrl(entry.path, platform)}`,
    ...(entry.aliases?.length ? [`- 다른 이름: ${entry.aliases.join(", ")}`] : []),
    ...(entry.useCases?.length ? [`- 쓰임: ${entry.useCases.join(", ")}`] : []),
  ];
  return [
    `# ${entry.component}`,
    "",
    oneLine(guide.description),
    "",
    ...meta,
    "",
    "## 동작과 책임",
    "",
    oneLine(guide.interaction),
    "",
    "## 상태·크기",
    "",
    oneLine(guide.states),
    "",
    "## 플랫폼 차이",
    "",
    oneLine(guide.differences),
    "",
    ...(await usageSection(entry.component, platform)),
    ...list("Props", api.props),
    ...list("Events", api.events),
    ...list("Slots", api.slots),
    ...list("상태 소유", api.ownership, (text) => "- " + oneLine(text)),
    ...(api.types?.length ? ["## 관련 타입", "", ...typeSection(api.types)] : []),
  ].join("\n").trimEnd() + "\n";
}

async function feedbackDoc(platform) {
  const api = reference.feedback[platform];
  if (!api) fail("missing feedback API for " + platform);
  const page = discovery.documents.find((doc) => doc.path === "/feedback");
  return [
    "# 피드백 서비스",
    "",
    oneLine(page?.description ?? "토스트·확인·입력 요청을 KjunFeedbackProvider 영역에서 띄웁니다."),
    "",
    `- 문서: ${pageUrl("/feedback", platform)}`,
    "",
    ...(await usageSection("KjunFeedbackProvider", platform)),
    ...list("메서드", api.methods),
    ...list("옵션", api.options),
    ...list("상태 소유", api.ownership, (text) => "- " + oneLine(text)),
  ].join("\n").trimEnd() + "\n";
}

function index(platform, sections) {
  const name = "@kjun-ui/" + platform;
  return [
    `# ${name}`,
    "",
    "> KJUN UI 컴포넌트의 형태·크기·간격·배치와 상태·상호작용을 제공합니다. 색상값과 서체는 앱이 연결합니다.",
    "",
    "- 설정(KjunProvider, styles.css, `--kjun-*` 색상 역할, 서체, 아이콘 등록): README.md",
    "- 화면을 만들기 전에 아래 목록에서 맞는 컴포넌트를 찾고, 쓰기 전에 연결된 문서를 읽습니다. 문서는 설치된 버전과 같습니다.",
    "- 정확한 타입: dist/index.d.ts",
    "- 토스트·확인·입력 요청: [피드백 서비스](docs/feedback.md)",
    "",
    ...sections.flatMap(({ category, entries }) => [
      `## ${category.label} — ${category.description}`,
      "",
      ...entries.map((entry) => `- [${entry.component}](docs/${entry.slug}.md): ${oneLine(guides[entry.component].description)}`),
      "",
    ]),
  ].join("\n").trimEnd() + "\n";
}

const sections = discovery.categories.map((category) => ({
  category,
  entries: discovery.documents
    .filter((doc) => doc.component && doc.category === category.id)
    .map((doc) => ({ ...doc, slug: guides[doc.component]?.slug ?? fail("missing slug " + doc.component) })),
}));
const documented = sections.flatMap((section) => section.entries);
for (const name of Object.keys(reference.components))
  if (!documented.some((entry) => entry.component === name)) fail("component without a document: " + name);

const stale = [];
for (const platform of platforms) {
  const base = resolve(root, "packages", platform);
  const files = new Map([["llms.txt", index(platform, sections)], ["docs/feedback.md", await feedbackDoc(platform)]]);
  for (const { category, entries } of sections)
    for (const entry of entries) files.set(`docs/${entry.slug}.md`, await componentDoc(entry, platform, category));
  const existing = await readdir(resolve(base, "docs")).catch(() => []);
  const extra = existing.filter((file) => !files.has("docs/" + file));
  if (check) {
    for (const [path, content] of files) {
      const current = await readFile(resolve(base, path), "utf8").catch(() => null);
      if (current !== content) stale.push(`packages/${platform}/${path}`);
    }
    stale.push(...extra.map((file) => `packages/${platform}/docs/${file}`));
    continue;
  }
  await mkdir(resolve(base, "docs"), { recursive: true });
  for (const file of extra) await rm(resolve(base, "docs", file));
  for (const [path, content] of files) await writeFile(resolve(base, path), content);
}
if (stale.length) fail("out of date, run node scripts/package-docs.mjs:\n" + stale.slice(0, 20).join("\n"));
console.log(check ? "Package docs are current." : `Wrote package docs for ${documented.length} components on ${platforms.length} platforms.`);

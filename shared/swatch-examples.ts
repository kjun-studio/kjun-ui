export const swatchColors = [
  { value: "peach", label: "복숭아색", color: "#F6BFAE" },
  { value: "rose", label: "장밋빛", color: "#EAA7BA", disabled: true },
  { value: "butter", label: "버터색", color: "#F1DA98" },
  { value: "lime", label: "연둣빛", color: "#D0E3A7" },
  { value: "mint", label: "민트색", color: "#A8DCCC" },
  { value: "sky", label: "하늘색", color: "#AED8F0" },
  { value: "blue", label: "푸른색", color: "#AABFE8" },
  { value: "lilac", label: "라일락색", color: "#C8B6E9" },
  { value: "sand", label: "모래색", color: "#D9C7B4" },
  { value: "stone", label: "회색", color: "#BDC5CB" },
];

export const swatchSymbols = [
  { value: "sun", label: "해", text: "☀️" },
  { value: "leaf", label: "잎", text: "🌿" },
  { value: "moon", label: "달", text: "🌙" },
  { value: "spark", label: "반짝임", text: "✨" },
  { value: "hi", label: "안녕", text: "안녕" },
  { value: "star", label: "별", text: "⭐" },
];

// Small pattern tiles drawn inline so the image example needs no asset files.
const texture = (from: string, to: string, mark: string) => "data:image/svg+xml," + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
  `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>` +
  `<pattern id="p" width="12" height="12" patternUnits="userSpaceOnUse">${mark}</pattern></defs>` +
  `<rect width="96" height="96" fill="url(#g)"/><rect width="96" height="96" fill="url(#p)"/></svg>`);

export const swatchImages = [
  { value: "walnut", label: "월넛", image: texture("#C9A27E", "#7A5636", `<path d="M0 6h12" stroke="#00000022"/>`) },
  { value: "denim", label: "데님", image: texture("#9FB7C9", "#4D6A80", `<circle cx="6" cy="6" r="2" fill="#FFFFFF44"/>`) },
  { value: "linen", label: "린넨", image: texture("#D8D2C4", "#A69D88", `<path d="M0 0l12 12" stroke="#00000022"/>`) },
  { value: "olive", label: "올리브", image: texture("#5A6B4F", "#2D3828", `<path d="M0 12l12 -12" stroke="#FFFFFF22"/>`) },
  { value: "blush", label: "블러시", image: texture("#E8B4C0", "#B06A7D", `<circle cx="6" cy="6" r="3" fill="none" stroke="#FFFFFF55"/>`) },
];

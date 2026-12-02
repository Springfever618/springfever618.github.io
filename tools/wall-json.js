// 由 wall-data.js 生成 walls/<key>-zh.json 与 -en.json，供三维房间读取。
global.window = {};
require("../wall-data.js");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
fs.mkdirSync(path.join(root, "walls"), { recursive: true });
const SX = 1000 / 1600, SY = 670 / 1000;
for (const [key, wall] of Object.entries(window.WALLS)) {
  const items = wall.items.slice().sort((a, b) => a.z - b.z);
  const hits = items.filter(it => it.detail && (it.clue || it.id) && it.clue !== null).map(it => {
    const h = it.h ?? 14 + Math.round((it.w - 28) * it.ratio) + 64;
    return { x: +(it.x * SX).toFixed(1), y: +(it.y * SY).toFixed(1), width: +(it.w * SX).toFixed(1), height: +(h * SY).toFixed(1), angle: it.r, clue: it.clue || it.id };
  });
  const pieces = items.filter(it => it.detail).slice(0, 40).map(it => ({
    id: it.id, type: "note", text: (it.detail.title || it.id).slice(0, 150), src: null,
    x: Math.max(10, Math.round(it.x * SX)), y: Math.max(10, Math.min(600, Math.round(it.y * SY))),
    width: Math.max(90, Math.min(260, Math.round(it.w * SX))), angle: it.r, clue: it.clue || it.id,
  }));
  const ids = new Set(pieces.map(p => p.id));
  const seen = new Set();
  const lines = wall.strings.filter(([a, b]) => typeof b === "string" && ids.has(a) && ids.has(b)).filter(([a, b]) => {
    const k = [a, b].sort().join(":"); if (seen.has(k)) return false; seen.add(k); return true;
  });
  for (const lang of ["zh", "en"]) {
    const data = { preview: `assets/walls/${key}.jpg?v=${Date.now().toString(36)}`, hits, title: lang === "zh" ? wall.title[0] : wall.title[1],
      board: { version: 1, title: lang === "zh" ? wall.title[0] : wall.title[1], background: null, pieces, lines } };
    fs.writeFileSync(path.join(root, "walls", `${key}-${lang}.json`), JSON.stringify(data));
  }
  console.log("json", key, hits.length, "hits");
}

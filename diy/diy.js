const en = new URLSearchParams(location.search).get("lang") === "en";
const t = (zh, english) => en ? english : zh;
const element = id => document.getElementById(id);
const labels = {
  back: ["← 艺术线索室", "← The Evidence Room"], source: ["GitHub 源码", "GitHub source"],
  heading: ["个人 DIY 线索板", "DIY Evidence Board"], credit: ["陈悦发起 · 给自己的线索做一面墙。", "Created by Yue Chen · Make a wall for your own clues."],
  "title-label": ["板名", "Board title"], "place-photos": ["上传照片", "Upload photos"],
  "place-background": ["上传底板", "Upload backdrop"], "add-note": ["＋ 加便签", "+ Add note"],
  connect: ["用红线连接", "Connect with thread"], "selection-label": ["选中材料", "Selected piece"], "caption-label": ["文字", "Text"],
  "size-label": ["大小", "Size"], "angle-label": ["角度", "Angle"], front: ["移到上层", "Bring to front"],
  remove: ["删除材料", "Remove piece"], export: ["导出存档", "Export board"], import: ["打开存档", "Import board"],
  "clear-background": ["撤下底板", "Remove backdrop"], undo: ["撤销", "Undo"], framework: ["复用说明", "Reuse guide"],
  kit: ["下载框架 ZIP", "Download framework ZIP"],
  hint: ["拖动照片或便签来拼贴。连接模式下，依次点两件材料。点红线可撤下。", "Drag photos or notes to arrange them. In thread mode, select two pieces. Select a thread to remove it."],
};
document.documentElement.lang = t("zh-CN", "en");
document.title = t("个人 DIY 线索板 · 陈悦", "DIY Evidence Board · Yue Chen");
for (const [id, pair] of Object.entries(labels)) element(id).textContent = t(...pair);
element("lang").textContent = t("EN", "中文");
element("lang").lang = t("en", "zh-CN");
element("lang").href = t("?lang=en", "./");
if (en) element("back").href = "../art.html?lang=en#room";
element("framework").href = element("source").href + "#readme";

const board = element("board");
const viewport = element("viewport");
const items = element("items");
const threads = element("threads");
const title = element("board-title");
const caption = element("caption");
const size = element("size");
const angle = element("angle");
const connect = element("connect");
const W = 1000;
const H = 670;
const maxItems = 50;
const maxArchiveBytes = 30 * 1024 * 1024;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const empty = () => ({ version: 1, title: "", background: null, pieces: [], lines: [] });
let project = empty();
let selected = null;
let sourcePiece = null;
let connecting = false;
let drag = null;
let scale = 1;
const undo = [];
const cards = new Map();

function status(message) {
  element("status").textContent = message;
}
const initialStatus = t("更改自动保存在此浏览器。", "Changes save in this browser.");
const storageError = t("此浏览器无法保存草稿，请用「导出存档」保存。", "This browser could not save the draft. Export the board to keep your work.");

let db;
function database() {
  db ??= new Promise((resolve, reject) => {
    const request = indexedDB.open("yue-chen-evidence-board", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("drafts");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return db;
}
async function readDraft() {
  const store = (await database()).transaction("drafts").objectStore("drafts");
  return new Promise((resolve, reject) => {
    const request = store.get("current");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function save() {
  const snapshot = structuredClone(project);
  try {
    const tx = (await database()).transaction("drafts", "readwrite");
    tx.onabort = tx.onerror = () => status(storageError);
    tx.objectStore("drafts").put(snapshot, "current");
  } catch {
    status(storageError);
  }
}
function remember() {
  undo.push(structuredClone(project));
  if (undo.length > 15) undo.shift();
  element("undo").disabled = false;
}
function change(edit, message = initialStatus, focus) {
  remember();
  edit();
  render(focus);
  status(message);
  save();
}

function selectedCard() {
  return project.pieces.find(piece => piece.id === selected);
}
function position(card, piece) {
  card.style.left = piece.x + "px";
  card.style.top = piece.y + "px";
  card.style.width = piece.width + "px";
  card.style.transform = "rotate(" + piece.angle + "deg)";
}

function pin(piece) {
  const card = cards.get(piece.id);
  const r = piece.angle * Math.PI / 180;
  const dy = 9 - card.offsetHeight / 2;
  return { x: piece.x + piece.width / 2 - Math.sin(r) * dy, y: piece.y + card.offsetHeight / 2 + Math.cos(r) * dy };
}

function drawThreads() {
  threads.replaceChildren();
  const pieces = new Map(project.pieces.map(piece => [piece.id, piece]));
  for (const [index, line] of project.lines.entries()) {
    const first = pieces.get(line[0]);
    const second = pieces.get(line[1]);
    const a = pin(first);
    const b = pin(second);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const thread = document.createElement("button");
    thread.type = "button";
    thread.className = "thread-hit";
    const describe = piece => piece.text || t("照片", "Photo");
    thread.setAttribute("aria-label", t("撤下红线：", "Remove thread: ") + [describe(first), describe(second)].join(" → "));
    Object.assign(thread.style, {
      left: a.x + "px", top: (a.y - 7.5) + "px", width: Math.hypot(dx, dy) + "px",
      transform: "rotate(" + Math.atan2(dy, dx) + "rad)",
    });
    thread.addEventListener("click", () => change(() => project.lines.splice(index, 1), t("已撤下红线。", "Thread removed."), board));
    threads.append(thread);
  }
}

function readSelection() {
  const piece = selectedCard();
  element("selection").disabled = !piece;
  caption.value = piece?.text || "";
  size.value = piece?.width || 200;
  angle.value = piece?.angle || 0;
  for (const [id, card] of cards) {
    card.setAttribute("aria-pressed", String(id === selected));
    card.classList.toggle("anchor", id === sourcePiece);
  }
}
function render(focus) {
  title.value = project.title;
  board.classList.toggle("has-background", Boolean(project.background));
  board.classList.toggle("connecting", connecting);
  board.style.backgroundImage = project.background ? 'url("' + project.background + '")' : "";
  element("clear-background").disabled = !project.background;
  connect.setAttribute("aria-pressed", String(connecting));
  cards.clear();
  items.replaceChildren();
  for (const piece of project.pieces) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "piece " + piece.type;
    card.dataset.id = piece.id;
    card.setAttribute("aria-label", piece.text || t("照片", "Photo"));
    if (piece.type === "photo") {
      const image = document.createElement("img");
      image.alt = "";
      image.draggable = false;
      image.src = piece.src;
      image.addEventListener("load", drawThreads, { once: true });
      card.append(image);
    }
    const text = document.createElement("span");
    text.textContent = piece.text;
    card.append(text);
    position(card, piece);
    cards.set(piece.id, card);
    items.append(card);
  }
  readSelection();
  drawThreads();
  (typeof focus === "string" ? cards.get(focus) : focus)?.focus();
}
function updateScale() {
  scale = viewport.clientWidth / W;
  board.style.transform = "scale(" + scale + ")";
}
new ResizeObserver(updateScale).observe(viewport);

function choose(id) {
  selected = id;
  if (!connecting) {
    readSelection();
    return;
  }
  if (!sourcePiece) {
    sourcePiece = id;
    readSelection();
    status(t("已选起点，再点一件材料。", "Start selected. Select another piece."));
    return;
  }
  const start = sourcePiece;
  sourcePiece = null;
  const duplicate = project.lines.some(([a, b]) => (a === start && b === id) || (a === id && b === start));
  if (start === id || duplicate) {
    readSelection();
    status(start === id ? t("已取消起点。", "Start cleared.") : t("这两件材料已相连。", "These pieces are already connected."));
    return;
  }
  change(() => project.lines.push([start, id]), t("红线已连上。", "Thread added."), id);
}

items.addEventListener("pointerdown", event => {
  const id = event.target.closest(".piece")?.dataset.id;
  if (!id || event.button !== 0 || !event.isPrimary || connecting) return;
  if ([title, caption, size, angle].includes(document.activeElement)) document.activeElement.blur();
  const card = cards.get(id);
  choose(id);
  const piece = selectedCard();
  drag = { card, piece, pointer: event.pointerId, x: event.clientX, y: event.clientY, startX: piece.x, startY: piece.y, moved: false };
  card.setPointerCapture(event.pointerId);
});
items.addEventListener("pointermove", event => {
  if (!drag || drag.pointer !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.moved) {
    if (Math.hypot(dx, dy) < 3) return;
    remember();
    drag.moved = true;
  }
  drag.piece.x = clamp(drag.startX + dx / scale, 10, W - drag.piece.width - 10);
  drag.piece.y = clamp(drag.startY + dy / scale, 10, H - drag.card.offsetHeight - 10);
  position(drag.card, drag.piece);
  drawThreads();
});
function endDrag(event) {
  if (!drag || drag.pointer !== event.pointerId) return;
  if (drag.moved) save();
  drag = null;
}
items.addEventListener("lostpointercapture", endDrag);
items.addEventListener("click", event => {
  const card = event.target.closest(".piece");
  if (card) choose(card.dataset.id);
});
items.addEventListener("keydown", event => {
  const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const card = event.target.closest(".piece");
  const move = directions[event.key];
  if (!card || !move || connecting) return;
  event.preventDefault();
  selected = card.dataset.id;
  const piece = selectedCard();
  const step = event.shiftKey ? 15 : 3;
  change(() => {
    piece.x = clamp(piece.x + move[0] * step, 10, W - piece.width - 10);
    piece.y = clamp(piece.y + move[1] * step, 10, H - card.offsetHeight - 10);
  }, initialStatus, piece.id);
});

connect.addEventListener("click", () => {
  connecting = !connecting;
  sourcePiece = null;
  render(connect);
  status(connecting ? t("点第一件材料，再点要连接的材料。", "Select the first piece, then the piece to connect.") : initialStatus);
});
title.addEventListener("change", () => {
  const value = title.value.trim();
  change(() => { project.title = value; });
});
for (const [field, key] of [[caption, "text"], [size, "width"], [angle, "angle"]]) {
  field.addEventListener("change", () => {
    const piece = selectedCard();
    if (!piece) return;
    const value = key === "text" ? field.value : Number(field.value);
    change(() => {
      piece[key] = value;
      piece.x = clamp(piece.x, 10, W - piece.width - 10);
    });
  });
}
element("front").addEventListener("click", () => {
  const piece = selectedCard();
  change(() => {
    project.pieces.splice(project.pieces.indexOf(piece), 1);
    project.pieces.push(piece);
  }, initialStatus, piece.id);
});
element("remove").addEventListener("click", () => {
  const id = selected;
  change(() => {
    project.pieces = project.pieces.filter(piece => piece.id !== id);
    project.lines = project.lines.filter(line => !line.includes(id));
    selected = null;
    if (sourcePiece === id) sourcePiece = null;
  }, t("已删除材料。", "Piece removed."), board);
});

function addPiece(type, text, src) {
  const id = crypto.randomUUID();
  const index = project.pieces.length % 12;
  const piece = {
    id, type, text, src, x: 66 + (index % 4) * 208,
    y: 44 + Math.floor(index / 4) * 174, width: type === "photo" ? 196 : 178, angle: index % 2 ? 5 : -4,
  };
  project.pieces.push(piece);
  selected = id;
  return piece;
}
element("add-note").addEventListener("click", () => {
  if (project.pieces.length >= maxItems) return status(t("此线索板最多放 50 件材料。", "A board can hold up to 50 pieces."));
  change(() => addPiece("note", t("新线索", "New clue"), null), initialStatus, caption);
  caption.select();
});

async function readImage(file, backdrop) {
  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    image.src = url;
    await image.decode();
    const factor = Math.min(1, (backdrop ? 1500 : 1050) / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * factor));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * factor));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#f1e5ce";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", .84);
  } finally {
    URL.revokeObjectURL(url);
  }
}
let uploading = false;
async function upload(files, backdrop) {
  if (uploading || !files.length) return;
  const limit = backdrop ? 1 : maxItems - project.pieces.length;
  if (!limit) return status(t("此线索板最多放 50 件材料。", "A board can hold up to 50 pieces."));
  const originals = Array.from(files).slice(0, limit);
  uploading = true;
  status(t("正在读取图片…", "Reading images…"));
  try {
    const images = [];
    for (const file of originals) {
      try { images.push(await readImage(file, backdrop)); } catch { /* Continue with readable photos. */ }
    }
    if (!images.length) {
      status(t("无法读取图片，请试试 JPG、PNG 或 WebP。", "Could not read the images. Try JPG, PNG, or WebP."));
      return;
    }
    const allowed = backdrop ? images : images.slice(0, maxItems - project.pieces.length);
    if (!allowed.length) return status(t("此线索板最多放 50 件材料。", "A board can hold up to 50 pieces."));
    const message = allowed.length < files.length
      ? t("已添加可用照片。部分图片无法读取或超过容量。", "Added the available photos. Some could not be read or exceeded the board capacity.")
      : t("图片已添加。", "Images added.");
    change(() => {
      if (backdrop) project.background = allowed[0];
      else for (const src of allowed) addPiece("photo", "", src);
    }, message);
  } finally {
    uploading = false;
  }
}
for (const [button, file, backdrop] of [["place-photos", "photos", false], ["place-background", "background", true]]) {
  element(button).addEventListener("click", () => element(file).click());
  element(file).addEventListener("change", event => {
    upload([...event.target.files], backdrop);
    event.target.value = "";
  });
}
viewport.addEventListener("dragover", event => {
  if (event.dataTransfer.types.includes("Files")) event.preventDefault();
});
viewport.addEventListener("drop", event => {
  if (!event.dataTransfer.files.length) return;
  event.preventDefault();
  upload([...event.dataTransfer.files], false);
});
element("clear-background").addEventListener("click", () => change(() => { project.background = null; }));
element("undo").addEventListener("click", () => {
  project = undo.pop();
  selected = null;
  sourcePiece = null;
  element("undo").disabled = !undo.length;
  render();
  status(t("已撤销上一步。", "Last change undone."));
  save();
});

function isImage(value) {
  return typeof value === "string" && /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(value);
}

function validate(data) {
  if (data?.version !== 1 || typeof data.title !== "string" || data.title.length > 70 ||
      !(data.background === null || isImage(data.background)) ||
      !Array.isArray(data.pieces) || data.pieces.length > maxItems || !Array.isArray(data.lines) || data.lines.length > 1225) {
    throw new Error("Unsupported project format");
  }
  const ids = new Set();
  const pieces = data.pieces.map(({ id, type, text, src, x, y, width, angle }) => {
    if (typeof id !== "string" || !/^[a-z0-9-]{1,55}$/i.test(id) || ids.has(id) ||
        typeof text !== "string" || text.length > 160 ||
        !(type === "photo" ? isImage(src) : type === "note" && src === null) ||
        ![x, y, width, angle].every(Number.isFinite) ||
        x < 0 || x > W || y < 0 || y > H || width < 70 || width > 370 || Math.abs(angle) > 35) {
      throw new Error("Invalid piece");
    }
    ids.add(id);
    return { id, type, text, src, x: clamp(x, 10, W - width - 10), y: clamp(y, 10, H - 58), width, angle };
  });
  const seen = new Set();
  for (const line of data.lines) {
    if (!Array.isArray(line) || line.length !== 2 || line[0] === line[1] || !line.every(id => ids.has(id))) throw new Error("Invalid thread");
    const key = line.slice().sort().join(":");
    if (seen.has(key)) throw new Error("Duplicate thread");
    seen.add(key);
  }
  return { version: 1, title: data.title, background: data.background, pieces, lines: data.lines };
}
element("export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(project)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const download = document.createElement("a");
  download.href = url;
  download.download = (project.title.replace(/[\\/:*?"<>|]/g, "-") || "evidence-board") + ".json";
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status(t("存档已导出。", "Board exported."));
});
element("import").addEventListener("click", () => element("archive").click());
element("archive").addEventListener("change", async event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  try {
    if (file.size > maxArchiveBytes) throw new Error("File too large");
    const incoming = validate(JSON.parse(await file.text()));
    change(() => {
      project = incoming;
      selected = null;
      sourcePiece = null;
    }, t("已打开存档，可撤销回到此前的板。", "Archive opened. Undo to return to the previous board."));
  } catch {
    status(t("无法打开此存档。请选择从编辑器导出的 JSON 文件。", "Unable to open the archive. Select a JSON file exported by this editor."));
  }
});

(async () => {
  element("make-tools").inert = true;
  try {
    const saved = await readDraft();
    if (saved) project = validate(saved);
    status(initialStatus);
  } catch {
    status(storageError);
  }
  updateScale();
  render();
  element("make-tools").inert = false;
})();

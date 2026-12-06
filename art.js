import { playBoardSound, soundEnabled, toggleSound } from "./diy/board-sound.js";

const english = new URLSearchParams(location.search).get("lang") === "en";
const site = english ? "en.html" : "index.html";
const localize = (zh, en) => english ? en : zh;
const labels = {
  "wall-title": localize("艺术线索墙", "The Art Wall"),
  "wall-hint": localize("点墙走近，点照片打开作品。", "Select a wall to approach it, then select a photograph."),
  standard: localize("← 返回常规版", "← Portfolio"),
  "diy-entry": localize("DIY 线索板", "DIY Board"),
  rights: localize("版权", "Copyright"),
  replay: localize("重看开场", "Replay intro"),
  overview: localize("第三人称", "Third person"),
  "montage-wall": localize("蒙太奇墙", "Montage wall"),
  "material-wall": localize("材料与影像墙", "Materials wall"),
  "research-wall": localize("研究与论文墙", "Research wall"),
  "design-wall": localize("产品与华为墙", "Product and Huawei wall"),
  "edit-mode": localize("编辑房间", "Edit room"),
  "edit-wall": localize("工作桌", "Worktable"),
  "new-board": localize("＋ 新增线索板", "+ Add board"),
  "close-editor": localize("回房间", "Back to room"),
  "index-label": localize("作品目录", "Project index"),
};
document.documentElement.lang = localize("zh-CN", "en");
for (const [id, label] of Object.entries(labels)) document.getElementById(id).textContent = label;
const signage = {
  "wall-title": ["艺术线索室", "Evidence Room"],
  overview: ["全室", "Room"],
  "montage-wall": ["蒙太奇", "Montage"],
  "material-wall": ["影像与材料", "Image / Matter"],
  "research-wall": ["研究与论文", "Research"],
  "design-wall": ["产品与华为", "Design"],
  "edit-mode": ["编辑房间", "Edit"],
  "edit-wall": ["工作桌", "Worktable"],
  "new-board": ["＋ 新增展板", "Add board"],
  "close-editor": ["回房间", "Room"],
  "index-label": ["作品目录", "Index"],
};
function sign(id, primary, secondary) {
  const target = document.getElementById(id);
  target.textContent = primary;
  const sub = document.createElement("span");
  sub.className = "sign-en";
  sub.lang = "en";
  sub.textContent = secondary;
  target.append(sub);
}
for (const [id, [primary, secondary]] of Object.entries(signage)) sign(id, primary, secondary);
document.querySelector("#standard").href = site + "#exhibition";
if (english) {
  document.querySelector("#diy-entry").href = "diy/?lang=en";
  document.querySelector("#rights").href += "#en";
}
const language = document.querySelector("#language");
language.textContent = localize("EN", "中文");
language.lang = localize("en", "zh-CN");
language.href = localize("?lang=en#room", "art.html#room");
document.querySelector("#close").setAttribute("aria-label", localize("关闭作品", "Close project"));

const intro = document.querySelector(".threshold");
const enter = document.querySelector("#enter");
const projectIndex = document.querySelector("#project-index");
const indexLabel = document.querySelector("#index-label");
const soundButton = document.querySelector("#sound");
soundButton.setAttribute("aria-label", localize("音效", "Sound effects"));
function renderSound() {
  const enabled = soundEnabled();
  soundButton.setAttribute("aria-pressed", String(enabled));
  soundButton.title = enabled ? localize("静音", "Mute") : localize("开启音效", "Enable sound");
}
soundButton.addEventListener("click", () => { toggleSound(); renderSound(); });
renderSound();

function openIntro() {
  intro.classList.remove("leaving");
  if (!intro.open) intro.showModal();
  enter.focus();
}
function leaveIntro(focusTarget) {
  if (intro.classList.contains("leaving")) return;
  const done = () => {
    intro.close();
    intro.classList.remove("leaving");
    focusTarget.focus();
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
  intro.classList.add("leaving");
  setTimeout(() => { if (intro.classList.contains("leaving")) done(); }, 420);
  playBoardSound("paper");
}
const enterRoom = () => leaveIntro(document.querySelector("#wall-title"));
enter.addEventListener("click", enterRoom);
document.querySelector("#browse-projects").addEventListener("click", () => {
  projectIndex.open = true;
  leaveIntro(indexLabel);
});
intro.addEventListener("cancel", event => {
  event.preventDefault();
  enterRoom();
});
document.querySelector("#replay").addEventListener("click", openIntro);
if (location.hash !== "#room") openIntro();


const boards = [
  {
    title: localize("蒙太奇 · 剪辑、运动与空间", "Montage · Editing, motion and space"),
    projects: [
      ["kuleshov", "kuleshov-monitor-detail.jpg", localize("库里肖夫的实验", "The Kuleshov Experiment"), localize("剪辑", "Editing")],
      ["carousel", "montage-carousel.png", localize("走马灯", "Montage Carousel"), localize("运动", "Motion")],
      ["eisenstein", "eisenstein-room.jpg", localize("爱森斯坦的房间", "Eisenstein’s Room"), localize("空间", "Space")],
    ],
    note: localize("2026 年 4 月 · 中国国际设计博物馆", "April 2026 · China Design Museum"),
    key: "montage",
    connected: true,
  },
  {
    key: "material",
    title: localize("影像、声音与材料", "Image, sound and material"),
    projects: [
      ["yaofu", "yaofu-show.jpg", localize("遥父冲浪", "Yaofu Surfing"), localize("水图与声音", "Water and sound")],
      ["mycelium", "mycelium-show.jpg", localize("菌丝大脑", "Mycelium Brain"), localize("菌丝装置", "Mycelium installation")],
      ["ai-art", null, localize("雨天的龙翔桥 · 丹霞佛影", "Longxiang Bridge in the Rain · Buddha Shadows of Danxia"), localize("今日 AI 艺术展", "Today AI Art Exhibition")],
    ],
  },
  {
    key: "research",
    title: localize("研究与论文", "Research and publications"),
    projects: [
      ["model-emotion", "fig-gap.png", localize("模型情绪与信任", "Model emotion and trust"), localize("研究方向", "Research")],
      ["interaction-state", "fig-design.png", localize("面向不可见状态的交互", "Designing for unseen states"), localize("研究方向", "Research")],
      ["emojifan-chi", "emojifan-poster.jpg", "EmojiFan", "CHI 2026"],
      ["hearing-smile", "hearing-smile.jpg", "Hearing the Smile", "ICHEC 2025"],
      ["robot-planner", null, localize("人机交互行为规划", "Human–robot behaviour planning"), "Design and Artificial Intelligence"],
      ["assembling-creativity", null, "Assembling Creativity", "Procedia CIRP"],
      ["meta-x", null, "Meta-X Design", "Journal of Engineering Design"],
      ["rag-design", null, localize("RAG 与生成式工业设计", "RAG and generative design"), "Journal of Engineering Design"],
      ["emojifan", null, "EmojiFan", "ICHEC 2025"],
      ["emotion-steering", null, localize("大语言模型情绪激活", "LLM emotion activation"), localize("在审", "Under review")],
      ["hk-forum", null, localize("香港设计博士研究论坛", "Hong Kong design forum"), localize("海报", "Poster")],
    ],
  },
  {
    key: "design",
    title: localize("产品与华为项目", "Product design and Huawei"),
    projects: [
      ["huawei-strategy", "huawei-wordcloud.jpg", localize("华为 · 8+1 大策略", "Huawei · 8+1 strategy"), "2026"],
      ["huawei-color", "huawei-color.jpg", localize("华为 · 色彩美学", "Huawei · Colour aesthetics"), "2026"],
      ["huawei-pura", "huawei-pura.jpg", "HUAWEI Pura Future", "2023–2024"],
      ["huawei-cup", "huawei-cup.jpg", localize("华为智选 · 智能水杯", "Huawei · Smart cup"), "2021–2022"],
      ["twincobuild", "twincobuild-show.jpg", "TwinCoBuild", localize("硕士毕业设计", "MA project")],
      ["stark", "stark-hand.jpg", localize("强脑 Stark 灵巧手", "BrainCo Stark hand"), "2025"],
      ["binjiang", null, localize("浙大滨江研究院", "ZJU Binjiang Institute"), "2022"],
      ["touchwave", "touchwave-1.jpg", "TouchWave", "2025"],
      ["undergrad", "yaofu-models.jpg", localize("本科毕业设计", "BA project"), "2023"],
    ],
  },
];

const dialog = document.querySelector("#project");
const projectContent = document.querySelector("#project-content");
let portfolio;
let activeProject;

function contentFromPortfolio() {
  portfolio ??= fetch(site, { cache: "no-cache" }).then(response => {
    if (!response.ok) throw new Error("Could not load portfolio");
    return response.text();
  }).then(html => new DOMParser().parseFromString(html, "text/html")).catch(error => {
    portfolio = undefined;
    throw error;
  });
  return portfolio;
}

function projectHeading(title) {
  const heading = document.createElement("h2");
  heading.id = "project-title";
  heading.textContent = title;
  return heading;
}

async function showProject(id, title) {
  const request = Symbol(id);
  activeProject = request;
  projectContent.replaceChildren(projectHeading(title));
  dialog.showModal();
  playBoardSound("paper");
  dialog.scrollTop = 0;
  try {
    const page = await contentFromPortfolio();
    const work = page.querySelector('[data-art-project="' + id + '"]');
    if (!work) throw new Error("Could not find project");
    if (!dialog.open || request !== activeProject) return;
    const label = work.querySelector("h3, strong");
    const heading = projectHeading(label.textContent);
    const body = document.createElement("div");
    const text = work.querySelector(".work-text, .text") || (work.matches("li") ? work.lastElementChild : work);
    const allowed = work.matches("li");
    if (allowed && work.querySelector("time")) {
      const meta = document.createElement("p");
      meta.className = "muted";
      meta.textContent = work.querySelector("time").textContent;
      body.append(meta);
    }
    for (const node of text.childNodes) {
      if (node === label || (node.nodeType === Node.ELEMENT_NODE && node.matches("h3, img, figure, .pub-imgs, .work-imgs, .video"))) continue;
      body.append(document.importNode(node, true));
    }
    const photos = document.createElement("div");
    photos.className = "project-photos";
    for (const image of work.querySelectorAll("img, video[poster]")) {
      const preview = document.createElement("img");
      preview.src = "assets/room-preview/" + (image.getAttribute("src")?.endsWith(".mp4") ? image.getAttribute("poster") : image.getAttribute("src")).split("/").pop() + ".jpg";
      preview.alt = image.alt || image.title || "";
      preview.loading = "lazy";
      preview.draggable = false;
      photos.append(preview);
    }
    projectContent.replaceChildren(heading, body, photos);
  } catch {
    if (!dialog.open || request !== activeProject) return;
    const link = document.createElement("a");
    link.href = site + "#exhibition";
    link.textContent = localize("在常规版查看作品", "View the work in the portfolio");
    projectContent.append(link);
  }
}

function attachThreads(evidence, pins) {
  const links = [[pins[0], pins[1]], [pins[1], pins[2]]].map(([start, end]) => {
    const thread = document.createElement("span");
    thread.className = "thread";
    thread.setAttribute("aria-hidden", "true");
    evidence.append(thread);
    return { start, end, thread };
  });

  function positionThreads() {
    const origin = evidence.getBoundingClientRect();
    for (const { start, end, thread } of links) {
      const from = start.getBoundingClientRect();
      const to = end.getBoundingClientRect();
      const x = from.x + from.width / 2 - origin.x;
      const y = from.y + from.height / 2 - origin.y;
      const dx = to.x + to.width / 2 - origin.x - x;
      const dy = to.y + to.height / 2 - origin.y - y;
      Object.assign(thread.style, {
        left: x + "px",
        top: y + "px",
        width: Math.hypot(dx, dy) + "px",
        transform: "translateY(-50%) rotate(" + Math.atan2(dy, dx) + "rad)",
      });
    }
  }

  const observer = new ResizeObserver(positionThreads);
  observer.observe(evidence);
  for (const pin of pins) {
    pin.parentElement.addEventListener("transitionend", positionThreads);
  }
  positionThreads();
}

for (const board of boards) {
  const frame = document.createElement("section");
  frame.className = "board";
  const heading = document.createElement("h3");
  heading.textContent = board.title;
  const evidence = document.createElement("div");
  evidence.className = "evidence";
  const pins = [];
  for (const [id, image, title, subtitle] of board.projects) {
    const clue = document.createElement("a");
    clue.className = "clue " + id;
    clue.href = site + "#exhibition";
    if (image) {
      const photo = document.createElement("img");
      photo.src = "assets/room-preview/" + image + ".jpg";
      photo.loading = "lazy";
      photo.decoding = "async";
      photo.draggable = false;
      photo.alt = "";
      const pin = document.createElement("i");
      pin.className = "pin";
      pin.setAttribute("aria-hidden", "true");
      pins.push(pin);
      clue.append(photo, pin);
    }
    const name = document.createElement("span");
    name.textContent = title;
    const context = document.createElement("small");
    context.textContent = subtitle;
    clue.append(name, context);
    clue.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showProject(id, title);
    });
    evidence.append(clue);
  }
  if (board.note) {
    const note = document.createElement("p");
    note.className = "board-note";
    note.textContent = board.note;
    evidence.append(note);
  }
  frame.append(heading, evidence);
  document.querySelector("#walls").append(frame);
  if (board.connected) attachThreads(evidence, pins);
}

const stage = document.querySelector("#scene-stage");
const controls = document.querySelector("#view-controls");
const buttons = [...controls.querySelectorAll("button[aria-pressed]")];
const moves = document.querySelector("#move-controls");
const editMode = document.querySelector("#edit-mode");
const desk = document.querySelector("#edit-wall");
const boardTarget = document.querySelector("#board-target");
boardTarget.setAttribute("aria-label", localize("选择要整理的线索板", "Choose a board to edit"));
const addBoard = document.querySelector("#new-board");
const editor = document.querySelector("#room-editor");
const frame = document.querySelector("#editor-frame");
const editorTitle = document.querySelector("#room-editor-title");
const hint = document.querySelector("#wall-hint");
const localKey = "evidence-room-placement-" + (english ? "en" : "zh");
let placements = {};
try { placements = JSON.parse(localStorage.getItem(localKey)) || {}; } catch {}
let active = null;
let boardChoice = "main";
let lastView = -1;
let editing = false;
let roomView;

function remember(id, data) {
  placements[id] = { ...placements[id], ...data };
  try { localStorage.setItem(localKey, JSON.stringify(placements)); } catch {
    hint.textContent = localize("浏览器存储已满，本次调整只保留在当前页面。", "Browser storage is full. This change stays in the current view.");
  }
}

function showControls() {
  boardTarget.hidden = !editing || lastView < 0;
  if (!boardTarget.hidden) {
    const slots = [["main", localize("主线索板", "Main board")]];
    for (const [id, item] of Object.entries(placements)) {
      if (item.index === lastView && item.x !== undefined && !id.startsWith("main-")) slots.push([id, item.title || localize("新增线索板 " + slots.length, "Added board " + slots.length)]);
    }
    boardTarget.replaceChildren(...slots.map(([id, name]) => new Option(name, id)));
    boardChoice = slots.some(([id]) => id === boardChoice) ? boardChoice : "main";
    boardTarget.value = boardChoice;
  }
  moves.hidden = lastView < 0 || editing;
  sign("person-toggle", lastView < 0 ? "第一人称" : "第三人称", lastView < 0 ? "First person" : "Third person");
  const closer = document.querySelector("#look-closer");
  closer.hidden = lastView < 0 || editing || !boards[lastView];
  if (!closer.hidden) closer.href = "wall.html?w=" + boards[lastView].key + (english ? "&lang=en" : "");
  desk.hidden = !editing;
  addBoard.hidden = !editing || lastView < 0;
  hint.textContent = editing
    ? localize("点桌子加线索，拖桌上的纸到展板。点板可编辑。", "Add clues at the table, drag them onto a board, or select a board to edit.")
    : lastView < 0
      ? localize("拖动环看同一间房，点墙走近，按 V 切换第一人称。", "Drag to look around the room. Select a wall, or press V for first person.")
      : localize("按住 WASD 或方向键走动，拖动鼠标转头，V 切换第三人称。", "Hold WASD or the arrow keys to walk, drag to look, V for third person.");
}

function openEditor(index, id = "main", queued) {
  boardChoice = id;
  showControls();
  const board = boards[index];
  const position = placements[id === "main" ? "main-" + index : id] || {};
  try {
    const seed = id === "main" ? roomView.editable(index) : position.board || { version: 1, title: localize("新线索板", "New board"), background: null, pieces: [], lines: [] };
    sessionStorage.setItem("evidence-wall-seed", JSON.stringify({ key: board.key, seed, id, x: position.x, y: position.y, queued }));
    active = { index, id };
    editorTitle.textContent = board.title + (id === "main" ? "" : localize(" · 新线索板", " · Added board"));
    frame.src = "diy/?embed=1&v=8&wall=" + board.key + "&board=" + id + (english ? "&lang=en" : "");
    editor.classList.toggle("pinning-clue", Boolean(queued));
    editor.showModal();
    if (queued) {
      const request = active;
      setTimeout(() => {
        if (active === request) editor.classList.remove("pinning-clue");
      }, 6500);
    }
  } catch {
    hint.textContent = localize("无法打开工作桌。请检查此浏览器的站点存储设置。", "Could not open the worktable. Check this browser’s site storage settings.");
  }
}
editor.addEventListener("close", () => {
  active = null;
  frame.removeAttribute("src");
  editor.classList.remove("pinning-clue");
  refreshDesk();
  editMode.focus();
});
window.addEventListener("message", event => {
  if (event.origin !== location.origin || event.source !== frame.contentWindow || !active) return;
  if (event.data?.type === "evidence-drop-needs-editor") {
    editor.classList.remove("pinning-clue");
    return;
  }
  if (event.data?.type !== "evidence-board-mounted") return;
  const { index, id } = active;
  const data = event.data.snapshot;
  if (!data?.preview?.startsWith("data:image/jpeg;base64,") || !Array.isArray(data.hits)) return;
  const key = id === "main" ? "main-" + index : id;
  remember(key, { index, preview: data.preview, hits: data.hits, title: data.title });
  roomView.updateBoard(index, id, data).catch(() => {});
  editor.close();
});

let deskRefresh = 0;
function refreshDesk() {
  if (!roomView || !editing || !window.indexedDB) return;
  const revision = ++deskRefresh;
  const request = indexedDB.open("yue-chen-evidence-board", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("drafts");
  request.onsuccess = () => {
    const db = request.result;
    const lookup = db.transaction("drafts").objectStore("drafts").get("room-desk");
    lookup.onsuccess = () => {
      if (revision === deskRefresh && editing) roomView.setDesk(lookup.result || []).catch(() => {});
      db.close();
    };
    lookup.onerror = () => db.close();
  };
}

const carriedClue = document.createElement("div");
carriedClue.className = "carried-clue";
carriedClue.hidden = true;
carriedClue.setAttribute("aria-hidden", "true");
document.body.append(carriedClue);
import("./art-room.js?v=13").then(({ createRoom }) => createRoom({
  stage, boards, english,
  openProject(id) {
    if (typeof id === "object") {
      const title = projectHeading(id.text || localize("新线索", "Added clue"));
      const content = [title];
      if (id.url && /^https?:\/\//.test(id.url)) {
        const link = document.createElement("a");
        link.href = id.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = localize("打开作品或论文链接 ↗", "Open project or publication ↗");
        content.push(link);
      }
      if (id.src?.startsWith("data:image/jpeg;base64,")) {
        const photo = document.createElement("img");
        photo.src = id.src;
        photo.alt = "";
        photo.draggable = false;
        photo.style.maxWidth = "100%";
        content.push(photo);
      }
      projectContent.replaceChildren(...content);
      dialog.showModal();
      playBoardSound("paper");
      return;
    }
    const project = boards.flatMap(board => board.projects).find(([key]) => key === id);
    if (project) showProject(id, project[2]);
  },
  onDesk() {
    if (lastView < 0) roomView.goTo(0);
    openEditor(lastView, boardChoice);
  },
  onBoard: openEditor,
  onClueDrag(clue, x, y) {
    carriedClue.hidden = !clue;
    if (!clue) return;
    if (carriedClue.dataset.id !== clue.id) {
      carriedClue.dataset.id = clue.id;
      carriedClue.textContent = clue.text || localize("截图", "Screenshot");
      if (clue.src) {
        const photo = document.createElement("img");
        photo.src = clue.src;
        photo.alt = "";
        carriedClue.prepend(photo);
      }
    }
    carriedClue.style.transform = "translate(" + (x + 10) + "px," + (y + 10) + "px)";
  },
  onClueDrop(index, id, clue, uv) {
    if (!uv) return;
    playBoardSound("pin");
    openEditor(index, id, { clue, u: uv.x, v: uv.y });
  },
  onPlaced(index, id, point) {
    if (!id) return;
    remember(id === "main" ? "main-" + index : id, { index, ...point });
    playBoardSound("pin");
  },
  onView(view) {
    if (lastView !== view) boardChoice = "main";
    lastView = view;
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === view + 1)));
    showControls();
  },
})).then(view => {
  roomView = view;
  stage.closest(".room").classList.add("room-3d");
  controls.hidden = false;
  for (const [id, data] of Object.entries(roomView.publicExtras)) {
    placements[id] = { ...data, ...placements[id] };
  }
  for (const [id, data] of Object.entries(placements)) {
    if (!boards[data.index]) continue;
    if (id.startsWith("main-")) {
      roomView.position(data.index, "main", data);
      if (data.preview) roomView.updateBoard(data.index, "main", data).catch(() => {});
    }
    else {
      roomView.mount(data.index, id, data);
      roomView.position(data.index, id, data);
      if (data.preview) roomView.updateBoard(data.index, id, data).catch(() => {});
    }
  }
  editMode.addEventListener("click", () => {
    editing = !editing;
    editMode.setAttribute("aria-pressed", String(editing));
    sign("edit-mode", editing ? "完成编辑" : "编辑房间", editing ? "Done" : "Edit");
    roomView.setEditing(editing);
    if (editing) refreshDesk();
    else roomView.setDesk([]);
    showControls();
  });
  buttons.forEach((button, i) => button.addEventListener("click", () => roomView.goTo(i - 1)));
  const switchPerson = () => lastView < 0 ? roomView.stand() : roomView.goTo(-1);
  document.querySelector("#person-toggle").addEventListener("click", switchPerson);
  boardTarget.addEventListener("change", () => { boardChoice = boardTarget.value; });
  desk.addEventListener("click", () => {
    if (lastView < 0) roomView.goTo(0);
    openEditor(lastView, boardChoice);
  });
  addBoard.addEventListener("click", () => {
    if (lastView < 0) return;
    const siblings = Object.entries(placements).filter(([id, item]) => !id.startsWith("main-") && item.index === lastView && item.x !== undefined);
    if (siblings.length >= 5) {
      hint.textContent = localize("这一面墙的新增线索板已满。", "This wall has reached the limit for added boards.");
      return;
    }
    const id = crypto.randomUUID();
    const position = { index: lastView, x: 3.64 - Math.floor(siblings.length / 2) * .62, y: siblings.length % 2 ? 1.25 : 3.04 };
    roomView.mount(lastView, id, position);
    remember(id, position);
    boardChoice = id;
    showControls();
    playBoardSound("pin");
  });
  const directions = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "forward", ArrowDown: "back", a: "left", d: "right", w: "forward", s: "back" };
  const moveLabels = { left: "Move left", right: "Move right", forward: "Move forward", back: "Move back" };
  for (const button of moves.querySelectorAll("button")) {
    if (english) button.setAttribute("aria-label", moveLabels[button.dataset.move]);
    button.addEventListener("click", () => roomView.move(button.dataset.move));
  }
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || dialog.open || intro.open || editor.open || projectIndex.contains(event.target) || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
    if (event.key === "Escape") roomView.goTo(-1);
    if (event.key.toLowerCase() === "v" && !editing) { switchPerson(); event.preventDefault(); return; }
    const direction = directions[event.key] || directions[event.key.toLowerCase()];
    if (direction && roomView.hold(direction, true)) event.preventDefault();
  });
  document.addEventListener("keyup", event => {
    const direction = directions[event.key] || directions[event.key.toLowerCase()];
    if (direction) roomView.hold(direction, false);
  });
  addEventListener("blur", () => roomView.release());
}).catch(error => {
  console.warn("Art room WebGL unavailable", error);
  editMode.hidden = true;
  document.querySelector("#diy-entry").hidden = false;
  hint.textContent = localize("点开照片查看作品。", "Select a photograph to view the work.");
  projectIndex.open = true;
});

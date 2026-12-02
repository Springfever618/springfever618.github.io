import { roomAudio } from "./art-audio.js";

const english = new URLSearchParams(location.search).get("lang") === "en";
const site = english ? "en.html" : "index.html";
const localize = (zh, en) => english ? en : zh;
const labels = {
  "wall-title": localize("艺术线索墙", "The Art Wall"),
  "wall-hint": localize("点墙走近，点照片打开作品。", "Select a wall to approach it, then select a photograph."),
  standard: localize("← 返回常规版", "← Portfolio"),
  "diy-entry": localize("DIY 线索板", "DIY Board"),
  replay: localize("重看开场", "Replay intro"),
  overview: localize("第三人称", "Third person"),
  "montage-wall": localize("蒙太奇墙", "Montage wall"),
  "material-wall": localize("材料与影像墙", "Materials wall"),
  "research-wall": localize("研究与论文墙", "Research wall"),
  "design-wall": localize("产品与华为墙", "Product and Huawei wall"),
  "edit-wall": localize("编辑这面墙", "Edit this wall"),
  "index-label": localize("作品目录", "Project index"),
};
document.documentElement.lang = localize("zh-CN", "en");
for (const [id, label] of Object.entries(labels)) document.getElementById(id).textContent = label;
document.querySelector("#standard").href = site + "#exhibition";
if (english) document.querySelector("#diy-entry").href = "diy/?lang=en";
const language = document.querySelector("#language");
language.textContent = localize("EN", "中文");
language.lang = localize("en", "zh-CN");
language.href = localize("?lang=en#room", "art.html#room");
document.querySelector("#close").setAttribute("aria-label", localize("关闭作品", "Close project"));

const intro = document.querySelector(".threshold");
const room = document.querySelector("#room");
const enter = document.querySelector("#enter");
const soundButton = document.querySelector("#sound");
const audio = roomAudio();
soundButton.hidden = !audio.supported;
soundButton.setAttribute("aria-label", localize("音效", "Sound effects"));
function renderSound() {
  soundButton.setAttribute("aria-pressed", String(audio.enabled));
  soundButton.title = audio.enabled ? localize("静音", "Mute") : localize("开启音效", "Enable sound");
}
soundButton.addEventListener("click", () => { audio.toggle(); renderSound(); });
renderSound();
function playSound(kind) {
  audio.play(kind);
  renderSound();
}

function revealRoom() {
  intro.close();
  intro.classList.remove("leaving");
  room.inert = false;
  document.querySelector("#wall-title").focus();
}

enter.addEventListener("click", () => {
  playSound("enter");
  intro.classList.add("leaving");
  intro.addEventListener("animationend", revealRoom, { once: true });
});
document.querySelector("#replay").addEventListener("click", () => {
  intro.show();
  room.inert = true;
  enter.focus();
});
if (location.hash === "#room") revealRoom();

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
  playSound("paper");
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
      if (node === label || (node.nodeType === Node.ELEMENT_NODE && node.matches("h3, img, figure, .pub-imgs, .video"))) continue;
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
let lastView;
const hint = document.querySelector("#wall-hint");

import("./art-room.js?v=4").then(({ createRoom }) => createRoom({
  stage, boards, english,
  openProject(id) {
    const project = boards.flatMap(board => board.projects).find(([key]) => key === id);
    if (project) showProject(id, project[2]);
  },
  onView(view) {
    if (lastView !== undefined && lastView !== view) playSound("walk");
    lastView = view;
    moves.hidden = view < 0;
    document.querySelector("#edit-wall").hidden = view < 0;
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === view + 1)));
    hint.textContent = view < 0
      ? localize("第三人称 · 点墙走近，拖动环看。", "Third person · Select a wall or drag to look around.")
      : localize("第一人称 · 拖动或用方向键移动，点照片查看作品。", "First person · Drag or use the arrow keys to move. Select a photo to open it.");
  },
})).then(roomView => {
  stage.closest(".room").classList.add("room-3d");
  controls.hidden = false;
  buttons.forEach((button, i) => button.addEventListener("click", () => roomView.goTo(i - 1)));
  const directions = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "forward", ArrowDown: "back", a: "left", d: "right", w: "forward", s: "back" };
  const labels = { left: "Move left", right: "Move right", forward: "Move forward", back: "Move back" };
  for (const button of moves.querySelectorAll("button")) {
    if (english) button.setAttribute("aria-label", labels[button.dataset.move]);
    button.addEventListener("click", () => { if (roomView.move(button.dataset.move)) playSound("walk"); });
  }
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || dialog.open || intro.open || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)) return;
    if (event.key === "Escape") roomView.goTo(-1);
    if (directions[event.key] && roomView.move(directions[event.key])) {
      event.preventDefault();
      if (!event.repeat) playSound("walk");
    }
  });
  document.querySelector("#edit-wall").addEventListener("click", async () => {
    const board = boards[lastView];
    if (!board) return;
    try {
      const seed = roomView.editable(lastView);
      sessionStorage.setItem("evidence-wall-seed", JSON.stringify({ key: board.key, seed }));
      location.href = "diy/?wall=" + board.key + (english ? "&lang=en" : "");
    } catch {
      hint.textContent = localize("无法打开编辑器。可从 DIY 入口新建线索板。", "Could not open this wall for editing. You can still start a board in DIY.");
    }
  });
}).catch(error => {
  console.warn("Art room WebGL unavailable", error);
  hint.textContent = localize("点开照片查看作品。", "Select a photograph to view the work.");
  document.querySelector("#project-index").open = true;
});

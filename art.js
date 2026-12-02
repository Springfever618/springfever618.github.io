const english = new URLSearchParams(location.search).get("lang") === "en";
const site = english ? "en.html" : "index.html";
const localize = (zh, en) => english ? en : zh;
const labels = {
  "wall-title": localize("艺术线索墙", "The Art Wall"),
  "wall-hint": localize("点墙走近，点照片打开作品。", "Select a wall to approach it, then select a photograph."),
  standard: localize("← 返回常规版", "← Return to portfolio"),
  "diy-entry": localize("DIY 线索板", "DIY Evidence Board"),
  replay: localize("重看开场", "Replay introduction"),
  overview: localize("第三人称", "Third person"),
  "montage-wall": localize("蒙太奇墙", "Montage wall"),
  "material-wall": localize("材料与影像墙", "Materials wall"),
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

function revealRoom() {
  intro.close();
  intro.classList.remove("leaving");
  room.inert = false;
  document.querySelector("#wall-title").focus();
}

enter.addEventListener("click", () => {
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
    connected: true,
  },
  {
    title: localize("影像、声音与材料", "Image, sound and material"),
    projects: [
      ["yaofu", "yaofu-show.jpg", localize("遥父冲浪", "Yaofu Surfing"), localize("水图与声音", "Water and sound")],
      ["mycelium", "mycelium-show.jpg", localize("菌丝大脑", "Mycelium Brain"), localize("菌丝装置", "Mycelium installation")],
      ["ai-art", null, localize("雨天的龙翔桥 · 丹霞佛影", "Longxiang Bridge in the Rain · Buddha Shadows of Danxia"), localize("今日 AI 艺术展", "Today AI Art Exhibition")],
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
  dialog.scrollTop = 0;
  try {
    const page = await contentFromPortfolio();
    const work = page.querySelector('[data-art-project="' + id + '"]');
    if (!work) throw new Error("Could not find project");
    if (!dialog.open || request !== activeProject) return;
    const label = work.querySelector("h3, strong");
    const details = work.querySelectorAll(".work-text p, .muted");
    const photos = document.createElement("div");
    photos.className = "project-photos";
    for (const image of work.querySelectorAll("img")) photos.append(document.importNode(image, false));
    const heading = projectHeading(label.textContent);
    const date = work.querySelector("time");
    if (date) {
      const meta = document.createElement("p");
      meta.className = "muted";
      meta.textContent = [date.textContent, ...Array.from(details, item => item.textContent)].join(" · ");
      projectContent.replaceChildren(heading, meta, photos);
    } else {
      projectContent.replaceChildren(heading, ...Array.from(details, item => document.importNode(item, true)), photos);
    }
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
      photo.src = "assets/" + image;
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
const buttons = [...controls.querySelectorAll("button")];
const hint = document.querySelector("#wall-hint");

import("./art-room.js?v=2").then(({ createRoom }) => createRoom({
  stage, boards, english,
  openProject(id) {
    const project = boards.flatMap(board => board.projects).find(([key]) => key === id);
    if (project) showProject(id, project[2]);
  },
  onView(view) {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === view + 1)));
    hint.textContent = view < 0
      ? localize("第三人称 · 点墙走近，拖动环看。", "Third person · Select a wall or drag to look around.")
      : localize("第一人称 · 点照片打开作品，Esc 退回全室。", "First person · Select a photograph. Esc returns to the room.");
  },
})).then(roomView => {
  stage.closest(".room").classList.add("room-3d");
  controls.hidden = false;
  buttons.forEach((button, i) => button.addEventListener("click", () => roomView.goTo(i - 1)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.defaultPrevented && !dialog.open && !intro.open) roomView.goTo(-1);
  });
}).catch(error => {
  console.warn("Art room WebGL unavailable", error);
  hint.textContent = localize("点开照片查看作品。", "Select a photograph to view the work.");
  document.querySelector("#project-index").open = true;
});

import * as THREE from "./assets/vendor/three/three.module.min.js";

const vector = (x, y, z) => new THREE.Vector3(x, y, z);
const SW = 1440;
const SH = 900;
const layouts = [
  [
    ["note", 62, 86, 397, 405, -.08, "#c4ab78", "蒙太奇笔记", "Notes on montage", "同一张脸，为什么会被看成不同的情绪？", "How can the same face be read as different emotions?"],
    ["extra", 94, 576, 306, 242, .07, "kuleshov-exhibition-view.jpg", "kuleshov"],
    ["photo", 324, 137, 478, 354, -.068, 0],
    ["extra", 578, 522, 268, 283, .087, "kuleshov-visitor-portrait.jpg", "kuleshov"],
    ["photo", 822, 79, 370, 295, .076, 1],
    ["photo", 906, 436, 445, 337, -.081, 2],
    ["note", 377, 511, 234, 170, -.12, "#d3aa53", "剪辑 / 运动 / 空间", "Edit / Motion / Space", "三种蒙太奇", "Three kinds of montage"],
    ["note", 1026, 718, 322, 104, .055, "#ddd0a5", "中国国际设计博物馆", "China Design Museum", "2026.04", "2026.04"],
  ],
  [
    ["note", 118, 88, 498, 363, -.065, "#bca878", "从水图到声音", "From paintings to sound", "观察水纹，把它转成三维形态，再用声音推动粒子。", "Observe the ripples, model their form, then let sound move the particles."],
    ["photo", 255, 213, 510, 367, -.094, 0],
    ["extra", 57, 483, 330, 226, .072, "yaofu-particles.jpg", "yaofu"],
    ["photo", 824, 112, 488, 345, .082, 1],
    ["extra", 991, 476, 345, 257, -.065, "mycelium-network.jpg", "mycelium"],
    ["note", 734, 479, 256, 237, .085, "#c4bc8b", "软木 · 菌丝 · 红线", "Cork · Mycelium · Thread", "把看不见的网络挂起来。", "Make the hidden network visible."],
    ["file", 366, 655, 385, 151, .062, 2],
  ],
];
const threadPaths = [
  [[2, 4], [4, 5], [5, 6], [6, 2], [3, 6], [1, 0], [0, 2], [5, 7]],
  [[0, 1], [1, 2], [3, 5], [4, 5], [1, 5], [5, 6], [3, 4]],
  [[0, 1], [0, 9], [1, 4], [2, 3], [2, 8], [3, 8], [5, 6], [5, 7], [6, 7], [6, 10], [9, 10]],
  [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 7], [5, 7], [4, 8], [4, 6], [4, 5]],
];
const wallLettering = [
  ["蒙太奇调查", "MONTAGE"],
  ["影像、声音与材料", "IMAGE / SOUND / MATTER"],
  ["研究与论文", "RESEARCH / PUBLICATIONS"],
  ["产品与华为项目", "DESIGN / HUAWEI"],
];
const evidenceLabels = [
  ["EDIT", "MOTION", "SPACE"],
  ["SOUND / PARTICLES", "MATERIAL / NETWORK", "AI ART EXHIBITION"],
  ["LLM / TRUST", "HUMAN–AI INTERACTION", "CHI 2026", "ICHEC 2025", "DAAI", "PROCEDIA CIRP", "JOURNAL OF ENGINEERING DESIGN", "RAG / GENERATIVE DESIGN", "ICHEC 2025", "UNDER REVIEW", "HONG KONG"],
  ["STRATEGY", "COLOUR", "CMF", "INTERACTION", "CO-DESIGN", "PRODUCT DESIGN", "INTERACTION", "TOUCHWAVE", "BA PROJECT"],
];

function randomSource(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function texture(width, height, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  paint(ctx);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function grain(ctx, width, height, seed, count) {
  const rng = randomSource(seed);
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = i % 2 ? "#eac48b24" : "#20160f32";
    ctx.fillRect(rng() * width, rng() * height, 1 + rng() * 4, 1 + rng() * 3);
  }
}

function imageAsset(file) {
  const image = new Image();
  image.src = "assets/room-preview/" + file + ".jpg";
  return image.decode().then(() => image).catch(() => null);
}

function wrap(ctx, text, maxWidth) {
  const parts = text.includes(" ") ? text.split(/(?<= )/) : Array.from(text);
  const lines = [""];
  for (const part of parts) {
    const line = lines.at(-1);
    if (line && ctx.measureText(line + part).width > maxWidth) lines.push(part.trimStart());
    else lines[lines.length - 1] += part;
  }
  return lines;
}

function photo(ctx, img, x, y, w, h) {
  ctx.fillStyle = "#262725";
  ctx.fillRect(x, y, w, h);
  if (!img) return;
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  const portrait = img.naturalHeight > img.naturalWidth;
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) * (portrait ? .65 : .5), sw, sh, x, y, w, h);
}

function snapshotHit(data, u, v) {
  const x = u * 1000;
  const y = (1 - v) * 670;
  for (const piece of data.hits.slice().reverse()) {
    const dx = x - piece.x - piece.width / 2;
    const dy = y - piece.y - piece.height / 2;
    const angle = piece.angle * Math.PI / 180;
    if (Math.abs(Math.cos(angle) * dx + Math.sin(angle) * dy) < piece.width / 2 &&
        Math.abs(-Math.sin(angle) * dx + Math.cos(angle) * dy) < piece.height / 2) {
      return piece.clue || (piece.text || piece.url || piece.src ? piece : null);
    }
  }
  return null;
}

async function boardArtwork(board, index, en) {
  const documentLayout = [
    [[58, 105, 452, 324, -.08], [480, 96, 394, 300, .055], [881, 122, 422, 303, -.07], [1000, 412, 350, 269, .085],
      [46, 505, 336, 202, .07], [387, 439, 342, 172, -.10], [614, 624, 351, 178, .056], [900, 675, 314, 134, -.075],
      [1086, 690, 291, 144, .12], [95, 693, 376, 151, -.13], [405, 659, 288, 159, .07]],
    [[64, 111, 426, 305, -.069], [453, 110, 424, 255, .073], [903, 114, 420, 310, -.09], [83, 389, 386, 267, .108],
      [531, 340, 422, 292, -.062], [966, 428, 350, 271, .079], [49, 677, 321, 142, -.11], [410, 626, 410, 228, .069],
      [867, 674, 368, 185, -.068]],
  ];
  const layout = layouts[index] || documentLayout[index - 2].map(([x, y, w, h, angle], i) => [
    board.projects[i][1] ? "photo" : "file", x, y, w, h, angle, i,
  ]);
  const published = await fetch("walls/" + board.key + "-" + (en ? "en" : "zh") + ".json", { cache: "no-cache" })
    .then(response => response.ok ? response.json() : null).catch(() => null);
  if (published?.preview) {
    const image = new Image();
    image.src = published.preview;
    await image.decode();
    const map = texture(SW, SH, ctx => ctx.drawImage(image, 0, 0, SW, SH));
    return { map, pins: [], paths: [], extras: published.extras, placement: published,
      editable: () => published.board, hit: (u, v) => snapshotHit(published, u, v) };
  }
  const pieces = await Promise.all(layout.map(async ([type, left, top, w, h, angle, data, ...rest]) => {
    const project = type === "photo" || type === "file" ? board.projects[data] : null;
    const file = project?.[1] || (type === "extra" ? data : null);
    const image = file ? await imageAsset(file) : null;
    const id = project?.[0] || (type === "extra" ? rest[0] : null);
    return { type, left, top, w, h, angle, data, rest, project, id, image };
  }));
  const map = texture(SW, SH, ctx => {
    ctx.fillStyle = ["#493d31", "#4a4235", "#393a33", "#4f4537"][index];
    ctx.fillRect(0, 0, SW, SH);
    grain(ctx, SW, SH, 59 + index, 64000);
    ctx.strokeStyle = "#bbab8133";
    ctx.lineWidth = 1;
    for (let x = 24; x < SW; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 19);
      ctx.lineTo(x, SH - 19);
      ctx.stroke();
    }

    for (const piece of pieces) {
      const { type, left, top, w, h, angle, data, rest, project, image } = piece;
      ctx.save();
      ctx.translate(left + w / 2, top + h / 2);
      ctx.rotate(angle);
      ctx.translate(-w / 2, -h / 2);
      ctx.shadowColor = "#21180db0";
      ctx.shadowBlur = 19;
      ctx.shadowOffsetX = 7;
      ctx.shadowOffsetY = 11;
      const folders = ["#ccac72", "#cbcbb4", "#ceb2a3", "#c2bb83"];
      ctx.fillStyle = type === "note" ? data : type === "file" ? folders[data % folders.length] : "#eee2c7";
      ctx.fillRect(0, 0, w, h);
      ctx.shadowColor = "transparent";
      grain(ctx, w, h, 73, Math.floor(w * h / 127));
      if (type === "photo" || type === "extra") {
        const isPrint = ["fig-gap.png", "fig-design.png", "huawei-wordcloud.jpg", "huawei-color.jpg", "montage-carousel.png"].includes(project?.[1]);
        if (isPrint && image) {
          const fit = Math.min((w - 24) / image.naturalWidth, (h - 70) / image.naturalHeight);
          const dw = image.naturalWidth * fit, dh = image.naturalHeight * fit;
          ctx.fillStyle = "#322c24";
          ctx.fillRect(12, 12, w - 24, h - 70);
          ctx.drawImage(image, (w - dw) / 2, 12 + (h - 70 - dh) / 2, dw, dh);
        } else photo(ctx, image, 12, 12, w - 24, h - (project ? 72 : 33));
      }
      if (project) {
        ctx.fillStyle = "#363129";
        ctx.font = `bold ${type === "file" ? 25 : 26}px Georgia, serif`;
        const lines = wrap(ctx, project[2], w - 30);
        lines.forEach((line, i) => ctx.fillText(line, 15, (type === "file" ? 55 : h - 32) + i * 29));
        ctx.fillStyle = "#80392a";
        ctx.font = "bold 16px ui-monospace, monospace";
        const caption = evidenceLabels[index][data];
        ctx.fillText(caption, 16, (type === "file" ? 92 : h - 8) + (lines.length - 1) * 28, w - 31);
        if (type === "file") {
          ctx.strokeStyle = "#674b3e61";
          ctx.lineWidth = 1;
          for (let y = h - 31; y > 106; y -= 12) {
            ctx.beginPath();
            ctx.moveTo(16, y);
            ctx.lineTo(w - 18, y);
            ctx.stroke();
          }
        }
      }
      if (type === "note") {
        ctx.strokeStyle = "#65563c45";
        for (let y = 52; y < h - 8; y += 27) {
          ctx.beginPath(); ctx.moveTo(15, y); ctx.lineTo(w - 15, y); ctx.stroke();
        }
        ctx.fillStyle = "#4b352b";
        ctx.font = "bold 24px Georgia, serif";
        ctx.fillText(rest[en ? 1 : 0], 14, 48);
        ctx.font = "18px Georgia, serif";
        ctx.fillText(rest[en ? 0 : 1].toUpperCase(), 14, 73, w - 24);
        ctx.font = "italic 20px Georgia, serif";
        wrap(ctx, rest[en ? 3 : 2], w - 28).filter((_, i) => 104 + i * 25 < h - 6)
          .forEach((line, i) => ctx.fillText(line, 14, 104 + i * 25));
      }
      ctx.restore();
    }

    ctx.fillStyle = "#e3c9a4";
    ctx.font = "bold 25px Georgia, serif";
    const [zh, english] = wallLettering[index];
    ctx.fillText(zh, 55, 54);
    const titleWidth = ctx.measureText(zh).width;
    ctx.fillStyle = "#d79069";
    ctx.font = "bold 19px ui-monospace, monospace";
    ctx.fillText(" / " + english, 64 + titleWidth, 54);
  });

  function pin(piece) {
    const vertical = -piece.h / 2 + 18;
    return [
      piece.left + piece.w / 2 - Math.sin(piece.angle) * vertical,
      piece.top + piece.h / 2 + Math.cos(piece.angle) * vertical,
    ];
  }
  function hit(u, v) {
    for (const piece of pieces.slice().reverse()) {
      const dx = u * SW - piece.left - piece.w / 2;
      const dy = (1 - v) * SH - piece.top - piece.h / 2;
      const x = Math.cos(piece.angle) * dx + Math.sin(piece.angle) * dy;
      const y = -Math.sin(piece.angle) * dx + Math.cos(piece.angle) * dy;
      if (Math.abs(x) <= piece.w / 2 && Math.abs(y) <= piece.h / 2) return piece.id;
    }
    return null;
  }

  const paths = threadPaths[index] || [];
  function editable() {
    return {
      version: 1, title: board.title, background: null,
      pieces: pieces.map((piece, i) => {
        let src = null;
        if (piece.image) {
          const canvas = document.createElement("canvas");
          canvas.width = piece.image.naturalWidth;
          canvas.height = piece.image.naturalHeight;
          canvas.getContext("2d").drawImage(piece.image, 0, 0);
          src = canvas.toDataURL("image/jpeg", .76);
        }
        return {
          id: "piece-" + i, type: src ? "photo" : "note", clue: piece.id,
          text: piece.project ? piece.project[2] : (piece.type === "note" ? piece.rest[en ? 1 : 0] + "\n" + piece.rest[en ? 3 : 2] : ""),
          src, x: piece.left / SW * 1000, y: piece.top / SH * 670,
          width: Math.max(70, Math.min(370, piece.w / SW * 1000)), angle: Math.round(piece.angle * 180 / Math.PI),
        };
      }),
      lines: paths.map(line => line.map(i => "piece-" + i)),
    };
  }
  return { map, pins: pieces.map(pin), paths, hit, editable, extras: published?.extras, placement: published };
}

function matte(color, map) {
  return new THREE.MeshStandardMaterial({ color, map, roughness: .87 });
}

function box(parent, w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function bulb(parent, radius, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 8), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function string(group, start, end, material) {
  const middle = start.clone().lerp(end, .5);
  middle.y -= .03;
  const curve = new THREE.QuadraticBezierCurve3(start, middle, end);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, .010, 6, false), material));
}

function wallBoard(parent, art, index, position, angle, width) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = angle;
  parent.add(group);
  const height = width * SH / SW;
  const frame = matte(index ? "#3c3028" : "#514136");
  box(group, width + .21, height + .21, .12, frame, 0, 0, -.065);
  const surface = new THREE.Mesh(new THREE.PlaneGeometry(width, height), matte(0xffffff, art.map));
  surface.receiveShadow = true;
  group.add(surface);
  const brass = new THREE.MeshStandardMaterial({ color: "#c7a067", roughness: .42, metalness: .48 });
  const thread = new THREE.MeshStandardMaterial({ color: "#b32623", emissive: "#62201c", emissiveIntensity: .67, roughness: .9 });
  const pins = art.pins.map(([x, y]) => vector((x / SW - .5) * width, (.5 - y / SH) * height, .044));
  for (const pin of pins) bulb(group, .032, brass, pin.x, pin.y, pin.z);
  for (const [start, end] of art.paths) string(group, pins[start], pins[end], thread);
  return { surface, group, width, height, ...art };
}

function installRoom(scene) {
  const room = new THREE.Group();
  scene.add(room);
  const plaster = texture(512, 512, ctx => {
    ctx.fillStyle = "#b1a590";
    ctx.fillRect(0, 0, 512, 512);
    grain(ctx, 512, 512, 131, 8000);
  });
  const concrete = matte("#867c73", plaster);
  const paint = matte("#8e9182", plaster);
  const oak = matte("#4e3825");
  const iron = matte("#302e28");
  const platform = matte("#493e30");
  box(room, 11.4, .28, 11.4, concrete, 0, -.14, 0);
  for (let x = -5; x <= 5; x += 1) box(room, .012, .003, 11.2, platform, x, .001, 0);
  for (let z = -5; z <= 5; z += 1) box(room, 11.2, .003, .012, platform, 0, .001, z);
  const faces = [0, -Math.PI / 2, Math.PI, Math.PI / 2].map(angle => {
    const group = new THREE.Group();
    group.rotation.y = angle;
    room.add(group);
    const wall = box(group, 11.3, 4.55, .16, paint, 0, 2.275, -5.58);
    box(group, 11.3, .16, .085, oak, 0, .08, -5.45);
    const cutaway = new THREE.Group();
    cutaway.rotation.y = angle;
    room.add(cutaway);
    box(cutaway, 11.3, .26, .16, paint, 0, .13, -5.58);
    box(cutaway, 11.3, .045, .19, oak, 0, .27, -5.58);
    return { group, wall, cutaway, angle, normal: vector(Math.sin(angle), 0, Math.cos(angle)) };
  });

  const desk = new THREE.Group();
  desk.position.set(0, 0, .04);
  room.add(desk);
  const tabletop = box(desk, 2.65, .12, 1.46, oak, 0, .87, 0);
  for (const x of [-1.21, 1.21]) for (const z of [-.62, .62]) box(desk, .075, .82, .075, iron, x, .41, z);
  const paper = matte("#c4b189");
  box(desk, .64, .027, .43, paper, -.35, .948, -.25).rotation.y = -.18;
  box(desk, .56, .025, .38, matte("#e1d9b8"), -.51, .968, -.145).rotation.y = .16;
  box(desk, .48, .023, .32, matte("#6e7975"), .35, .95, .31).rotation.y = -.31;
  box(desk, .45, .023, .35, matte("#c3a364"), .64, .945, -.31).rotation.y = .16;
  box(desk, .39, .023, .27, paper, -.67, .95, .43).rotation.y = .29;
  box(desk, .33, .10, .27, iron, -.99, .98, -.43);
  box(desk, .045, .36, .045, iron, -.99, 1.19, -.43).rotation.z = -.22;
  const shade = new THREE.Mesh(new THREE.ConeGeometry(.21, .20, 20, 1, true), new THREE.MeshStandardMaterial({ color: "#695239", side: THREE.DoubleSide }));
  shade.position.set(-.92, 1.43, -.43);
  desk.add(shade);

  const avatar = new THREE.Group();
  avatar.position.set(-.7, 0, 2.30);
  avatar.rotation.y = -.10;
  room.add(avatar);
  const coat = matte("#252b29");
  const accent = matte("#6f4938");
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .46, 4, 10), coat);
  body.position.y = 1.08;
  body.scale.set(1, 1, .62);
  body.castShadow = true;
  avatar.add(body);
  bulb(avatar, .155, matte("#8c6b52"), 0, 1.62, 0);
  bulb(avatar, .167, coat, 0, 1.69, .017).scale.set(1, .58, 1);
  box(avatar, .25, .034, .18, coat, 0, 1.67, -.12);
  box(avatar, .36, .09, .31, accent, 0, 1.39, .005);
  for (const x of [-.122, .122]) {
    box(avatar, .14, .68, .15, coat, x, .44, 0);
    box(avatar, .16, .105, .25, iron, x, .055, -.045);
  }

  return { room, faces, avatar, desk, tabletop };
}

function spotlight(scene, x, y, z, target, color) {
  const light = new THREE.SpotLight(color, 75, 14, .65, .57, 2);
  light.position.set(x, y, z);
  light.target.position.copy(target);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -.0003;
  scene.add(light, light.target);
  return light;
}

export async function createRoom({ stage, boards, english, openProject, onView, onDesk, onBoard, onPlaced, onClueDrop, onClueDrag }) {
  const artworks = await Promise.all(boards.map((board, i) => boardArtwork(board, i, english)));
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#121817");
  scene.fog = new THREE.FogExp2("#151d1c", .030);
  scene.add(new THREE.HemisphereLight("#ccd9d3", "#544636", 1.18));
  const { faces, avatar, desk, tabletop } = installRoom(scene);
  const deskClues = new THREE.Group();
  desk.add(deskClues);
  const positions = faces.map(face => face.normal.clone().multiplyScalar(-5.41).add(vector(-face.normal.z * 1.08, 2.56, face.normal.x * 1.08)));
  const exhibits = faces.map((face, i) => wallBoard(face.group, artworks[i], i, vector(-1.08, 2.56, -5.41), 0, 6.5));
  exhibits.forEach((item, index) => {
    item.index = index;
    const placement = artworks[index].placement;
    if (Number.isFinite(placement?.x)) item.group.position.x = THREE.MathUtils.clamp(placement.x, -2.17, 2.17);
    if (Number.isFinite(placement?.y)) item.group.position.y = THREE.MathUtils.clamp(placement.y, 2.07, 2.46);
  });
  const mounted = new Map();
  for (const [i, position] of positions.entries()) {
    const light = position.clone().addScaledVector(faces[i].normal, 3.4);
    spotlight(scene, light.x, 5.10, light.z, position, "#ffdcad");
  }
  const tableLight = new THREE.PointLight("#ffd39b", 7, 2.8);
  tableLight.position.set(-.9, 1.39, -.41);
  scene.add(tableLight);
  const eye = vector(0, 1.72, 0);
  let yaw = 0;
  let pitch = .10;

  const camera = new THREE.PerspectiveCamera(40, 1, .04, 75);
  const lookAt = vector(0, 1.9, -.48);
  const wantedLook = lookAt.clone();
  const wantedPos = vector(0, 0, 0);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let view = -1;
  let overviewAngle = -.71;
  let editing = false;
  let renderId = 0;
  let fov = 40;
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const selectable = () => faces.flatMap((face, index) => face.group.visible ? [
    face.wall, exhibits[index].surface,
    ...[...mounted.values()].filter(item => item.index === index).map(item => item.surface),
  ] : []);
  const canvas = renderer.domElement;
  stage.append(canvas);

  function cameraDestination() {
    const usable = Math.min(camera.aspect, 1.8);
    if (view < 0) {
      const radius = usable < 1 ? 16 : 14.8;
      wantedLook.set(0, 1.55, 0);
      wantedPos.copy(wantedLook).add(vector(Math.sin(overviewAngle) * radius, usable < 1 ? 12 : 10.8, Math.cos(overviewAngle) * radius));
      fov = usable < 1 ? Math.min(105, THREE.MathUtils.radToDeg(2 * Math.atan(.57 / usable))) : 48;
    } else {
      wantedPos.copy(eye);
      wantedLook.copy(eye).add(vector(
        Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch),
      ));
      fov = usable < 1 ? Math.min(104, THREE.MathUtils.radToDeg(2 * Math.atan(.70 / usable))) : 57;
    }
  }

  function draw(snap = false) {
    const amount = snap || reducedMotion.matches ? 1 : .092;
    camera.position.lerp(wantedPos, amount);
    lookAt.lerp(wantedLook, amount);
    camera.fov = THREE.MathUtils.lerp(camera.fov, fov, amount);
    camera.updateProjectionMatrix();
    camera.lookAt(lookAt);
    for (const face of faces) {
      const visible = view >= 0 || camera.position.dot(face.normal) > -5.35;
      face.cutaway.visible = !visible;
      if (face.group.visible !== visible) {
        face.group.visible = visible;
        renderer.shadowMap.needsUpdate = true;
      }
    }
    renderer.render(scene, camera);
    if (camera.position.distanceTo(wantedPos) + lookAt.distanceTo(wantedLook) + Math.abs(camera.fov - fov) / 10 > .012) {
      renderId = requestAnimationFrame(() => draw());
    } else renderId = 0;
  }
  function schedule(snap = false) {
    if (renderId) cancelAnimationFrame(renderId);
    draw(snap);
  }
  function resize() {
    if (!stage.clientWidth || !stage.clientHeight) return;
    camera.aspect = stage.clientWidth / stage.clientHeight;
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    cameraDestination();
    schedule(true);
  }
  new ResizeObserver(resize).observe(stage);

  const nearest = () => faces.reduce((best, face, i) => camera.position.dot(face.normal) > camera.position.dot(faces[best].normal) ? i : best, 0);
  function goTo(next) {
    if (next === view) return;
    view = next;
    if (view >= 0) overviewAngle = faces[view].angle + Math.PI / 5;
    if (view >= 0) {
      const normal = faces[view].normal;
      const lateral = vector(normal.z, 0, -normal.x);
      eye.copy(positions[view]).addScaledVector(normal, camera.aspect < 1 ? 7.75 : 4.6).addScaledVector(lateral, camera.aspect < 1 ? .72 : 0);
      eye.y = 1.72;
      yaw = Math.atan2(-normal.x, -normal.z);
      pitch = camera.aspect < 1 ? .10 : .17;
    }
    avatar.visible = view < 0;
    renderer.shadowMap.needsUpdate = true;
    cameraDestination();
    onView(view);
    schedule();
  }

  function aim(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.top) / rect.height) * 2);
    ray.setFromCamera(pointer, camera);
  }

  function hit(event, skipDesk = false) {
    aim(event);
    const targets = selectable();
    if (editing && !skipDesk) targets.push(...deskClues.children, tabletop);
    const first = ray.intersectObjects(targets, false)[0];
    if (!first) return null;
    if (first.object === tabletop) return { desk: true };
    if (first.object.userData.clue) return { desk: true, clue: first.object.userData.clue };
    for (const [id, item] of mounted) {
      if (item.surface === first.object) {
        return { index: item.index, id: item.hit?.(first.uv.x, first.uv.y), board: id, uv: first.uv };
      }
    }
    const surfaceIndex = exhibits.findIndex(exhibit => exhibit.surface === first.object);
    const index = surfaceIndex >= 0 ? surfaceIndex : faces.findIndex(face => face.wall === first.object);
    const id = surfaceIndex >= 0 ? exhibits[index].hit(first.uv.x, first.uv.y) : null;
    return { index, id, board: surfaceIndex >= 0 ? "main" : null, uv: surfaceIndex >= 0 ? first.uv : null };
  }

  function relocate(event, item) {
    aim(event);
    const group = faces[item.index].group;
    const normal = faces[item.index].normal;
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, normal.clone().multiplyScalar(-5.30));
    const point = ray.ray.intersectPlane(plane, vector(0, 0, 0));
    if (!point) return;
    group.worldToLocal(point);
    const horizontal = (11.2 - item.width) / 2 - .13;
    const vertical = item.height / 2 + .09;
    item.group.position.x = THREE.MathUtils.clamp(point.x, -horizontal, horizontal);
    item.group.position.y = THREE.MathUtils.clamp(point.y, vertical, 4.47 - vertical);
    schedule(true);
  }

  function mount(index, id, data = {}) {
    const prev = mounted.get(id);
    if (prev) return prev;
    const map = texture(SW, SH, ctx => {
      ctx.fillStyle = "#644c34";
      ctx.fillRect(0, 0, SW, SH);
      grain(ctx, SW, SH, 284, 48000);
    });
    const item = wallBoard(faces[index].group, { map, pins: [], paths: [] }, index, vector(data.x ?? 3.65, data.y ?? 2.75, -5.27), 0, 2.30);
    item.index = index;
    mounted.set(id, item);
    if (data.preview) updateBoard(index, id, data).catch(() => {});
    renderer.shadowMap.needsUpdate = true;
    schedule();
    return item;
  }

  async function updateBoard(index, id, data) {
    if (!data.preview) return;
    const exhibit = id === "main" ? exhibits[index] : mount(index, id);
    const image = new Image();
    image.src = data.preview;
    await image.decode();
    const map = texture(SW, SH, ctx => ctx.drawImage(image, 0, 0, SW, SH));
    exhibit.surface.material.map.dispose();
    exhibit.surface.material.map = map;
    exhibit.surface.material.needsUpdate = true;
    exhibit.group.children.slice(2).forEach(object => exhibit.group.remove(object));
    exhibit.hit = (u, v) => snapshotHit(data, u, v);
    if (data.board) exhibit.editable = () => data.board;
    schedule();
  }

  let down;
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    const grabbed = editing ? hit(event) : null;
    down = { grabbed, x: event.clientX, y: event.clientY, angle: overviewAngle, yaw, pitch, dragged: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 5) down.dragged = true;
    const board = down?.grabbed?.board;
    const item = board === "main" ? exhibits[down.grabbed.index] : mounted.get(board);
    if (down?.dragged && down.grabbed?.clue) {
      canvas.style.cursor = "grabbing";
      onClueDrag?.(down.grabbed.clue, event.clientX, event.clientY);
    } else if (down?.dragged && item) {
      relocate(event, item);
    } else if (down?.dragged && view < 0) {
      overviewAngle = down.angle - (event.clientX - down.x) * .005;
      canvas.style.cursor = "grabbing";
      cameraDestination();
      schedule();
    } else if (down?.dragged) {
      yaw = down.yaw - (event.clientX - down.x) * .006;
      pitch = THREE.MathUtils.clamp(down.pitch - (event.clientY - down.y) * .005, -1.12, 1.12);
      canvas.style.cursor = "grabbing";
      cameraDestination();
      schedule();
    } else {
      const target = hit(event);
      canvas.style.cursor = target && (view !== target.index || target.id) ? "pointer" : "grab";
    }
  });
  canvas.addEventListener("pointerup", event => {
    if (!down) return;
    const { grabbed, dragged } = down;
    down = null;
    if (dragged && grabbed?.clue) {
      onClueDrag?.(null);
      const target = hit(event, true);
      if (target?.board) onClueDrop?.(target.index, target.board, grabbed.clue.id, target.uv);
      return;
    }
    if (dragged) {
      const item = grabbed?.board === "main" ? exhibits[grabbed.index] : mounted.get(grabbed?.board);
      if (item) onPlaced?.(item.index, grabbed.board, { x: item.group.position.x, y: item.group.position.y });
      return;
    }
    const target = hit(event);
    if (!target) return;
    if (target.desk) return onDesk?.();
    const alreadyThere = view === target.index;
    if (!alreadyThere) goTo(target.index);
    if (editing && target.board) onBoard?.(target.index, target.board);
    else if (target.id && alreadyThere) openProject(target.id);
  });
  canvas.addEventListener("pointercancel", () => { down = null; onClueDrag?.(null); });
  function walk(forward, strafe) {
    if (view < 0) return false;
    const nextX = THREE.MathUtils.clamp(eye.x + Math.sin(yaw) * forward - Math.cos(yaw) * strafe, -4.1, 4.1);
    const nextZ = THREE.MathUtils.clamp(eye.z + Math.cos(yaw) * forward + Math.sin(yaw) * strafe, -4.1, 4.1);
    if (Math.abs(nextX) > 1.42 || Math.abs(nextZ - .04) > .87 || (Math.abs(eye.x) <= 1.42 && Math.abs(eye.z - .04) <= .87)) eye.set(nextX, eye.y, nextZ);
    cameraDestination();
    schedule();
    return true;
  }

  function move(direction) {
    const [forward, strafe] = { forward: [.33, 0], back: [-.33, 0], left: [0, -.33], right: [0, .33] }[direction];
    return walk(forward, strafe);
  }

  canvas.addEventListener("wheel", event => {
    if (view < 0) {
      if (event.deltaY < 0 && !editing) {
        goTo(nearest());
        event.preventDefault();
      }
      return;
    }
    event.preventDefault();
    const amount = THREE.MathUtils.clamp(event.deltaY * (event.deltaMode === 0 ? .005 : .12), -.55, .55);
    walk(-amount, 0);
  }, { passive: false });
  let deskRevision = 0;
  async function setDesk(entries) {
    const revision = ++deskRevision;
    for (const mesh of [...deskClues.children]) {
      mesh.material.map.dispose();
      mesh.material.dispose();
      mesh.geometry.dispose();
      deskClues.remove(mesh);
    }
    // A 3 × 4 spread keeps cards individually pickable on the physical table.
    const prepared = await Promise.all(entries.slice(0, 12).map(async clue => {
      const image = clue.src ? new Image() : null;
      if (image) {
        image.src = clue.src;
        await image.decode().catch(() => {});
      }
      return { clue, image };
    }));
    if (revision !== deskRevision) return;
    for (const [i, { clue, image }] of prepared.entries()) {
      const map = texture(300, 230, ctx => {
        ctx.fillStyle = clue.src ? "#f0ddae" : "#dfbe6e";
        ctx.fillRect(0, 0, 300, 230);
        if (image?.naturalWidth) photo(ctx, image, 11, 11, 278, 192);
        else {
          ctx.fillStyle = "#342a20";
          ctx.font = "25px Georgia, serif";
          wrap(ctx, clue.text || "•", 255).slice(0, 5).forEach((line, lineIndex) => ctx.fillText(line, 21, 46 + lineIndex * 34));
        }
      });
      const card = new THREE.Mesh(new THREE.PlaneGeometry(.40, .30), matte("#ffffff", map));
      card.rotation.set(-Math.PI / 2, 0, i % 2 ? .12 : -.09);
      card.position.set(-.61 + (i % 4) * .45, .985 + i * .0008, -.47 + Math.floor(i / 4) * .43);
      card.userData.clue = clue;
      deskClues.add(card);
    }
    schedule();
  }

  const publicExtras = {};
  artworks.forEach((art, index) => {
    for (const [id, data] of Object.entries(art.extras || {})) {
      if (!/^[a-f0-9-]{36}$/i.test(id)) continue;
      const position = { ...data, index };
      publicExtras[id] = position;
      mount(index, id, position);
    }
  });
  onView(view);
  return {
    goTo, move, mount, nearest, updateBoard, publicExtras, setDesk,
    setEditing(value) { editing = value; },
    editable: index => exhibits[index].editable(),
    position(index, id, data) {
      const item = id === "main" ? exhibits[index] : mount(index, id);
      const horizontal = (11.2 - item.width) / 2 - .13;
      const vertical = item.height / 2 + .09;
      if (Number.isFinite(data.x)) item.group.position.x = THREE.MathUtils.clamp(data.x, -horizontal, horizontal);
      if (Number.isFinite(data.y)) item.group.position.y = THREE.MathUtils.clamp(data.y, vertical, 4.47 - vertical);
      schedule();
    },
  };
}

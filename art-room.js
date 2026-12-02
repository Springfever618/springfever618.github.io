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
  [[0, 1], [1, 2], [3, 5], [4, 5]],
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

async function boardArtwork(board, index, en) {
  const documentLayout = [
    [[30, 84, 366, 247], [398, 72, 360, 244], [768, 93, 330, 251], [1100, 83, 305, 244], [44, 371, 345, 204], [417, 345, 372, 205], [827, 380, 280, 185], [1116, 373, 284, 220], [51, 633, 413, 185], [494, 625, 423, 185], [962, 656, 403, 185]],
    [[49, 83, 403, 237], [517, 73, 403, 244], [991, 94, 389, 236], [55, 344, 395, 244], [516, 350, 406, 250], [980, 357, 394, 250], [57, 650, 382, 172], [530, 635, 390, 225], [993, 648, 378, 205]],
  ];
  const layout = layouts[index] || documentLayout[index - 2].map(([x,y,w,h], i) => [
    board.projects[i][1] ? "photo" : "file", x, y, w, h, i % 2 ? .035 : -.028, i,
  ]);
  const published = await fetch("walls/" + board.key + "-" + (en ? "en" : "zh") + ".json", { cache: "no-cache" })
    .then(response => response.ok ? response.json() : null).catch(() => null);
  if (published?.preview) {
    const image = new Image();
    image.src = published.preview;
    await image.decode();
    const map = texture(SW, SH, ctx => ctx.drawImage(image, 0, 0, SW, SH));
    return {
      map, pins: [], paths: [],
      editable: () => published.board,
      hit(u, v) {
        const x = u * 1000;
        const y = (1 - v) * 670;
        for (const piece of published.hits.slice().reverse()) {
          const dx = x - piece.x - piece.width / 2;
          const dy = y - piece.y - piece.height / 2;
          const angle = piece.angle * Math.PI / 180;
          if (Math.abs(Math.cos(angle) * dx + Math.sin(angle) * dy) < piece.width / 2 &&
              Math.abs(-Math.sin(angle) * dx + Math.cos(angle) * dy) < piece.height / 2) return piece.clue;
        }
        return null;
      },
    };
  }
  const pieces = await Promise.all(layout.map(async ([type, left, top, w, h, angle, data, ...rest]) => {
    const project = type === "photo" || type === "file" ? board.projects[data] : null;
    const file = project?.[1] || (type === "extra" ? data : null);
    const image = file ? await imageAsset(file) : null;
    const id = project?.[0] || (type === "extra" ? rest[0] : null);
    return { type, left, top, w, h, angle, data, rest, project, id, image };
  }));
  const map = texture(SW, SH, ctx => {
    ctx.fillStyle = index ? "#645841" : "#4d4335";
    ctx.fillRect(0, 0, SW, SH);
    grain(ctx, SW, SH, 59 + index, 47000);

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
      ctx.fillStyle = type === "note" ? data : type === "file" ? "#d6af6b" : "#eee2c7";
      ctx.fillRect(0, 0, w, h);
      ctx.shadowColor = "transparent";
      grain(ctx, w, h, 73, Math.floor(w * h / 127));
      if (type === "photo" || type === "extra") {
        photo(ctx, image, 12, 12, w - 24, h - (project ? 72 : 33));
      }
      if (project) {
        ctx.fillStyle = "#363129";
        ctx.font = `bold ${type === "file" ? 25 : 26}px Georgia, serif`;
        const lines = wrap(ctx, project[2], w - 30);
        lines.forEach((line, i) => ctx.fillText(line, 15, (type === "file" ? 55 : h - 32) + i * 29));
        ctx.fillStyle = "#80392a";
        ctx.font = "19px Georgia, serif";
        ctx.fillText(project[3], 16, (type === "file" ? 87 : h - 9) + (lines.length - 1) * 28);
      }
      if (type === "note") {
        ctx.strokeStyle = "#65563c45";
        for (let y = 52; y < h - 8; y += 27) {
          ctx.beginPath(); ctx.moveTo(15, y); ctx.lineTo(w - 15, y); ctx.stroke();
        }
        ctx.fillStyle = "#4b352b";
        ctx.font = "bold 24px Georgia, serif";
        ctx.fillText(rest[en ? 1 : 0], 14, 48);
        ctx.font = "italic 20px Georgia, serif";
        wrap(ctx, rest[en ? 3 : 2], w - 28).forEach((line, i) => ctx.fillText(line, 14, 81 + i * 27));
      }
      ctx.restore();
    }

    ctx.fillStyle = "#e3c9a4";
    ctx.font = "bold 25px Georgia, serif";
    ctx.fillText(board.title.toUpperCase(), 68, 52);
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
  return { map, pins: pieces.map(pin), paths, hit, editable };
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
  group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, .006, 5, false), material));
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
  const thread = new THREE.MeshStandardMaterial({ color: "#751c1d", emissive: "#2e0506", emissiveIntensity: .29, roughness: .9 });
  const pins = art.pins.map(([x, y]) => vector((x / SW - .5) * width, (.5 - y / SH) * height, .044));
  for (const pin of pins) bulb(group, .025, brass, pin.x, pin.y, pin.z);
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
  const rear = box(room, 11.2, 5, .2, paint, 0, 2.5, -4.05);
  const right = box(room, .2, 5, 8.1, paint, 5.5, 2.5, -.06);
  box(room, 11.3, .28, 8.12, concrete, 0, -.14, -.02);
  box(room, 11.16, .17, .07, oak, 0, .085, -3.91);
  box(room, .07, .17, 8, oak, 5.36, .085, 0);
  for (let x = -5; x < 5.5; x += 1) box(room, .012, .003, 8.02, platform, x, .001, -.02);
  for (let z = -4; z < 4.1; z += 1) box(room, 11.16, .003, .012, platform, 0, .001, z);

  // A worktable and pinned papers anchor the room at floor level.
  box(room, 2.7, .12, 1.06, oak, -3.6, .89, -2.9);
  for (const x of [-4.78, -2.42]) for (const z of [-3.28, -2.52]) box(room, .075, .85, .075, iron, x, .43, z);
  const paper = matte("#c4b189");
  const folder = box(room, .63, .075, .41, paper, -3.05, .98, -2.93);
  folder.rotation.y = -.17;
  box(room, .55, .045, .37, matte("#635843"), -3.19, 1.03, -2.9).rotation.y = .19;
  box(room, .38, .12, .33, iron, -4.22, .98, -3.05);
  box(room, .052, .40, .052, iron, -4.22, 1.22, -3.05).rotation.z = -.22;
  const shade = new THREE.Mesh(new THREE.ConeGeometry(.24, .22, 20, 1, true), new THREE.MeshStandardMaterial({ color: "#695239", side: THREE.DoubleSide }));
  shade.position.set(-4.11, 1.49, -3.05);
  room.add(shade);

  const avatar = new THREE.Group();
  avatar.position.set(-1.1, 0, 1.25);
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

  return { room, rear, right, avatar };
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

export async function createRoom({ stage, boards, english, openProject, onView }) {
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
  const roomSpacing = 15;
  const rooms = [installRoom(scene), installRoom(scene)];
  rooms[1].room.position.x = roomSpacing;
  const positions = [];
  const exhibits = [];
  const walls = [];
  const normals = [];
  for (const [i, zone] of rooms.entries()) {
    const offset = i * roomSpacing;
    const rear = vector(-.08, 2.62, -3.89);
    const right = vector(5.335, 2.60, -.52);
    positions.push(rear.clone().add(vector(offset, 0, 0)), right.clone().add(vector(offset, 0, 0)));
    exhibits.push(wallBoard(zone.room, artworks[i * 2], i * 2, rear, 0, 6.8),
      wallBoard(zone.room, artworks[i * 2 + 1], i * 2 + 1, right, -Math.PI / 2, 6.4));
    walls.push(zone.rear, zone.right);
    normals.push(vector(0, 0, 1), vector(-1, 0, 0));
    spotlight(scene, offset - 2.3, 5.6, .80, positions[i * 2], "#ffddb0");
    spotlight(scene, offset + 1.7, 5.55, .65, positions[i * 2 + 1], "#ffdcad");
    const tableLight = new THREE.PointLight("#ffd39b", 5, 2);
    tableLight.position.set(offset - 4.1, 1.35, -3.05);
    scene.add(tableLight);
  }
  let roomIndex = 0;
  const movement = new THREE.Vector2();

  const camera = new THREE.PerspectiveCamera(40, 1, .04, 75);
  const lookAt = vector(0, 1.9, -.48);
  const wantedLook = lookAt.clone();
  const wantedPos = vector(0, 0, 0);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let view = -1;
  let overviewAngle = -.60;
  let renderId = 0;
  let fov = 40;
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const selectable = [...exhibits.map(exhibit => exhibit.surface), ...walls];
  const canvas = renderer.domElement;
  stage.append(canvas);

  function cameraDestination() {
    const usable = Math.min(camera.aspect, 1.8);
    if (view < 0) {
      const radius = usable < 1 ? 14.9 : 11.7;
      wantedLook.set(roomIndex * roomSpacing + .10, 1.87, -.32);
      wantedPos.copy(wantedLook).add(vector(Math.sin(overviewAngle) * radius, usable < 1 ? 7.7 : 7, Math.cos(overviewAngle) * radius));
      fov = usable < 1 ? Math.min(105, THREE.MathUtils.radToDeg(2 * Math.atan(.57 / usable))) : 48;
    } else {
      const { width, height } = exhibits[view];
      const distance = Math.max(height * 1.24, width * .65 / Math.max(.65, usable));
      const normal = normals[view];
      const lateral = vector(normal.z, 0, -normal.x);
      wantedLook.copy(positions[view]);
      wantedLook.y = 2.49;
      wantedLook.addScaledVector(lateral, movement.x);
      wantedPos.copy(wantedLook).addScaledVector(normal, distance + movement.y);
      wantedPos.y = 1.72;
      fov = usable < 1 ? Math.min(100, THREE.MathUtils.radToDeg(2 * Math.atan(.67 / usable))) : 54;
    }
  }

  function draw(snap = false) {
    const amount = snap || reducedMotion.matches ? 1 : .092;
    camera.position.lerp(wantedPos, amount);
    lookAt.lerp(wantedLook, amount);
    camera.fov = THREE.MathUtils.lerp(camera.fov, fov, amount);
    camera.updateProjectionMatrix();
    camera.lookAt(lookAt);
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

  function goTo(next) {
    if (next === view) return;
    view = next;
    if (view >= 0) roomIndex = Math.floor(view / 2);
    movement.set(0, 0);
    for (const zone of rooms) zone.avatar.visible = view < 0;
    renderer.shadowMap.needsUpdate = true;
    cameraDestination();
    onView(view);
    schedule();
  }

  function hit(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((event.clientY - rect.top) / rect.height) * 2);
    ray.setFromCamera(pointer, camera);
    const first = ray.intersectObjects(selectable, false)[0];
    if (!first) return null;
    const surfaceIndex = exhibits.findIndex(exhibit => exhibit.surface === first.object);
    const index = surfaceIndex >= 0 ? surfaceIndex : walls.indexOf(first.object);
    const id = first.uv && first.object === exhibits[index].surface ? exhibits[index].hit(first.uv.x, first.uv.y) : null;
    return { index, id };
  }

  let down;
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    down = { x: event.clientX, y: event.clientY, angle: overviewAngle, movement: movement.clone(), dragged: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 5) down.dragged = true;
    if (down?.dragged && view < 0) {
      overviewAngle = THREE.MathUtils.clamp(down.angle - (event.clientX - down.x) * .004, -1.20, -.24);
      canvas.style.cursor = "grabbing";
      cameraDestination();
      schedule();
    } else if (down?.dragged) {
      movement.set(
        THREE.MathUtils.clamp(down.movement.x - (event.clientX - down.x) * .009, -2.85, 2.85),
        THREE.MathUtils.clamp(down.movement.y + (event.clientY - down.y) * .008, -2.05, 1.75),
      );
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
    const click = !down.dragged;
    down = null;
    if (!click) return;
    const target = hit(event);
    if (!target) return;
    if (view !== target.index) goTo(target.index);
    else if (target.id) openProject(target.id);
  });
  canvas.addEventListener("pointercancel", () => { down = null; });
  function move(direction) {
    if (view < 0) return false;
    const delta = { left: [-.32, 0], right: [.32, 0], forward: [0, -.29], back: [0, .29] }[direction];
    movement.set(THREE.MathUtils.clamp(movement.x + delta[0], -2.85, 2.85),
      THREE.MathUtils.clamp(movement.y + delta[1], -2.05, 1.75));
    cameraDestination();
    schedule();
    return true;
  }
  onView(view);
  return { goTo, move, editable: index => exhibits[index].editable() };
}

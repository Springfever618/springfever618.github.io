(() => {
  const BW = 1600, BH = 1000;
  const params = new URLSearchParams(location.search);
  const key = params.get("w") || "research";
  const wall = window.WALLS[key];
  const render = params.has("render");
  if (render) document.body.classList.add("render");
  const en = params.get("lang") === "en";
  const board = document.querySelector(".board");
  const layer = board.querySelector(".layer");
  const pinsEl = board.querySelector(".pins");
  const strings = board.querySelector(".strings");
  const marks = board.querySelector(".marks");
  const stage = document.querySelector(".stage");
  const esc = s => String(s ?? "");

  function rng(seed) { return () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296); }

  // ---------- paper templates ----------
  const tpl = {
    map(it) {
      if (it.tone === "blue") {
        let g = "";
        for (let x = 0; x < it.w; x += 24) g += `<line x1="${x}" y1="0" x2="${x}" y2="${it.h}" stroke="#fff" stroke-opacity="${x % 120 ? .07 : .16}"/>`;
        for (let y = 0; y < it.h; y += 24) g += `<line x1="0" y1="${y}" x2="${it.w}" y2="${y}" stroke="#fff" stroke-opacity="${y % 120 ? .07 : .16}"/>`;
        const ink = `stroke="#e8f1fa" stroke-opacity=".45" fill="none" stroke-width="2"`;
        g += `<circle cx="${it.w * .3}" cy="${it.h * .45}" r="120" ${ink}/><circle cx="${it.w * .3}" cy="${it.h * .45}" r="40" ${ink}/>
          <path d="M${it.w * .3 - 160},${it.h * .45}H${it.w * .3 + 160}M${it.w * .3},${it.h * .45 - 160}V${it.h * .45 + 160}" ${ink} stroke-dasharray="10 6 2 6"/>
          <rect x="${it.w * .58}" y="${it.h * .2}" width="260" height="170" rx="26" ${ink}/><rect x="${it.w * .62}" y="${it.h * .62}" width="200" height="120" ${ink}/>
          <path d="M${it.w * .58},${it.h * .2 - 26}h260M${it.w * .58},${it.h * .2 - 34}v16M${it.w * .58 + 260},${it.h * .2 - 34}v16" ${ink}/>`;
        return `<svg viewBox="0 0 ${it.w} ${it.h}">${g}</svg><div class="coord" style="right:18px;bottom:14px;color:#cfe0f0">DWG. 01 · SCALE 1:2 · ZJU</div>`;
      }
      const rand = rng(7);
      let rings = "";
      const centres = [[0.22, 0.38], [0.62, 0.3], [0.8, 0.72], [0.38, 0.78]];
      for (const [cx, cy] of centres) {
        for (let k = 1; k < 9; k++) {
          const pts = [];
          for (let a = 0; a <= 24; a++) {
            const t = a / 24 * Math.PI * 2;
            const wob = 1 + (rand() - .5) * .22;
            pts.push([(cx * it.w + Math.cos(t) * k * 26 * wob * 1.4).toFixed(1), (cy * it.h + Math.sin(t) * k * 22 * wob).toFixed(1)]);
          }
          rings += `<path d="M${pts.map(p => p.join(",")).join(" L")}Z" fill="none" stroke="#7a6440" stroke-opacity="${.28 - k * .02}" stroke-width="1.2"/>`;
        }
      }
      let grid = "";
      for (let x = 60; x < it.w; x += 110) grid += `<line x1="${x}" y1="0" x2="${x}" y2="${it.h}" stroke="#6b5434" stroke-opacity=".18"/>`;
      for (let y = 50; y < it.h; y += 110) grid += `<line x1="0" y1="${y}" x2="${it.w}" y2="${y}" stroke="#6b5434" stroke-opacity=".18"/>`;
      const road = `<path d="M0,${it.h * .55} C${it.w * .2},${it.h * .5} ${it.w * .35},${it.h * .7} ${it.w * .55},${it.h * .6} S${it.w * .85},${it.h * .35} ${it.w},${it.h * .42}" stroke="#8a3b24" stroke-opacity=".35" stroke-width="5" fill="none"/>
        <path d="M${it.w * .3},0 C${it.w * .32},${it.h * .3} ${it.w * .5},${it.h * .5} ${it.w * .46},${it.h}" stroke="#3d5a73" stroke-opacity=".28" stroke-width="9" fill="none"/>
        <circle cx="${it.w * .7}" cy="${it.h * .82}" r="46" fill="none" stroke="#6b3d1a" stroke-opacity=".22" stroke-width="7"/>`;
      return `<svg viewBox="0 0 ${it.w} ${it.h}">${grid}${road}${rings}</svg>
        <div class="coord" style="left:16px;bottom:14px">N 30°16′ · E 120°09′ · HANGZHOU</div>`;
    },
    news(it) {
      return `<div class="mast">${esc(it.mast)}<small>${esc(it.mastEn)}</small></div>
        <div class="head">${esc(it.head)}<span>${esc(it.headEn)}</span></div>
        <div class="cols">${"<i></i>".repeat(54)}</div>`;
    },
    notebook(it) {
      return `${it.lines.map(l => `<div class="q">${esc(l)}</div>`).join("")}<div class="qe">${esc(it.en)}</div><div class="sig">${esc(it.sig)}</div>`;
    },
    folder(it) {
      return `<div class="label"><h3>${esc(it.h3)}</h3><p>${esc(it.p)}</p></div><div class="flow">${it.flow}</div>`;
    },
    typed(it) {
      const lines = it.typedLines.map(b => b ? `<span class="bar" style="width:${70 + (it.h4.length * 7 % 30)}%"></span>` : `<span class="line"></span>`).join("");
      return `<div style="font:11px/1 var(--type);letter-spacing:.24em;margin-bottom:10px">MEMO · CONFIDENTIAL · 双盲</div><h4>${esc(it.h4)}</h4>${lines}`;
    },
    polaroid(it) {
      const iw = it.w - 28;
      return `<div class="img" style="height:${Math.round(iw * it.ratio)}px;background-image:url('${IMG_ROOT}${it.img}.jpg')"></div><div class="cap">${esc(it.cap)}</div>`;
    },
    sticky(it) { return it.html; },
    envelope(it) {
      return `<div class="stampbox"></div><div class="postmark">${it.mark}</div><div class="to">${it.to}</div>`;
    },
    clip(it) {
      return `<div class="jname">${esc(it.jname)}</div><h4>${esc(it.h4)}</h4>${it.authors ? `<div class="authors">${esc(it.authors)}</div>` : ""}<div class="cols">${"<i></i>".repeat(18)}</div>`;
    },
    card(it) { return `<div class="t">${esc(it.t)}</div><div class="h">${it.hand}</div>`; },
    blue(it) {
      if (it.sketch === "angle") return `<h4>${esc(it.h4)}</h4><p>${it.p}</p>
        <svg width="130" height="74" viewBox="0 0 130 74" fill="none" stroke="#dce9f5" stroke-width="1.5">
          <path d="M65 70V8" stroke-opacity=".5" stroke-dasharray="4 4"/><path d="M65 70 L12 40" /><path d="M65 70 L118 40" stroke-opacity=".8"/>
          <path d="M40 56 A28 28 0 0 1 65 42" stroke-opacity=".8"/><path d="M65 42 A28 28 0 0 1 90 56"/>
          <text x="22" y="34" fill="#dce9f5" stroke="none" font-size="11" font-family="monospace">90°</text><text x="94" y="34" fill="#dce9f5" stroke="none" font-size="11" font-family="monospace">90°</text></svg>`;
      return `<h4>${esc(it.h4)}</h4><p>${it.p}</p>
        <svg width="120" height="64" viewBox="0 0 120 64" fill="none" stroke="#dce9f5" stroke-opacity=".7" stroke-width="1.4">
          <rect x="44" y="4" width="32" height="14"/><rect x="6" y="40" width="30" height="16"/><rect x="45" y="40" width="30" height="16"/><rect x="84" y="40" width="30" height="16"/>
          <path d="M60 18V30M21 30H99M21 30V40M60 30V40M99 30V40"/></svg>`;
    },
    graph(it) {
      if (it.sketch === "net") return `<h4>${esc(it.h4)}</h4><p>${it.p}</p>
        <svg width="120" height="70" viewBox="0 0 120 70" style="position:absolute;right:14px;bottom:10px" fill="none" stroke="#1b2350" stroke-width="1.3">
          <path d="M10 60 Q30 30 52 40 T96 18M30 66 Q44 46 60 50 T112 44M52 40 Q58 20 74 8M60 50 Q70 60 88 64"/>
          <circle cx="52" cy="40" r="3" fill="#a8151c"/><circle cx="60" cy="50" r="3" fill="#a8151c"/><circle cx="96" cy="18" r="3"/><circle cx="74" cy="8" r="3"/></svg>`;
      if (it.sketch !== "robot") return `<h4>${esc(it.h4)}</h4><p>${it.p}</p>`;
      return `<h4>${esc(it.h4)}</h4><p>${it.p}</p>
        <svg width="150" height="70" viewBox="0 0 150 70" style="position:absolute;right:16px;bottom:10px" fill="none" stroke="#1b2350" stroke-width="1.6">
          <rect x="62" y="22" width="22" height="26" rx="4"/><circle cx="73" cy="15" r="7"/><path d="M68 14h0M78 14h0" stroke-linecap="round" stroke-width="3"/>
          <circle cx="16" cy="40" r="7"/><path d="M16 47v14"/><circle cx="130" cy="34" r="7"/><path d="M130 41v14"/><circle cx="108" cy="58" r="6"/>
          <path d="M26 40 Q44 30 60 34" stroke-dasharray="3 4"/><path d="M120 36 Q102 30 86 34" stroke-dasharray="3 4"/></svg>`;
    },
    label(it) { return `<h4>${esc(it.h4)}</h4><div class="m">${esc(it.m)}</div><p>${esc(it.p)}</p>`; },
    ticket(it) {
      return `<div class="stub">${esc(it.stub)}</div><div class="main"><div class="v">${esc(it.v)}</div><div class="ve">${esc(it.ve)}</div><div class="e">${esc(it.e)}</div></div><div class="d">${esc(it.d)}</div>`;
    },
    film(it) { return it.frames.map(f => `<div class="f" style="background-image:url('${IMG_ROOT}${f}.jpg')"></div>`).join(""); },
    award(it) { return `<div class="seal">${it.seal}</div><div class="a1">${esc(it.a1)}</div><div class="a2">${it.a2}</div>`; },
    swatch(it) { return `<div class="chips">${it.chips.map(c => `<i style="background:${c}"></i>`).join("")}</div><b>${esc(it.b)}</b>${esc(it.s)}`; },
    form(it) {
      return `<div class="fh"><span>${esc(it.fh[0])}</span><span>${esc(it.fh[1])}</span></div>` +
        it.rows.map(([k, v]) => `<div class="row"><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("");
    },
  };
  const IMG_ROOT = "assets/room-preview/";
  const paperKinds = new Set(["map", "news", "folder", "typed", "envelope", "clip", "card", "form", "notebook", "graph", "polaroid", "label", "ticket", "award", "swatch"]);

  // ---------- build ----------
  const geo = {};
  document.querySelector(".hud h1").innerHTML = `${esc(wall.title[0])}<small>${esc(wall.title[1])}</small>`;
  document.querySelector(".hud p").textContent = wall.hint[en ? 1 : 0];
  document.title = (en ? wall.title[1] : wall.title[0]) + " · cycles / Evidence Wall";
  const order = ["montage", "material", "research", "design"];
  const names = { montage: ["蒙太奇墙", "Montage"], material: ["影像与材料墙", "Image / Matter"], research: ["研究与论文墙", "Research"], design: ["产品与华为墙", "Design"] };
  const at = order.indexOf(key);
  const hrefFor = k => `wall.html?w=${k}${en ? "&lang=en" : ""}`;
  const prev = order[(at + 3) % 4], next = order[(at + 1) % 4];
  const walk = document.querySelector(".walknav");
  walk.innerHTML = `<a href="${hrefFor(prev)}" rel="prev">← ${names[prev][en ? 1 : 0]}</a><a href="${hrefFor(next)}" rel="next">${names[next][en ? 1 : 0]} →</a>`;
  addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]") || e.target.closest?.("input, textarea")) return;
    if (e.key === "ArrowLeft" || e.key === "a") location.href = hrefFor(prev);
    if (e.key === "ArrowRight" || e.key === "d") location.href = hrefFor(next);
  });
  document.querySelector(".topnav").innerHTML = `<a href="art.html${en ? "?lang=en" : ""}#room">${en ? "← Evidence Room" : "← 回到线索室"}</a><a href="${en ? "en.html" : "index.html"}">${en ? "Portfolio" : "常规版"}</a><a href="copyright.html${en ? "#en" : ""}">${en ? "Copyright" : "版权"}</a>`;

  for (const it of wall.items) {
    if (it.kind === "polaroid") it.h = 14 + Math.round((it.w - 28) * it.ratio) + 64;
    const el = document.createElement("div");
    el.className = `item ${it.kind} ${it.color || ""} ${it.tone || ""} ${paperKinds.has(it.kind) ? "paper" : ""}`;
    el.style.cssText = `left:${it.x}px;top:${it.y}px;width:${it.w}px;height:${it.h}px;transform:rotate(${it.r}deg);z-index:${it.z}`;
    const r = rng(it.x * 7 + it.y);
    el.style.setProperty("--sx", `${20 + r() * 60}%`);
    el.style.setProperty("--sy", `${20 + r() * 60}%`);
    if (it.tab) el.dataset.tab = it.tab;
    el.innerHTML = tpl[it.kind](it);
    if (it.stamp) {
      const s = document.createElement("div");
      s.className = "stamp";
      s.style.cssText = `left:${it.stamp.x}px;top:${it.stamp.y}px;transform:rotate(${it.stamp.r}deg)`;
      s.innerHTML = `${esc(it.stamp.text)}<small>${esc(it.stamp.small)}</small>`;
      el.append(s);
    }
    if (it.detail) {
      el.classList.add("clue");
      el.tabIndex = 0;
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", it.detail.title);
      el.addEventListener("click", () => open(it));
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(it); } });
    }
    layer.append(el);
    geo[it.id] = it;
  }

  for (const z of wall.zones) {
    const t = document.createElement("div");
    t.className = "zone";
    t.style.cssText = `left:${z.x}px;top:${z.y}px`;
    t.innerHTML = `${esc(z.en)}<span>${esc(z.zh)}</span>`;
    board.append(t);
  }

  function pinPoint(it) {
    const [px, py] = it.pin;
    const a = it.r * Math.PI / 180;
    const dx = px - it.w / 2, dy = py - it.h / 2;
    return [it.x + it.w / 2 + dx * Math.cos(a) - dy * Math.sin(a), it.y + it.h / 2 + dx * Math.sin(a) + dy * Math.cos(a)];
  }

  const NS = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent.append(n); return n; };

  // pins
  for (const it of wall.items) {
    if (!it.pin) continue;
    const [x, y] = pinPoint(it);
    const p = document.createElement("div");
    p.className = `pin ${it.hubPin ? "hub" : ""} ${it.pinColor || ""}`;
    p.style.cssText = `left:${x}px;top:${y}px`;
    pinsEl.append(p);
  }

  // strings: shadow pass, then thread, then a faint twist highlight
  strings.setAttribute("viewBox", `0 0 ${BW} ${BH}`);
  const defs = svg("defs", {}, strings);
  const f = svg("filter", { id: "sb", x: "-10%", y: "-10%", width: "120%", height: "120%" }, defs);
  svg("feGaussianBlur", { stdDeviation: "2.2" }, f);
  const gShadow = svg("g", { filter: "url(#sb)", stroke: "rgba(0,0,0,.45)", "stroke-width": "3", fill: "none" }, strings);
  const gThread = svg("g", { stroke: "#a3141b", "stroke-width": "2.6", fill: "none", "stroke-linecap": "round" }, strings);
  const gTwist = svg("g", { stroke: "#e5636a", "stroke-width": "1", fill: "none", "stroke-dasharray": "1.5 5", opacity: ".7" }, strings);
  for (const [a, b] of wall.strings) {
    const p1 = pinPoint(geo[a]);
    const p2 = Array.isArray(b) ? b : pinPoint(geo[b]);
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const sag = Math.min(46, len * .055);
    const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2 + sag;
    const d = `M${p1[0].toFixed(1)},${p1[1].toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    svg("path", { d, transform: "translate(4 8)" }, gShadow);
    svg("path", { d }, gThread);
    svg("path", { d }, gTwist);
  }

  // hand marks (red marker / pencil on paper)
  marks.setAttribute("viewBox", `0 0 ${BW} ${BH}`);
  for (const m of wall.marks) {
    if (m.type === "circle") {
      const g = svg("g", { transform: `rotate(${m.r} ${m.x + m.w / 2} ${m.y + m.h / 2})`, fill: "none", stroke: "#b3121b", "stroke-width": "3", "stroke-linecap": "round", opacity: ".85" }, marks);
      const cx = m.x + m.w / 2, cy = m.y + m.h / 2;
      for (let pass = 0; pass < 2; pass++) {
        const pts = [];
        for (let i = 0; i <= 30; i++) {
          const t = i / 28 * Math.PI * 2 + pass * .3;
          pts.push(`${(cx + Math.cos(t) * (m.w / 2 + pass * 6)).toFixed(1)},${(cy + Math.sin(t) * (m.h / 2 + pass * 3)).toFixed(1)}`);
        }
        svg("path", { d: "M" + pts.join(" L") }, g);
      }
    } else if (m.type === "text") {
      const t = svg("text", { x: m.x, y: m.y, transform: `rotate(${m.r} ${m.x} ${m.y})`, fill: "#b3121b", "font-size": m.size, "font-family": "Bradley Hand, Hannotate SC, HanziPen SC, Kaiti SC, KaiTi, cursive", opacity: ".9" }, marks);
      t.textContent = m.text;
    } else if (m.type === "arrow") {
      const g = svg("g", { fill: "none", stroke: "#b3121b", "stroke-width": "3", "stroke-linecap": "round", opacity: ".85" }, marks);
      const a = Math.atan2(m.y2 - m.y1, m.x2 - m.x1);
      svg("path", { d: `M${m.x1},${m.y1} Q${(m.x1 + m.x2) / 2 + 14},${(m.y1 + m.y2) / 2 - 10} ${m.x2},${m.y2}` }, g);
      svg("path", { d: `M${m.x2 - 18 * Math.cos(a - .5)},${m.y2 - 18 * Math.sin(a - .5)} L${m.x2},${m.y2} L${m.x2 - 18 * Math.cos(a + .5)},${m.y2 - 18 * Math.sin(a + .5)}` }, g);
    } else if (m.type === "edge") {
      const t = svg("text", { x: m.side === "left" ? -30 : BW + 30, y: m.y, "text-anchor": m.side === "left" ? "end" : "start", fill: "#d9c79f", "font-size": 20, "font-family": "Hannotate SC, HanziPen SC, Kaiti SC, KaiTi, cursive" }, marks);
      t.textContent = m.text;
    }
  }

  // ---------- fit & parallax ----------
  let scale = 1, tx = 0, ty = 0;
  function fit() {
    if (render) return;
    const W = innerWidth, H = innerHeight;
    const narrow = W < 760;
    document.body.classList.toggle("narrow", narrow);
    scale = narrow ? Math.min(.5, Math.max(.4, (H - 250) / BH)) : Math.min((W - 120) / BW, (H - 250) / BH);
    board.style.transform = `scale(${scale})`;
    stage.style.width = BW * scale + "px";
    stage.style.height = BH * scale + "px";
    stage.style.marginLeft = narrow ? "" : -BW * scale / 2 + "px";
    stage.style.marginTop = narrow ? "" : -BH * scale / 2 + "px";
    if (narrow && !fit.done) { fit.done = true; const room = document.querySelector(".room"); room.scrollLeft = (BW * scale - W) / 2 + 30; }
  }
  fit();
  addEventListener("resize", fit);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lamp = document.querySelector(".lamp");
  addEventListener("pointermove", e => {
    if (reduce || document.body.classList.contains("narrow") || document.querySelector("dialog[open]")) return;
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    stage.style.transform = `rotateY(${nx * 4}deg) rotateX(${-ny * 3}deg)`;
    lamp.style.transform = `translateX(calc(-50% + ${nx * 80}px)) translateY(${ny * 40}px)`;
  });

  // ---------- detail ----------
  const dlg = document.querySelector("dialog.detail");
  function open(it) {
    const d = it.detail;
    dlg.querySelector(".sheet").innerHTML = `
      <button class="x" aria-label="${en ? "Close" : "关闭"}">×</button>
      <div class="kicker">${esc(d.kicker)}</div>
      <h2>${esc(d.title)}</h2>
      ${d.meta ? `<p class="meta">${esc(d.meta)}</p>` : ""}
      ${d.body ? `<div class="body">${esc(d.body)}</div>` : ""}
      ${d.img ? `<img src="${d.img}" alt="">` : ""}
      <div class="links">${d.doi ? `<a href="${d.doi}" target="_blank" rel="noopener">DOI ↗</a>` : ""}${d.link ? `<a href="${en ? d.link.replace("index.html", "en.html") : d.link}">${en ? "Open in portfolio →" : "在常规版查看 →"}</a>` : ""}</div>`;
    dlg.querySelector(".x").onclick = () => dlg.close();
    dlg.showModal();
  }
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
})();

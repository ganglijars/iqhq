// Your catalogue. Add, remove or reorder projects here.
// type: "app" | "web". Give each one a live page, an image, an icon or just a tone.
const projects = [
  { name: "Rightcast", type: "app", kind: "Desktop widgets for Windows 11", tech: "Electron",
    image: "img/rightcast.png", link: "https://github.com/ganglijars/rightcast" },
  { name: "IQHQ", type: "web", kind: "This portfolio: a pixel-art catalogue of my work", tech: "HTML, CSS, JavaScript",
    live: "./", link: "https://github.com/ganglijars/iqhq" },
  { name: "Caloriq", type: "app", kind: "Calorie tracking on your phone", tech: "Expo",
    icon: "img/caloriq.png", tone: "#16181a", link: "https://github.com/ganglijars/caloriq" },
  { name: "AthletIQ", type: "app", kind: "Offline training log for boxing and kettlebells", tech: "Expo",
    icon: "img/athletiq.svg", tone: "#000000", link: "https://github.com/ganglijars/athletIQ" },
  { name: "Kilrogg", type: "app", kind: "Minimal streaming: scenes, transitions, multistream", tech: "Electron, TypeScript",
    icon: "img/kilrogg.png", shot: "img/kilrogg-main.png", tone: "#14171c", link: "https://github.com/ganglijars/kilrogg" },
];

const list = document.querySelector(".looks");
// A page shown inside a preview frame does not embed itself again.
const embedded = window !== window.top;
const pad = n => String(n).padStart(2, "0");

function visual(p) {
  if (p.live && !embedded) return `<iframe data-width="${p.width || 1200}" src="${p.live}" title="Preview of ${p.name}" loading="lazy" tabindex="-1" aria-hidden="true" scrolling="no"></iframe>`;
  if (p.icon && p.shot) return `<img class="icon small" src="${p.icon}" alt="" loading="lazy"><img class="shot" src="${p.shot}" alt="${p.name} main window" loading="lazy">`;
  if (p.image) return `<img class="wide" src="${p.image}" alt="" loading="lazy">`;
  if (p.icon) return `<img class="icon" src="${p.icon}" alt="" loading="lazy">`;
  return `<span class="letter">${p.name.split(" ").slice(0, 2).map(w => w[0]).join("")}</span>`;
}

list.innerHTML = projects.map((p, i) => {
  const href = p.link || p.live;
  const tag = href ? "a" : "div";
  const attrs = href ? `href="${href}"` : "";
  const status = p.link ? "View on GitHub ↗" : p.live ? "View live ↗" : "In the studio";
  return `<li class="look" data-type="${p.type}">
    <${tag} class="card" ${attrs}>
      <div class="frame${p.live && !embedded ? " is-live" : ""}${p.shot ? " stack" : ""}" ${p.tone ? `style="background:${p.tone}"` : ""}>${visual(p)}</div>
      <div class="meta">
        <span class="no">Look ${pad(i + 1)}</span>
        <h3>${p.name}</h3>
        <p>${p.kind}</p>
        <span class="tech">${p.tech}</span>
        <span class="status">${status}</span>
      </div>
    </${tag}>
  </li>`;
}).join("");

// Cover slideshow: every screenshot and logo in the catalogue, one after another.
const cover = document.querySelector(".cover");
const coverNote = document.querySelector(".cover-note p");
const slides = projects.flatMap(p => [
  p.image && { ...p, src: p.image, kind2: "shot" },
  p.shot && { ...p, src: p.shot, kind2: "shot" },
  p.icon && { ...p, src: p.icon, kind2: "logo" },
].filter(Boolean));
if (cover && slides.length > 1) {
  cover.classList.add("slides");
  cover.innerHTML = slides.map((s, i) => `<div class="slide${i ? "" : " on"}" style="background:${s.kind2 === "logo" ? s.tone || "#000" : "#000"}">
    <img class="${s.kind2}" src="${s.src}" alt="${s.name}${s.kind2 === "logo" ? " logo" : ""}" ${i ? "loading=\"lazy\"" : ""}></div>`).join("");
  const dots = document.createElement("div");
  dots.className = "dots";
  dots.innerHTML = slides.map((s, i) => `<button type="button" aria-label="Show ${s.name}${s.kind2 === "logo" ? " logo" : ""}"></button>`).join("");
  coverNote.after(dots);
  const els = cover.querySelectorAll(".slide");
  const dotEls = dots.querySelectorAll("button");
  let now = 0, timer;
  function show(i) {
    now = (i + slides.length) % slides.length;
    els.forEach((el, n) => el.classList.toggle("on", n === now));
    dotEls.forEach((d, n) => d.setAttribute("aria-current", n === now));
    const s = slides[now];
    cover.href = s.link || s.live || "#collection";
    coverNote.innerHTML = `Cover — <em>${s.name}</em>, ${s.kind.charAt(0).toLowerCase() + s.kind.slice(1)}`;
  }
  const play = () => { clearInterval(timer); if (!embedded && !matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => show(now + 1), 4500); };
  dotEls.forEach((d, i) => d.addEventListener("click", () => { show(i); play(); }));
  [cover, dots].forEach(el => { el.addEventListener("mouseenter", () => clearInterval(timer)); el.addEventListener("mouseleave", play); el.addEventListener("focusin", () => clearInterval(timer)); el.addEventListener("focusout", play); });
  show(0);
  play();
}

// Live previews render at desktop width, then shrink to fit their frame.
const fit = new ResizeObserver(entries => entries.forEach(({ target, contentRect }) => {
  if (!contentRect.width) return;
  const frame = target.querySelector("iframe");
  const scale = contentRect.width / frame.dataset.width;
  frame.style.width = `${frame.dataset.width}px`;
  frame.style.transform = `scale(${scale})`;
  frame.style.height = `${contentRect.height / scale}px`;
}));
document.querySelectorAll(".is-live").forEach(el => fit.observe(el));

function toggle(selector, apply) {
  const buttons = document.querySelectorAll(selector);
  buttons.forEach(button => button.addEventListener("click", () => {
    buttons.forEach(b => b.setAttribute("aria-pressed", b === button));
    apply(button.dataset);
  }));
}
toggle("[data-filter]", ({ filter }) => {
  list.querySelectorAll(".look").forEach(el => { el.hidden = filter !== "all" && el.dataset.type !== filter; });
});
toggle("button[data-view]", ({ view }) => { list.dataset.view = view; });

// White / black switch. The choice is remembered; ?theme=dark or ?theme=light also works.
const themeButton = document.querySelector(".theme");
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.textContent = theme === "dark" ? "☀ White" : "■ Black";
}
setTheme(document.documentElement.dataset.theme);
themeButton.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(next);
  try { localStorage.setItem("theme", next); } catch {}
});

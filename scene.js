// Original pixel scene, in a day palette and a night palette: rain, a ringed moon, ruins and a lone wanderer.
(() => {
  const canvas = document.querySelector(".stage canvas");
  const ctx = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const palettes = {
    dark: { sky: ["#0b0d14", "#0e1220", "#12182a", "#172036", "#1c2942"], star: "#4a5578", moonTop: "#7fb8b4", moon: "#4f8a91", ring: "#c9e4d8",
      far: "#151c30", near: "#101524", pillar: "#0c101c", ground: "#07090f", edge: "#2c6f73", rain: "#8fb4d888", rainFar: "#5a74a066" },
    light: { sky: ["#f3f2ed", "#eceee9", "#e4eae7", "#dae6e4", "#cfe1e0"], star: "#b4b9c4", moonTop: "#f0b9a0", moon: "#dd8f7a", ring: "#a8584c",
      far: "#bccbcc", near: "#a3b6ba", pillar: "#8a9fa6", ground: "#6f858c", edge: "#2c6f73", rain: "#4f6f9499", rainFar: "#7d93ad66" },
  };
  let p;
  const PIXEL = 4; // screen pixels per art pixel
  let w, h, drops = [], back, frame = 0, timer;

  const rect = (c, color, x, y, width, height) => { c.fillStyle = color; c.fillRect(x, y, width, height); };
  // Repeatable "random", so the landscape stays the same when the window resizes.
  const noise = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };

  function paintBackground() {
    back = document.createElement("canvas");
    back.width = w; back.height = h;
    const c = back.getContext("2d");
    p.sky.forEach((color, i) =>
      rect(c, color, 0, Math.floor(h * i / 5), w, Math.ceil(h / 5)));
    for (let i = 0; i < w / 3; i++) rect(c, p.star, noise(i) * w | 0, noise(i + 99) * h * .6 | 0, 1, 1);

    const mx = w * .82 | 0, my = h * (w < 150 ? .62 : .28) | 0, r = Math.max(8, h * .13 | 0);
    for (let y = -r; y <= r; y++) {
      const half = Math.sqrt(r * r - y * y) | 0;
      rect(c, y < -r / 3 ? p.moonTop : p.moon, mx - half, my + y, half * 2, 1);
    }
    for (let x = -r * 2; x <= r * 2; x++) rect(c, p.ring, mx + x, my - x * .25 | 0, 1, 1);

    const ridge = (color, base, size, step, seed) => {
      for (let x = 0, i = seed; x < w; x += step, i++) {
        const top = base - noise(i) * size | 0;
        rect(c, color, x, top, step, h - top);
      }
    };
    ridge(p.far, h * .82, h * .22, 9, 3);
    ridge(p.near, h * .9, h * .14, 5, 40);
    for (let i = 0; i < 5; i++) { // broken pillars
      const x = noise(i + 7) * w | 0, height = h * (.12 + noise(i + 17) * .2) | 0;
      rect(c, p.pillar, x, h - height, 5, height);
      rect(c, p.pillar, x - 2, h - height, 9, 2);
    }
    rect(c, p.ground, 0, h - 8, w, 8);
    rect(c, p.edge, 0, h - 8, w, 1);
  }

  function wanderer() {
    const x = w * .16 | 0, y = h - 8, bob = (frame >> 3) & 1;
    rect(ctx, "#b4453f", x, y - 13 + bob, 7, 9 - bob); // cloak
    rect(ctx, "#b4453f", x - 2, y - 9 + bob, 2, 5);
    rect(ctx, "#d8d4c4", x + 1, y - 18 + bob, 5, 5);   // helmet
    rect(ctx, "#5fd4c4", x + 3, y - 16 + bob, 3, 2);   // visor
    rect(ctx, "#232941", x + 1, y - 4, 2, 4);
    rect(ctx, "#232941", x + 4, y - 4, 2, 4);
  }

  function draw() {
    ctx.drawImage(back, 0, 0);
    wanderer();
    for (const d of drops) {
      rect(ctx, d.near ? p.rain : p.rainFar, d.x | 0, d.y | 0, 1, d.near ? 5 : 3);
      d.y += d.near ? 7 : 4;
      d.x -= d.near ? 2 : 1;
      if (d.y > h - 8) {
        rect(ctx, p.rain, d.x - 1 | 0, h - 9, 3, 1); // splash
        d.y = -6; d.x = Math.random() * (w + h / 3);
      }
    }
    frame++;
  }

  function start() {
    clearInterval(timer);
    if (!canvas.clientWidth) return;
    p = palettes[document.documentElement.dataset.theme] || palettes.light;
    w = canvas.width = Math.ceil(canvas.clientWidth / PIXEL);
    h = canvas.height = Math.ceil(canvas.clientHeight / PIXEL);
    paintBackground();
    drops = Array.from({ length: w * h / 220 | 0 }, (_, i) => ({ x: Math.random() * (w + h / 3), y: Math.random() * h, near: i % 3 === 0 }));
    draw();
    if (!still.matches) timer = setInterval(draw, 60);
  }

  new ResizeObserver(start).observe(canvas);
  new MutationObserver(start).observe(document.documentElement, { attributeFilter: ["data-theme"] });
  still.addEventListener("change", start);
})();

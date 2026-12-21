const theme = document.querySelector("#theme");
const art = document.querySelector("#art");
const mini = document.querySelector("#mini");
let seed = 19;
function draw(canvas) {
  const dark = document.documentElement.classList.contains("dark");
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  let state = seed;
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = dark ? "#203948" : "#f5f4ec";
  ctx.fillRect(0, 0, w, h);
  const unit = Math.min(w / 860, h / 490);
  const sunX = w * 0.62,
    sunY = h * 0.33;
  ctx.fillStyle = dark ? "#ffe3bd" : "#ef794b";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 72 * unit, 0, Math.PI * 2);
  ctx.fill();
  const colors = dark
    ? ["#475d6c", "#395665", "#2c4958", "#1d394d", "#142e41", "#0d2233"]
    : ["#d2dad6", "#b1c6c6", "#88aaaf", "#598692", "#345e73", "#1c4056"];
  // Add successively finer ridgelines, with a different phase for each layer.
  colors.forEach((color, i) => {
    const waves = Array.from({ length: 10 }, (_, k) => [random() * 6.28, 2 ** k * (8 + random() * 5), 0.09 * 0.55 ** k]);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x++) {
      const t = x / w;
      let y = 0.52 + i * 0.097 - 0.18 * t + 0.1 * Math.sin(t * 5 + i * 2);
      for (const [phase, freq, amp] of waves) y += amp * Math.cos(t * freq + phase);
      ctx.lineTo(x, y * h);
    }
    ctx.lineTo(w, h);
    ctx.fill();
  });
  ctx.strokeStyle = dark ? "#f7eee1" : "#203f53";
  ctx.lineWidth = 1.6 * unit;
  for (const [x, y, size] of [
    [0.39, 0.26, 8],
    [0.43, 0.21, 11],
    [0.47, 0.28, 6],
    [0.51, 0.19, 5],
    [0.37, 0.32, 4],
  ]) {
    ctx.save();
    ctx.translate(x * w, y * h);
    ctx.rotate(-0.25 + random() * 0.5);
    const r = size * unit;
    ctx.beginPath();
    ctx.moveTo(-r, -0.35 * r);
    ctx.quadraticCurveTo(-0.3 * r, -0.4 * r, 0, 0.2 * r);
    ctx.quadraticCurveTo(0.4 * r, -0.5 * r, r, -0.4 * r);
    ctx.stroke();
    ctx.restore();
  }
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  for (let j = 0; j < pixels.data.length; j += 4) {
    const noise = (random() - 0.5) * 18;
    for (let c = 0; c < 3; c++) pixels.data[j + c] += noise;
  }
  ctx.putImageData(pixels, 0, 0);
}
function refresh() {
  draw(art);
  draw(mini);
}
function applyTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  theme.setAttribute("aria-pressed", String(dark));
  theme
    .querySelector("path")
    .setAttribute(
      "d",
      dark
        ? "M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"
        : "M21 13A9 9 0 0 1 11 3a8 8 0 0 0 10 10Z"
    );
  refresh();
}
theme.onclick = () => {
  const dark = !document.documentElement.classList.contains("dark");
  applyTheme(dark);
  localStorage.setItem("mode", dark ? "dark" : "light");
};
document.querySelector("#generate").onclick = () => {
  seed += 23;
  refresh();
};
applyTheme(localStorage.getItem("mode") === "dark");
new ResizeObserver(refresh).observe(art);
